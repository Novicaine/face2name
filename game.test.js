import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRound, recallOrder, scoreRound, remainingSeconds, NAME_POOLS } from "./game.js";
import { PORTRAITS, PORTRAIT_PROFILES, PHOTO_PORTRAITS, AI_PORTRAITS, getPortraitSet, portrait } from "./portraits.js";

test("rounds sample distinct faces and names up to the 40-face cap", () => {
  for (const count of [1, 8, 40]) {
    const round = createRound(count);
    assert.equal(round.length, count);
    assert.equal(new Set(round.map(face => face.id)).size, count);
    assert.equal(new Set(round.map(face => face.name)).size, count);
    assert.ok(round.every(face => PORTRAITS[face.id] === portrait(face.id)));
  }
  assert.equal(new Set(PORTRAITS).size, 50);
  for (const count of [0, 41, 51, 1.5, NaN]) assert.throws(() => createRound(count), RangeError);
});

test("names match the fictional portrait profiles and remain unique in capped rounds", () => {
  for (const random of [Math.random, () => 0, () => .999]) {
    const round = createRound(40, random);
    assert.equal(new Set(round.map(face => face.name)).size, 40);
    for (const face of round) {
      const profile = PORTRAIT_PROFILES[face.id];
      assert.ok(NAME_POOLS[profile.gender].includes(face.name), `Face ${face.id} received ${face.name}`);
      assert.equal(PHOTO_PORTRAITS[face.id].gender, profile.gender);
      assert.ok(PHOTO_PORTRAITS[face.id].sourceUrl.includes(profile.gender === "male" ? "/men/" : "/women/"));
      assert.ok(!NAME_POOLS[profile.gender === "male" ? "female" : "male"].includes(face.name));
    }
    assert.ok(round.some(face => PORTRAIT_PROFILES[face.id].gender === "female"));
    assert.ok(round.some(face => PORTRAIT_PROFILES[face.id].gender === "male"));
    const recalled = recallOrder(round, random);
    const results = scoreRound(recalled, new Map(round.map(face => [face.id, face.name])));
    assert.ok(results.every(face => face.correct));
  }
});

test("photo portraits use distinct local assets and distinct source images", () => {
  assert.equal(new Set(PHOTO_PORTRAITS.map(photo => photo.src)).size, 50);
  assert.equal(new Set(PHOTO_PORTRAITS.map(photo => photo.sourceUrl)).size, 50);
});

test("portrait URLs resolve under both local root and GitHub Pages project paths", () => {
  for (const base of ["http://127.0.0.1:3000/", "https://novicaine.github.io/face2name/"]) {
    for (const photo of [...PHOTO_PORTRAITS, ...AI_PORTRAITS]) {
      const resolved = new URL(photo.src, base);
      assert.equal(resolved.href, `${base}${photo.src}`);
      assert.ok(resolved.pathname.startsWith(new URL(base).pathname));
    }
  }
});

test("AI rounds keep unique matching names and stable identities with all 176 assets preserved", async () => {
  for (const random of [Math.random, () => 0, () => .999]) {
    const round = createRound(40, random, "ai");
    assert.equal(new Set(round.map(face => face.id)).size, 40);
    assert.equal(new Set(round.map(face => face.name)).size, 40);
    for (const face of round) {
      assert.ok(NAME_POOLS[AI_PORTRAITS[face.id].gender].includes(face.name));
    }
    const results = scoreRound(recallOrder(round, random), new Map(round.map(face => [face.id, face.name])));
    assert.ok(results.every(face => face.correct));
  }
  const images = await Promise.all(AI_PORTRAITS.map(photo => readFile(new URL(photo.src, import.meta.url))));
  assert.ok(images.every(image => image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff));
  assert.equal(new Set(images.map(image => image.toString("base64"))).size, 176);
  assert.equal(AI_PORTRAITS.filter(photo => photo.gender === "male").length, 88);
  assert.equal(AI_PORTRAITS.filter(photo => photo.gender === "female").length, 88);
});

test("every portrait style accepts 40 faces and rejects larger rounds", () => {
  for (const style of ["cartoon", "photo", "ai"]) {
    assert.equal(createRound(1, Math.random, style).length, 1);
    assert.equal(createRound(40, Math.random, style).length, 40);
    for (const count of [41, getPortraitSet(style).length]) {
      assert.throws(() => createRound(count, Math.random, style), /Choose between 1 and 40 faces/);
    }
  }
  assert.throws(() => createRound(1, Math.random, "unknown"), RangeError);
});

test("recall reorders even when shuffle would return the original, without changing matches", () => {
  const round = createRound(8);
  const original = round.map(face => ({ ...face }));
  const recall = recallOrder(round, () => .999);
  assert.notDeepEqual(recall, round);
  assert.deepEqual(round, original);
  assert.deepEqual([...recall].sort((a, b) => a.id - b.id), [...round].sort((a, b) => a.id - b.id));
  assert.deepEqual(recallOrder(round.slice(0, 1)), round.slice(0, 1));
});

test("scoring follows face identity, accepts casing and whitespace, and rejects misses", () => {
  const faces = [{ id: 12, name: "Olivia" }, { id: 2, name: "James" }, { id: 9, name: "Emma" }, { id: 4, name: "Noah" }];
  const results = scoreRound(faces, new Map([[2, " JAMES "], [12, "Oliva"], [9, "   "]]));
  assert.deepEqual(results.map(face => face.correct), [false, true, false, false]);
  assert.equal(results[1].answer, "JAMES");
  assert.equal(results[3].answer, "");
});

test("deadline timing expires exactly at the boundary and never goes negative", () => {
  assert.equal(remainingSeconds(5000, 1000), 4);
  assert.equal(remainingSeconds(5000, 4999), 1);
  assert.equal(remainingSeconds(5000, 5000), 0);
  assert.equal(remainingSeconds(5000, 9000), 0);
});
