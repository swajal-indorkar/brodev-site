const DATA = window.BRODEV_DATA || { REELS: [], SUBJECTS: [], PYQS: [] };
const REELS = Array.isArray(DATA.REELS) ? DATA.REELS : [];
const SUBJECTS = Array.isArray(DATA.SUBJECTS) ? DATA.SUBJECTS : [];
const PYQS = Array.isArray(DATA.PYQS) ? DATA.PYQS : [];

// SVG icon templates
const ICONS = {
  play: `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`,
  playSm: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  pauseSm: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  volOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9 9 0 0 1 0 13.6"/></svg>`,
  volOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>`,
  notes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-6 6-2.5-2.5L3 19"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`,
  bookmarkFill: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" width="18" height="18" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>`,
};

const SPEEDS = [1, 1.25, 1.5, 2];
const VALID_PYQ_IDS = new Set(PYQS.map((p) => p.id));
const VALID_REEL_IDS = new Set(REELS.map((r) => r.id));
const DESKTOP_MQ = window.matchMedia("(min-width: 981px)");

// Utilities & hardened state helpers
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeUrl(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  if (/^(?:assets|videos)\/[a-zA-Z0-9._/-]+(?:\?[a-zA-Z0-9=&_-]+)?$/.test(s) && !s.includes("..")) {
    return s;
  }
  try {
    const parsed = new URL(s, window.location.href);
    if (parsed.protocol === "https:" && parsed.origin === window.location.origin) {
      return parsed.href;
    }
  } catch {}
  return "";
}

function loadJson(key, fallback, validator = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const val = JSON.parse(raw);
    if (validator && !validator(val)) return fallback;
    return val;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function loadIdSet(key, allowedSet) {
  const arr = loadJson(key, [], Array.isArray);
  return new Set(arr.filter((v) => typeof v === "string" && allowedSet.has(v)));
}

let activeReelId = REELS[0] ? REELS[0].id : "";
let activeSubjFilter = "ALL";
let notesSubjFilter = "ALL";
let searchTerm = "";
let revisedSet = loadIdSet("brodev_revised", VALID_PYQ_IDS);
let savedReels = loadIdSet("brodev_saved_reels", VALID_REEL_IDS);
let autoNext = loadJson("brodev_autonext", true, (v) => typeof v === "boolean");
let isMuted = loadJson("brodev_muted", false, (v) => typeof v === "boolean");
let speedIdx = Math.max(0, SPEEDS.indexOf(loadJson("brodev_speed", 1, (v) => typeof v === "number")));

let overlayOpen = false;
let slideObserver = null;
let toastTimer = null;
let lbItems = [];
let lbIndex = 0;
let lbOpen = false;
let lastOverlayFocus = null;
let lastLightboxFocus = null;

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function setBackgroundInert(isInert) {
  const topHeader = document.querySelector(".masthead");
  const mainShell = document.querySelector(".page-shell");
  if (topHeader) topHeader.inert = isInert;
  if (mainShell) mainShell.inert = isInert;
}

function getFocusable(container) {
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0
  );
}

function trapFocus(event, container) {
  if (event.key !== "Tab") return;
  const focusable = getFocusable(container);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function saveRevised() {
  revisedSet = new Set([...revisedSet].filter((id) => VALID_PYQ_IDS.has(id)));
  saveStorage("brodev_revised", [...revisedSet]);
  const total = PYQS.length;
  const done = revisedSet.size;
  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById("stat-done").textContent = `${done}/${total}`;
  document.getElementById("stat-pct").textContent = `${pct}%`;
  document.getElementById("stat-bar-fill").style.width = `${pct}%`;
}

function saveBookmarks() {
  savedReels = new Set([...savedReels].filter((id) => VALID_REEL_IDS.has(id)));
  saveStorage("brodev_saved_reels", [...savedReels]);
  renderQueue();
  syncOverlayControls();
}

function setActiveNav(key) {
  document.querySelectorAll(".bottom-nav .bn-item").forEach((b) => {
    const active = b.dataset.nav === key;
    b.classList.toggle("active", active);
    if (active) b.setAttribute("aria-current", "location");
    else b.removeAttribute("aria-current");
  });
  document.querySelectorAll(".top-nav a[data-nav]").forEach((a) => {
    const active = a.dataset.nav === key;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}

function currentSpeed() {
  return SPEEDS[speedIdx] || 1;
}

function subjPillClass(subj) {
  if (subj === "OS") return "pill-os";
  if (subj === "AI") return "pill-ai";
  return "pill-qc";
}

function matchesSearch(item, q) {
  if (!q) return true;
  return (
    item.q.toLowerCase().includes(q) ||
    item.noteTitle.toLowerCase().includes(q) ||
    item.noteCaption.toLowerCase().includes(q) ||
    item.subj.toLowerCase().includes(q) ||
    item.unit.toLowerCase().includes(q) ||
    item.points.some((p) => p.toLowerCase().includes(q))
  );
}

// ---------------- Subjects ----------------
function renderSubjects() {
  const grid = document.getElementById("subject-grid");
  grid.innerHTML = SUBJECTS.map((s) => {
    const count = s.key === "ALL" ? PYQS.length : PYQS.filter((p) => p.subj === s.key).length;
    const foot = s.soon ? "Upcoming syllabus" : `${count} Short Note Pics · ${count} PYQs →`;
    return `
      <button type="button" class="subj-card" data-jump="${escapeHtml(s.key)}">
        <div class="subj-top">
          <span class="subj-code">${escapeHtml(s.code)}</span>
          <span class="subj-status ${s.soon ? "soon" : ""}">${escapeHtml(s.status)}</span>
        </div>
        <div class="subj-name">${escapeHtml(s.name)}</div>
        <div class="subj-desc">${escapeHtml(s.desc)}</div>
        <div class="subj-foot">${escapeHtml(foot)}</div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".subj-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.jump;
      setNotesFilter(k);
      setPyqFilter(k);
      setActiveNav("notes");
      document.getElementById("notes").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setNotesFilter(k) {
  notesSubjFilter = k;
  document.querySelectorAll("#notes-filters .filter-btn").forEach((b) => {
    const active = b.dataset.subj === k;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  renderNotesGallery();
}

function setPyqFilter(k) {
  activeSubjFilter = k;
  document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => {
    const active = b.dataset.subj === k;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  renderPyqs();
}

// ---------------- Mobile Reels Preview Rail ----------------
function renderMobileReelsRail() {
  const rail = document.getElementById("mobile-reels-rail");
  if (!rail) return;
  rail.innerHTML = REELS.map(
    (r) => `
      <button type="button" class="mr-card" data-open-reel-id="${escapeHtml(r.id)}">
        <img src="${escapeHtml(safeUrl(r.poster))}" alt="${escapeHtml(r.title)}" loading="lazy" decoding="async" width="156" height="277" />
        <span class="mr-dur">${escapeHtml(r.duration)}</span>
        <span class="mr-play-badge" aria-hidden="true">${ICONS.playSm}</span>
        <div class="mr-meta">
          <div class="mr-part">${escapeHtml(r.shortLabel)} · ${escapeHtml(r.fpsLabel || "60 FPS")}</div>
          <div class="mr-title">${escapeHtml(r.title)}</div>
        </div>
      </button>
    `
  ).join("");

  rail.querySelectorAll("[data-open-reel-id]").forEach((btn) => {
    btn.addEventListener("click", () => openReelsOverlay(btn.dataset.openReelId));
  });
}

// ---------------- Sidebar Desktop Player ----------------
const sbFrame = document.getElementById("sb-player-frame");
const sbVideo = document.getElementById("reel-player");
const sbPlayBtn = document.getElementById("sb-play-btn");
const sbTapLayer = document.getElementById("sb-tap-layer");
const sbCenterInd = document.getElementById("sb-center-indicator");
const sbMuteBtn = document.getElementById("sb-mute-btn");
const sbSpeedBtn = document.getElementById("sb-speed-btn");
const sbTime = document.getElementById("sb-time");
const sbProgressWrap = document.getElementById("sb-progress-wrap");
const sbProgressFill = document.getElementById("sb-progress-fill");
const sbLoading = document.getElementById("sb-loading");
const sbError = document.getElementById("sb-error");
const sbRetryBtn = document.getElementById("sb-retry-btn");

function updateSidebarPlayUI() {
  const playing = !sbVideo.paused && !sbVideo.ended;
  sbFrame.classList.toggle("playing", playing);
  sbPlayBtn.innerHTML = playing ? ICONS.pauseSm : ICONS.playSm;
  sbPlayBtn.setAttribute("aria-label", playing ? "Pause reel" : "Play reel");
  sbCenterInd.innerHTML = playing ? ICONS.pause : ICONS.play;
}

function updateSidebarMuteUI() {
  sbVideo.muted = isMuted;
  sbMuteBtn.innerHTML = isMuted ? ICONS.volOff : ICONS.volOn;
  sbMuteBtn.setAttribute("aria-label", isMuted ? "Unmute reel" : "Mute reel");
}

function updateSidebarSpeedUI() {
  const sp = currentSpeed();
  sbVideo.playbackRate = sp;
  sbSpeedBtn.textContent = `${sp}×`;
}

function ensureSidebarVideoLoaded(reel) {
  const src = safeUrl(reel.src);
  if (src && sbVideo.getAttribute("src") !== src) {
    sbVideo.preload = "metadata";
    sbVideo.src = src;
    sbVideo.load();
  }
}

function selectReel(id, autoplay = false) {
  const idx = REELS.findIndex((x) => x.id === id);
  if (idx === -1) return;
  const r = REELS[idx];
  activeReelId = id;

  sbError.hidden = true;
  sbLoading.hidden = !autoplay;
  sbVideo.poster = safeUrl(r.poster);

  if (autoplay || DESKTOP_MQ.matches) {
    ensureSidebarVideoLoaded(r);
  } else {
    sbVideo.removeAttribute("src");
    sbVideo.preload = "none";
  }

  sbVideo.playbackRate = currentSpeed();
  sbVideo.muted = isMuted;
  sbProgressFill.style.width = "0%";
  sbProgressWrap.setAttribute("aria-valuenow", "0");
  sbTime.textContent = `0:00 / ${r.duration}`;

  if (autoplay) {
    sbVideo.play().catch(() => {
      sbVideo.muted = true;
      sbVideo.play().catch(() => {});
    });
  }

  document.getElementById("sidebar-index-tag").textContent = `${idx + 1}/${REELS.length}`;
  document.getElementById("np-badge").textContent = r.badge;
  document.getElementById("np-dur").textContent = r.duration;
  document.getElementById("np-title").textContent = r.title;
  document.getElementById("np-note").textContent = r.note;

  const linksWrap = document.getElementById("np-note-links");
  linksWrap.innerHTML = (r.relatedNotes || [])
    .map((nid) => {
      const note = PYQS.find((p) => p.id === nid);
      if (!note) return "";
      return `<button type="button" class="np-note-chip" data-open-note="${escapeHtml(nid)}">📷 ${escapeHtml(nid.toUpperCase())} Note</button>`;
    })
    .join("");
  linksWrap.querySelectorAll("[data-open-note]").forEach((b) => {
    b.addEventListener("click", () => openNoteLightbox(b.dataset.openNote, r.relatedNotes));
  });

  renderQueue();
  updateSidebarPlayUI();
}

function toggleSidebarPlay() {
  const r = REELS.find((x) => x.id === activeReelId);
  if (r) ensureSidebarVideoLoaded(r);
  if (sbVideo.paused || sbVideo.ended) {
    sbVideo.play().catch(() => {
      sbVideo.muted = true;
      isMuted = true;
      saveStorage("brodev_muted", isMuted);
      updateSidebarMuteUI();
      sbVideo.play().catch(() => {});
    });
  } else {
    sbVideo.pause();
  }
}

function renderQueue() {
  const qEl = document.getElementById("reel-queue");
  const hint = document.getElementById("queue-hint");
  if (hint) hint.textContent = autoNext ? "Auto-play next" : "Loop current";
  qEl.innerHTML = REELS.map(
    (r, idx) => `
      <button type="button" class="queue-item ${r.id === activeReelId ? "active" : ""}" data-reel="${escapeHtml(r.id)}">
        <img src="${escapeHtml(safeUrl(r.poster))}" alt="${escapeHtml(r.title)}" class="q-thumb" loading="lazy" decoding="async" width="36" height="50" />
        <div class="q-info">
          <div class="q-part">
            <span>${escapeHtml(r.shortLabel || `PART 0${idx + 1}`)} · ${escapeHtml(r.fpsLabel || "60 FPS")}</span>
            ${savedReels.has(r.id) ? '<span title="Saved">★</span>' : ""}
          </div>
          <div class="q-title">${escapeHtml(r.title)}</div>
        </div>
        <span class="q-dur">${escapeHtml(r.duration)}</span>
      </button>
    `
  ).join("");

  qEl.querySelectorAll(".queue-item").forEach((btn) => {
    btn.addEventListener("click", () => selectReel(btn.dataset.reel, true));
  });
}

function bindProgressScrub(wrapEl, getVideo, onSeek) {
  let dragging = false;
  const seekAt = (clientX) => {
    const v = getVideo();
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const rect = wrapEl.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    v.currentTime = ratio * v.duration;
    if (onSeek) onSeek(ratio * 100);
  };
  wrapEl.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    dragging = true;
    wrapEl.setPointerCapture?.(e.pointerId);
    seekAt(e.clientX);
  });
  wrapEl.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    e.stopPropagation();
    seekAt(e.clientX);
  });
  wrapEl.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    e.stopPropagation();
  });
  wrapEl.addEventListener("pointercancel", () => {
    dragging = false;
  });
  wrapEl.addEventListener("keydown", (e) => {
    const v = getVideo();
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      v.currentTime = Math.min(v.duration, v.currentTime + 5);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      v.currentTime = Math.max(0, v.currentTime - 5);
    } else if (e.key === "Home") {
      e.preventDefault();
      v.currentTime = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      v.currentTime = v.duration;
    }
  });
}

sbTapLayer.addEventListener("click", toggleSidebarPlay);
sbPlayBtn.addEventListener("click", toggleSidebarPlay);
sbMuteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  saveStorage("brodev_muted", isMuted);
  updateSidebarMuteUI();
  syncOverlayControls();
});
sbSpeedBtn.addEventListener("click", () => {
  cycleSpeed();
});
sbRetryBtn.addEventListener("click", () => {
  sbError.hidden = true;
  sbLoading.hidden = false;
  const r = REELS.find((x) => x.id === activeReelId);
  if (r) ensureSidebarVideoLoaded(r);
  sbVideo.play().catch(() => {});
});
bindProgressScrub(
  sbProgressWrap,
  () => sbVideo,
  (pct) => {
    sbProgressFill.style.width = `${pct}%`;
    sbProgressWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
  }
);

sbVideo.addEventListener("play", updateSidebarPlayUI);
sbVideo.addEventListener("pause", updateSidebarPlayUI);
sbVideo.addEventListener("waiting", () => { sbLoading.hidden = false; });
sbVideo.addEventListener("canplay", () => { sbLoading.hidden = true; });
sbVideo.addEventListener("playing", () => { sbLoading.hidden = true; sbError.hidden = true; });
sbVideo.addEventListener("error", () => {
  if (!sbVideo.getAttribute("src")) return;
  sbLoading.hidden = true;
  sbError.hidden = false;
});
sbVideo.addEventListener("timeupdate", () => {
  const dur = sbVideo.duration;
  const r = REELS.find((x) => x.id === activeReelId);
  if (Number.isFinite(dur) && dur > 0) {
    const pct = (sbVideo.currentTime / dur) * 100;
    sbProgressFill.style.width = `${pct}%`;
    sbProgressWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
    sbTime.textContent = `${formatTime(sbVideo.currentTime)} / ${formatTime(dur)}`;
  } else if (r) {
    sbTime.textContent = `0:00 / ${r.duration}`;
  }
});
sbVideo.addEventListener("ended", () => {
  if (autoNext) {
    const idx = REELS.findIndex((x) => x.id === activeReelId);
    const next = REELS[(idx + 1) % REELS.length];
    selectReel(next.id, true);
  } else {
    sbVideo.currentTime = 0;
    sbVideo.play().catch(() => {});
  }
});

DESKTOP_MQ.addEventListener?.("change", (e) => {
  if (e.matches && !overlayOpen) {
    const r = REELS.find((x) => x.id === activeReelId);
    if (r) ensureSidebarVideoLoaded(r);
  }
});

function cycleSpeed() {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  const sp = currentSpeed();
  saveStorage("brodev_speed", sp);
  updateSidebarSpeedUI();
  document.querySelectorAll("#ro-feed video").forEach((v) => {
    v.playbackRate = sp;
  });
  syncOverlayControls();
  showToast(`Playback speed: ${sp}×`);
}

// ---------------- Fullscreen Reels Theater ----------------
function updateOverlayPreload(activeIdx) {
  document.querySelectorAll("#ro-feed .ro-slide").forEach((slide) => {
    const idx = Number(slide.dataset.idx);
    const v = slide.querySelector("video");
    if (!v) return;
    const dist = Math.abs(idx - activeIdx);
    const desired = dist === 0 ? "auto" : dist === 1 ? "metadata" : "none";
    if (v.preload !== desired) v.preload = desired;
  });
}

function renderReelsOverlay() {
  const feed = document.getElementById("ro-feed");
  const dots = document.getElementById("ro-dots");

  dots.innerHTML = REELS.map(
    (r, i) => `<span class="ro-dot ${r.id === activeReelId ? "active" : ""}" data-dot-idx="${i}"></span>`
  ).join("");

  feed.innerHTML = REELS.map(
    (r, idx) => `
      <div class="ro-slide" data-slide="${escapeHtml(r.id)}" data-idx="${idx}">
        <div class="ro-stage">
          <div class="ro-card paused" data-card="${escapeHtml(r.id)}">
            <video
              playsinline
              webkit-playsinline
              preload="none"
              poster="${escapeHtml(safeUrl(r.poster))}"
              src="${escapeHtml(safeUrl(r.src))}"
              data-video="${escapeHtml(r.id)}"
            ></video>

            <button type="button" class="ro-tap-area" data-tap="${escapeHtml(r.id)}" aria-label="Play or pause ${escapeHtml(r.title)}"></button>

            <div class="ro-play-burst" aria-hidden="true">${ICONS.play}</div>

            <div class="ro-loading" hidden aria-hidden="true"><span class="spinner"></span></div>

            <div class="ro-error" hidden>
              <span>Couldn't load this reel</span>
              <button type="button" data-retry="${escapeHtml(r.id)}">Retry</button>
            </div>

            <div class="ro-scrub-bar" data-scrub="${escapeHtml(r.id)}" role="slider" aria-label="Seek reel progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
              <div class="ro-scrub-track">
                <div class="ro-scrub-fill" data-fill="${escapeHtml(r.id)}"></div>
              </div>
            </div>
          </div>

          <div class="ro-rail" aria-label="Reel actions">
            <button type="button" class="ro-act-btn" data-act="mute" aria-label="Toggle sound">
              <span class="ro-act-ico">${isMuted ? ICONS.volOff : ICONS.volOn}</span>
              <span>${isMuted ? "Muted" : "Sound"}</span>
            </button>
            <button type="button" class="ro-act-btn speed-btn" data-act="speed" aria-label="Playback speed">
              <span class="ro-act-ico mono">${currentSpeed()}×</span>
              <span>Speed</span>
            </button>
            <button type="button" class="ro-act-btn" data-act="notes" data-from-reel="${escapeHtml(r.id)}" aria-label="Open short notes for this reel">
              <span class="ro-act-ico">${ICONS.notes}</span>
              <span>Notes</span>
            </button>
            <button type="button" class="ro-act-btn ${savedReels.has(r.id) ? "active" : ""}" data-act="save" data-reel-id="${escapeHtml(r.id)}" aria-label="Save reel" aria-pressed="${savedReels.has(r.id)}">
              <span class="ro-act-ico">${savedReels.has(r.id) ? ICONS.bookmarkFill : ICONS.bookmark}</span>
              <span>${savedReels.has(r.id) ? "Saved" : "Save"}</span>
            </button>
            <button type="button" class="ro-act-btn" data-act="share" data-reel-id="${escapeHtml(r.id)}" aria-label="Share reel link">
              <span class="ro-act-ico">${ICONS.share}</span>
              <span>Share</span>
            </button>
          </div>

          <div class="ro-meta">
            <div class="ro-meta-chips">
              <span class="ro-pill">${escapeHtml(r.badge)}</span>
              <span class="ro-time-badge" data-time="${escapeHtml(r.id)}">0:00 / ${escapeHtml(r.duration)}</span>
            </div>
            <div class="ro-title">${escapeHtml(r.title)}</div>
            <div class="ro-note">${escapeHtml(r.note)}</div>
            <div class="ro-note-links">
              ${(r.relatedNotes || [])
                .map(
                  (nid) =>
                    `<button type="button" class="ro-note-chip" data-reel-note="${escapeHtml(nid)}" data-from-reel="${escapeHtml(r.id)}">📷 ${escapeHtml(nid.toUpperCase())} Short Note</button>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `
  ).join("");

  feed.querySelectorAll(".ro-slide").forEach((slide) => {
    const id = slide.dataset.slide;
    const v = slide.querySelector("video");
    const card = slide.querySelector(".ro-card");
    const burst = slide.querySelector(".ro-play-burst");
    const loading = slide.querySelector(".ro-loading");
    const errorBox = slide.querySelector(".ro-error");
    const fill = slide.querySelector(`[data-fill="${id}"]`);
    const timeEl = slide.querySelector(`[data-time="${id}"]`);
    const scrub = slide.querySelector(`[data-scrub="${id}"]`);
    const r = REELS.find((x) => x.id === id);

    let burstTimer = null;
    const flashBurst = (iconHtml) => {
      burst.innerHTML = iconHtml;
      card.classList.add("show-burst");
      clearTimeout(burstTimer);
      burstTimer = setTimeout(() => card.classList.remove("show-burst"), 520);
    };

    const togglePlay = () => {
      if (v.paused || v.ended) {
        v.muted = isMuted;
        v.play()
          .then(() => {
            document.getElementById("ro-unmute-toast").hidden = !v.muted;
          })
          .catch(() => {
            v.muted = true;
            document.getElementById("ro-unmute-toast").hidden = false;
            v.play().catch(() => {});
          });
        flashBurst(ICONS.play);
      } else {
        v.pause();
        flashBurst(ICONS.pause);
      }
    };

    slide.querySelector(`[data-tap="${id}"]`).addEventListener("click", togglePlay);
    slide.querySelector(`[data-retry="${id}"]`).addEventListener("click", () => {
      errorBox.hidden = true;
      loading.hidden = false;
      v.load();
      v.play().catch(() => {});
    });

    bindProgressScrub(
      scrub,
      () => v,
      (pct) => {
        fill.style.width = `${pct}%`;
        scrub.setAttribute("aria-valuenow", String(Math.round(pct)));
      }
    );

    v.addEventListener("play", () => card.classList.remove("paused"));
    v.addEventListener("pause", () => card.classList.add("paused"));
    v.addEventListener("waiting", () => { loading.hidden = false; });
    v.addEventListener("canplay", () => { loading.hidden = true; });
    v.addEventListener("playing", () => { loading.hidden = true; errorBox.hidden = true; });
    v.addEventListener("error", () => { loading.hidden = true; errorBox.hidden = false; });
    v.addEventListener("timeupdate", () => {
      if (Number.isFinite(v.duration) && v.duration > 0) {
        const pct = (v.currentTime / v.duration) * 100;
        fill.style.width = `${pct}%`;
        scrub.setAttribute("aria-valuenow", String(Math.round(pct)));
        timeEl.textContent = `${formatTime(v.currentTime)} / ${formatTime(v.duration)}`;
      } else if (r) {
        timeEl.textContent = `0:00 / ${r.duration}`;
      }
    });
    v.addEventListener("ended", () => {
      if (autoNext) {
        const idx = REELS.findIndex((x) => x.id === id);
        if (idx < REELS.length - 1) {
          goToReelIndex(idx + 1);
          return;
        }
      }
      v.currentTime = 0;
      v.play().catch(() => {});
    });
  });

  feed.querySelectorAll("[data-reel-note]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const reel = REELS.find((x) => x.id === btn.dataset.fromReel);
      pauseAllOverlayVideos();
      openNoteLightbox(btn.dataset.reelNote, reel ? reel.relatedNotes : null);
    });
  });

  feed.querySelectorAll(".ro-act-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === "mute") {
        toggleOverlayMute();
      } else if (act === "speed") {
        cycleSpeed();
      } else if (act === "notes") {
        const reel = REELS.find((x) => x.id === btn.dataset.fromReel);
        if (reel && reel.relatedNotes.length) {
          pauseAllOverlayVideos();
          openNoteLightbox(reel.relatedNotes[0], reel.relatedNotes);
        }
      } else if (act === "save") {
        const id = btn.dataset.reelId;
        if (savedReels.has(id)) {
          savedReels.delete(id);
          showToast("Removed from saved reels");
        } else {
          savedReels.add(id);
          showToast("Reel saved!");
        }
        saveBookmarks();
      } else if (act === "share") {
        const reelId = encodeURIComponent(btn.dataset.reelId);
        const reel = REELS.find((x) => x.id === btn.dataset.reelId);
        shareLink(`${window.location.origin}${window.location.pathname}?reel=${reelId}`, reel ? reel.title : "bro.dev Reel");
      }
    });
  });
}

function pauseAllOverlayVideos() {
  document.querySelectorAll("#ro-feed video").forEach((v) => v.pause());
}

function playOverlaySlide(id) {
  if (!overlayOpen) return;
  activeReelId = id;
  const idx = REELS.findIndex((x) => x.id === id);
  updateOverlayHeader(idx);
  updateOverlayPreload(idx);

  document.querySelectorAll("#ro-feed .ro-slide").forEach((slide) => {
    const v = slide.querySelector("video");
    if (slide.dataset.slide === id) {
      v.playbackRate = currentSpeed();
      v.muted = isMuted;
      v.play()
        .then(() => {
          document.getElementById("ro-unmute-toast").hidden = !v.muted;
        })
        .catch(() => {
          v.muted = true;
          isMuted = true;
          saveStorage("brodev_muted", isMuted);
          syncOverlayControls();
          updateSidebarMuteUI();
          document.getElementById("ro-unmute-toast").hidden = false;
          v.play().catch(() => {});
        });
    } else {
      v.pause();
    }
  });
}

function toggleOverlayMute(forceUnmute = false) {
  isMuted = forceUnmute ? false : !isMuted;
  saveStorage("brodev_muted", isMuted);
  document.querySelectorAll("#ro-feed video").forEach((v) => {
    v.muted = isMuted;
  });
  updateSidebarMuteUI();
  syncOverlayControls();
  document.getElementById("ro-unmute-toast").hidden = true;
  if (overlayOpen) {
    const activeVid = document.querySelector(`#ro-feed video[data-video="${activeReelId}"]`);
    if (activeVid && activeVid.paused) activeVid.play().catch(() => {});
  }
}

function updateOverlayHeader(idx) {
  const safeIdx = Math.max(0, Math.min(REELS.length - 1, idx));
  document.getElementById("ro-counter").textContent = `${String(safeIdx + 1).padStart(2, "0")} / ${String(REELS.length).padStart(2, "0")}`;
  document.getElementById("ro-prev").disabled = safeIdx === 0;
  document.getElementById("ro-next").disabled = safeIdx === REELS.length - 1;
  document.querySelectorAll("#ro-dots .ro-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === safeIdx);
  });
}

function syncOverlayControls() {
  const autoBtn = document.getElementById("ro-auto-btn");
  if (autoBtn) {
    autoBtn.setAttribute("aria-pressed", String(autoNext));
    autoBtn.textContent = `Auto-Next: ${autoNext ? "ON" : "OFF"}`;
  }
  const topMute = document.getElementById("ro-top-mute");
  if (topMute) {
    topMute.textContent = isMuted ? "Muted" : "Sound On";
    topMute.setAttribute("aria-pressed", String(!isMuted));
  }
  document.querySelectorAll('#ro-feed [data-act="mute"]').forEach((btn) => {
    btn.querySelector(".ro-act-ico").innerHTML = isMuted ? ICONS.volOff : ICONS.volOn;
    btn.querySelector("span:last-child").textContent = isMuted ? "Muted" : "Sound";
  });
  document.querySelectorAll('#ro-feed [data-act="speed"]').forEach((btn) => {
    btn.querySelector(".ro-act-ico").textContent = `${currentSpeed()}×`;
  });
  document.querySelectorAll('#ro-feed [data-act="save"]').forEach((btn) => {
    const isSaved = savedReels.has(btn.dataset.reelId);
    btn.classList.toggle("active", isSaved);
    btn.setAttribute("aria-pressed", String(isSaved));
    btn.querySelector(".ro-act-ico").innerHTML = isSaved ? ICONS.bookmarkFill : ICONS.bookmark;
    btn.querySelector("span:last-child").textContent = isSaved ? "Saved" : "Save";
  });
}

function goToReelIndex(idx) {
  const clamped = Math.max(0, Math.min(REELS.length - 1, idx));
  const target = document.querySelector(`#ro-feed [data-slide="${REELS[clamped].id}"]`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function initSlideObserver() {
  if (slideObserver) slideObserver.disconnect();
  const feed = document.getElementById("ro-feed");
  slideObserver = new IntersectionObserver(
    (entries) => {
      if (!overlayOpen || lbOpen) return;
      let best = null;
      for (const entry of entries) {
        if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
          best = entry;
        }
      }
      if (best && best.intersectionRatio >= 0.55) {
        const id = best.target.dataset.slide;
        if (id !== activeReelId || document.querySelector(`#ro-feed video[data-video="${id}"]`)?.paused) {
          playOverlaySlide(id);
        }
      }
    },
    { root: feed, threshold: [0.55, 0.75] }
  );
  feed.querySelectorAll(".ro-slide").forEach((s) => slideObserver.observe(s));
}

function openReelsOverlay(scrollToId = activeReelId) {
  if (!VALID_REEL_IDS.has(scrollToId)) scrollToId = REELS[0]?.id || "";
  if (!scrollToId) return;
  const overlay = document.getElementById("reels-overlay");
  if (!overlayOpen) lastOverlayFocus = document.activeElement;
  sbVideo.pause();
  overlayOpen = true;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("reels-open");
  setBackgroundInert(true);
  setActiveNav("reels");
  syncOverlayControls();

  const target = overlay.querySelector(`[data-slide="${scrollToId}"]`);
  if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  initSlideObserver();
  requestAnimationFrame(() => {
    playOverlaySlide(scrollToId);
    document.getElementById("ro-close")?.focus({ preventScroll: true });
  });
}

function closeReelsOverlay(nextNav = "home") {
  if (!overlayOpen) {
    setActiveNav(nextNav);
    return;
  }
  const overlay = document.getElementById("reels-overlay");
  pauseAllOverlayVideos();
  if (slideObserver) slideObserver.disconnect();
  overlayOpen = false;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.getElementById("ro-unmute-toast").hidden = true;
  document.body.classList.remove("reels-open");
  if (!lbOpen) setBackgroundInert(false);
  selectReel(activeReelId, false);
  setActiveNav(nextNav);
  if (lastOverlayFocus && typeof lastOverlayFocus.focus === "function") {
    lastOverlayFocus.focus({ preventScroll: true });
  }
  lastOverlayFocus = null;
}

// ---------------- Short Notes Gallery ----------------
function renderNotesGallery() {
  const grid = document.getElementById("notes-grid");
  const status = document.getElementById("notes-status");
  const q = searchTerm.trim().toLowerCase();

  const filtered = PYQS.filter((item) => {
    const matchSubj = notesSubjFilter === "ALL" || item.subj === notesSubjFilter;
    return matchSubj && matchesSearch(item, q);
  });

  if (q) {
    status.hidden = false;
    status.textContent = `Showing ${filtered.length} short note${filtered.length === 1 ? "" : "s"} matching "${searchTerm.trim()}"`;
  } else {
    status.hidden = true;
  }

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No short-note pics matched "${escapeHtml(searchTerm)}". Try "Kernel", "PEAS", "BFS", or "Qubit".</div>`;
    return;
  }

  const listIds = filtered.map((x) => x.id);
  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="note-card">
        <button type="button" class="note-thumb-btn" data-zoom-note="${escapeHtml(item.id)}" aria-label="View full short note for ${escapeHtml(item.noteTitle)}">
          <img src="${escapeHtml(safeUrl(item.noteImg))}" alt="${escapeHtml(item.noteTitle)} short note cheat sheet" loading="lazy" decoding="async" width="1200" height="1000" />
          <div class="note-hover-bar">
            <span class="note-zoom-pill">🔍 Zoom Note</span>
          </div>
        </button>
        <div class="note-body">
          <div class="note-meta-row">
            <span class="pill ${subjPillClass(item.subj)}">${escapeHtml(item.subj)} · ${escapeHtml(item.unit)}</span>
            <span class="pill pill-marks">${escapeHtml(item.marks)}</span>
          </div>
          <h3 class="note-title">${escapeHtml(item.noteTitle)}</h3>
          <div class="note-actions">
            <button type="button" class="note-action-link" data-jump-pyq="${escapeHtml(item.id)}">PYQ Answer →</button>
            <a class="note-save-btn" href="${escapeHtml(safeUrl(item.noteImg))}" download="brodev-${escapeHtml(item.id)}-short-note.webp">Save ↓</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-zoom-note]").forEach((btn) => {
    btn.addEventListener("click", () => openNoteLightbox(btn.dataset.zoomNote, listIds));
  });
  grid.querySelectorAll("[data-jump-pyq]").forEach((btn) => {
    btn.addEventListener("click", () => jumpToPyq(btn.dataset.jumpPyq));
  });
}

// ---------------- PYQ Vault ----------------
function renderPyqs(autoExpandId = null) {
  const list = document.getElementById("pyq-list");
  const status = document.getElementById("pyq-status");
  const q = searchTerm.trim().toLowerCase();

  const filtered = PYQS.filter((item) => {
    const matchSubj = activeSubjFilter === "ALL" || item.subj === activeSubjFilter;
    return matchSubj && matchesSearch(item, q);
  });

  if (q) {
    status.hidden = false;
    status.textContent = `Showing ${filtered.length} PYQ${filtered.length === 1 ? "" : "s"} matching "${searchTerm.trim()}"`;
  } else {
    status.hidden = true;
  }

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No PYQs matched "${escapeHtml(searchTerm)}". Try searching "Kernel", "Dual", "BFS", or "Qubit".</div>`;
    return;
  }

  const filteredIds = filtered.map((x) => x.id);
  list.innerHTML = filtered
    .map((item) => {
      const done = revisedSet.has(item.id);
      const isOpen = autoExpandId === item.id;
      return `
        <article class="pyq-card ${done ? "revised" : ""} ${isOpen ? "open" : ""}" id="card-${escapeHtml(item.id)}">
          <div class="pyq-head">
            <button type="button" class="pyq-toggle" data-toggle="${escapeHtml(item.id)}" aria-expanded="${isOpen}" aria-controls="body-${escapeHtml(item.id)}">
              <span class="pyq-meta">
                <span class="pill ${subjPillClass(item.subj)}">${escapeHtml(item.subj)} · ${escapeHtml(item.unit)}</span>
                <span class="pill pill-marks">${escapeHtml(item.marks)}</span>
                <span class="pill pill-pic">📷 Note Pic</span>
                <span class="pill">${escapeHtml(item.year)}</span>
              </span>
              <span class="pyq-q">${escapeHtml(item.q)}</span>
            </button>
            <div class="pyq-actions">
              <button type="button" class="check-btn ${done ? "done" : ""}" data-check="${escapeHtml(item.id)}" aria-pressed="${done}">${done ? "✓ REVISED" : "MARK DONE"}</button>
              <button type="button" class="expand-icon" data-toggle="${escapeHtml(item.id)}" aria-label="${isOpen ? "Collapse" : "Expand"} answer" aria-expanded="${isOpen}" aria-controls="body-${escapeHtml(item.id)}">${isOpen ? "−" : "+"}</button>
            </div>
          </div>
          <div class="pyq-body" id="body-${escapeHtml(item.id)}">
            <div class="pyq-note-box">
              <div class="pyq-note-bar">
                <span class="pyq-note-label">Visual Short Note · ${escapeHtml(item.noteTitle)}</span>
                <div class="pyq-note-btns">
                  <button type="button" class="mini-btn" data-zoom-note="${escapeHtml(item.id)}">🔍 Zoom</button>
                  <a class="mini-btn mini-btn-accent" href="${escapeHtml(safeUrl(item.noteImg))}" download="brodev-${escapeHtml(item.id)}-short-note.webp">Save Pic ↓</a>
                  ${
                    item.reelId
                      ? `<button type="button" class="mini-btn" data-watch-reel="${escapeHtml(item.reelId)}">▶ Watch Reel</button>`
                      : ""
                  }
                </div>
              </div>
              <button type="button" class="pyq-note-img-btn" data-zoom-note="${escapeHtml(item.id)}" aria-label="Zoom short note image">
                <img src="${escapeHtml(safeUrl(item.noteImg))}" alt="${escapeHtml(item.noteTitle)} exam short note" loading="lazy" decoding="async" width="1200" height="1000" />
              </button>
            </div>

            <div class="ans-label">Exam Answer Blueprint</div>
            <ul class="ans-points">
              ${item.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
            </ul>
            <div class="pyq-foot-cues">
              <div class="diagram-cue">Diagram Cue: ${escapeHtml(item.diagram)}</div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  const syncCardOpenState = (card, isOpen) => {
    card.classList.toggle("open", isOpen);
    card.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.setAttribute("aria-expanded", String(isOpen));
    });
    const ico = card.querySelector(".expand-icon");
    if (ico) {
      ico.textContent = isOpen ? "−" : "+";
      ico.setAttribute("aria-label", isOpen ? "Collapse answer" : "Expand answer");
    }
  };

  list.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = document.getElementById(`card-${btn.dataset.toggle}`);
      if (!card) return;
      syncCardOpenState(card, !card.classList.contains("open"));
    });
  });

  list.querySelectorAll("[data-check]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.check;
      if (revisedSet.has(id)) {
        revisedSet.delete(id);
        showToast("Marked as pending");
      } else {
        revisedSet.add(id);
        showToast("Marked as revised ✓");
      }
      saveRevised();
      const openIds = new Set([...list.querySelectorAll(".pyq-card.open")].map((c) => c.id.replace("card-", "")));
      renderPyqs();
      openIds.forEach((oid) => {
        const c = document.getElementById(`card-${oid}`);
        if (c) syncCardOpenState(c, true);
      });
    });
  });

  list.querySelectorAll("[data-zoom-note]").forEach((btn) => {
    btn.addEventListener("click", () => openNoteLightbox(btn.dataset.zoomNote, filteredIds));
  });
  list.querySelectorAll("[data-watch-reel]").forEach((btn) => {
    btn.addEventListener("click", () => openReelsOverlay(btn.dataset.watchReel));
  });
}

function jumpToPyq(id) {
  const item = PYQS.find((x) => x.id === id);
  if (!item) return;
  closeNoteLightbox();
  if (overlayOpen) closeReelsOverlay("pyqs");
  if (activeSubjFilter !== "ALL" && activeSubjFilter !== item.subj) {
    activeSubjFilter = item.subj;
    document.querySelectorAll("#pyq-filters .filter-btn").forEach((b) => {
      const active = b.dataset.subj === activeSubjFilter;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }
  renderPyqs(id);
  setActiveNav("pyqs");
  setTimeout(() => {
    document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 40);
}

// ---------------- Short-Note Fullscreen Lightbox ----------------
const lbEl = document.getElementById("note-lightbox");
const lbImg = document.getElementById("lb-img");
const lbImgWrap = document.getElementById("lb-img-wrap");
const lbZoomBtn = document.getElementById("lb-zoom-btn");
const lbOpenReelBtn = document.getElementById("lb-open-reel-btn");

function setLightboxZoom(zoomed) {
  lbImgWrap.classList.toggle("zoomed", zoomed);
  lbZoomBtn.setAttribute("aria-pressed", String(zoomed));
  lbZoomBtn.textContent = zoomed ? "Fit Screen" : "Zoom";
}

function renderLightboxItem() {
  const id = lbItems[lbIndex];
  const item = PYQS.find((x) => x.id === id);
  if (!item) return;

  setLightboxZoom(false);
  const imgUrl = safeUrl(item.noteImg);
  lbImg.src = imgUrl;
  lbImg.alt = `${item.noteTitle} exam short note`;
  document.getElementById("lb-pill").textContent = `${item.subj} · ${item.unit.toUpperCase()} · ${item.marks}`;
  document.getElementById("lb-title").textContent = item.noteTitle;
  document.getElementById("lb-counter").textContent = `${lbIndex + 1} / ${lbItems.length}`;
  document.getElementById("lb-caption").textContent = item.noteCaption;

  const dl = document.getElementById("lb-download-btn");
  dl.href = imgUrl;
  dl.download = `brodev-${item.id}-short-note.webp`;

  document.getElementById("lb-prev").style.display = lbItems.length > 1 ? "grid" : "none";
  document.getElementById("lb-next").style.display = lbItems.length > 1 ? "grid" : "none";

  if (item.reelId) {
    lbOpenReelBtn.hidden = false;
    lbOpenReelBtn.onclick = () => {
      closeNoteLightbox();
      openReelsOverlay(item.reelId);
    };
  } else {
    lbOpenReelBtn.hidden = true;
  }

  document.getElementById("lb-open-pyq-btn").onclick = () => jumpToPyq(item.id);
}

function openNoteLightbox(id, contextIds = null) {
  lbItems = contextIds && contextIds.length ? [...contextIds] : PYQS.map((p) => p.id);
  const idx = lbItems.indexOf(id);
  lbIndex = idx >= 0 ? idx : 0;
  if (!lbOpen) lastLightboxFocus = document.activeElement;
  lbOpen = true;
  lbEl.classList.add("open");
  lbEl.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  setBackgroundInert(true);
  renderLightboxItem();
  document.getElementById("lb-close")?.focus({ preventScroll: true });
}

function closeNoteLightbox() {
  if (!lbOpen) return;
  lbOpen = false;
  lbEl.classList.remove("open");
  lbEl.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  setLightboxZoom(false);
  if (!overlayOpen) setBackgroundInert(false);
  if (overlayOpen) {
    playOverlaySlide(activeReelId);
  }
  if (lastLightboxFocus && typeof lastLightboxFocus.focus === "function") {
    lastLightboxFocus.focus({ preventScroll: true });
  }
  lastLightboxFocus = null;
}

function stepLightbox(delta) {
  if (lbItems.length <= 1) return;
  lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
  renderLightboxItem();
}

document.getElementById("lb-backdrop").addEventListener("click", closeNoteLightbox);
document.getElementById("lb-close").addEventListener("click", closeNoteLightbox);
document.getElementById("lb-prev").addEventListener("click", () => stepLightbox(-1));
document.getElementById("lb-next").addEventListener("click", () => stepLightbox(1));
lbZoomBtn.addEventListener("click", () => setLightboxZoom(!lbImgWrap.classList.contains("zoomed")));
lbImg.addEventListener("click", () => setLightboxZoom(!lbImgWrap.classList.contains("zoomed")));

function fallbackCopy(url) {
  try {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    showToast(ok ? "Link copied to clipboard!" : "Copy link from address bar");
  } catch {
    showToast("Copy link from address bar");
  }
}

function shareLink(url, title = "bro.dev") {
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(url)
      .then(() => showToast("Link copied to clipboard!"))
      .catch(() => fallbackCopy(url));
  } else {
    fallbackCopy(url);
  }
}

// ---------------- Scroll Spy ----------------
function initScrollSpy() {
  const sections = ["top", "subjects", "notes", "pyqs"].map((id) => document.getElementById(id)).filter(Boolean);
  const navMap = { top: "home", subjects: "subjects", notes: "notes", pyqs: "pyqs" };
  const spy = new IntersectionObserver(
    (entries) => {
      if (overlayOpen || lbOpen) return;
      for (const e of entries) {
        if (e.isIntersecting) {
          setActiveNav(navMap[e.target.id] || "home");
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));
}

// ---------------- Global Keyboard Shortcuts ----------------
document.addEventListener("keydown", (e) => {
  if (lbOpen) {
    trapFocus(e, lbEl);
    if (e.key === "Escape") closeNoteLightbox();
    if (e.key === "ArrowRight") stepLightbox(1);
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key.toLowerCase() === "z") setLightboxZoom(!lbImgWrap.classList.contains("zoomed"));
    return;
  }

  if (overlayOpen) {
    const overlay = document.getElementById("reels-overlay");
    trapFocus(e, overlay);
    const idx = REELS.findIndex((x) => x.id === activeReelId);
    const activeVid = document.querySelector(`#ro-feed video[data-video="${activeReelId}"]`);
    if (e.key === "Escape") {
      closeReelsOverlay("home");
    } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "j") {
      e.preventDefault();
      goToReelIndex(idx + 1);
    } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "k") {
      e.preventDefault();
      goToReelIndex(idx - 1);
    } else if (e.key === " " && !e.target.matches("button, a, [role='slider']")) {
      e.preventDefault();
      if (activeVid) {
        if (activeVid.paused) activeVid.play().catch(() => {});
        else activeVid.pause();
      }
    } else if (e.key.toLowerCase() === "m") {
      toggleOverlayMute();
    } else if (e.key === "ArrowRight" && activeVid && Number.isFinite(activeVid.duration) && !e.target.matches("[role='slider']")) {
      activeVid.currentTime = Math.min(activeVid.duration, activeVid.currentTime + 5);
    } else if (e.key === "ArrowLeft" && activeVid && !e.target.matches("[role='slider']")) {
      activeVid.currentTime = Math.max(0, activeVid.currentTime - 5);
    } else if (e.key.toLowerCase() === "n") {
      const r = REELS[idx];
      if (r && r.relatedNotes.length) {
        pauseAllOverlayVideos();
        openNoteLightbox(r.relatedNotes[0], r.relatedNotes);
      }
    }
    return;
  }

  if (e.target.matches("input, textarea, select")) {
    if (e.key === "Escape") e.target.blur();
    return;
  }

  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    document.getElementById("search-input")?.focus();
  }
});

// ---------------- Wire Controls & Init ----------------
document.getElementById("stat-reels").textContent = REELS.length;
document.getElementById("nav-reels-count").textContent = REELS.length;
document.getElementById("stat-notes").textContent = PYQS.length;
document.getElementById("stat-pyqs").textContent = PYQS.length;

saveRevised();
updateSidebarMuteUI();
updateSidebarSpeedUI();
renderSubjects();
renderMobileReelsRail();
renderReelsOverlay();
selectReel(activeReelId, false);
renderNotesGallery();
renderPyqs();
initScrollSpy();

document.querySelectorAll("[data-open-reels]").forEach((btn) => {
  btn.addEventListener("click", () => openReelsOverlay(activeReelId));
});
document.getElementById("ro-close").addEventListener("click", () => closeReelsOverlay("home"));
document.getElementById("ro-prev").addEventListener("click", () => {
  goToReelIndex(REELS.findIndex((x) => x.id === activeReelId) - 1);
});
document.getElementById("ro-next").addEventListener("click", () => {
  goToReelIndex(REELS.findIndex((x) => x.id === activeReelId) + 1);
});
document.getElementById("ro-auto-btn").addEventListener("click", () => {
  autoNext = !autoNext;
  saveStorage("brodev_autonext", autoNext);
  syncOverlayControls();
  renderQueue();
  showToast(autoNext ? "Auto-Next enabled" : "Loop current reel enabled");
});
document.getElementById("ro-top-mute").addEventListener("click", () => toggleOverlayMute());
document.getElementById("ro-unmute-toast").addEventListener("click", () => toggleOverlayMute(true));

document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", (e) => {
    const key = el.dataset.nav;
    if (key === "reels") {
      e.preventDefault();
      openReelsOverlay(activeReelId);
      return;
    }
    e.preventDefault();
    closeReelsOverlay(key);
    if (key === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(key)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("#notes-filters .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => setNotesFilter(btn.dataset.subj));
});
document.querySelectorAll("#pyq-filters .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => setPyqFilter(btn.dataset.subj));
});

const searchInput = document.getElementById("search-input");
const searchClear = document.getElementById("search-clear");
searchInput.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  searchClear.hidden = !searchTerm.trim();
  renderNotesGallery();
  renderPyqs();
});
searchClear.addEventListener("click", () => {
  searchTerm = "";
  searchInput.value = "";
  searchClear.hidden = true;
  renderNotesGallery();
  renderPyqs();
  searchInput.focus();
});

// Deep links (?reel=os-p2 or ?note=qc-q1)
const params = new URLSearchParams(window.location.search);
const deepReel = params.get("reel");
const deepNote = params.get("note");
if (deepReel && VALID_REEL_IDS.has(deepReel)) {
  openReelsOverlay(deepReel);
} else if (deepNote && VALID_PYQ_IDS.has(deepNote)) {
  openNoteLightbox(deepNote);
}

// Register offline-capable PWA Service Worker (HTTPS / localhost only)
if (
  "serviceWorker" in navigator &&
  (window.location.protocol === "https:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
