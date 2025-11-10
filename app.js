/*  Dogs App – Fetch, Promises & Async/Await
 *  AI Assist: ChatGPT for scaffolding/comments
 *  API: https://dog.ceo/dog-api/
 *  Notes: Uses fetch() with async/await plus promise chains; robust error handling.
 */

"use strict";

// API endpoints
const API = {
  breeds: "https://dog.ceo/api/breeds/list/all",
  imagesForBreed: (breed) => `https://dog.ceo/api/breed/${breed}/images`,
};

const els = {
  select: document.getElementById("breedSelect"),
  loadBtn: document.getElementById("loadBtn"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  playBtn: document.getElementById("playBtn"),
  pauseBtn: document.getElementById("pauseBtn"),
  photo: document.getElementById("photo"),
  caption: document.getElementById("caption"),
  thumbs: document.getElementById("thumbs"),
  status: document.getElementById("statusBox"),
};

let images = [];
let index = 0;
let timerId = null;

// Utility: log to status box
function setStatus(msg) {
  els.status.textContent = msg;
}

// Fetch list of breeds (async/await)
async function loadBreeds() {
  setStatus("Fetching breeds…");
  const res = await fetch(API.breeds);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.status !== "success") throw new Error("API error retrieving breeds.");

  // Flatten main breed + sub-breeds into "breed" or "breed-sub" labels
  const options = [];
  Object.entries(data.message).forEach(([breed, subs]) => {
    if (subs.length === 0) options.push(breed);
    else subs.forEach((s) => options.push(`${breed}/${s}`));
  });

  els.select.innerHTML = options
    .sort()
    .map((b) => `<option value="${b}">${b.replace("/", " – ")}</option>`)
    .join("");

  setStatus(`Loaded ${options.length} breeds. Choose one and click “Fetch Images”.`);
}

// Fetch images for a breed (mix promises & async)
function fetchImages(breed) {
  setStatus(`Fetching images for ${breed}…`);
  return fetch(API.imagesForBreed(breed))
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (data.status !== "success") throw new Error("API error retrieving images.");
      images = data.message.slice(0, 60); // keep it light
      index = 0;
      render();
      setStatus(`Loaded ${images.length} image(s). Use Prev/Next or Play/Pause.`);
      buildThumbs();
    })
    .catch((err) => setStatus(`Error: ${err.message}`));
}

function buildThumbs() {
  els.thumbs.innerHTML = images
    .map(
      (src, i) =>
        `<img src="${src}" alt="dog thumb ${i + 1}" data-i="${i}" class="${
          i === index ? "active" : ""
        }" />`
    )
    .join("");
}

function render() {
  if (images.length === 0) {
    els.photo.src = "";
    els.caption.textContent = "No image loaded.";
    els.thumbs.innerHTML = "";
    return;
  }
  els.photo.src = images[index];
  els.caption.textContent = `Image ${index + 1} of ${images.length}`;
  // highlight active thumb
  [...els.thumbs.querySelectorAll("img")].forEach((img, i) => {
    img.classList.toggle("active", i === index);
  });
}

function prev() {
  if (!images.length) return;
  index = (index - 1 + images.length) % images.length;
  render();
}

function next() {
  if (!images.length) return;
  index = (index + 1) % images.length;
  render();
}

function play() {
  if (timerId || !images.length) return;
  timerId = setInterval(next, 2000);
  setStatus("Slideshow playing (2s)…");
}

function pause() {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;
  setStatus("Slideshow paused.");
}

// Event wiring
els.loadBtn.addEventListener("click", () => fetchImages(els.select.value));
els.prevBtn.addEventListener("click", prev);
els.nextBtn.addEventListener("click", next);
els.playBtn.addEventListener("click", play);
els.pauseBtn.addEventListener("click", pause);
els.thumbs.addEventListener("click", (e) => {
  const i = e.target?.dataset?.i;
  if (i !== undefined) {
    index = Number(i);
    render();
  }
});

// Keyboard: Enter loads or advances
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") next();
});

// Initialize
loadBreeds().catch((err) => setStatus(`Startup error: ${err.message}`));
