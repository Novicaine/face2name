import { mkdir, writeFile } from "node:fs/promises";
import { PHOTO_PORTRAITS } from "./portraits.js";

await mkdir(new URL("./photos/", import.meta.url), { recursive: true });
for (let start = 0; start < PHOTO_PORTRAITS.length; start += 4) {
  await Promise.all(PHOTO_PORTRAITS.slice(start, start + 4).map(async photo => {
    const response = await fetch(photo.sourceUrl, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Photo download failed: ${response.status} ${photo.sourceUrl}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      throw new Error(`Expected JPEG data from ${photo.sourceUrl}`);
    }
    await writeFile(new URL(`.${photo.src}`, import.meta.url), bytes);
  }));
  console.log(`Saved ${Math.min(start + 4, PHOTO_PORTRAITS.length)} / ${PHOTO_PORTRAITS.length} photos`);
}
