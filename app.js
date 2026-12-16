/* ============================================================
   SHRITI WRAPPED 2026 — Easily editable content
   ============================================================ */
const WRAPPED_CONFIG = {
  recipient: "Shriti",
  creator: "Piyu",
  year: "2026",

  // Chapter 01 · Fictional, playful stats (not real data)
  stats: [
    { target: 98760, suffix: "+", decimals: 0, label: "Group chat messages (conservative estimate)", color: "#FF4D2E" },
    { target: 365, suffix: "", decimals: 0, label: "Days of main-character energy", color: "#1D3BE0" },
    { target: 100, suffix: "%", decimals: 0, label: "Success rate at making boring days chaotic", color: "#DE2A8A" },
    { target: 0, suffix: "%", decimals: 0, label: "Normal behaviour detected", color: "#141110" }
  ],

  // Chapter 02 · Traits (#5 to #1) + photo
  traitsPhoto: "photo1.jpg",
  traits: [
    { rank: "#5", text: "Reacts to everything like it's breaking news" },
    { rank: "#4", text: "Can turn a normal evening into a core memory" },
    { rank: "#3", text: "Walks into a room and suddenly it's her show" },
    { rank: "#2", text: "Loyal, funny and kind without making it a big deal" },
    { rank: "#1", text: "100% irreplaceable. No refunds, no replacements." }
  ],

  // Chapter 03 · Highlight reel photos (tap to enlarge)
  collagePhotos: [
    { src: "photo2.jpg", caption: "Pure chaos, good vibes" },
    { src: "photo3.jpg", caption: "Main character moment" },
    { src: "photo4.jpg", caption: "Unfiltered laughs" },
    { src: "photo5.jpg", caption: "Core memory unlocked" }
  ],

  // Chapter 04 · Soundtrack
  tracks: [
    { src: "song1.mp3", title: "Certified Icon Anthem", subtitle: "Dedicated to Shriti", color: "#FF7FB6" },
    { src: "song2.mp3", title: "Late Night Chaos", subtitle: "On repeat all year", color: "#9CFFD9" },
    { src: "song3.mp3", title: "Good Vibes Only", subtitle: "The friendship soundtrack", color: "#FFC53D" }
  ],

  // Chapter 05 · Awards
  awards: [
    { icon: "🎙️", title: "Certified Yapper", desc: "Turns a two-minute story into a three-part series.", color: "#FFC53D" },
    { icon: "✨", title: "Main Character Energy", desc: "Everyone else is a supporting actor.", color: "#C9B8FF" },
    { icon: "🤝", title: "Best Friend, Lifetime Warranty", desc: "Shows up, remembers everything, never lets it go.", color: "#9CFFD9" },
    { icon: "🎭", title: "Drama, But Make It Art", desc: "Oscar-level reactions to minor inconveniences.", color: "#FF7FB6" },
    { icon: "👑", title: "Icon of 2026", desc: "No competition. Case closed.", color: "#FF4D2E" }
  ],

  // Chapter 06 · Personal note (use \n\n between paragraphs)
  message: "Hey Shriti,\n\nI'll keep this short, because you'll read it out loud in a dramatic voice anyway.\n\nThank you for the laughs that made no sense, the conversations that started at midnight and somehow ended at sunrise, and for being the person I can text about absolutely anything.\n\n2026 was better because you were in it. Here's to more chaos, more memories, and you finally replying on time in 2027.\n\nHappy Wrapped. You earned it.",
  signature: "— Piyu",

  // Chapter 07 · Summary card photo
  summaryPhoto: "photo6.jpg"
};

/* ============================================================
   Helpers & shared state
   ============================================================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const HUE_BY_INDEX = [14, 330, 46, 200, 270, 150];

const slides = $$(".slide");
const totalSlides = slides.length;
let currentSlide = 0;
let leaveTimer = 0;

/* ---------- Toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ---------- Photo with graceful fallback ---------- */
function missingArt(label, hue) {
  const d = document.createElement("div");
  d.className = "missing-art";
  d.style.setProperty("--h", hue == null ? 20 : hue);
  d.innerHTML =
    '<span class="ma-badge" aria-hidden="true">☺</span>' +
    '<span class="ma-file"></span>' +
    '<span class="ma-note">photo goes here</span>';
  d.querySelector(".ma-file").textContent = label;
  return d;
}

function makePhoto(src, alt, hue) {
  const box = document.createElement("div");
  box.className = "ph";
  const img = document.createElement("img");
  img.alt = alt || "";
  img.decoding = "async";
  img.loading = "lazy";
  img.addEventListener("load", () => box.classList.add("is-loaded"));
  img.addEventListener("error", () => {
    box.classList.add("is-missing");
    img.remove();
    box.appendChild(missingArt(src, hue));
  });
  img.src = src;
  box.appendChild(img);
  return box;
}

/* ---------- Intro name letters ---------- */
function buildHeroName() {
  const host = $("#hero-name");
  const letters = WRAPPED_CONFIG.recipient ? WRAPPED_CONFIG.recipient.toUpperCase().split("") : "SHRITI".split("");
  letters.forEach((ch, i) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.style.setProperty("--i", i);
    span.textContent = ch;
    span.setAttribute("aria-hidden", "true");
    host.appendChild(span);
  });
}

/* ---------- Progress ---------- */
function buildProgress() {
  const bar = $("#progress");
  for (let i = 0; i < totalSlides; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "p-seg";
    b.setAttribute("aria-label", "Go to chapter " + (i + 1));
    b.innerHTML = '<span class="p-fill"></span>';
    b.addEventListener("click", e => {
      e.stopPropagation();
      goToSlide(i);
    });
    bar.appendChild(b);
  }
}

/* ============================================================
   Chapter 01 · Numbers
   ============================================================ */
let counterRaf = 0;

function populateStats() {
  const grid = $("#stats-grid");
  WRAPPED_CONFIG.stats.forEach((s, i) => {
    const card = document.createElement("article");
    card.className = "stat-card";
    card.style.setProperty("--i", i);
    card.style.setProperty("--accent", s.color || "#FF4D2E");
    card.innerHTML =
      '<div class="stat-top"><span>No. 0' + (i + 1) + '</span><span class="star" aria-hidden="true">✦</span></div>' +
      '<div class="stat-num"><span class="stat-val" data-target="' + s.target + '" data-decimals="' + (s.decimals || 0) + '">0</span>' +
      '<span class="stat-suf">' + esc(s.suffix || "") + "</span></div>" +
      '<p class="stat-label">' + esc(s.label) + "</p>";
    grid.appendChild(card);
  });
}

function formatStat(el, value) {
  const dec = parseInt(el.dataset.decimals || "0", 10);
  el.textContent = dec > 0 ? value.toFixed(dec) : Math.round(value).toLocaleString("en-US");
}

function animateCounters() {
  cancelAnimationFrame(counterRaf);
  const vals = $$(".stat-val");
  vals.forEach(el => {
    el.dataset.target = el.dataset.target; // keep target stable
    formatStat(el, 0);
  });
  if (reduceMotion()) {
    vals.forEach(el => formatStat(el, parseFloat(el.dataset.target)));
    return;
  }
  const start = performance.now();
  const dur = 1500;
  const step = now => {
    const p = Math.min((now - start) / dur, 1);
    let done = true;
    vals.forEach((el, i) => {
      const local = Math.max(0, Math.min(1, (p - i * 0.06) / 0.82));
      const eased = 1 - Math.pow(1 - local, 4);
      formatStat(el, parseFloat(el.dataset.target) * eased);
      if (local < 1) done = false;
    });
    if (!done && currentSlide === 1) counterRaf = requestAnimationFrame(step);
    else if (done) vals.forEach(el => formatStat(el, parseFloat(el.dataset.target)));
  };
  counterRaf = requestAnimationFrame(step);
}

/* ============================================================
   Chapter 02 · Traits
   ============================================================ */
function populateTraits() {
  const list = $("#traits-list");
  WRAPPED_CONFIG.traits.forEach((t, i) => {
    const li = document.createElement("li");
    li.innerHTML =
      '<button class="trait-row interactive" type="button" style="--i:' + i + '" data-idx="' + i + '">' +
      '<span class="trait-rank">' + esc(t.rank) + "</span>" +
      '<span class="trait-text">' + esc(t.text) + "</span>" +
      '<span class="trait-arrow" aria-hidden="true">→</span></button>';
    list.appendChild(li);
  });
  list.addEventListener("click", e => {
    const btn = e.target.closest(".trait-row");
    if (!btn) return;
    e.stopPropagation();
    selectTrait(parseInt(btn.dataset.idx, 10), true);
  });
  $("#trait-photo").appendChild(makePhoto(WRAPPED_CONFIG.traitsPhoto, WRAPPED_CONFIG.recipient, 14));
  selectTrait(WRAPPED_CONFIG.traits.length - 1, false);
}

function selectTrait(idx, wiggle) {
  $$(".trait-row").forEach((r, i) => {
    r.classList.toggle("active", i === idx);
    r.setAttribute("aria-pressed", i === idx ? "true" : "false");
  });
  const t = WRAPPED_CONFIG.traits[idx];
  if (t) $("#trait-caption").textContent = t.rank + " · " + t.text;
  if (wiggle) {
    const fig = $("#traits-photo");
    fig.classList.remove("wiggle");
    void fig.offsetWidth;
    fig.classList.add("wiggle");
  }
}

/* ============================================================
   Chapter 03 · Collage + lightbox
   ============================================================ */
const collagePhotos = WRAPPED_CONFIG.collagePhotos;
let lbIndex = 0;
let lbOpen = false;

function populateCollage() {
  const grid = $("#collage-grid");
  collagePhotos.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "polaroid interactive";
    btn.style.setProperty("--i", i);
    btn.setAttribute("aria-label", "Enlarge photo: " + p.caption);
    btn.appendChild(makePhoto(p.src, p.caption, HUE_BY_INDEX[i % HUE_BY_INDEX.length]));
    const cap = document.createElement("span");
    cap.className = "polaroid-cap";
    cap.textContent = p.caption;
    btn.appendChild(cap);
    const no = document.createElement("span");
    no.className = "polaroid-no";
    no.textContent = "0" + (i + 1);
    btn.appendChild(no);
    btn.addEventListener("click", e => {
      e.stopPropagation();
      openLightbox(i);
    });
    grid.appendChild(btn);
  });
}

function renderLightbox() {
  const p = collagePhotos[lbIndex];
  if (!p) return;
  const media = $("#lb-media");
  media.innerHTML = "";
  media.appendChild(makePhoto(p.src, p.caption, HUE_BY_INDEX[lbIndex % HUE_BY_INDEX.length]));
  $("#lb-caption").textContent = p.caption;
  $("#lb-count").textContent = (lbIndex + 1) + " / " + collagePhotos.length;
}

function openLightbox(i) {
  lbIndex = (i + collagePhotos.length) % collagePhotos.length;
  renderLightbox();
  lbOpen = true;
  $("#lightbox").classList.add("open");
  $("#lb-close").focus({ preventScroll: true });
}

function closeLightbox() {
  lbOpen = false;
  $("#lightbox").classList.remove("open");
}

function stepLightbox(dir) {
  lbIndex = (lbIndex + dir + collagePhotos.length) % collagePhotos.length;
  renderLightbox();
}

function initLightbox() {
  $("#lb-close").addEventListener("click", e => {
    e.stopPropagation();
    closeLightbox();
  });
  $("#lb-prev").addEventListener("click", e => {
    e.stopPropagation();
    stepLightbox(-1);
  });
  $("#lb-next").addEventListener("click", e => {
    e.stopPropagation();
    stepLightbox(1);
  });
  $("#lightbox").addEventListener("click", e => {
    if (e.target.id === "lightbox") closeLightbox();
  });
  let sx = 0;
  $("#lightbox").addEventListener("touchstart", e => {
    sx = e.changedTouches[0].clientX;
  }, { passive: true });
  $("#lightbox").addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
}
/* ============================================================
   Chapter 04 · Soundtrack player
   ============================================================ */
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.2" fill="currentColor"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.2" fill="currentColor"/></svg>';

const players = [];
let currentTrack = -1;
let playRaf = 0;

function fmtTime(s) {
  s = Math.max(0, Math.floor(s || 0));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function populateTracks() {
  const box = $("#tracks-container");
  WRAPPED_CONFIG.tracks.forEach((t, i) => {
    const audio = new Audio();
    audio.preload = "metadata";

    const row = document.createElement("div");
    row.className = "track";
    row.style.setProperty("--i", i);
    row.innerHTML =
      '<button class="track-play interactive" type="button" aria-label="Play ' + esc(t.title) + '">' + ICON_PLAY + "</button>" +
      '<div class="track-meta">' +
        '<span class="track-no">0' + (i + 1) + "</span>" +
        '<div class="track-txt">' +
          '<div class="track-title">' + esc(t.title) + "</div>" +
          '<div class="track-sub">' + esc(t.subtitle) + "</div>" +
        "</div>" +
      "</div>" +
      '<span class="track-time">0:00</span>' +
      '<div class="track-bar interactive" role="slider" tabindex="0" aria-label="Seek in ' + esc(t.title) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<span class="track-fill"></span>' +
      "</div>";
    box.appendChild(row);

    const p = {
      audio: audio,
      row: row,
      btn: row.querySelector(".track-play"),
      sub: row.querySelector(".track-sub"),
      time: row.querySelector(".track-time"),
      bar: row.querySelector(".track-bar"),
      fill: row.querySelector(".track-fill"),
      missing: false,
      track: t
    };
    players.push(p);

    audio.addEventListener("error", () => {
      p.missing = true;
      row.classList.add("unavailable");
      p.sub.textContent = t.src + " is not in the folder yet";
      p.fill.style.width = "0%";
      p.btn.setAttribute("aria-label", "Audio not available: " + t.src);
      if (currentTrack === i) {
        cancelAnimationFrame(playRaf);
        renderPlaying();
      }
    });
    audio.addEventListener("playing", () => {
      if (currentTrack !== i) return;
      renderPlaying();
      startPlayLoop();
    });
    audio.addEventListener("ended", () => {
      if (currentTrack !== i) return;
      cancelAnimationFrame(playRaf);
      audio.currentTime = 0;
      p.fill.style.width = "0%";
      p.time.textContent = "0:00";
      renderPlaying();
    });
    p.btn.addEventListener("click", e => {
      e.stopPropagation();
      toggleTrack(i);
    });
    p.bar.addEventListener("click", e => {
      e.stopPropagation();
      seekTrack(i, e.clientX);
    });
    p.bar.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();
        if (!isFinite(audio.duration)) return;
        const delta = e.key === "ArrowRight" ? 5 : -5;
        audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + delta));
        syncTrackProgress(p);
      }
    });

    audio.src = t.src;
    audio.load();
  });
  renderPlaying();
}

function renderPlaying() {
  let isPlaying = false;
  players.forEach((p, i) => {
    const on = i === currentTrack && !p.audio.paused;
    if (on) isPlaying = true;
    p.row.classList.toggle("playing", on);
    p.btn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    p.btn.setAttribute("aria-label", (on ? "Pause " : "Play ") + p.track.title);
  });

  const vinyl = $("#vinyl");
  const deck = $("#deck");
  vinyl.classList.toggle("playing", isPlaying);
  deck.classList.toggle("playing", isPlaying);

  const label = $("#vinyl-label");
  const status = $("#deck-status");
  const title = $("#deck-title");
  const p = players[currentTrack];
  if (p) {
    label.textContent = "0" + (currentTrack + 1);
    label.style.background = p.track.color;
    title.textContent = p.track.title;
    status.textContent = isPlaying ? "Now playing" : "Paused";
  } else {
    label.textContent = "♪";
    label.style.background = "";
    title.textContent = "Pick a track";
    status.textContent = "On the turntable";
  }
}

function toggleTrack(i) {
  const p = players[i];
  if (!p) return;
  if (p.missing) {
    toast(p.track.src + " is not in the folder yet");
    return;
  }
  if (currentTrack === i && !p.audio.paused) {
    p.audio.pause();
    cancelAnimationFrame(playRaf);
    renderPlaying();
    return;
  }
  players.forEach((q, j) => {
    if (j !== i && !q.audio.paused) q.audio.pause();
  });
  if (currentTrack !== i) p.audio.currentTime = 0;
  currentTrack = i;
  const attempt = p.audio.play();
  // Give instant feedback; the events below confirm or revert it.
  renderPlaying();
  if (!p.audio.paused) startPlayLoop();
  if (attempt && attempt.then) {
    attempt.then(() => {
      if (currentTrack === i) {
        renderPlaying();
        startPlayLoop();
      }
    }).catch(() => {
      if (p.missing || (p.audio.networkState === 3 && !p.audio.duration)) {
        toast(p.track.src + " is not in the folder yet");
      } else if (p.audio.paused) {
        toast("Tap play once more to start the music");
      }
      renderPlaying();
    });
  }
}

function syncTrackProgress(p) {
  const a = p.audio;
  const dur = isFinite(a.duration) ? a.duration : 0;
  const cur = a.currentTime || 0;
  const pct = dur ? Math.min(100, (cur / dur) * 100) : 0;
  p.fill.style.width = pct + "%";
  p.bar.setAttribute("aria-valuenow", String(Math.round(pct)));
  p.time.textContent = dur ? fmtTime(cur) + " / " + fmtTime(dur) : fmtTime(cur);
}

function startPlayLoop() {
  cancelAnimationFrame(playRaf);
  const step = () => {
    const p = players[currentTrack];
    if (!p || p.audio.paused) return;
    syncTrackProgress(p);
    playRaf = requestAnimationFrame(step);
  };
  playRaf = requestAnimationFrame(step);
}

function seekTrack(i, clientX) {
  const p = players[i];
  if (!p) return;
  if (p.missing) {
    toast(p.track.src + " is not in the folder yet");
    return;
  }
  if (!isFinite(p.audio.duration) || !p.audio.duration) return;
  const rect = p.bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  p.audio.currentTime = ratio * p.audio.duration;
  syncTrackProgress(p);
}

function pauseForLeave() {
  cancelAnimationFrame(playRaf);
  let changed = false;
  players.forEach(p => {
    if (!p.audio.paused) {
      p.audio.pause();
      changed = true;
    }
  });
  if (changed || currentTrack >= 0) renderPlaying();
}

/* ============================================================
   Chapter 05 · Awards
   ============================================================ */
function populateAwards() {
  const grid = $("#awards-list");
  WRAPPED_CONFIG.awards.forEach((a, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "award interactive";
    btn.style.setProperty("--i", i);
    btn.style.setProperty("--seal", a.color || "#FFC53D");
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML =
      '<span class="award-seal" aria-hidden="true">' + a.icon + "</span>" +
      '<span class="award-txt">' +
        '<span class="award-title">' + esc(a.title) + "</span>" +
        '<span class="award-desc">' + esc(a.desc) + "</span>" +
      "</span>" +
      '<span class="award-stamp" aria-hidden="true">APPROVED</span>';
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const on = btn.classList.toggle("stamped");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) toast("Stamped. Very official.");
    });
    grid.appendChild(btn);
  });
}

/* ============================================================
   Chapter 06 · Letter
   ============================================================ */
function populateMessage() {
  const body = $("#letter-body");
  body.innerHTML = "";
  const paras = WRAPPED_CONFIG.message.split(/\n\s*\n/).filter(Boolean);
  paras.forEach((text, i) => {
    const p = document.createElement("p");
    p.style.setProperty("--i", i);
    p.textContent = text.replace(/\n/g, " ");
    body.appendChild(p);
  });
  $("#letter-sig").textContent = WRAPPED_CONFIG.signature || "";
}

/* ============================================================
   Chapter 07 · Summary card
   ============================================================ */
let avatarImg = null;

function formatTarget(s) {
  const dec = s.decimals || 0;
  const num = dec > 0 ? Number(s.target).toFixed(dec) : Number(s.target).toLocaleString("en-US");
  return num + (s.suffix || "");
}

function populateSummary() {
  const stats = $("#summary-stats");
  WG_SAFE(() => {
    stats.innerHTML = WRAPPED_CONFIG.stats.slice(0, 3).map(s =>
      "<li><strong>" + esc(formatTarget(s)) + "</strong> " + esc(s.label) + "</li>"
    ).join("");
    $("#summary-traits").innerHTML = WRAPPED_CONFIG.traits.slice(-3).map(t =>
      "<li><strong>" + esc(t.rank) + "</strong> " + esc(t.text) + "</li>"
    ).join("");
    $("#summary-awards").innerHTML = WRAPPED_CONFIG.awards.slice(0, 3).map(a =>
      '<span class="wc-chip">' + a.icon + " " + esc(a.title) + "</span>"
    ).join("");
  });

  const av = $("#summary-avatar");
  const img = new Image();
  img.alt = WRAPPED_CONFIG.recipient;
  img.addEventListener("load", () => {
    avatarImg = img;
    av.innerHTML = "";
    av.appendChild(img);
  });
  img.addEventListener("error", () => {
    avatarImg = null;
    av.innerHTML = '<span class="av-fallback">' + esc((WRAPPED_CONFIG.recipient || "S").charAt(0).toUpperCase()) + "</span>";
  });
  img.src = WRAPPED_CONFIG.summaryPhoto;
}

// Small guard so one bad config value can never stop the whole card.
function WG_SAFE(fn) {
  try { fn(); } catch (err) { console.warn("Summary card fallback:", err); }
}
/* ============================================================
   Navigation
   ============================================================ */
function goToSlide(idx) {
  idx = Math.max(0, Math.min(totalSlides - 1, idx));
  if (idx === currentSlide) return;
  const prev = slides[currentSlide];
  const dir = idx > currentSlide ? "fwd" : "back";
  if (currentSlide === 4) pauseForLeave();
  clearTimeout(leaveTimer);
  slides.forEach(s => s.classList.remove("leaving", "fwd", "back"));
  prev.classList.remove("active");
  prev.classList.add("leaving", dir);
  const target = slides[idx];
  void target.offsetWidth; // restart entrance
  target.classList.add("active");
  target.scrollTop = 0;
  currentSlide = idx;
  leaveTimer = setTimeout(() => prev.classList.remove("leaving", "fwd", "back"), 540);
  updateUI();
  onEnter(idx);
}

function onEnter(idx) {
  if (idx === 1) animateCounters();
  if (idx === 5 && !reduceMotion()) launchConfetti();
}

function updateUI() {
  $$(".p-seg").forEach((seg, i) => {
    seg.classList.toggle("done", i < currentSlide);
    seg.classList.toggle("on", i === currentSlide);
  });
  $("#counter").textContent =
    String(currentSlide + 1).padStart(2, "0") + " / " + String(totalSlides).padStart(2, "0");
  $("#prev-btn").classList.toggle("off", currentSlide === 0);
  $("#next-btn").classList.toggle("off", currentSlide === totalSlides - 1);
  $("#app").dataset.tone = slides[currentSlide].dataset.tone || "dark";
}

/* ============================================================
   Confetti (short burst, then stops)
   ============================================================ */
const fx = $("#fx");
const fctx = fx.getContext("2d");
let fxRaf = 0;
let fxPieces = [];

function launchConfetti() {
  if (reduceMotion() || !fctx) return;
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fx.width = Math.round(W * dpr);
  fx.height = Math.round(H * dpr);
  fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ["#D8FF3E", "#FF4D2E", "#FFC53D", "#FF7FB6", "#9CFFD9", "#F6F0E4", "#C9B8FF"];
  fxPieces = [];
  for (let k = 0; k < 64; k++) {
    const fromLeft = k % 2 === 0;
    const angleDeg = (fromLeft ? -58 : -122) + (Math.random() - 0.5) * 34;
    const rad = (angleDeg * Math.PI) / 180;
    const speed = 11 + Math.random() * 13;
    fxPieces.push({
      x: fromLeft ? -14 : W + 14,
      y: H * (0.74 + Math.random() * 0.16),
      vx: Math.cos(rad) * speed,
      vy: Math.sin(rad) * speed,
      w: 6 + Math.random() * 7,
      h: 9 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.32,
      color: colors[k % colors.length],
      life: 0
    });
  }
  cancelAnimationFrame(fxRaf);
  let last = performance.now();
  const step = now => {
    const dt = Math.min(32, now - last) / 16.67;
    last = now;
    fctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (let i = 0; i < fxPieces.length; i++) {
      const p = fxPieces[i];
      p.vy += 0.4 * dt;
      p.vx *= 0.992;
      p.vy *= 0.992;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life += dt;
      if (p.y > H + 30 || p.life > 130) continue;
      alive++;
      fctx.save();
      fctx.globalAlpha = Math.min(1, Math.max(0, (130 - p.life) / 35));
      fctx.translate(p.x, p.y);
      fctx.rotate(p.rot);
      fctx.fillStyle = p.color;
      fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      fctx.restore();
    }
    if (alive > 0) fxRaf = requestAnimationFrame(step);
    else fctx.clearRect(0, 0, W, H);
  };
  fxRaf = requestAnimationFrame(step);
}

/* ============================================================
   Save card as PNG (canvas, no libraries)
   ============================================================ */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function buildCardCanvas() {
  const W = 1080, H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const D = '"Bricolage Grotesque", "Segoe UI", Arial, sans-serif';
  const S = '"Instrument Serif", Georgia, serif';
  const HN = '"Caveat", "Segoe Script", cursive';
  const INK = "#141110";
  const CORAL = "#DE3A1C";

  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load('800 80px "Bricolage Grotesque"'),
        document.fonts.load('600 26px "Bricolage Grotesque"'),
        document.fonts.load('500 25px "Bricolage Grotesque"'),
        document.fonts.load('italic 400 72px "Instrument Serif"'),
        document.fonts.load('700 54px "Caveat"')
      ]);
    }
  } catch (err) { /* fall back to system fonts */ }

  // Backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#221845");
  bg.addColorStop(0.5, "#0e0b16");
  bg.addColorStop(1, "#08070c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  let rg = ctx.createRadialGradient(120, 70, 0, 120, 70, 640);
  rg.addColorStop(0, "rgba(140,100,255,.55)");
  rg.addColorStop(1, "rgba(140,100,255,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  rg = ctx.createRadialGradient(980, 1290, 0, 980, 1290, 520);
  rg.addColorStop(0, "rgba(216,255,62,.3)");
  rg.addColorStop(1, "rgba(216,255,62,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // Confetti dots outside the card
  const dots = ["#D8FF3E", "#FF4D2E", "#FFC53D", "#FF7FB6", "#C9B8FF"];
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = dots[i % dots.length];
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    const onTop = i % 4 === 0;
    const x = 36 + ((i * 197) % (W - 72));
    const y = onTop ? 34 + (i % 3) * 18 : 1272 + (i % 3) * 14;
    ctx.arc(x, y, 5 + (i % 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#D8FF3E";
  ctx.font = "44px " + D;
  ctx.fillText("✦", 1002, 70);
  ctx.fillStyle = "#FF7FB6";
  ctx.fillText("✦", 28, 1300);

  // Card
  ctx.fillStyle = "#D8FF3E";
  roundRect(ctx, 86, 96, 930, 1160, 44);
  ctx.fill();
  ctx.fillStyle = "#F6F0E4";
  roundRect(ctx, 70, 80, 930, 1160, 44);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  roundRect(ctx, 70, 80, 930, 1160, 44);
  ctx.stroke();

  const L = 120, R = 950;

  // Header
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "800 82px " + D;
  ctx.fillText((WRAPPED_CONFIG.recipient || "SHRITI").toUpperCase(), L, 196);

  ctx.fillStyle = CORAL;
  ctx.font = "italic 400 74px " + S;
  const wrappedTxt = "Wrapped";
  ctx.fillText(wrappedTxt, L, 274);
  const wW = ctx.measureText(wrappedTxt).width;
  ctx.fillStyle = INK;
  ctx.font = "800 60px " + D;
  ctx.fillText(WRAPPED_CONFIG.year || "2026", L + wW + 16, 272);

  // Avatar
  const avSize = 144, avX = 806, avY = 126;
  ctx.save();
  roundRect(ctx, avX, avY, avSize, avSize, 34);
  ctx.clip();
  ctx.fillStyle = "#D8FF3E";
  ctx.fillRect(avX, avY, avSize, avSize);
  if (avatarImg && avatarImg.naturalWidth) {
    const scale = Math.max(avSize / avatarImg.naturalWidth, avSize / avatarImg.naturalHeight);
    const dw = avatarImg.naturalWidth * scale;
    const dh = avatarImg.naturalHeight * scale;
    ctx.drawImage(avatarImg, avX + (avSize - dw) / 2, avY + (avSize - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = INK;
    ctx.font = "800 76px " + D;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((WRAPPED_CONFIG.recipient || "S").charAt(0).toUpperCase(), avX + avSize / 2, avY + avSize / 2 + 4);
  }
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  roundRect(ctx, avX, avY, avSize, avSize, 34);
  ctx.stroke();

  // Tagline
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(20,17,16,.74)";
  ctx.font = "italic 400 31px " + S;
  ctx.fillText("One year. One legend. Zero normal behaviour.", L, 330);

  // Dashed divider
  ctx.save();
  ctx.setLineDash([9, 8]);
  ctx.strokeStyle = "rgba(20,17,16,.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L, 360);
  ctx.lineTo(R, 360);
  ctx.stroke();
  ctx.restore();

  function label(text, y) {
    ctx.fillStyle = CORAL;
    ctx.font = "800 22px " + D;
    ctx.textAlign = "left";
    ctx.fillText(text, L, y);
    return y + 42;
  }

  let y = 404;
  // Stats
  y = label("BY THE NUMBERS", y);
  WRAPPED_CONFIG.stats.slice(0, 3).forEach(s => {
    ctx.fillStyle = INK;
    ctx.font = "800 36px " + D;
    ctx.textAlign = "left";
    ctx.fillText(formatTarget(s), L, y + 24);
    ctx.fillStyle = "#332d27";
    ctx.font = "500 25px " + D;
    const lines = wrapLines(ctx, s.label, 620);
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 330, y + 23 + i * 31));
    y += Math.max(50, lines.length * 31 + 18);
  });

  // Traits
  y += 28;
  y = label("TOP TRAITS", y);
  WRAPPED_CONFIG.traits.slice(-3).forEach(t => {
    ctx.fillStyle = CORAL;
    ctx.font = "800 26px " + D;
    ctx.textAlign = "left";
    ctx.fillText(t.rank, L, y + 24);
    ctx.fillStyle = "#2a2420";
    ctx.font = "600 26px " + D;
    const lines = wrapLines(ctx, t.text, 745);
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 196, y + 24 + i * 33));
    y += Math.max(42, lines.length * 33 + 12);
  });

  // Awards
  y += 28;
  y = label("AWARDS OF THE YEAR", y);
  WRAPPED_CONFIG.awards.slice(0, 3).forEach(a => {
    ctx.fillStyle = INK;
    ctx.font = "700 27px " + D;
    ctx.textAlign = "left";
    ctx.fillText(a.icon + "  " + a.title, L, y + 24);
    y += 39;
  });

  // Footer
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(L, 1150);
  ctx.lineTo(R, 1150);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "800 19px " + D;
  ctx.textAlign = "left";
  ctx.fillText(("SHRITI WRAPPED " + (WRAPPED_CONFIG.year || "2026")).toUpperCase(), L, 1194);
  ctx.fillStyle = "rgba(20,17,16,.55)";
  ctx.font = "700 17px " + D;
  ctx.fillText("MADE BY " + (WRAPPED_CONFIG.creator || "PIYU").toUpperCase(), L, 1222);
  ctx.fillStyle = CORAL;
  ctx.font = "700 58px " + HN;
  ctx.textAlign = "right";
  ctx.fillText("— " + (WRAPPED_CONFIG.creator || "Piyu"), R, 1210);

  return canvas;
}

async function saveCard() {
  const btn = $("#save-png-btn");
  if (btn.disabled) return;
  const oldText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Making your card...";
  try {
    const canvas = await buildCardCanvas();
    const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent);
    if (isIOS) {
      const win = window.open(canvas.toDataURL("image/png"), "_blank");
      if (!win) toast("Allow pop-ups to open and save the card");
      else toast("Long-press the card to save it");
    } else if (canvas.toBlob) {
      await new Promise(resolve => {
        canvas.toBlob(blob => {
          if (!blob) {
            toast("Could not make the card. Try again.");
            resolve();
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "Shriti-Wrapped-2026.png";
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          toast("Card saved. Go show it to someone.");
          resolve();
        }, "image/png");
      });
    } else {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "Shriti-Wrapped-2026.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("Card saved. Go show it to someone.");
    }
    if (!reduceMotion()) launchConfetti();
  } catch (err) {
    console.error("Save card failed:", err);
    toast("Could not save the card. Try again.");
  } finally {
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = oldText;
    }, 500);
  }
}

/* ============================================================
   Events & init
   ============================================================ */
function initEvents() {
  $("#start-btn").addEventListener("click", e => {
    e.stopPropagation();
    goToSlide(1);
  });
  $("#prev-btn").addEventListener("click", e => {
    e.stopPropagation();
    goToSlide(currentSlide - 1);
  });
  $("#next-btn").addEventListener("click", e => {
    e.stopPropagation();
    goToSlide(currentSlide + 1);
  });
  $("#replay-btn").addEventListener("click", e => {
    e.stopPropagation();
    cancelAnimationFrame(playRaf);
    players.forEach(p => p.audio.pause());
    renderPlaying();
    goToSlide(0);
  });
  $("#save-png-btn").addEventListener("click", e => {
    e.stopPropagation();
    saveCard();
  });

  // Story-style tap: left edge goes back, anywhere else goes forward
  $("#stage").addEventListener("click", e => {
    if (e.target.closest("button, a, .interactive, .track")) return;
    if (e.clientX < window.innerWidth * 0.28) goToSlide(currentSlide - 1);
    else goToSlide(currentSlide + 1);
  });

  // Swipe
  let sx = null, sy = 0;
  document.addEventListener("touchstart", e => {
    if (lbOpen || e.touches.length > 1) {
      sx = null;
      return;
    }
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (lbOpen || sx === null) return;
    if (e.target.closest && e.target.closest(".track-bar, .track-play")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
    }
  }, { passive: true });

  // Keyboard
  document.addEventListener("keydown", e => {
    if (lbOpen) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      return;
    }
    const tag = e.target && e.target.tagName;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    }
  });

  // Stop the music when the tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    cancelAnimationFrame(playRaf);
    players.forEach(p => {
      if (!p.audio.paused) p.audio.pause();
    });
    renderPlaying();
  });
}

function init() {
  buildHeroName();
  buildProgress();
  populateStats();
  populateTraits();
  populateCollage();
  populateTracks();
  populateAwards();
  populateMessage();
  populateSummary();
  initLightbox();
  initEvents();
  updateUI();
  // Optional deep link: index.html#3 opens chapter 3
  const m = /^#(\d+)$/.exec(location.hash || "");
  if (m) {
    const idx = Math.min(totalSlides - 1, Math.max(0, parseInt(m[1], 10) - 1));
    if (idx !== currentSlide) goToSlide(idx);
  }
}

init();
