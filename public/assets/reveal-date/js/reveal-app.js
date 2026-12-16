/*! Nganten Reveal Date Builder App — 100% Faithful Replica of /reveal-date/buat */
(function (global) {
  "use strict";

  const E = global.NgantenRevealEngine;
  const EX = global.NgantenRevealExporter;
  if (!E) {
    console.error("NgantenRevealEngine not loaded.");
    return;
  }

  const CFG = Object.assign(
    {
      imgBase: "../../assets/reveal-date/img/",
      audioBase: "../../assets/reveal-date/audio/",
      homeUrl: "../",
      landingUrl: "../",
      embedded: false,
      brandName: "Reveal Date",
      brandMark: "B",
      directExport: false,
      loggedIn: false,
      loginUrl: "/login/",
      ajaxUrl: "/wp-admin/admin-ajax.php",
      nonce: "",
      price: 25000,
      paymentMethods: [],
      project: null,
      prefill: null,
      refCode: "",
    },
    global.NGANTEN_REVEAL_CONFIG || {}
  );

  E.setAssetBase(CFG.imgBase, CFG.imgVersion);

  const AUDIO_LIBRARY = [
    { id: "endless-love", judul: "Endless Love - Lionel Richie & Diana Ross", file: "endless-love.mp3" },
    { id: "beautiful-in-white", judul: "Beautiful in White", file: "beautiful-in-white.mp3" },
    { id: "sepanjang-hidup", judul: "Maher Zain - Sepanjang Hidup", file: "sepanjang-hidup.mp3" },
    { id: "instrumental-jawa", judul: "Instrumental Jawa", file: "instrumental-jawa.mp3" },
    { id: "gamelan-jawa", judul: "Gamelan Jawa", file: "gamelan-jawa.mp3" },
    { id: "painted-game-world", judul: "Instrumental Painted Game World", file: "painted-game-world.mp3" },
    { id: "game-music-8bit", judul: "Game Music 8bit", file: "game-music-8bit.mp3" },
  ];

  const STORAGE_KEY = "bingkay_reveal_date_drafts_v1";

  // ── Inline SVG Icons ──
  const ICONS = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    expand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    trash: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    music: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    mute: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    upload: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  };

  // ── Draft Storage Helpers ──
  function loadDrafts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveDrafts(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
    } catch (_) {}
  }

  function upsertDraft(draft) {
    const list = loadDrafts().filter((d) => d.id !== draft.id);
    list.unshift({
      id: draft.id,
      tema: draft.tema,
      info: draft.info,
      teksKustom: draft.teksKustom || {},
      varianTokoh: draft.varianTokoh || "cewek",
      updatedAt: Date.now(),
    });
    saveDrafts(list);
  }

  function deleteDraft(id) {
    saveDrafts(loadDrafts().filter((d) => d.id !== id));
  }

  function relativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Diubah baru saja";
    const m = Math.floor(diffSec / 60);
    if (m < 60) return "Diubah " + m + " menit lalu";
    const h = Math.floor(m / 60);
    if (h < 24) return "Diubah " + h + " jam lalu";
    const d = Math.floor(h / 24);
    return "Diubah " + d + " hari lalu";
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function coupleTitle(info, temaKode) {
    const n1 = (info.nama1 || "").trim();
    const n2 = (info.nama2 || "").trim();
    const mode = E.modeTema ? E.modeTema(temaKode) : "nikah";
    if (mode === "ultah") {
      if (n1 && n2) return n1 + " · " + n2;
      if (n1) return n1;
    } else {
      if (n1 && n2) return n1 + " & " + n2;
      if (n1) return n1;
    }
    const t = E.PETA_TEMA[temaKode];
    return t ? t.nama : "Video Reveal Date";
  }

  function defaultDateStr() {
    const d = new Date(Date.now() + 90 * 86400 * 1000);
    return d.toISOString().slice(0, 10);
  }

  function posterUrl(kode) {
    const baseKode = E.posterKode ? E.posterKode(kode) : kode;
    return E.urlAset("poster/" + baseKode);
  }

  function defaultCoupleThumbUrl(kode) {
    const rel = E.tokohDefaultSrc ? E.tokohDefaultSrc(kode, state.varianTokoh) : kode + "/pasangan";
    return E.urlAset(rel, true);
  }

  function audioUrl(file) {
    return CFG.audioBase.replace(/\/+$/, "") + "/" + file;
  }

  // ── Shared Preview Loader (fast /kecil/ sprites) ──
  const previewLoader = new E.Loader({ kecil: true });

  // ── Application State ──
  const state = {
    view: "pilih", // "pilih" | "sunting"
    kategori: "",
    draftId: "",
    tema: "jawa",
    info: { nama1: "", nama2: "", tanggal: "", tempat: "", kota: "" },
    teksKustom: {}, // { [temaKode]: { pembuka?: string, layers?: { [layerIdx]: string } } }
    teksPanelOpen: false,
    varianTokoh: "cewek", // "cewek" | "cowok" (for birthday themes)
    pasangan: null, // { src, rawSrc, cutoutSrc, lebar, tinggi, bening, hasPlainBg }
    film: null,
    durasi: 24,
    waktu: 0,
    main: true,
    besar: false,
    loadingPct: 1,
    exportOpen: false,
    exporting: false,
    exportPct: 0,
    exportLabel: "",
    exportError: "",
    exportResult: null, // { url, ext, blob }
    exportAbort: null,
    selectedAudio: "none", // "none" | "custom" | track.id
    customAudioFile: null,
    previewAudioEl: null,
    previewAudioId: null,
    projectId: 0,
    paid: !!CFG.directExport,
    namesLocked: false,
    exportWatermark: true,
    checkoutStep: "choose", // "choose" | "pay" | "waiting"
    checkoutMethod: (function () {
      const ms = Array.isArray(CFG.paymentMethods) ? CFG.paymentMethods : [];
      const hasQris = ms.find((m) => m && m.code === "qris");
      return hasQris ? "qris" : (ms[0] && ms[0].code ? ms[0].code : "qris");
    })(),
    checkoutBusy: false,
    checkoutError: "",
    checkoutData: null,
  };

  let rafId = null;
  let lastTick = 0;
  let toastTimer = null;
  let cardHoverStop = null;
  let fontsReady = false;
  let saveTimer = null;
  let saveInFlight = null;
  let saveDirty = false;
  let pollTimer = null;
  let pollActiveId = 0;
  let pollInFlight = false;

  function formatRupiah(n) {
    return "Rp" + Math.round(Number(n || 0)).toLocaleString("id-ID");
  }

  async function saveProjectToServer(immediate) {
    if (!CFG.loggedIn || !CFG.ajaxUrl || !CFG.nonce) return null;
    if (!immediate) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveProjectToServer(true);
      }, 900);
      return null;
    }
    clearTimeout(saveTimer);
    saveTimer = null;
    if (saveInFlight) {
      saveDirty = true;
      await saveInFlight;
      if (saveDirty) {
        saveDirty = false;
        return saveProjectToServer(true);
      }
      return null;
    }
    const body = new FormData();
    body.append("action", "nganten_tenclip_save_project");
    body.append("nonce", CFG.nonce);
    if (state.projectId) body.append("project_id", String(state.projectId));
    body.append("tema", state.tema);
    body.append("nama1", state.info.nama1 || "");
    body.append("nama2", state.info.nama2 || "");
    body.append("tanggal", state.info.tanggal || "");
    body.append("tempat", state.info.tempat || "");
    body.append("kota", state.info.kota || "");
    body.append("varian_tokoh", state.varianTokoh || "cewek");
    body.append("teks_kustom", JSON.stringify(state.teksKustom || {}));
    body.append("audio", state.selectedAudio || "none");
    if (CFG.refCode) body.append("ref", CFG.refCode);
    saveInFlight = (async () => {
      try {
        const res = await fetch(CFG.ajaxUrl, { method: "POST", body, credentials: "same-origin" });
        const json = await res.json();
        if (json && json.success && json.data && json.data.project) {
          const p = json.data.project;
          state.projectId = Number(p.id || 0);
          state.paid = !!p.paid;
          state.namesLocked = !!p.names_locked;
          if (state.paid) {
            state.info.nama1 = p.nama1 || state.info.nama1;
            state.info.nama2 = p.nama2 || state.info.nama2;
          }
          try {
            const u = new URL(global.location.href);
            if (state.projectId && u.searchParams.get("project") !== String(state.projectId)) {
              u.searchParams.set("project", String(state.projectId));
              u.searchParams.delete("resume");
              global.history.replaceState({}, "", u.toString());
            }
          } catch (_) {}
          return p;
        }
      } catch (_) {}
      return null;
    })();
    try {
      return await saveInFlight;
    } finally {
      saveInFlight = null;
    }
  }

  function stopPaymentPolling() {
    pollActiveId = 0;
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
  }

  const root = document.getElementById("nganten-reveal-app");
  if (!root) return;

  // Ensure fonts are loaded once
  E.muatFont(E.daftarFont ? Object.values(E.daftarFont) : []).then(() => {
    fontsReady = true;
    if (state.view === "sunting") renderCurrentFrame();
  });

  // ── Toast helper ──
  function showToast(msg) {
    let el = document.getElementById("rde-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "rde-toast";
      el.className = "rde-kabar";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  // ── Stop playback loop ──
  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function stopPreviewAudio() {
    if (state.previewAudioEl) {
      state.previewAudioEl.pause();
      try {
        state.previewAudioEl.removeAttribute("src");
        state.previewAudioEl.load();
      } catch (_) {}
      state.previewAudioEl = null;
    }
    state.previewAudioId = null;
  }

  function stopCardHover() {
    if (cardHoverStop) {
      cardHoverStop();
      cardHoverStop = null;
    }
  }

  // ── Smart word-splitter for grouped multi-layer scene phrases ──
  function splitPhraseToSlots(phrase, slotCount) {
    const clean = String(phrase || "").trim();
    if (slotCount <= 1) return [clean];
    if (clean.includes("\n")) {
      const lines = clean.split(/\r?\n/).map((s) => s.trim());
      const out = [];
      for (let i = 0; i < slotCount; i++) {
        out.push(i === slotCount - 1 ? lines.slice(i).join(" ").trim() : (lines[i] || ""));
      }
      return out;
    }
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length <= slotCount) {
      const out = [];
      for (let i = 0; i < slotCount; i++) out.push(words[i] || "");
      return out;
    }
    // Distribute words proportionally (e.g., 4 words into 3 slots -> [2, 1, 1] like "We are" / "Getting" / "Married")
    const out = [];
    let pos = 0;
    const extra = words.length % slotCount;
    const base = Math.floor(words.length / slotCount);
    for (let i = 0; i < slotCount; i++) {
      const take = base + (i < extra ? 1 : 0);
      out.push(words.slice(pos, pos + take).join(" "));
      pos += take;
    }
    return out;
  }

  // ── Discover & Apply 3 Clean Grouped Scene Texts (Opening, Ajakan, Save the Date) ──
  function getEditableTexts(temaKode) {
    const baseFilm = E.filmTema(temaKode, state.info, true);
    const items = [];

    const opening = baseFilm.pembuka || (baseFilm.lapisan || []).find((layer) => layer.peran === "pembuka");
    if (opening && typeof opening.teks === "string" && opening.teks.trim()) {
      const timing = opening.masuk || opening;
      const mul = Number(timing.mulai) || 0;
      const lama = Number(timing.lama) || 3;
      items.push({
        key: "pembuka",
        label: "Teks pembuka",
        defaultVal: opening.teks,
        multiline: true,
        fullWidth: true,
        jumpTime: mul + lama * (opening.kode === "bugis-kain" ? 0.09 : 0.45),
      });
    }

    const groups = { kabar: [], simpan: [] };
    (baseFilm.lapisan || []).forEach((l, idx) => {
      if (l.jenis !== "teks" || l.sembunyi || l.peran === "pembuka") return;
      const txt = String(l.teks || "").trim();
      if (!txt || /\{[^}]+\}/.test(txt)) return;
      if (l.adegan === "kabar") groups.kabar.push({ idx, txt, l });
      else if (l.adegan === "simpan") groups.simpan.push({ idx, txt, l });
    });

    if (groups.kabar.length) {
      const first = groups.kabar[0];
      const sceneStart = E.waktuAdegan(baseFilm, "kabar") || 0;
      const enterStart = (first.l.masuk && typeof first.l.masuk.mulai === "number") ? first.l.masuk.mulai : 1.2;
      items.push({
        key: "kabar",
        label: "Teks ajakan",
        defaultVal: groups.kabar.map((g) => g.txt.replace(/\s+/g, " ")).join(" "),
        multiline: false,
        fullWidth: true,
        jumpTime: sceneStart + enterStart + 0.9,
      });
    }

    if (groups.simpan.length) {
      const first = groups.simpan[0];
      const sceneStart = E.waktuAdegan(baseFilm, "simpan") || 0;
      const enterStart = (first.l.masuk && typeof first.l.masuk.mulai === "number") ? first.l.masuk.mulai : 1.2;
      items.push({
        key: "simpan",
        label: "Teks Save the Date",
        defaultVal: groups.simpan.map((g) => g.txt.replace(/\s+/g, " ")).join(" "),
        multiline: false,
        fullWidth: true,
        jumpTime: sceneStart + enterStart + 0.9,
      });
    }

    return items;
  }

  function applyCustomTexts(film, temaKode) {
    const overrides = state.teksKustom && state.teksKustom[temaKode];
    if (!overrides) return;
    const opening = film.pembuka || (film.lapisan || []).find((layer) => layer.peran === "pembuka");
    const hasOpeningOverride = typeof overrides.pembuka === "string" && overrides.pembuka.trim() !== "";
    if (opening && hasOpeningOverride) {
      opening.teks = overrides.pembuka;
    }
    ["kabar", "simpan"].forEach((sceneKey) => {
      const val = overrides[sceneKey];
      if (typeof val !== "string" || val.trim() === "") return;
      const indices = [];
      (film.lapisan || []).forEach((l, idx) => {
        if (l.jenis !== "teks" || l.sembunyi || l.adegan !== sceneKey || l.peran === "pembuka") return;
        const txt = String(l.teks || "").trim();
        if (!txt || /\{[^}]+\}/.test(txt)) return;
        indices.push(idx);
      });
      if (!indices.length) return;
      const parts = splitPhraseToSlots(val, indices.length);
      indices.forEach((layerIdx, i) => {
        film.lapisan[layerIdx].teks = parts[i] || "";
      });
    });
  }

  // ── Build Film & Load Theme Assets ──
  function rebuildFilm(preserveTime) {
    const draftObj = E.rancanganBaru(state.tema, state.info);
    state.film = E.filmDariRancangan(draftObj, {
      contoh: !(state.info.nama1 || state.info.nama2 || state.info.tanggal),
      gambar: state.pasangan,
      varianTokoh: state.varianTokoh,
    });
    applyCustomTexts(state.film, state.tema);
    state.durasi = E.durasi(state.film);
    if (!preserveTime) {
      state.waktu = 0;
    } else if (state.waktu > state.durasi) {
      state.waktu = state.durasi;
    }

    const slider = document.getElementById("rdm-slider");
    if (slider) {
      slider.max = state.durasi.toFixed(2);
      slider.value = state.waktu.toFixed(2);
    }
    updateTimeReadout();
    updateHeaderTitle();

    // Load required sprites for active theme
    const imgs = E.daftarGambar(state.film);
    const loadBox = document.getElementById("rdm-muat");
    const loadBar = document.getElementById("rdm-muat-bar");
    const uncached = imgs.filter((p) => !previewLoader.ambil(p));

    if (uncached.length && loadBox) {
      loadBox.hidden = false;
      if (loadBar) loadBar.style.transform = "scaleX(0.08)";
    } else if (!uncached.length) {
      E.siapkan(state.film, previewLoader);
      renderCurrentFrame();
    }

    previewLoader.muatSemua(imgs, (pct) => {
      state.loadingPct = pct;
      if (loadBar) loadBar.style.transform = "scaleX(" + Math.max(0.08, pct) + ")";
    }).then(() => {
      if (loadBox) loadBox.hidden = true;
      E.siapkan(state.film, previewLoader);
      renderCurrentFrame();
    });
  }

  function renderCurrentFrame() {
    const canvas = document.getElementById("rdm-canvas");
    if (!canvas || !state.film) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    E.gambar(ctx, state.film, state.waktu, previewLoader, {
      skala: canvas.width / E.WIDTH,
    });
    if (!state.paid && EX && EX.drawWatermark) {
      EX.drawWatermark(ctx, canvas.width, canvas.height);
    }
  }

  function updateTimeReadout() {
    const jam = document.getElementById("rdm-jam");
    if (jam) {
      jam.textContent = Math.floor(state.waktu) + " / " + Math.round(state.durasi) + " dtk";
    }
    const slider = document.getElementById("rdm-slider");
    if (slider && document.activeElement !== slider) {
      slider.value = state.waktu.toFixed(2);
    }
  }

  function updateHeaderTitle() {
    const titleEl = document.getElementById("rde-judul-teks");
    if (titleEl) {
      titleEl.textContent = coupleTitle(state.info, state.tema);
    }
  }

  function startLoop() {
    stopLoop();
    if (!state.main || state.view !== "sunting") return;
    lastTick = performance.now();
    function tick(now) {
      if (!state.main || state.view !== "sunting") {
        rafId = null;
        return;
      }
      if (!document.hidden && !state.exportOpen) {
        const dt = Math.min(0.1, (now - lastTick) / 1000);
        state.waktu += dt;
        if (state.waktu >= state.durasi) {
          state.waktu = 0;
        }
        renderCurrentFrame();
        updateTimeReadout();
      }
      lastTick = now;
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function setPlaying(play) {
    state.main = !!play;
    const rdm = document.getElementById("rdm-player");
    const btn = document.getElementById("rdm-toggle-btn");
    if (rdm) rdm.classList.toggle("is-main", state.main);
    if (btn) {
      btn.innerHTML = state.main ? ICONS.pause : ICONS.play;
      btn.setAttribute("aria-label", state.main ? "Jeda video" : "Putar video");
    }
    if (state.main) {
      startLoop();
    } else {
      stopLoop();
      renderCurrentFrame();
    }
  }

  function jumpToTarget(target) {
    if (!state.film) return;
    const t = E.cariWaktu(state.film, target);
    if (typeof t === "number" && !Number.isNaN(t)) {
      state.waktu = Math.min(state.durasi, Math.max(0, t + 1.2));
      updateTimeReadout();
      renderCurrentFrame();
    }
  }

  // ── Open Editor for a Theme or Draft ──
  function openEditor(temaKode, existingDraft) {
    stopCardHover();
    state.view = "sunting";
    state.tema = E.PETA_TEMA[temaKode] ? temaKode : E.TEMA[0].kode;
    if (existingDraft) {
      state.draftId = existingDraft.id;
      state.info = Object.assign({ nama1: "", nama2: "", tanggal: "", tempat: "", kota: "" }, existingDraft.info || {});
      state.teksKustom = existingDraft.teksKustom && typeof existingDraft.teksKustom === "object" ? existingDraft.teksKustom : {};
      state.varianTokoh = existingDraft.varianTokoh === "cowok" ? "cowok" : "cewek";
    } else {
      state.draftId = "rd_" + Date.now().toString(36);
      if (!state.info.tanggal) {
        state.info.tanggal = defaultDateStr();
      }
    }
    state.besar = false;
    state.main = true;
    upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
    renderEditorView();
  }

  // ── Render Screen A: Theme Picker (.rdt) ──
  function renderPickerView() {
    stopLoop();
    stopPreviewAudio();
    stopCardHover();
    document.documentElement.classList.remove("rde-kunci");
    document.body.classList.remove("rde-kunci");

    const drafts = loadDrafts();
    const cats = E.kategoriTema(E.TEMA);
    const filtered = E.TEMA.filter((t) => E.cocokKategori(t.kode, state.kategori));

    let draftsHtml = "";
    if (drafts.length) {
      draftsHtml = `
        <h2>Lanjutkan rancanganmu</h2>
        <div class="rdt__draf">
          ${drafts
            .map((d) => {
              const tObj = E.PETA_TEMA[d.tema] || E.TEMA[0];
              return `
                <div>
                  <div class="rd-poster">
                    <img class="rd-poster__diam" src="${esc(posterUrl(tObj.kode))}" alt="${esc(tObj.nama)}" loading="lazy" />
                  </div>
                  <p>
                    ${esc(coupleTitle(d.info || {}, tObj.kode))}
                    <span>${esc(tObj.nama)} · ${esc(relativeTime(d.updatedAt || Date.now()))}</span>
                  </p>
                  <button type="button" class="rde-tbl rde-tbl--garis" data-resume="${esc(d.id)}">Lanjut</button>
                  <button type="button" class="rdt__buang" data-del="${esc(d.id)}" aria-label="Hapus rancangan">${ICONS.trash}</button>
                </div>
              `;
            })
            .join("")}
        </div>
        <h2>Atau mulai yang baru</h2>
      `;
    }

    const filterSelectHtml = `
      <select id="rdt-kat-select" class="rdt__kat-select" aria-label="Pilih kategori tema">
        <option value="" ${state.kategori === "" ? "selected" : ""}>Semua (${E.TEMA.length})</option>
        ${cats
          .map(
            (c) =>
              `<option value="${esc(c.kode)}" ${state.kategori === c.kode ? "selected" : ""}>${esc(c.nama)} (${c.jumlah})</option>`
          )
          .join("")}
      </select>
    `;

    const gridHtml = `
      <div class="rdt__kisi">
        ${filtered
          .map((t) => {
            const tags = E.tagTema(t.kode);
            return `
              <button type="button" class="rdt__kartu" data-tema="${esc(t.kode)}">
                <span class="rd-poster" data-poster-tema="${esc(t.kode)}">
                  <img class="rd-poster__diam" src="${esc(posterUrl(t.kode))}" alt="${esc(t.nama)}" loading="lazy" />
                  <canvas width="320" height="568" aria-hidden="true"></canvas>
                </span>
                <b>${esc(t.nama)}</b>
                <span class="rdt__tag">${tags.map((g) => `<i>${esc(g)}</i>`).join("")}</span>
                <span>${esc(t.deskripsi || "")}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    const editableTexts = getEditableTexts(state.tema);
    const themeOverrides = (state.teksKustom && state.teksKustom[state.tema]) || {};
    const hasAnyCustomText = Boolean(
      (typeof themeOverrides.pembuka === "string" && themeOverrides.pembuka.trim() !== "") ||
      (typeof themeOverrides.kabar === "string" && themeOverrides.kabar.trim() !== "") ||
      (typeof themeOverrides.simpan === "string" && themeOverrides.simpan.trim() !== "") ||
      (themeOverrides.layers && Object.values(themeOverrides.layers).some((v) => typeof v === "string" && v.trim() !== ""))
    );

    const customTextsHtml = editableTexts.length
      ? `
        <details class="rde-teks-kustom" id="rde-teks-kustom" ${state.teksPanelOpen ? "open" : ""}>
          <summary>
            <div class="rde-teks-kustom__head">
              <b>Ubah teks adegan</b>
              <span>Kustomisasi kata pembuka, ajakan menikah, &amp; Save the Date</span>
            </div>
            <svg class="rde-teks-kustom__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </summary>
          <div class="rde-teks-kustom__isi">
            <div class="rde-teks-kustom__grup">
              ${editableTexts
                .map((item) => {
                  const curVal =
                    typeof themeOverrides[item.key] === "string"
                      ? themeOverrides[item.key]
                      : "";
                  const cls = item.fullWidth ? "rde-isian rde-isian--penuh" : "rde-isian";
                  if (item.multiline) {
                    return `
                      <label class="${cls}">
                        <span>${esc(item.label)}</span>
                        <textarea data-kustom-key="${esc(item.key)}" data-jump="${item.jumpTime.toFixed(2)}" maxlength="60" placeholder="${esc(item.defaultVal)}">${esc(curVal)}</textarea>
                      </label>
                    `;
                  }
                  return `
                    <label class="${cls}">
                      <span>${esc(item.label)}</span>
                      <input type="text" data-kustom-key="${esc(item.key)}" data-jump="${item.jumpTime.toFixed(2)}" maxlength="48" placeholder="${esc(item.defaultVal)}" value="${esc(curVal)}" autocomplete="off" />
                    </label>
                  `;
                })
                .join("")}
            </div>
            <div class="rde-teks-kustom__bawah">
              <span class="rde-ket">Kosongkan kolom untuk memakai teks bawaan tema.</span>
              ${
                hasAnyCustomText
                  ? `<button type="button" class="rde-tautan" id="rde-reset-teks">Reset bawaan</button>`
                  : ""
              }
            </div>
          </div>
        </details>
      `
      : "";

    root.innerHTML = `
      <div class="rdt">
        <header class="rdt__atas">
          <a class="rdt__merek" href="${esc(CFG.homeUrl)}">
            <span class="rdt__logo" aria-hidden="true">${esc(CFG.brandMark)}</span>
            <span>${esc(CFG.brandName)}</span>
          </a>
        </header>
        <main class="rdt__isi">
          <div class="rdt__kepala">
            <h1>Pilih tema</h1>
            ${filterSelectHtml}
          </div>
          <p class="rdt__sub">Sesudah itu tinggal isi nama, tanggal, dan tempat. Temanya masih bisa diganti.</p>
          ${draftsHtml}
          ${gridHtml}
        </main>
      </div>
    `;

    // Bind category dropdown filter
    const katSelect = document.getElementById("rdt-kat-select");
    if (katSelect) {
      katSelect.addEventListener("change", () => {
        state.kategori = katSelect.value || "";
        renderPickerView();
      });
    }

    // Bind theme card clicks + live hover preview
    root.querySelectorAll(".rdt__kartu").forEach((card) => {
      const kode = card.getAttribute("data-tema");
      card.addEventListener("click", () => {
        state.projectId = 0;
        state.paid = false;
        state.namesLocked = false;
        state.checkoutData = null;
        try {
          const u = new URL(global.location.href);
          u.searchParams.delete("project");
          global.history.replaceState({}, "", u.toString());
        } catch (_) {}
        openEditor(kode, null);
      });

      card.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType !== "mouse") return;
        startCardPreview(card, kode);
      });
      card.addEventListener("pointerleave", () => {
        stopCardHover();
      });
    });

    // Bind draft resume/delete
    root.querySelectorAll("[data-resume]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-resume");
        const found = loadDrafts().find((d) => d.id === id);
        if (found) {
          state.projectId = 0;
          state.paid = false;
          state.namesLocked = false;
          state.checkoutData = null;
          openEditor(found.tema, found);
        }
      });
    });
    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        deleteDraft(btn.getAttribute("data-del"));
        renderPickerView();
        showToast("Rancangan dihapus.");
      });
    });
  }

  function startCardPreview(card, kode) {
    stopCardHover();
    const posterEl = card.querySelector(".rd-poster");
    const canvas = card.querySelector("canvas");
    if (!posterEl || !canvas) return;

    let alive = true;
    let loopId = null;
    const film = E.filmTema(kode, state.info, true);
    const dur = E.durasi(film);
    const imgs = E.daftarGambar(film);

    cardHoverStop = () => {
      alive = false;
      if (loopId) cancelAnimationFrame(loopId);
      posterEl.classList.remove("is-siap");
    };

    previewLoader.muatSemua(imgs).then(() => {
      if (!alive) return;
      E.siapkan(film, previewLoader);
      const ctx = canvas.getContext("2d", { alpha: false });
      let t = 0;
      let prev = performance.now();
      posterEl.classList.add("is-siap");

      function tick(now) {
        if (!alive) return;
        t += Math.min(0.08, (now - prev) / 1000);
        if (t >= dur) t = 0;
        prev = now;
        E.gambar(ctx, film, t, previewLoader, { skala: canvas.width / E.WIDTH });
        loopId = requestAnimationFrame(tick);
      }
      loopId = requestAnimationFrame(tick);
    });
  }

  // ── Render Screen B: Video Editor (.rde) ──
  function renderEditorView() {
    stopLoop();
    const mode = E.modeTema ? E.modeTema(state.tema) : "nikah";
    const isUltah = mode === "ultah";
    const isAnniv = mode === "anniversary";

    const fLabels = isUltah
      ? {
          n1: "Nama yang berulang tahun",
          p1: "Alya",
          n2: "Usia / subjudul (opsional)",
          p2: "Sweet 17th",
          tgl: "Tanggal acara",
          tempat: "Sky Lounge Ballroom",
          kota: "Jakarta",
          ket: "Isi nama dan usia/subjudul (misal Sweet 17th atau ke-25). Yang kosong diisi contoh dulu.",
          gambarJudul: "Foto / karakter",
          gambarDefault: "Bawaan tema. Bisa diganti foto atau karakter ulang tahun.",
        }
      : isAnniv
      ? {
          n1: "Nama pertama",
          p1: "Raka",
          n2: "Nama kedua",
          p2: "Nadia",
          tgl: "Tanggal anniversary",
          tempat: "The Glass House",
          kota: "Jakarta",
          ket: "Pakai nama panggilan pasangan. Teks pembuka & ucapan bisa diubah di bawah.",
          gambarJudul: "Gambar pasangan",
          gambarDefault: "Bawaan tema. Bisa diganti foto atau karakter kalian berdua.",
        }
      : {
          n1: "Nama pertama",
          p1: "Laras",
          n2: "Nama kedua",
          p2: "Bagas",
          tgl: "Tanggal acara",
          tempat: "Pendopo Agung",
          kota: "Yogyakarta",
          ket: "Pakai nama panggilan, satu kata paling pas. Yang masih kosong diisi contoh dulu.",
          gambarJudul: "Gambar pasangan",
          gambarDefault: "Bawaan tema. Bisa diganti gambar karakter atau foto kalian.",
        };

    const coupleThumbSrc = state.pasangan
      ? state.pasangan.src
      : defaultCoupleThumbUrl(state.tema);

    const coupleDesc = state.pasangan
      ? state.pasangan.bening
        ? "Gambar pilihanmu (latar dipotong otomatis)."
        : "Foto pilihanmu (tampil dalam bingkai)."
      : fLabels.gambarDefault;

    const editableTexts = getEditableTexts(state.tema);
    const themeOverrides = (state.teksKustom && state.teksKustom[state.tema]) || {};
    const hasAnyCustomText = Boolean(
      (typeof themeOverrides.pembuka === "string" && themeOverrides.pembuka.trim() !== "") ||
      (typeof themeOverrides.kabar === "string" && themeOverrides.kabar.trim() !== "") ||
      (typeof themeOverrides.simpan === "string" && themeOverrides.simpan.trim() !== "") ||
      (themeOverrides.layers && Object.values(themeOverrides.layers).some((v) => typeof v === "string" && v.trim() !== ""))
    );

    const customTextsHtml = editableTexts.length
      ? `
        <details class="rde-teks-kustom" id="rde-teks-kustom" ${state.teksPanelOpen ? "open" : ""}>
          <summary>
            <div class="rde-teks-kustom__head">
              <b>Ubah teks adegan</b>
              <span>Kustomisasi kata pembuka, ajakan menikah, &amp; Save the Date</span>
            </div>
            <svg class="rde-teks-kustom__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </summary>
          <div class="rde-teks-kustom__isi">
            <div class="rde-teks-kustom__grup">
              ${editableTexts
                .map((item) => {
                  const curVal =
                    typeof themeOverrides[item.key] === "string"
                      ? themeOverrides[item.key]
                      : "";
                  const cls = item.fullWidth ? "rde-isian rde-isian--penuh" : "rde-isian";
                  if (item.multiline) {
                    return `
                      <label class="${cls}">
                        <span>${esc(item.label)}</span>
                        <textarea data-kustom-key="${esc(item.key)}" data-jump="${item.jumpTime.toFixed(2)}" maxlength="60" placeholder="${esc(item.defaultVal)}">${esc(curVal)}</textarea>
                      </label>
                    `;
                  }
                  return `
                    <label class="${cls}">
                      <span>${esc(item.label)}</span>
                      <input type="text" data-kustom-key="${esc(item.key)}" data-jump="${item.jumpTime.toFixed(2)}" maxlength="48" placeholder="${esc(item.defaultVal)}" value="${esc(curVal)}" autocomplete="off" />
                    </label>
                  `;
                })
                .join("")}
            </div>
            <div class="rde-teks-kustom__bawah">
              <span class="rde-ket">Kosongkan kolom untuk memakai teks bawaan tema.</span>
              ${
                hasAnyCustomText
                  ? `<button type="button" class="rde-tautan" id="rde-reset-teks">Reset bawaan</button>`
                  : ""
              }
            </div>
          </div>
        </details>
      `
      : "";

    root.innerHTML = `
      <div class="rde">
        <header class="rde-atas">
          <button type="button" class="rde-ikon" id="rde-back-btn" aria-label="Kembali ke pilihan tema">${ICONS.back}</button>
          <div class="rde-atas__judul">
            <b id="rde-judul-teks">${esc(coupleTitle(state.info, state.tema))}</b>
            <span id="rde-status-sub">${CFG.directExport ? "Bingkay AR · MP4 HD 1080×1920" : state.paid ? "Lunas · HD Tanpa Watermark" : "Preview Gratis · Unduh HD " + formatRupiah(CFG.price)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${CFG.loggedIn && !CFG.embedded ? `<a class="rde-tbl rde-tbl--garis" href="${esc(CFG.homeUrl)}" style="height:40px;padding:0 12px;font-size:13px;text-decoration:none;">Dashboard</a>` : ""}
            <button type="button" class="rde-tbl rde-tbl--utama rde-unduh" id="rde-unduh-desktop">
              ${ICONS.download}
              <span>${state.paid ? "Unduh HD" : "Unduh video"}</span>
            </button>
          </div>
        </header>

        <main class="rde-badan">
          <section class="rde-tengah" aria-label="Pratinjau video">
            <div class="rdm ${state.main ? "is-main" : ""}" id="rdm-player">
              <div class="rdm__ruang">
                <div class="rdm__bingkai">
                  <div class="rdm__kanvas-wrap">
                    <canvas id="rdm-canvas" width="540" height="960"></canvas>
                    <button type="button" class="rdm__putar" id="rdm-overlay-play" aria-label="Putar video">${ICONS.play}</button>
                    <button type="button" class="rdm__besar" id="rdm-besar-btn" aria-label="Perbesar pratinjau">${ICONS.expand}</button>
                    <div class="rdm__muat" id="rdm-muat" hidden>
                      <p>Memuat tema...</p>
                      <span><i id="rdm-muat-bar" style="transform:scaleX(0.1)"></i></span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="rdm__kontrol">
                <button type="button" class="rde-ikon" id="rdm-toggle-btn" aria-label="${state.main ? "Jeda video" : "Putar video"}">
                  ${state.main ? ICONS.pause : ICONS.play}
                </button>
                <input type="range" id="rdm-slider" min="0" max="24" step="0.05" value="0" aria-label="Posisi video" />
                <span class="rdm__jam" id="rdm-jam">0 / 24 dtk</span>
              </div>
            </div>
          </section>

          <form class="rde-isi" id="rde-form" novalidate>
            <h1 class="rde-isi__judul">Isi videomu</h1>
            <label class="rde-isian">
              <span>${esc(fLabels.n1)}${state.namesLocked ? " (Terkunci)" : ""}</span>
              <input type="text" name="nama1" id="inp-nama1" maxlength="${E.BATAS.nama1}" placeholder="${esc(fLabels.p1)}" value="${esc(state.info.nama1)}" autocomplete="off" ${state.namesLocked ? "readonly style='background:#f4f4f6;color:#666;cursor:not-allowed;'" : ""} />
            </label>
            <label class="rde-isian">
              <span>${esc(fLabels.n2)}${state.namesLocked ? " (Terkunci)" : ""}</span>
              <input type="text" name="nama2" id="inp-nama2" maxlength="${E.BATAS.nama2}" placeholder="${esc(fLabels.p2)}" value="${esc(state.info.nama2)}" autocomplete="off" ${state.namesLocked ? "readonly style='background:#f4f4f6;color:#666;cursor:not-allowed;'" : ""} />
            </label>
            ${state.namesLocked ? `<p class="rde-ket" style="grid-column:1/-1;margin:0;color:#166534;background:#dcfce7;padding:8px 12px;border-radius:10px;font-size:12.5px;">Nama pasangan dikunci setelah lunas. Tema, tanggal, tempat, foto &amp; lagu tetap bebas diubah sepuasnya.</p>` : ""}
            <label class="rde-isian">
              <span>${esc(fLabels.tgl)}</span>
              <input type="date" name="tanggal" id="inp-tanggal" value="${esc(state.info.tanggal)}" />
            </label>
            <label class="rde-isian">
              <span>Tempat</span>
              <input type="text" name="tempat" id="inp-tempat" maxlength="${E.BATAS.tempat}" placeholder="${esc(fLabels.tempat)}" value="${esc(state.info.tempat)}" autocomplete="off" />
            </label>
            <label class="rde-isian">
              <span>Kota</span>
              <input type="text" name="kota" id="inp-kota" maxlength="${E.BATAS.kota}" placeholder="${esc(fLabels.kota)}" value="${esc(state.info.kota)}" autocomplete="off" />
            </label>
          </form>

          <div class="rde-lain">
            <p class="rde-ket" id="rde-form-ket">${esc(fLabels.ket)}</p>

            ${customTextsHtml}

            <section class="rde-pasangan" aria-label="${esc(fLabels.gambarJudul)}">
              <button type="button" class="rde-pasangan__gambar" id="rde-lihat-pasangan" aria-label="Lihat gambar di video" title="Lihat gambar di video">
                <img id="rde-pasangan-img" src="${esc(coupleThumbSrc)}" alt="${esc(fLabels.gambarJudul)}" />
              </button>
              <div class="rde-pasangan__isi">
                <b>${esc(fLabels.gambarJudul)}</b>
                <p id="rde-pasangan-ket">${esc(coupleDesc)}</p>
                ${
                  isUltah && !state.pasangan
                    ? `<div class="rde-varian" role="group" aria-label="Pilih karakter ulang tahun">
                        <button type="button" class="${state.varianTokoh === "cewek" ? "on" : ""}" aria-pressed="${state.varianTokoh === "cewek"}" data-varian="cewek">Perempuan</button>
                        <button type="button" class="${state.varianTokoh === "cowok" ? "on" : ""}" aria-pressed="${state.varianTokoh === "cowok"}" data-varian="cowok">Laki-laki</button>
                      </div>`
                    : ""
                }
                <div class="rde-pasangan__aksi">
                  <button type="button" class="rde-tbl rde-tbl--garis" id="rde-ganti-gambar" style="height:36px;font-size:13px;padding:0 12px;">Ganti gambar</button>
                  ${
                    state.pasangan && state.pasangan.cutoutSrc && state.pasangan.rawSrc !== state.pasangan.cutoutSrc
                      ? `<button type="button" class="rde-tautan" id="rde-tukar-latar">${state.pasangan.bening ? "Pakai bingkai" : "Potong latar"}</button>`
                      : ""
                  }
                  ${
                    state.pasangan
                      ? `<button type="button" class="rde-tautan" id="rde-reset-gambar">Kembalikan bawaan</button>`
                      : ""
                  }
                </div>
                <input type="file" id="rde-file-gambar" accept="image/*" hidden />
              </div>
            </section>

            <section class="rde-tema" aria-label="Tema">
              <h2>Tema</h2>
              <div class="rde-tema__deret" id="rde-tema-list">
                ${E.TEMA.map(
                  (t) => `
                  <button type="button" class="${t.kode === state.tema ? "on" : ""}" aria-pressed="${t.kode === state.tema}" data-switch-tema="${esc(t.kode)}">
                    <img src="${esc(posterUrl(t.kode))}" alt="${esc(t.nama)}" loading="lazy" />
                    <span>${esc(t.nama)}</span>
                  </button>
                `
                ).join("")}
              </div>
            </section>
          </div>
        </main>

        <footer class="rde-kaki">
          <p id="rde-kaki-status"><b>${state.paid ? "HD 1080×1920" : "Preview Gratis"}</b>${state.paid ? "Video MP4 tanpa watermark" : "Unduh HD tanpa watermark " + formatRupiah(CFG.price)}</p>
          <button type="button" class="rde-tbl rde-tbl--utama" id="rde-unduh-mobile">
            ${ICONS.download}
            <span>${state.paid ? "Unduh HD" : "Unduh video"}</span>
          </button>
        </footer>
      </div>

      <div class="rdb" id="rdb-modal" role="dialog" aria-modal="true" aria-labelledby="rdb-judul" hidden></div>
    `;

    // Back button
    document.getElementById("rde-back-btn").addEventListener("click", () => {
      state.view = "pilih";
      renderPickerView();
    });

    // Player controls
    const togglePlay = () => setPlaying(!state.main);
    document.getElementById("rdm-canvas").addEventListener("click", togglePlay);
    document.getElementById("rdm-overlay-play").addEventListener("click", () => setPlaying(true));
    document.getElementById("rdm-toggle-btn").addEventListener("click", togglePlay);

    const slider = document.getElementById("rdm-slider");
    slider.addEventListener("input", () => {
      state.waktu = parseFloat(slider.value) || 0;
      renderCurrentFrame();
      updateTimeReadout();
    });

    // Fullscreen toggle
    document.getElementById("rdm-besar-btn").addEventListener("click", () => {
      state.besar = !state.besar;
      const rdm = document.getElementById("rdm-player");
      const btn = document.getElementById("rdm-besar-btn");
      if (rdm) rdm.classList.toggle("is-besar", state.besar);
      if (btn) {
        btn.innerHTML = state.besar ? ICONS.close : ICONS.expand;
        btn.setAttribute("aria-label", state.besar ? "Tutup layar penuh" : "Perbesar pratinjau");
      }
      document.documentElement.classList.toggle("rde-kunci", state.besar);
      document.body.classList.toggle("rde-kunci", state.besar);
    });

    // Form inputs
    const fieldTargets = {
      nama1: "nama",
      nama2: "nama",
      tanggal: "tanggal",
      tempat: "tempat",
      kota: "tempat",
    };

    ["nama1", "nama2", "tanggal", "tempat", "kota"].forEach((key) => {
      const inp = document.getElementById("inp-" + key);
      if (!inp) return;
      inp.addEventListener("focus", () => {
        jumpToTarget(fieldTargets[key]);
      });
      inp.addEventListener("input", () => {
        if (state.namesLocked && (key === "nama1" || key === "nama2")) {
          inp.value = state.info[key] || "";
          return;
        }
        inp.classList.remove("is-salah");
        state.info[key] = inp.value;
        upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
        saveProjectToServer(false);
        rebuildFilm(true);
      });
    });

    // Custom scene texts panel
    const teksDetails = document.getElementById("rde-teks-kustom");
    if (teksDetails) {
      teksDetails.addEventListener("toggle", () => {
        state.teksPanelOpen = teksDetails.open;
      });
      teksDetails.querySelectorAll("[data-kustom-key]").forEach((el) => {
        const key = el.getAttribute("data-kustom-key");
        const jumpSec = parseFloat(el.getAttribute("data-jump")) || 0;
        el.addEventListener("focus", () => {
          if (state.film) {
            state.waktu = Math.min(state.durasi, Math.max(0, jumpSec));
            updateTimeReadout();
            renderCurrentFrame();
          }
        });
        el.addEventListener("input", () => {
          if (!state.teksKustom[state.tema]) state.teksKustom[state.tema] = {};
          state.teksKustom[state.tema][key] = el.value;
          upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
          saveProjectToServer(false);
          rebuildFilm(true);
        });
      });
      const resetTeksBtn = document.getElementById("rde-reset-teks");
      if (resetTeksBtn) {
        resetTeksBtn.addEventListener("click", () => {
          delete state.teksKustom[state.tema];
          upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
          saveProjectToServer(false);
          renderEditorView();
          showToast("Teks adegan dikembalikan ke bawaan tema.");
        });
      }
    }

    // Couple / character image controls
    document.getElementById("rde-lihat-pasangan").addEventListener("click", () => {
      jumpToTarget("pasangan");
      setPlaying(false);
    });

    root.querySelectorAll("[data-varian]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute("data-varian") === "cowok" ? "cowok" : "cewek";
        if (v === state.varianTokoh) return;
        state.varianTokoh = v;
        upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom, varianTokoh: state.varianTokoh });
        saveProjectToServer(false);
        renderEditorView();
        jumpToTarget("pasangan");
      });
    });

    const fileInput = document.getElementById("rde-file-gambar");
    document.getElementById("rde-ganti-gambar").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file || !EX) return;
      showToast("Memproses gambar pasangan...");
      try {
        const res = await EX.processCoupleImage(file);
        state.pasangan = res;
        renderEditorView();
        jumpToTarget("pasangan");
        showToast(res.bening ? "Gambar dipasang (latar dipotong otomatis)." : "Foto dipasang dalam bingkai.");
      } catch (err) {
        showToast("Gagal memproses gambar.");
      }
    });

    const tukarBtn = document.getElementById("rde-tukar-latar");
    if (tukarBtn) {
      tukarBtn.addEventListener("click", () => {
        if (!state.pasangan) return;
        state.pasangan.bening = !state.pasangan.bening;
        state.pasangan.src = state.pasangan.bening ? state.pasangan.cutoutSrc : state.pasangan.rawSrc;
        renderEditorView();
        jumpToTarget("pasangan");
      });
    }

    const resetBtn = document.getElementById("rde-reset-gambar");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.pasangan = null;
        renderEditorView();
        jumpToTarget("pasangan");
        showToast("Gambar pasangan dikembalikan ke bawaan tema.");
      });
    }

    // Theme switcher strip
    root.querySelectorAll("[data-switch-tema]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTema = btn.getAttribute("data-switch-tema");
        if (!nextTema || nextTema === state.tema) return;
        state.tema = nextTema;
        upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
        saveProjectToServer(false);
        renderEditorView();
        setPlaying(true);
      });
    });

    // Download buttons
    const onDownloadClick = () => openExportModal();
    document.getElementById("rde-unduh-desktop").addEventListener("click", onDownloadClick);
    document.getElementById("rde-unduh-mobile").addEventListener("click", onDownloadClick);

    // Initialize film and start animation
    rebuildFilm(false);
    startLoop();
  }

  // ── Screen C: Export & Music Modal (.rdb) ──
  function validateBeforeExport() {
    const mode = E.modeTema ? E.modeTema(state.tema) : "nikah";
    const requiredKeys = mode === "ultah" ? ["nama1", "tanggal"] : ["nama1", "nama2", "tanggal"];
    const missing = [];
    requiredKeys.forEach((k) => {
      const inp = document.getElementById("inp-" + k);
      const val = (state.info[k] || "").trim();
      if (!val) {
        missing.push(k);
        if (inp) inp.classList.add("is-salah");
      }
    });
    const ket = document.getElementById("rde-form-ket");
    if (missing.length) {
      if (ket) {
        ket.textContent =
          mode === "ultah"
            ? "Isi nama yang berulang tahun dan tanggal acara dulu sebelum mengunduh."
            : "Isi nama pertama, nama kedua, dan tanggal acara dulu sebelum mengunduh.";
        ket.classList.add("is-salah");
      }
      const firstInp = document.getElementById("inp-" + missing[0]);
      if (firstInp) firstInp.focus();
      showToast("Lengkapi nama dan tanggal acara dulu.");
      return false;
    }
    if (ket) {
      ket.textContent = "Pakai nama panggilan, satu kata paling pas. Yang masih kosong diisi contoh dulu.";
      ket.classList.remove("is-salah");
    }
    return true;
  }

  function openExportModal(initialStep) {
    if (!validateBeforeExport()) return;
    stopPaymentPolling();
    if (state.exportResult && state.exportResult.url) {
      URL.revokeObjectURL(state.exportResult.url);
    }
    state.exportOpen = true;
    state.exportError = "";
    state.exportResult = null;
    state.exporting = false;
    state.exportPct = 0;
    state.checkoutError = "";
    state.checkoutBusy = false;
    state.checkoutStep = !state.paid && initialStep === "pay" ? "pay" : "choose";
    if (CFG.loggedIn) saveProjectToServer(true);
    document.documentElement.classList.add("rde-kunci");
    document.body.classList.add("rde-kunci");
    renderExportModal();
  }

  function closeExportModal() {
    stopPaymentPolling();
    if (state.exportAbort) {
      state.exportAbort.abort();
      state.exportAbort = null;
    }
    stopPreviewAudio();
    if (state.exportResult && state.exportResult.url) {
      URL.revokeObjectURL(state.exportResult.url);
    }
    state.exportOpen = false;
    state.exporting = false;
    state.exportResult = null;
    state.checkoutStep = "choose";
    const modal = document.getElementById("rdb-modal");
    if (modal) modal.hidden = true;
    if (!state.besar) {
      document.documentElement.classList.remove("rde-kunci");
      document.body.classList.remove("rde-kunci");
    }
  }

  async function startCheckoutPayment() {
    if (state.checkoutBusy) return;
    if (!CFG.loggedIn) {
      upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
      global.location.href = CFG.loginUrl;
      return;
    }
    state.checkoutBusy = true;
    state.checkoutError = "";
    renderExportModal();

    const saved = await saveProjectToServer(true);
    if (!state.projectId) {
      state.checkoutBusy = false;
      state.checkoutError = "Gagal menyimpan proyek. Coba muat ulang halaman.";
      renderExportModal();
      return;
    }

    const body = new FormData();
    body.append("action", "nganten_tenclip_checkout");
    body.append("nonce", CFG.nonce);
    body.append("project_id", String(state.projectId));
    body.append("method", state.checkoutMethod || "qris");

    try {
      const res = await fetch(CFG.ajaxUrl, { method: "POST", body, credentials: "same-origin" });
      const json = await res.json();
      state.checkoutBusy = false;
      if (!json || !json.success) {
        state.checkoutError = (json && json.data && json.data.message) || "Gagal membuat pembayaran.";
        renderExportModal();
        return;
      }
      if (json.data.paid) {
        onProjectPaid(json.data.project);
        return;
      }
      state.checkoutData = json.data;
      state.checkoutStep = "waiting";
      renderExportModal();
      startPaymentPolling(json.data.payment_id);
    } catch (_) {
      state.checkoutBusy = false;
      state.checkoutError = "Koneksi bermasalah. Silakan coba lagi.";
      renderExportModal();
    }
  }

  function startPaymentPolling(paymentId) {
    stopPaymentPolling();
    if (!paymentId) return;
    pollActiveId = paymentId;
    const scheduleNext = () => {
      if (pollActiveId !== paymentId) return;
      pollTimer = setTimeout(async () => {
        if (pollActiveId !== paymentId) return;
        if (!document.hidden) {
          await checkPaymentStatus(paymentId, true);
        }
        scheduleNext();
      }, 4500);
    };
    scheduleNext();
  }

  async function checkPaymentStatus(paymentId, silent) {
    if (!paymentId || !CFG.ajaxUrl || !CFG.nonce || pollInFlight) return;
    pollInFlight = true;
    const body = new FormData();
    body.append("action", "nganten_tenclip_payment_status");
    body.append("nonce", CFG.nonce);
    body.append("payment_id", String(paymentId));
    try {
      const res = await fetch(CFG.ajaxUrl, { method: "POST", body, credentials: "same-origin" });
      const json = await res.json();
      if (json && json.success && json.data && json.data.paid) {
        onProjectPaid(json.data.project);
      } else if (json && json.success && json.data && (json.data.status === "expired" || json.data.status === "failed")) {
        stopPaymentPolling();
        state.checkoutError = "Tagihan sudah kedaluwarsa atau gagal. Silakan buat tagihan baru.";
        state.checkoutStep = "pay";
        renderExportModal();
      } else if (!silent) {
        showToast("Pembayaran belum terdeteksi. Coba beberapa detik lagi.");
      }
    } catch (_) {
      if (!silent) showToast("Gagal mengecek status pembayaran. Coba lagi.");
    } finally {
      pollInFlight = false;
    }
  }

  function onProjectPaid(projectData) {
    stopPaymentPolling();
    state.paid = true;
    state.namesLocked = true;
    state.checkoutStep = "choose";
    state.checkoutData = null;
    if (projectData) {
      state.info.nama1 = projectData.nama1 || state.info.nama1;
      state.info.nama2 = projectData.nama2 || state.info.nama2;
    }
    const sub = document.getElementById("rde-status-sub");
    if (sub) sub.textContent = "Lunas · HD Tanpa Watermark";
    const kaki = document.getElementById("rde-kaki-status");
    if (kaki) kaki.innerHTML = "<b>HD 1080×1920</b>Video MP4 tanpa watermark";
    const i1 = document.getElementById("inp-nama1");
    const i2 = document.getElementById("inp-nama2");
    if (i1) { i1.readOnly = true; i1.style.background = "#f4f4f6"; i1.style.color = "#666"; }
    if (i2) { i2.readOnly = true; i2.style.background = "#f4f4f6"; i2.style.color = "#666"; }
    renderCurrentFrame();
    showToast("Pembayaran berhasil! Video HD tanpa watermark kini terbuka.");
    renderExportModal();
  }

  function renderExportModal() {
    const modal = document.getElementById("rdb-modal");
    if (!modal) return;
    modal.hidden = false;

    const previewMedia = state.exportResult
      ? `<video src="${esc(state.exportResult.url)}" controls playsinline autoplay loop></video>`
      : `<canvas id="rdb-preview-canvas" width="360" height="640"></canvas>`;

    let rightBody = "";
    if (state.exporting) {
      rightBody = `
        <h2 id="rdb-judul">Sedang membuat videomu</h2>
        <p class="rdb__teks">Jangan tutup halaman ini selama video ${state.exportWatermark ? "preview watermark" : "HD 1080 × 1920 tanpa watermark"} sedang disusun.</p>
        <div class="rdx__bar"><span id="rdx-bar-fill" style="transform:scaleX(${state.exportPct})"></span></div>
        <p class="rdx__persen" id="rdx-persen">${Math.round(state.exportPct * 100)}%</p>
        <p class="rdb__ket" id="rdx-label">${esc(state.exportLabel || "Menyiapkan...")}</p>
        <button type="button" class="rde-tbl rde-tbl--garis rdb__bayar" id="rdx-cancel-btn">Batalkan</button>
      `;
    } else if (state.exportResult) {
      const fname =
        "reveal-date-" +
        (state.info.nama1 || "video").toLowerCase().replace(/[^a-z0-9]+/g, "") +
        "-" +
        (state.info.nama2 || "").toLowerCase().replace(/[^a-z0-9]+/g, "") +
        (state.exportResult.watermark ? "-preview" : "-hd") +
        "." +
        state.exportResult.ext;
      rightBody = `
        <h2 id="rdb-judul">Videomu siap disimpan</h2>
        <p class="rdb__teks">${state.exportResult.watermark ? "Versi gratis dengan watermark tenClip. Ingin versi bersih 1080 × 1920 tanpa watermark?" : "Format tegak 1080 × 1920 tanpa watermark. Siap dibagikan ke Instagram Story, Reels, TikTok, dan Status WhatsApp."}</p>
        <a class="rde-tbl rde-tbl--utama rdb__bayar" href="${esc(state.exportResult.url)}" download="${esc(fname)}">
          ${ICONS.download}
          <span>Simpan video (.${esc(state.exportResult.ext)})</span>
        </a>
        ${state.exportResult.watermark && !state.paid ? `<button type="button" class="rde-tbl rde-tbl--garis rdb__bayar" id="rdx-unlock-after-btn" style="margin-top:10px;border-color:#be123c;color:#be123c;">Buka HD Tanpa Watermark (${formatRupiah(CFG.price)})</button>` : ""}
        <button type="button" class="rde-tbl rde-tbl--garis rdb__bayar" id="rdx-again-btn" style="margin-top:10px;">Buat ulang dengan lagu lain</button>
      `;
    } else if (!state.paid && state.checkoutStep === "waiting" && state.checkoutData) {
      const cd = state.checkoutData;
      const det = cd.detail || {};
      const qrStr = det.type === "qris" && det.qr_string ? String(det.qr_string) : "";
      const vaNum = det.type === "virtual_account" && det.number
        ? String(det.number)
        : (det.va_number || det.vaNumber || det.account_number || det.accountNumber || det.payment_code || "");
      const vaBank = det.channel_code ? String(det.channel_code).toUpperCase() : "";
      const ewUrl = det.type === "ewallet" && Array.isArray(det.actions) && det.actions[0] && det.actions[0].url
        ? String(det.actions[0].url)
        : "";
      const payOpenUrl = ewUrl || cd.link || "";
      rightBody = `
        <h2 id="rdb-judul">Selesaikan Pembayaran</h2>
        <p class="rdb__teks">Order <strong>#${esc(cd.order_code || "")}</strong> · Total <strong>${formatRupiah(cd.payable_amount || cd.amount || CFG.price)}</strong></p>
        ${qrStr ? `<div style="text-align:center;margin:12px 0;"><div id="rdx-qris-box" data-qris="${esc(qrStr)}" style="display:inline-flex;align-items:center;justify-content:center;width:236px;height:236px;border-radius:12px;border:1px solid #e5e7eb;padding:8px;background:#fff;"></div><p class="rdb__ket" style="margin-top:6px;">Scan QRIS menggunakan aplikasi bank atau e-wallet Anda.</p></div>` : ""}
        ${vaNum ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin:10px 0;"><div style="font-size:12px;color:#64748b;">Virtual Account ${esc(vaBank)}</div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;"><span style="font-size:18px;font-weight:800;letter-spacing:.04em;color:#0f172a;">${esc(vaNum)}</span><button type="button" class="rde-tbl rde-tbl--garis" id="rdx-copy-va-btn" data-va="${esc(vaNum)}" style="height:32px;padding:0 10px;font-size:12px;">Salin</button></div></div>` : ""}
        ${payOpenUrl ? `<a class="rde-tbl rde-tbl--utama rdb__bayar" href="${esc(payOpenUrl)}" target="_blank" rel="noopener" style="text-decoration:none;margin-bottom:10px;">${ewUrl ? "Lanjut ke Aplikasi E-Wallet ↗" : "Buka Halaman Pembayaran Mayar ↗"}</a>` : ""}
        <button type="button" class="rde-tbl rde-tbl--garis rdb__bayar" id="rdx-check-pay-btn">Saya sudah bayar — Cek status</button>
        <p class="rdb__ket" style="margin-top:8px;">Status dicek otomatis setiap beberapa detik. Begitu lunas, video HD tanpa watermark langsung terbuka.</p>
      `;
    } else if (!state.paid && state.checkoutStep === "pay") {
      const methods = Array.isArray(CFG.paymentMethods) && CFG.paymentMethods.length
        ? CFG.paymentMethods
        : [
            { code: "qris", label: "QRIS" },
            { code: "bca_va", label: "BCA Virtual Account" },
            { code: "bri_va", label: "BRI Virtual Account" },
            { code: "mandiri_va", label: "Mandiri Virtual Account" },
          ];
      rightBody = `
        <h2 id="rdb-judul">Buka HD Tanpa Watermark</h2>
        <p class="rdb__teks"><strong>${formatRupiah(CFG.price)} sekali bayar</strong> untuk pasangan <strong>${esc(coupleTitle(state.info, state.tema))}</strong>. Tema, tanggal, tempat, foto &amp; lagu bebas diubah dan diunduh ulang sepuasnya.</p>
        <div style="margin:12px 0;">
          <p class="rdx__lagu-judul">Pilih metode pembayaran</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
            ${methods.slice(0, 8).map((m) => `
              <button type="button" class="rdx__lagu-pilih ${state.checkoutMethod === m.code ? "on" : ""}" data-pay-method="${esc(m.code)}" style="justify-content:center;padding:10px 8px;font-size:13px;">
                <span>${esc(m.label || m.code)}</span>
              </button>
            `).join("")}
          </div>
        </div>
        ${state.checkoutError ? `<p class="rdb__galat">${esc(state.checkoutError)}</p>` : ""}
        <button type="button" class="rde-tbl rde-tbl--utama rdb__bayar" id="rdx-pay-confirm-btn" ${state.checkoutBusy ? "disabled" : ""}>
          <span>${state.checkoutBusy ? "Membuat tagihan..." : "Bayar " + formatRupiah(CFG.price) + " Sekarang"}</span>
        </button>
        <button type="button" class="rde-tbl rde-tbl--garis rdb__bayar" id="rdx-pay-back-btn" style="margin-top:8px;">Kembali</button>
      `;
    } else {
      const customLabel = state.customAudioFile ? state.customAudioFile.name : "Lagu dari perangkat ini";
      rightBody = `
        <h2 id="rdb-judul">${state.paid ? "Unduh Video HD" : "Unduh Video Reveal Date"}</h2>
        <p class="rdb__teks">${state.paid ? "Proyek ini sudah lunas. Video MP4 tegak 1080 × 1920 tanpa watermark, siap dibagikan." : "Buat gratis hingga preview. Bayar " + formatRupiah(CFG.price) + " sekali untuk mengunduh MP4 HD 1080 × 1920 tanpa watermark — tema &amp; tanggal bisa diubah sepuasnya."}</p>

        <div class="rdx__lagu">
          <p class="rdx__lagu-judul">Lagu latar (opsional)</p>
          <div class="rdx__lagu-daftar">
            <div class="rdx__lagu-item">
              <button type="button" class="rdx__lagu-pilih ${state.selectedAudio === "none" ? "on" : ""}" data-audio="none">
                ${ICONS.mute}<span>Tanpa lagu</span>
              </button>
            </div>
            <div class="rdx__lagu-item">
              <button type="button" class="rdx__lagu-pilih ${state.selectedAudio === "custom" ? "on" : ""}" id="rdx-audio-custom-btn">
                ${ICONS.upload}<span>${esc(customLabel)}</span>
              </button>
              <input type="file" id="rdx-audio-file" accept="audio/*" hidden />
            </div>
            ${AUDIO_LIBRARY.map(
              (tr) => `
              <div class="rdx__lagu-item">
                <button type="button" class="rdx__lagu-pilih ${state.selectedAudio === tr.id ? "on" : ""}" data-audio="${esc(tr.id)}">
                  ${ICONS.music}<span>${esc(tr.judul)}</span>
                </button>
                <button type="button" class="rdx__lagu-preview ${state.previewAudioId === tr.id ? "on" : ""}" data-preview-audio="${esc(tr.id)}" aria-label="Dengarkan ${esc(tr.judul)}">
                  ${state.previewAudioId === tr.id ? ICONS.pause : ICONS.play}
                </button>
              </div>
            `
            ).join("")}
          </div>
        </div>

        ${state.exportError ? `<p class="rdb__galat">${esc(state.exportError)}</p>` : ""}

        ${state.paid ? `
          <button type="button" class="rde-tbl rde-tbl--utama rdb__bayar" id="rdx-start-clean-btn">
            ${ICONS.download}
            <span>Buat &amp; unduh MP4 HD (Tanpa Watermark)</span>
          </button>
        ` : `
          <button type="button" class="rde-tbl rde-tbl--utama rdb__bayar" id="rdx-go-pay-btn">
            <span>Bayar ${formatRupiah(CFG.price)} &amp; Unduh HD</span>
          </button>
        `}
        <p class="rdb__ket">Dirender langsung di browser (WebCodecs H.264 + AAC).</p>
      `;
    }

    modal.innerHTML = `
      <div class="rdb__kotak" role="document">
        <button type="button" class="rdb__tutup" id="rdb-close-btn" aria-label="Tutup dialog">${ICONS.close}</button>
        <div class="rdb__gambar">${previewMedia}</div>
        <div class="rdb__isi">${rightBody}</div>
      </div>
    `;

    // Render live poster snapshot on modal canvas
    if (!state.exportResult && state.film) {
      const mCanvas = document.getElementById("rdb-preview-canvas");
      if (mCanvas) {
        const mCtx = mCanvas.getContext("2d", { alpha: false });
        const snapTime = E.cariWaktu(state.film, "nama") + 1.5;
        E.gambar(mCtx, state.film, Math.min(state.durasi, snapTime), previewLoader, {
          skala: mCanvas.width / E.WIDTH,
        });
        if (!state.paid && EX && EX.drawWatermark) {
          EX.drawWatermark(mCtx, mCanvas.width, mCanvas.height);
        }
      }
    }

    // Backdrop & close
    modal.onclick = (e) => {
      if (e.target === modal && !state.exporting) closeExportModal();
    };
    document.getElementById("rdb-close-btn").addEventListener("click", closeExportModal);

    const playPreviewTrack = (id) => {
      stopPreviewAudio();
      const tr = AUDIO_LIBRARY.find((t) => t.id === id);
      if (!tr) return;
      const audio = new Audio(audioUrl(tr.file));
      audio.preload = "auto";
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => showToast("Gagal memutar pratinjau lagu."));
      }
      audio.onended = () => {
        stopPreviewAudio();
        if (state.exportOpen && !state.exporting) renderExportModal();
      };
      state.previewAudioEl = audio;
      state.previewAudioId = id;
    };

    // Bind audio choices — selecting a library song also previews it immediately
    modal.querySelectorAll("[data-audio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-audio");
        state.selectedAudio = chosen;
        if (!chosen || chosen === "none") {
          stopPreviewAudio();
        } else if (chosen !== "custom") {
          playPreviewTrack(chosen);
        }
        saveProjectToServer(false);
        renderExportModal();
      });
    });

    // Bind payment method choices
    modal.querySelectorAll("[data-pay-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.checkoutMethod = btn.getAttribute("data-pay-method");
        renderExportModal();
      });
    });

    const customBtn = document.getElementById("rdx-audio-custom-btn");
    const customInp = document.getElementById("rdx-audio-file");
    if (customBtn && customInp) {
      customBtn.addEventListener("click", () => customInp.click());
      customInp.addEventListener("change", () => {
        if (customInp.files && customInp.files[0]) {
          stopPreviewAudio();
          state.customAudioFile = customInp.files[0];
          state.selectedAudio = "custom";
          renderExportModal();
        }
      });
    }

    modal.querySelectorAll("[data-preview-audio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-preview-audio");
        if (state.previewAudioId === id) {
          stopPreviewAudio();
          renderExportModal();
          return;
        }
        playPreviewTrack(id);
        renderExportModal();
      });
    });

    const cleanBtn = document.getElementById("rdx-start-clean-btn");
    if (cleanBtn) cleanBtn.addEventListener("click", () => startExport(false));

    const goPayBtn = document.getElementById("rdx-go-pay-btn");
    if (goPayBtn) {
      goPayBtn.addEventListener("click", () => {
        if (!CFG.loggedIn) {
          upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
          global.location.href = CFG.loginUrl;
          return;
        }
        state.checkoutStep = "pay";
        state.checkoutError = "";
        renderExportModal();
      });
    }

    const unlockAfterBtn = document.getElementById("rdx-unlock-after-btn");
    if (unlockAfterBtn) {
      unlockAfterBtn.addEventListener("click", () => {
        if (state.exportResult && state.exportResult.url) URL.revokeObjectURL(state.exportResult.url);
        state.exportResult = null;
        if (!CFG.loggedIn) {
          upsertDraft({ id: state.draftId, tema: state.tema, info: state.info, teksKustom: state.teksKustom });
          global.location.href = CFG.loginUrl;
          return;
        }
        state.checkoutStep = "pay";
        renderExportModal();
      });
    }

    const payConfirmBtn = document.getElementById("rdx-pay-confirm-btn");
    if (payConfirmBtn) payConfirmBtn.addEventListener("click", startCheckoutPayment);

    const payBackBtn = document.getElementById("rdx-pay-back-btn");
    if (payBackBtn) {
      payBackBtn.addEventListener("click", () => {
        state.checkoutStep = "choose";
        renderExportModal();
      });
    }

    // Render local QRIS code client-side using bundled qrcode.min.js
    const qrisBox = document.getElementById("rdx-qris-box");
    if (qrisBox) {
      const qStr = qrisBox.getAttribute("data-qris") || "";
      if (qStr && typeof global.QRCode === "function") {
        qrisBox.innerHTML = "";
        new global.QRCode(qrisBox, {
          text: qStr,
          width: 216,
          height: 216,
          colorDark: "#111827",
          colorLight: "#ffffff",
          correctLevel: global.QRCode.CorrectLevel ? global.QRCode.CorrectLevel.M : 0,
        });
      }
    }

    const copyVaBtn = document.getElementById("rdx-copy-va-btn");
    if (copyVaBtn) {
      copyVaBtn.addEventListener("click", () => {
        const v = copyVaBtn.getAttribute("data-va") || "";
        if (v && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(() => {
            copyVaBtn.textContent = "Tersalin!";
            setTimeout(() => { copyVaBtn.textContent = "Salin"; }, 1800);
          });
        }
      });
    }

    const checkPayBtn = document.getElementById("rdx-check-pay-btn");
    if (checkPayBtn && state.checkoutData && state.checkoutData.payment_id) {
      checkPayBtn.addEventListener("click", async () => {
        if (checkPayBtn.disabled) return;
        const origLabel = checkPayBtn.textContent;
        checkPayBtn.disabled = true;
        checkPayBtn.textContent = "Mengecek...";
        try {
          await checkPaymentStatus(state.checkoutData.payment_id, false);
        } finally {
          if (checkPayBtn.isConnected) {
            checkPayBtn.disabled = false;
            checkPayBtn.textContent = origLabel;
          }
        }
      });
    }

    const cancelBtn = document.getElementById("rdx-cancel-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (state.exportAbort) state.exportAbort.abort();
      });
    }
    const againBtn = document.getElementById("rdx-again-btn");
    if (againBtn) {
      againBtn.addEventListener("click", () => {
        if (state.exportResult && state.exportResult.url) URL.revokeObjectURL(state.exportResult.url);
        state.exportResult = null;
        renderExportModal();
      });
    }
  }

  async function startExport() {
    if (!EX || state.exporting) return;
    stopPreviewAudio();

    if (!state.paid) {
      state.checkoutStep = "pay";
      renderExportModal();
      return;
    }

    if (CFG.loggedIn && state.projectId) {
      try {
        const chkBody = new FormData();
        chkBody.append("action", "nganten_tenclip_export_check");
        chkBody.append("nonce", CFG.nonce);
        chkBody.append("project_id", String(state.projectId));
        const r = await fetch(CFG.ajaxUrl, { method: "POST", body: chkBody, credentials: "same-origin" });
        const j = await r.json();
        if (!j || !j.success || !j.data || !j.data.paid) {
          state.paid = false;
          state.checkoutStep = "pay";
          showToast("Selesaikan pembayaran terlebih dahulu untuk mengunduh video HD.");
          renderExportModal();
          return;
        }
      } catch (_) {
        showToast("Gagal memverifikasi status pembayaran. Periksa koneksi lalu coba lagi.");
        return;
      }
    }

    const useWatermark = false;

    state.exportWatermark = useWatermark;
    state.exporting = true;
    state.exportError = "";
    state.exportPct = 0.02;
    state.exportLabel = "Menyiapkan aset...";
    state.exportAbort = new AbortController();
    renderExportModal();

    let audioSource = null;
    if (state.selectedAudio === "custom" && state.customAudioFile) {
      audioSource = state.customAudioFile;
    } else if (state.selectedAudio !== "none") {
      const tr = AUDIO_LIBRARY.find((t) => t.id === state.selectedAudio);
      if (tr) audioSource = audioUrl(tr.file);
    }

    try {
      const res = await EX.exportVideo({
        engine: E,
        film: state.film,
        audioSource: audioSource,
        fps: 30,
        width: useWatermark ? 720 : 1080,
        height: useWatermark ? 1280 : 1920,
        watermark: useWatermark,
        signal: state.exportAbort.signal,
        onProgress: (pct, label) => {
          state.exportPct = pct;
          state.exportLabel = label;
          const bar = document.getElementById("rdx-bar-fill");
          const txt = document.getElementById("rdx-persen");
          const lbl = document.getElementById("rdx-label");
          if (bar) bar.style.transform = "scaleX(" + pct + ")";
          if (txt) txt.textContent = Math.round(pct * 100) + "%";
          if (lbl) lbl.textContent = label;
        },
      });
      state.exporting = false;
      state.exportResult = {
        blob: res.blob,
        ext: res.ext,
        watermark: useWatermark,
        url: URL.createObjectURL(res.blob),
      };
      renderExportModal();
    } catch (err) {
      state.exporting = false;
      if (err && err.name === "AbortError") {
        state.exportError = "Pembuatan video dibatalkan.";
      } else {
        state.exportError = (err && err.message) || "Gagal membuat video. Coba gunakan Chrome atau Safari terbaru.";
      }
      renderExportModal();
    }
  }

  // ── Global Keyboard Shortcuts ──
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.exportOpen && !state.exporting) {
        closeExportModal();
      } else if (state.besar) {
        const btn = document.getElementById("rdm-besar-btn");
        if (btn) btn.click();
      }
    } else if (e.key === " " && state.view === "sunting" && !state.exportOpen) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (!/^(INPUT|TEXTAREA|BUTTON|SELECT|A)$/.test(tag)) {
        e.preventDefault();
        setPlaying(!state.main);
      }
    }
  });

  // ── Boot from server project, invitation prefill, login resume, or URL query ──
  const params = new URLSearchParams(global.location.search);
  const qTema = params.get("tema");
  const qN1 = params.get("nama1");
  const qN2 = params.get("nama2");
  const qBayar = params.get("bayar") === "1";
  const qResume = params.get("resume") === "1";

  if (CFG.project && CFG.project.id) {
    const p = CFG.project;
    state.projectId = Number(p.id);
    state.paid = !!p.paid;
    state.namesLocked = !!p.names_locked;
    state.selectedAudio = p.audio || "none";
    state.info.nama1 = p.nama1 || "";
    state.info.nama2 = p.nama2 || "";
    state.info.tanggal = p.tanggal || defaultDateStr();
    state.info.tempat = p.tempat || "";
    state.info.kota = p.kota || "";
    state.varianTokoh = p.varian_tokoh === "cowok" ? "cowok" : "cewek";
    state.teksKustom = p.teks_kustom && typeof p.teks_kustom === "object" ? p.teks_kustom : {};
    openEditor(E.PETA_TEMA[p.tema] ? p.tema : "jawa", null);
    if (qBayar && !state.paid) {
      setTimeout(() => openExportModal("pay"), 350);
    }
  } else if (CFG.prefill) {
    state.info.nama1 = (CFG.prefill.nama1 || "").slice(0, E.BATAS.nama1);
    state.info.nama2 = (CFG.prefill.nama2 || "").slice(0, E.BATAS.nama2);
    state.info.tanggal = CFG.prefill.tanggal || defaultDateStr();
    state.info.tempat = (CFG.prefill.tempat || "").slice(0, E.BATAS.tempat);
    openEditor(qTema && E.PETA_TEMA[qTema] ? qTema : "jawa", null);
    if (CFG.loggedIn) saveProjectToServer(true);
  } else if (qResume && CFG.loggedIn) {
    const drafts = loadDrafts();
    const latest = drafts[0] || null;
    if (latest && E.PETA_TEMA[latest.tema]) {
      openEditor(latest.tema, latest);
      saveProjectToServer(true).then(() => openExportModal("pay"));
    } else {
      renderPickerView();
    }
  } else {
    if (qN1) state.info.nama1 = qN1.slice(0, E.BATAS.nama1);
    if (qN2) state.info.nama2 = qN2.slice(0, E.BATAS.nama2);
    if (qTema && E.PETA_TEMA[qTema]) {
      openEditor(qTema, null);
    } else {
      renderPickerView();
    }
  }
})(window);
