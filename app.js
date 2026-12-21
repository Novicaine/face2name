import { createRound, recallOrder, scoreRound, remainingSeconds, MAX_FACES } from "./game.js";
import { PORTRAITS, getPortraitSet } from "./portraits.js";

const $ = id => document.getElementById(id);
const board = $("board");
const facesElement = $("faces");
let phase = "setup";
let faces = [];
let answers = new Map();
let options;
let deadline = 0;
let ticker;
let zoom = 20;
let drag;

function fillPortrait(container, id, style) {
  if (style === "cartoon") {
    container.innerHTML = PORTRAITS[id];
    return;
  }
  const image = new Image();
  image.alt = `${style === "ai" ? "AI-generated" : "Photo"} face ${id + 1}`;
  image.draggable = false;
  image.addEventListener("error", () => {
    image.hidden = true;
    const error = document.createElement("p");
    error.className = "photo-error";
    error.setAttribute("role", "alert");
    error.textContent = "Portrait unavailable. Return to settings and choose another style, or restore the image files.";
    container.append(error);
  }, { once: true });
  image.src = getPortraitSet(style)[id].src;
  container.append(image);
}

function updatePreview() {
  const style = $("settings").elements.style.value;
  const portraits = getPortraitSet(style);
  const max = Math.min(MAX_FACES, portraits.length);
  $("face-count").max = max;
  $("face-count").value = Math.min(Number($("face-count").value), max);
  $("face-count").dispatchEvent(new Event("input"));
  $("face-count-max").textContent = `${max} · A full house`;
  $("preview").replaceChildren();
  for (const [id, names] of [[7, { female: "Olivia", male: "Oliver" }], [22, { female: "Julia", male: "James" }], [36, { female: "Emma", male: "Ethan" }]]) {
    const card = document.createElement("div");
    card.className = "preview-card";
    fillPortrait(card, id, style);
    const label = document.createElement("span");
    label.textContent = names[portraits[id].gender];
    card.append(label);
    $("preview").append(card);
  }
  const description = { ai: "AI portraits", photo: "photo portraits", cartoon: "illustrated faces" }[style];
  $("preview-caption").textContent = `${portraits.length} ${description}. A different mix every round.`;
  $("photo-credit").hidden = style !== "photo";
  $("ai-note").hidden = style !== "ai";
}
$("settings").querySelectorAll('[name="style"]').forEach(input => input.addEventListener("change", () => {
  $("settings-error").hidden = true;
  updatePreview();
}));
$("face-count").addEventListener("input", () => {
  const count = Number($("face-count").value);
  $("face-count-value").textContent = `${count} ${count === 1 ? "face" : "faces"}`;
});
updatePreview();

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function updateStatus() {
  $("board-status").textContent = phase === "recall"
    ? `${[...answers.values()].filter(answer => answer.trim()).length} of ${faces.length} names entered`
    : `${faces.length} ${faces.length === 1 ? "face" : "faces"} · ${phase === "results" ? "Your round, reviewed" : "Take a good look"}`;
}

function renderFaces(results) {
  facesElement.replaceChildren();
  const displayFaces = results || faces;
  displayFaces.forEach((face, index) => {
    const card = document.createElement("article");
    card.className = `face-card${results ? face.correct ? " correct" : " incorrect" : ""}`;
    card.dataset.faceId = face.id;
    const image = document.createElement("div");
    image.className = "portrait";
    fillPortrait(image, face.id, options.style);
    const number = document.createElement("span");
    number.className = "face-number";
    number.textContent = String(index + 1).padStart(2, "0");
    image.append(number);
    card.append(image);
    if (phase === "recall") {
      const input = document.createElement("input");
      input.className = "answer";
      input.type = "text";
      input.placeholder = "What’s their name?";
      input.setAttribute("aria-label", `Name for face ${index + 1}`);
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocorrect", "off");
      input.value = answers.get(face.id) || "";
      input.addEventListener("input", () => {
        if (Date.now() >= deadline) {
          finishRound();
          return;
        }
        answers.set(face.id, input.value);
        updateStatus();
      });
      input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          const inputs = [...facesElement.querySelectorAll(".answer")];
          inputs[(index + 1) % inputs.length].focus();
        }
      });
      card.append(input);
    } else {
      const name = document.createElement("span");
      name.className = "face-name";
      name.textContent = face.name;
      card.append(name);
    }
    if (results) {
      const mark = document.createElement("span");
      mark.className = "result-mark";
      mark.textContent = face.correct ? "✓" : "×";
      mark.setAttribute("aria-label", face.correct ? "Correct" : "Incorrect");
      image.append(mark);
      const answer = document.createElement("span");
      answer.className = "result-answer";
      answer.textContent = face.correct ? "You remembered!" : `You entered: ${face.answer || "No answer"}`;
      card.append(answer);
    }
    facesElement.append(card);
  });
  board.scrollTop = 0;
  board.scrollLeft = 0;
  updateStatus();
}

function startTimer(seconds) {
  clearInterval(ticker);
  deadline = Date.now() + seconds * 1000;
  const tick = () => {
    const remaining = remainingSeconds(deadline);
    $("timer").textContent = formatTime(remaining);
    $("timer-progress").style.width = `${Math.max(0, Math.min(100, (deadline - Date.now()) / (seconds * 10)))}%`;
    $("timer-box").classList.toggle("urgent", remaining <= 10);
    if (remaining === 0) {
      if (phase === "study") startRecall();
      else if (phase === "recall") finishRound();
    }
  };
  ticker = setInterval(tick, 100);
  tick();
}

function startRecall() {
  if (phase !== "study") return;
  phase = "recall";
  faces = recallOrder(faces);
  $("phase-label").textContent = "02 / RECALL";
  $("phase-title").textContent = "Now, who was who?";
  $("phase-description").textContent = "The faces have shuffled. Type the name you remember. Enter moves to the next face.";
  $("timer-label").textContent = "RECALL TIME LEFT";
  $("phase-action").textContent = "Submit answers →";
  renderFaces();
  startTimer(options.recall);
  board.focus({ preventScroll: true });
}

function finishRound() {
  if (phase !== "recall") return;
  clearInterval(ticker);
  phase = "results";
  const results = scoreRound(faces, answers);
  const correct = results.filter(face => face.correct).length;
  $("timer-box").hidden = true;
  $("score-box").hidden = false;
  $("score").textContent = `${correct} / ${faces.length}`;
  $("score-caption").textContent = `${Math.round(correct / faces.length * 100)}% REMEMBERED`;
  $("phase-label").textContent = "03 / RESULTS";
  $("phase-title").textContent = correct === faces.length ? "A memorable performance." : "Every face, a little more familiar.";
  $("phase-description").textContent = "Green checks are correct. Red crosses show misses, with the right name underneath.";
  $("phase-action").textContent = "Play again →";
  renderFaces(results);
  board.focus({ preventScroll: true });
}

function showSetup() {
  clearInterval(ticker);
  phase = "setup";
  $("game").hidden = true;
  $("setup").hidden = false;
  $("face-count").focus({ preventScroll: true });
}

$("settings").addEventListener("submit", async event => {
  event.preventDefault();
  const startButton = $("settings").querySelector('button[type="submit"]');
  if (startButton.disabled) return;
  if (!$("settings").reportValidity()) return;
  options = {
    count: Number($("face-count").value),
    study: Number($("study-time").value),
    recall: Number($("recall-time").value),
    style: $("settings").elements.style.value,
  };
  faces = createRound(options.count, Math.random, options.style);
  $("settings-error").hidden = true;
  startButton.disabled = true;
  const controls = [...$("settings").querySelectorAll("input")];
  controls.forEach(input => { input.disabled = true; });
  try {
    if (options.style !== "cartoon") {
      const portraits = getPortraitSet(options.style);
      await Promise.all(faces.map(async face => {
        const image = new Image();
        image.src = portraits[face.id].src;
        await image.decode();
      }));
    }
  } catch (error) {
    console.error("Unable to load round portraits", error);
    $("settings-error").textContent = options.style === "ai"
      ? "The AI portraits could not load. Restore the ai-portraits image files or choose another style, then try again."
      : "The photos could not load. Choose Cartoons, or restore the photo files with npm run photos:download, then try again.";
    $("settings-error").hidden = false;
    return;
  } finally {
    startButton.disabled = false;
    controls.forEach(input => { input.disabled = false; });
  }
  answers = new Map();
  phase = "study";
  $("setup").hidden = true;
  $("game").hidden = false;
  $("timer-box").hidden = false;
  $("score-box").hidden = true;
  $("phase-label").textContent = "01 / STUDY";
  $("phase-title").textContent = "Meet your new crowd.";
  $("phase-description").textContent = "Make a connection between each face and name. When time runs out, it’s your turn to remember.";
  $("timer-label").textContent = "STUDY TIME LEFT";
  $("phase-action").textContent = "Ready to recall →";
  renderFaces();
  setZoom(20);
  startTimer(options.study);
  board.focus({ preventScroll: true });
});
$("phase-action").addEventListener("click", () => {
  if (phase === "study") startRecall();
  else if (phase === "recall") finishRound();
  else showSetup();
});
$("new-game").addEventListener("click", () => {
  if (phase === "results" || confirm("End this round and return to settings?")) showSetup();
});

function setZoom(value, anchorY = board.clientHeight / 2) {
  const oldHeight = facesElement.scrollHeight;
  const ratio = oldHeight ? (board.scrollTop + anchorY) / oldHeight : 0;
  zoom = Math.max(0, Math.min(100, value));
  $("zoom").value = zoom;
  const available = Math.max(120, board.clientWidth - (innerWidth <= 620 ? 24 : 44));
  const size = 120 + (available - 120) * (zoom / 100) ** 1.5;
  facesElement.style.setProperty("--card-size", `${size}px`);
  board.scrollTop = ratio * facesElement.scrollHeight - anchorY;
}
$("zoom").addEventListener("input", event => setZoom(Number(event.target.value)));
$("zoom-out").addEventListener("click", () => setZoom(zoom - 10));
$("zoom-in").addEventListener("click", () => setZoom(zoom + 10));
$("fit").addEventListener("click", () => setZoom(20));
$("single").addEventListener("click", () => setZoom(100));
board.addEventListener("wheel", event => {
  if (event.ctrlKey) return;
  event.preventDefault();
  setZoom(zoom - Math.sign(event.deltaY) * 5, event.clientY - board.getBoundingClientRect().top);
}, { passive: false });
board.addEventListener("pointerdown", event => {
  if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("input") || event.offsetX >= board.clientWidth && event.target === board) return;
  drag = { x: event.clientX, y: event.clientY, left: board.scrollLeft, top: board.scrollTop };
  board.setPointerCapture(event.pointerId);
  board.classList.add("dragging");
  event.preventDefault();
});
board.addEventListener("pointermove", event => {
  if (!drag) return;
  board.scrollLeft = drag.left - (event.clientX - drag.x);
  board.scrollTop = drag.top - (event.clientY - drag.y);
});
function stopDragging() {
  drag = undefined;
  board.classList.remove("dragging");
}
board.addEventListener("pointerup", stopDragging);
board.addEventListener("pointercancel", stopDragging);
board.addEventListener("lostpointercapture", stopDragging);
window.addEventListener("resize", () => { if (phase !== "setup") setZoom(zoom); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (phase === "study" && Date.now() >= deadline) startRecall();
  else if (phase === "recall" && Date.now() >= deadline) finishRound();
});
