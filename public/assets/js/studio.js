(function () {
  const TEMPLATES = {
    interactive: {
      id: "interactive",
      name: "Interactive Gift",
      price: 38000,
      kicker: "INTERACTIVE GIFT · MULTI-LAYAR AR",
      title: "Untuk Yuliana",
      message: "Ada kejutan kecil buat kamu. Masukkan PIN rahasia kita lalu buka kartunya ya!",
      sender: "Dari: Pengirim Spesial",
      effect: "confetti",
      music: "warm-chime",
      palette: "ivory-teal",
      pinCode: "2408",
    },
    songs: {
      id: "songs",
      name: "Songs For You",
      price: 38000,
      kicker: "MUSIK & CERITA · VINYL AR",
      title: "Untuk Kamu",
      message: "Setiap lagu di album ini selalu mengingatkan aku sama cerita dan tawa kita berdua.",
      sender: "Dari: Yang Selalu Ingat",
      effect: "vinyl",
      music: "lofi-dream",
      palette: "lavender",
      songTitle: "Lagu Kita · Album Kenangan",
    },
    receipt: {
      id: "receipt",
      name: "Couple Receipt",
      price: 29000,
      kicker: "MUSIK & CERITA · STRUK AR",
      title: "Struk Kenangan Kita",
      message: "Daftar momen paling berharga bareng kamu—total harganya tak ternilai!",
      sender: "Kasir: Aku Sendiri",
      effect: "confetti",
      music: "warm-chime",
      palette: "warm-clay",
      receiptRows: [
        { label: "Kopi Pertama", value: "14/02" },
        { label: "Sabar Hadapi Aku", value: "100%" },
        { label: "Rindu Jarak Jauh", value: "∞" },
      ],
    },
    memory: {
      id: "memory",
      name: "Memory Map",
      price: 45000,
      kicker: "MUSIK & CERITA · TIMELINE AR",
      title: "Peta Cerita Kita",
      message: "Dari titik pertama kita kenal sampai hari ini, terima kasih sudah berjalan sejauh ini.",
      sender: "Dari: Rekan Perjalananmu",
      effect: "confetti",
      music: "lofi-dream",
      palette: "sage-leaf",
      memorySteps: [
        "01. Pertemuan Pertama",
        "02. Pesan Suara Favorit",
        "03. Momen Paling Berkesan",
      ],
    },
    sorry: {
      id: "sorry",
      name: "Sorry Note",
      price: 29000,
      kicker: "INTERACTIVE GIFT · SURAT AR",
      title: "Maafkan Aku Ya",
      message: "Maafkan aku soal kemarin ya. Aku benar-benar menghargai kamu dan ingin kita baik lagi.",
      sender: "Dengan Tulus",
      effect: "petals",
      music: "warm-chime",
      palette: "blush-rose",
    },
    birthday: {
      id: "birthday",
      name: "Narra — Birthday",
      price: 35000,
      kicker: "NARRA SERIES · ULANG TAHUN AR",
      title: "Selamat Ulang Tahun!",
      message: "Semoga sehat selalu, penuh kebahagiaan, dan semua impian baikmu tercapai tahun ini.",
      sender: "Dari: Sahabatmu",
      effect: "cake",
      music: "birthday-music",
      palette: "ivory-teal",
    },
    graduation: {
      id: "graduation",
      name: "Narra — Graduation",
      price: 35000,
      kicker: "NARRA SERIES · WISUDA AR",
      title: "Selamat Wisuda!",
      message: "Selamat atas kelulusannya! Semoga ilmunya membawa berkah dan sukses di langkah berikutnya.",
      sender: "Dari: Keluarga & Sahabat",
      effect: "graduation",
      music: "warm-chime",
      palette: "midnight-gold",
    },
    festive: {
      id: "festive",
      name: "Narra — Festive",
      price: 38000,
      kicker: "NARRA & HAMPERS · KLASIK AR",
      title: "Salam Hangat & Terima Kasih",
      message: "Terima kasih atas kebersamaan dan kepercayaan Anda. Semoga selalu dilimpahi kebahagiaan.",
      sender: "Dari: Bingkay AR Hampers",
      effect: "lantern",
      music: "festive-bell",
      palette: "midnight-gold",
    },
  };

  const PALETTES = [
    { id: "ivory-teal", name: "Ivory Teal", bg: "#ffffff", tint: "#f0fdfa", ink: "#202d28", accent: "#1A5D57" },
    { id: "sage-leaf", name: "Sage Leaf", bg: "#f9fbf8", tint: "#edf5ec", ink: "#1e2e24", accent: "#3b6e52" },
    { id: "blush-rose", name: "Blush Rose", bg: "#fffafa", tint: "#fdf2f5", ink: "#3a222b", accent: "#be5676" },
    { id: "midnight-gold", name: "Midnight", bg: "#14212b", tint: "#1e303d", ink: "#f8fafc", accent: "#eab308" },
    { id: "lavender", name: "Lavender", bg: "#fbfaff", tint: "#f3f0ff", ink: "#28223d", accent: "#6d28d9" },
    { id: "warm-clay", name: "Warm Clay", bg: "#fffcf7", tint: "#fef3e6", ink: "#362519", accent: "#b45309" },
  ];

  const MUSIC_LABELS = {
    "warm-chime": "♪ Warm Chime",
    "birthday-music": "♪ Birthday Box",
    "lofi-dream": "♪ Lo-Fi Dream",
    "festive-bell": "♪ Festive Bell",
    none: "Tanpa Audio",
  };

  const DRAFTS_KEY = "kartaar.studio.drafts";
  const ACTIVE_STATE_KEY = "kartaar.studio.active";
  const ORDERS_KEY = "kartaar.orders";

  const state = {
    templateId: "interactive",
    kicker: TEMPLATES.interactive.kicker,
    title: TEMPLATES.interactive.title,
    message: TEMPLATES.interactive.message,
    sender: TEMPLATES.interactive.sender,
    font: "fraunces",
    align: "center",
    paletteId: "ivory-teal",
    cardBg: "#ffffff",
    cardTint: "#f0fdfa",
    cardInk: "#202d28",
    accent: "#1A5D57",
    pattern: "clean",
    effect: "confetti",
    music: "warm-chime",
    photoDataUrl: "",
    photoShape: "polaroid",
    pinCode: "2408",
    songTitle: "Lagu Kita · Album Kenangan",
    receiptRows: [
      { label: "Kopi Pertama", value: "14/02" },
      { label: "Sabar Hadapi Aku", value: "100%" },
      { label: "Rindu Jarak Jauh", value: "∞" },
    ],
    memorySteps: [
      "01. Pertemuan Pertama",
      "02. Pesan Suara Favorit",
      "03. Momen Paling Berkesan",
    ],
  };

  // DOM References
  const templatePickerGrid = document.getElementById("templatePickerGrid");
  const paletteGrid = document.getElementById("paletteGrid");
  const studioKicker = document.getElementById("studioKicker");
  const studioTitle = document.getElementById("studioTitle");
  const studioMessage = document.getElementById("studioMessage");
  const studioSender = document.getElementById("studioSender");
  const studioFont = document.getElementById("studioFont");
  const studioAccentColor = document.getElementById("studioAccentColor");
  const accentHexLabel = document.getElementById("accentHexLabel");
  const studioPattern = document.getElementById("studioPattern");
  const studioPhotoInput = document.getElementById("studioPhotoInput");
  const removePhotoBtn = document.getElementById("removePhotoBtn");
  const studioEffectSelect = document.getElementById("studioEffectSelect");
  const studioMusicSelect = document.getElementById("studioMusicSelect");
  const toggleAudioPreviewBtn = document.getElementById("toggleAudioPreviewBtn");
  const audioStatusHint = document.getElementById("audioStatusHint");
  const messageCharCount = document.getElementById("messageCharCount");
  const studioSaveBadge = document.getElementById("studioSaveBadge");

  // Contextual fields
  const formatSpecificBox = document.getElementById("formatSpecificBox");
  const fieldGroupPin = document.getElementById("fieldGroupPin");
  const fieldGroupSong = document.getElementById("fieldGroupSong");
  const fieldGroupReceipt = document.getElementById("fieldGroupReceipt");
  const fieldGroupMemory = document.getElementById("fieldGroupMemory");
  const studioPinCode = document.getElementById("studioPinCode");
  const studioSongTitle = document.getElementById("studioSongTitle");
  const receiptInputs = [
    [document.getElementById("receiptLabel1"), document.getElementById("receiptVal1")],
    [document.getElementById("receiptLabel2"), document.getElementById("receiptVal2")],
    [document.getElementById("receiptLabel3"), document.getElementById("receiptVal3")],
  ];
  const memoryInputs = [
    document.getElementById("memoryStep1"),
    document.getElementById("memoryStep2"),
    document.getElementById("memoryStep3"),
  ];

  // Stage preview elements
  const studioDeviceFrame = document.getElementById("studioDeviceFrame");
  const stageFormatPrice = document.getElementById("stageFormatPrice");
  const liveGreetingCard = document.getElementById("liveGreetingCard");
  const cardPreviewKicker = document.getElementById("cardPreviewKicker");
  const cardBadgeStage = document.getElementById("cardBadgeStage");
  const cardPhotoSlot = document.getElementById("cardPhotoSlot");
  const cardPhotoImg = document.getElementById("cardPhotoImg");
  const cardPreviewTitle = document.getElementById("cardPreviewTitle");
  const cardPreviewMessage = document.getElementById("cardPreviewMessage");
  const cardFormatWidget = document.getElementById("cardFormatWidget");
  const cardPreviewSender = document.getElementById("cardPreviewSender");
  const cardPreviewAudioTag = document.getElementById("cardPreviewAudioTag");
  const cardEffectLayer = document.getElementById("cardEffectLayer");

  // Lock test overlay
  const cardLockOverlay = document.getElementById("cardLockOverlay");
  const lockOverlayTitle = document.getElementById("lockOverlayTitle");
  const lockOverlayHint = document.getElementById("lockOverlayHint");
  const pinInputGroup = document.getElementById("pinInputGroup");
  const unlockPinAttempt = document.getElementById("unlockPinAttempt");
  const unlockPinError = document.getElementById("unlockPinError");
  const confirmUnlockBtn = document.getElementById("confirmUnlockBtn");
  const testUnlockModeBtn = document.getElementById("testUnlockModeBtn");

  // Drafts & Modals
  const savedDraftsList = document.getElementById("savedDraftsList");
  const draftCountLabel = document.getElementById("draftCountLabel");
  const saveDraftBtn = document.getElementById("saveDraftBtn");
  const resetStudioBtn = document.getElementById("resetStudioBtn");
  const exportPngBtn = document.getElementById("exportPngBtn");
  const publishCardBtn = document.getElementById("publishCardBtn");
  const replayEffectBtn = document.getElementById("replayEffectBtn");

  const studioShareModal = new bootstrap.Modal(document.getElementById("studioShareModal"));
  const studioQrImage = document.getElementById("studioQrImage");
  const studioShareUrl = document.getElementById("studioShareUrl");
  const studioShareStatus = document.getElementById("studioShareStatus");
  const copyStudioUrlBtn = document.getElementById("copyStudioUrlBtn");
  const shareWaStudioBtn = document.getElementById("shareWaStudioBtn");
  const saveOrderFromStudioBtn = document.getElementById("saveOrderFromStudioBtn");

  // Audio Synthesizer State
  let audioCtx = null;
  let audioTimer = null;
  let audioPlaying = false;

  function formatRupiah(amount) {
    return "Rp " + Number(amount).toLocaleString("id-ID");
  }

  function createSvgIcon(effect) {
    const ns = "http://www.w3.org/2000/svg";
    if (effect === "vinyl") {
      const disc = document.createElement("div");
      disc.className = "vinyl-disc-studio";
      return disc;
    }
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "32");
    svg.setAttribute("height", "32");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", state.accent);
    svg.setAttribute("stroke-width", "1.75");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const paths = {
      confetti: ["M5.8 11.3 2 22l10.7-3.8", "M4 3h.01", "M22 8h.01", "M15 2h.01", "M22 20h.01", "m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"],
      petals: ["M12 21c4.5-3.2 8-6.8 8-11a5 5 0 0 0-8-4 5 5 0 0 0-8 4c0 4.2 3.5 7.8 8 11z"],
      cake: ["M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6z", "M12 8V4", "M8 12V8", "M16 12V8"],
      graduation: ["M22 10l-10-5L2 10l10 5 10-5z", "M6 12v5c3 2 9 2 12 0v-5"],
      lantern: ["M12 2v4", "M7 10a5 5 0 0 1 10 0v6a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-6z", "M9 22h6"],
      none: ["M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1z"],
    };

    (paths[effect] || paths.confetti).forEach((d) => {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  function applyPalette(paletteId, customAccent) {
    const pal = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];
    state.paletteId = pal.id;
    state.cardBg = pal.bg;
    state.cardTint = pal.tint;
    state.cardInk = pal.ink;
    state.accent = customAccent || pal.accent;
  }

  function loadTemplate(templateId, keepUserPhoto = true) {
    const tpl = TEMPLATES[templateId] || TEMPLATES.interactive;
    state.templateId = tpl.id;
    state.kicker = tpl.kicker;
    state.title = tpl.title;
    state.message = tpl.message;
    state.sender = tpl.sender;
    state.effect = tpl.effect;
    state.music = tpl.music;
    if (tpl.pinCode) state.pinCode = tpl.pinCode;
    if (tpl.songTitle) state.songTitle = tpl.songTitle;
    if (tpl.receiptRows) state.receiptRows = tpl.receiptRows.map((r) => ({ ...r }));
    if (tpl.memorySteps) state.memorySteps = [...tpl.memorySteps];
    if (!keepUserPhoto) state.photoDataUrl = "";
    applyPalette(tpl.palette);
    syncControlsFromState();
    renderAll();
    triggerCardEffect();
  }

  function syncControlsFromState() {
    studioKicker.value = state.kicker;
    studioTitle.value = state.title;
    studioMessage.value = state.message;
    studioSender.value = state.sender;
    studioFont.value = state.font;
    studioAccentColor.value = state.accent;
    accentHexLabel.textContent = state.accent.toUpperCase();
    studioPattern.value = state.pattern;
    studioEffectSelect.value = state.effect;
    studioMusicSelect.value = state.music;
    studioPinCode.value = state.pinCode;
    studioSongTitle.value = state.songTitle;

    receiptInputs.forEach(([lEl, vEl], idx) => {
      const row = state.receiptRows[idx] || { label: "", value: "" };
      lEl.value = row.label;
      vEl.value = row.value;
    });
    memoryInputs.forEach((el, idx) => {
      el.value = state.memorySteps[idx] || "";
    });

    document.querySelectorAll(".js-align-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.align === state.align);
    });
    document.querySelectorAll(".js-photo-shape").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.shape === state.photoShape);
    });
    removePhotoBtn.classList.toggle("d-none", !state.photoDataUrl);
  }

  function renderTemplatePicker() {
    templatePickerGrid.replaceChildren();
    Object.values(TEMPLATES).forEach((tpl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "template-pick-card" + (state.templateId === tpl.id ? " active" : "");

      const title = document.createElement("div");
      title.className = "template-pick-title";
      title.textContent = tpl.name;

      const meta = document.createElement("div");
      meta.className = "template-pick-meta font-mono-num";
      meta.textContent = formatRupiah(tpl.price);

      btn.append(title, meta);
      btn.addEventListener("click", () => {
        loadTemplate(tpl.id, true);
        persistActiveState();
      });
      templatePickerGrid.appendChild(btn);
    });
  }

  function renderPalettePicker() {
    paletteGrid.replaceChildren();
    PALETTES.forEach((pal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn" + (state.paletteId === pal.id ? " active" : "");

      const swatches = document.createElement("div");
      swatches.className = "palette-swatches";
      [pal.bg, pal.accent].forEach((hex) => {
        const dot = document.createElement("span");
        dot.style.backgroundColor = hex;
        swatches.appendChild(dot);
      });

      const name = document.createElement("div");
      name.className = "palette-name";
      name.textContent = pal.name;

      btn.append(swatches, name);
      btn.addEventListener("click", () => {
        applyPalette(pal.id);
        studioAccentColor.value = state.accent;
        accentHexLabel.textContent = state.accent.toUpperCase();
        renderAll();
        persistActiveState();
      });
      paletteGrid.appendChild(btn);
    });
  }

  function renderFormatSpecificControls() {
    fieldGroupPin.classList.toggle("d-none", state.templateId !== "interactive");
    fieldGroupSong.classList.toggle("d-none", state.templateId !== "songs");
    fieldGroupReceipt.classList.toggle("d-none", state.templateId !== "receipt");
    fieldGroupMemory.classList.toggle("d-none", state.templateId !== "memory");
    const hasSpecific = ["interactive", "songs", "receipt", "memory"].includes(state.templateId);
    formatSpecificBox.classList.toggle("d-none", !hasSpecific);
  }

  function renderFormatWidget() {
    cardFormatWidget.replaceChildren();
    const box = document.createElement("div");
    box.className = "card-widget-box";

    if (state.templateId === "interactive") {
      box.classList.add("font-mono-num");
      box.textContent = "PIN Rahasia: " + (state.pinCode || "2408") + " · Efek Kejutan AR";
      cardFormatWidget.appendChild(box);
    } else if (state.templateId === "songs") {
      box.classList.add("text-start");
      const label = document.createElement("div");
      label.className = "fw-bold";
      label.textContent = "Now Playing";
      const song = document.createElement("div");
      song.className = "font-mono-num";
      song.style.opacity = "0.78";
      song.textContent = state.songTitle || "Lagu Kita · Album Kenangan";
      box.append(label, song);
      cardFormatWidget.appendChild(box);
    } else if (state.templateId === "receipt") {
      box.classList.add("font-mono-num", "text-start");
      const head = document.createElement("div");
      head.className = "fw-bold text-center border-bottom pb-1 mb-1";
      head.textContent = "COUPLE RECEIPT";
      box.appendChild(head);
      state.receiptRows.forEach((row) => {
        const line = document.createElement("div");
        line.className = "d-flex justify-content-between gap-2";
        const lSpan = document.createElement("span");
        lSpan.textContent = row.label || "-";
        const rSpan = document.createElement("span");
        rSpan.textContent = row.value || "-";
        line.append(lSpan, rSpan);
        box.appendChild(line);
      });
      cardFormatWidget.appendChild(box);
    } else if (state.templateId === "memory") {
      box.classList.add("text-start");
      state.memorySteps.forEach((step) => {
        const item = document.createElement("div");
        item.className = "py-1 border-bottom";
        item.style.borderColor = "rgba(128,128,128,0.18)";
        item.textContent = step;
        box.appendChild(item);
      });
      if (box.lastElementChild) box.lastElementChild.classList.remove("border-bottom");
      cardFormatWidget.appendChild(box);
    }
  }

  function renderStageCard() {
    const tpl = TEMPLATES[state.templateId] || TEMPLATES.interactive;
    stageFormatPrice.textContent = tpl.name + " · " + formatRupiah(tpl.price);
    messageCharCount.textContent = state.message.length + " / 240";

    // Apply CSS custom properties for live theme
    document.documentElement.style.setProperty("--accent", state.accent);
    document.documentElement.style.setProperty("--card-bg", state.cardBg);
    document.documentElement.style.setProperty("--card-tint", state.cardTint);
    document.documentElement.style.setProperty("--card-ink", state.cardInk);

    liveGreetingCard.className = [
      "live-greeting-card",
      "pattern-" + state.pattern,
      "font-" + state.font,
      "align-" + state.align,
    ].join(" ");

    cardPreviewKicker.textContent = state.kicker || tpl.kicker;
    cardPreviewTitle.textContent = state.title || tpl.title;
    cardPreviewMessage.textContent = state.message || tpl.message;
    cardPreviewSender.textContent = state.sender || "Dari: Pengirim";
    cardPreviewAudioTag.textContent = MUSIC_LABELS[state.music] || "♪ Audio";

    cardBadgeStage.replaceChildren(createSvgIcon(state.effect));
    cardBadgeStage.classList.toggle("d-none", state.effect === "none");

    if (state.photoDataUrl) {
      cardPhotoImg.src = state.photoDataUrl;
      cardPhotoSlot.className = "card-photo-slot shape-" + state.photoShape;
    } else {
      cardPhotoImg.removeAttribute("src");
      cardPhotoSlot.className = "card-photo-slot d-none";
    }

    renderFormatWidget();
  }

  function renderAll() {
    renderTemplatePicker();
    renderPalettePicker();
    renderFormatSpecificControls();
    renderStageCard();
  }

  // Particle Effects
  function triggerCardEffect() {
    cardEffectLayer.replaceChildren();
    if (state.effect === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const paletteColors = [state.accent, "#f59e0b", "#ec4899", "#38bdf8", "#10b981"];
    const count = state.effect === "petals" ? 16 : 22;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "fx-particle";
      piece.style.left = Math.random() * 96 + "%";
      piece.style.setProperty("--delay", (Math.random() * 0.65).toFixed(2) + "s");
      piece.style.setProperty("--dur", (1.9 + Math.random() * 1.4).toFixed(2) + "s");
      piece.style.setProperty("--drift", ((Math.random() - 0.5) * 90).toFixed(0) + "px");
      piece.style.setProperty("--rot", ((Math.random() - 0.5) * 520).toFixed(0) + "deg");

      if (state.effect === "petals") {
        piece.style.width = "10px";
        piece.style.height = "15px";
        piece.style.borderRadius = "60% 40% 60% 40%";
        piece.style.backgroundColor = i % 2 === 0 ? "#f9a8d4" : "#fda4af";
      } else if (state.effect === "lantern" || state.effect === "cake") {
        piece.style.width = "8px";
        piece.style.height = "8px";
        piece.style.borderRadius = "50%";
        piece.style.backgroundColor = i % 2 === 0 ? "#fbbf24" : "#fb923c";
      } else {
        piece.style.width = "8px";
        piece.style.height = "12px";
        piece.style.borderRadius = "2px";
        piece.style.backgroundColor = paletteColors[i % paletteColors.length];
      }
      cardEffectLayer.appendChild(piece);
    }
  }

  // Lightweight Web Audio Chime Synthesizer
  const MELODIES = {
    "warm-chime": [261.63, 329.63, 392.0, 523.25, 392.0, 329.63],
    "birthday-music": [261.63, 261.63, 293.66, 261.63, 349.23, 329.63],
    "lofi-dream": [220.0, 261.63, 329.63, 392.0, 329.63, 293.66],
    "festive-bell": [329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
  };

  function stopAudioPreview() {
    if (audioTimer) clearInterval(audioTimer);
    audioTimer = null;
    audioPlaying = false;
    toggleAudioPreviewBtn.textContent = "Putar Audio";
  }

  function startAudioPreview() {
    if (state.music === "none") {
      audioStatusHint.textContent = "Pilih salah satu musik terlebih dahulu untuk memutar.";
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      audioStatusHint.textContent = "Browser ini tidak mendukung Web Audio API.";
      return;
    }
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const notes = MELODIES[state.music] || MELODIES["warm-chime"];
    let step = 0;

    function playNote() {
      if (!audioPlaying || !audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[step % notes.length], audioCtx.currentTime);
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.07, audioCtx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.52);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.55);
      step += 1;
    }

    audioPlaying = true;
    toggleAudioPreviewBtn.textContent = "Hentikan";
    audioStatusHint.textContent = "Memutar melodi: " + (MUSIC_LABELS[state.music] || "");
    playNote();
    audioTimer = setInterval(playNote, 560);
  }

  // Persistence & Drafts
  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function persistActiveState() {
    try {
      localStorage.setItem(ACTIVE_STATE_KEY, JSON.stringify(state));
      studioSaveBadge.textContent = "Tersimpan otomatis";
    } catch (_) {
      studioSaveBadge.textContent = "Penyimpanan penuh";
    }
  }

  function renderDraftsList() {
    const drafts = readJson(DRAFTS_KEY, []);
    draftCountLabel.textContent = drafts.length + " draft";
    savedDraftsList.replaceChildren();

    if (!drafts.length) {
      const empty = document.createElement("div");
      empty.className = "studio-empty-mini";
      empty.textContent = "Belum ada draft tersimpan. Klik \"Simpan Draft\" untuk menyimpan desain Anda.";
      savedDraftsList.appendChild(empty);
      return;
    }

    drafts.forEach((draft, idx) => {
      const row = document.createElement("div");
      row.className = "draft-item-row";

      const info = document.createElement("div");
      info.className = "min-w-0";
      const name = document.createElement("div");
      name.className = "fw-semibold small text-truncate";
      name.textContent = draft.title || "Kartu Tanpa Judul";
      const sub = document.createElement("div");
      sub.className = "studio-muted text-truncate";
      sub.textContent = (TEMPLATES[draft.templateId]?.name || "Bingkay AR") + " · " + (draft.savedAt || "");
      info.append(name, sub);

      const btns = document.createElement("div");
      btns.className = "d-flex gap-1 flex-shrink-0";

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-studio-outline btn-sm py-1 px-2";
      loadBtn.textContent = "Muat";
      loadBtn.addEventListener("click", () => {
        Object.assign(state, draft);
        syncControlsFromState();
        renderAll();
        triggerCardEffect();
        studioSaveBadge.textContent = "Draft dimuat";
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-studio-ghost btn-sm py-1 px-2";
      delBtn.textContent = "×";
      delBtn.setAttribute("aria-label", "Hapus draft");
      delBtn.addEventListener("click", () => {
        const list = readJson(DRAFTS_KEY, []);
        list.splice(idx, 1);
        localStorage.setItem(DRAFTS_KEY, JSON.stringify(list));
        renderDraftsList();
      });

      btns.append(loadBtn, delBtn);
      row.append(info, btns);
      savedDraftsList.appendChild(row);
    });
  }

  // High-Res PNG Export via Offscreen Canvas (1080x1440)
  function wrapCanvasText(ctx, text, x, startY, maxWidth, lineHeight, align) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let y = startY;
    ctx.textAlign = align;
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  async function exportCardPng() {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Card Background
    ctx.fillStyle = state.cardBg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Pattern
    if (state.pattern === "dots") {
      ctx.fillStyle = state.accent + "26";
      for (let gx = 40; gx < W; gx += 44) {
        for (let gy = 40; gy < H; gy += 44) {
          ctx.beginPath();
          ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (state.pattern === "editorial-lines") {
      ctx.strokeStyle = state.accent + "1a";
      ctx.lineWidth = 2;
      for (let ly = 80; ly < H; ly += 54) {
        ctx.beginPath();
        ctx.moveTo(64, ly);
        ctx.lineTo(W - 64, ly);
        ctx.stroke();
      }
    }

    // Outer & Inner Borders
    ctx.strokeStyle = state.accent + (state.pattern === "double-border" ? "88" : "33");
    ctx.lineWidth = state.pattern === "double-border" ? 10 : 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    if (state.pattern === "double-border") {
      ctx.lineWidth = 3;
      ctx.strokeRect(72, 72, W - 144, H - 144);
    }

    const align = state.align === "left" ? "left" : "center";
    const anchorX = align === "left" ? 120 : W / 2;
    const textWidth = W - 240;
    let cursorY = 155;

    // Kicker
    ctx.fillStyle = state.accent;
    ctx.textAlign = align;
    ctx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText((state.kicker || "").toUpperCase(), anchorX, cursorY, textWidth);
    cursorY += 70;

    // Optional Photo
    if (state.photoDataUrl) {
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = state.photoDataUrl;
        });
        const boxW = state.photoShape === "circle" ? 320 : 520;
        const boxH = state.photoShape === "circle" ? 320 : 380;
        const boxX = align === "left" ? 120 : (W - boxW) / 2;
        const boxY = cursorY;

        if (state.photoShape === "polaroid") {
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "rgba(0,0,0,0.14)";
          ctx.shadowBlur = 24;
          ctx.fillRect(boxX - 20, boxY - 20, boxW + 40, boxH + 74);
          ctx.shadowBlur = 0;
        }

        ctx.save();
        ctx.beginPath();
        if (state.photoShape === "circle") {
          ctx.arc(boxX + boxW / 2, boxY + boxH / 2, boxW / 2, 0, Math.PI * 2);
        } else {
          ctx.roundRect(boxX, boxY, boxW, boxH, state.photoShape === "rounded" ? 28 : 8);
        }
        ctx.clip();

        const ratio = Math.max(boxW / img.width, boxH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        ctx.drawImage(img, boxX + (boxW - drawW) / 2, boxY + (boxH - drawH) / 2, drawW, drawH);
        ctx.restore();

        cursorY += boxH + (state.photoShape === "polaroid" ? 96 : 60);
      } catch (_) {}
    }

    // Headline
    ctx.fillStyle = state.cardInk;
    const headFont =
      state.font === "jakarta"
        ? "700 66px 'Plus Jakarta Sans', sans-serif"
        : state.font === "mono"
          ? "700 54px 'JetBrains Mono', monospace"
          : "700 68px 'Fraunces', Georgia, serif";
    ctx.font = headFont;
    cursorY = wrapCanvasText(ctx, state.title, anchorX, cursorY + 20, textWidth, 82, align);
    cursorY += 28;

    // Message
    ctx.fillStyle = state.cardInk;
    ctx.globalAlpha = 0.84;
    ctx.font = "400 36px 'Plus Jakarta Sans', sans-serif";
    cursorY = wrapCanvasText(ctx, state.message, anchorX, cursorY + 12, textWidth, 54, align);
    ctx.globalAlpha = 1;

    // Footer Signature
    ctx.strokeStyle = state.cardInk + "26";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, H - 185);
    ctx.lineTo(W - 120, H - 185);
    ctx.stroke();

    ctx.fillStyle = state.cardInk;
    ctx.textAlign = "left";
    ctx.font = "600 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(state.sender || "Bingkay AR", 120, H - 120, W - 460);

    ctx.fillStyle = state.accent;
    ctx.textAlign = "right";
    ctx.font = "600 24px 'JetBrains Mono', monospace";
    ctx.fillText("Bingkay AR Studio", W - 120, H - 120);

    const slug = (state.title || "kartu").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 28);
    const link = document.createElement("a");
    link.download = "kartaar-" + (slug || "ucapan") + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    studioSaveBadge.textContent = "PNG diunduh";
  }

  // Event Listeners: Tabs
  document.querySelectorAll(".studio-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.pane;
      document.querySelectorAll(".studio-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll(".studio-pane").forEach((pane) => {
        pane.classList.toggle("d-none", pane.id !== "pane-" + target);
      });
    });
  });

  // Content Inputs
  [
    [studioKicker, "kicker"],
    [studioTitle, "title"],
    [studioMessage, "message"],
    [studioSender, "sender"],
    [studioPinCode, "pinCode"],
    [studioSongTitle, "songTitle"],
  ].forEach(([el, key]) => {
    el.addEventListener("input", () => {
      state[key] = el.value;
      renderStageCard();
      persistActiveState();
    });
  });

  receiptInputs.forEach(([lEl, vEl], idx) => {
    const syncRow = () => {
      state.receiptRows[idx] = { label: lEl.value, value: vEl.value };
      renderFormatWidget();
      persistActiveState();
    };
    lEl.addEventListener("input", syncRow);
    vEl.addEventListener("input", syncRow);
  });

  memoryInputs.forEach((el, idx) => {
    el.addEventListener("input", () => {
      state.memorySteps[idx] = el.value;
      renderFormatWidget();
      persistActiveState();
    });
  });

  studioFont.addEventListener("change", () => {
    state.font = studioFont.value;
    renderStageCard();
    persistActiveState();
  });

  document.querySelectorAll(".js-align-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.align = btn.dataset.align || "center";
      syncControlsFromState();
      renderStageCard();
      persistActiveState();
    });
  });

  studioAccentColor.addEventListener("input", () => {
    state.accent = studioAccentColor.value;
    accentHexLabel.textContent = state.accent.toUpperCase();
    renderStageCard();
    persistActiveState();
  });

  studioPattern.addEventListener("change", () => {
    state.pattern = studioPattern.value;
    renderStageCard();
    persistActiveState();
  });

  // Photo Upload with client-side resize so localStorage stays lean
  studioPhotoInput.addEventListener("change", () => {
    const file = studioPhotoInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        state.photoDataUrl = c.toDataURL("image/jpeg", 0.86);
        syncControlsFromState();
        renderStageCard();
        persistActiveState();
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });

  removePhotoBtn.addEventListener("click", () => {
    state.photoDataUrl = "";
    studioPhotoInput.value = "";
    syncControlsFromState();
    renderStageCard();
    persistActiveState();
  });

  document.querySelectorAll(".js-photo-shape").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.photoShape = btn.dataset.shape || "polaroid";
      syncControlsFromState();
      renderStageCard();
      persistActiveState();
    });
  });

  studioEffectSelect.addEventListener("change", () => {
    state.effect = studioEffectSelect.value;
    renderStageCard();
    triggerCardEffect();
    persistActiveState();
  });

  studioMusicSelect.addEventListener("change", () => {
    state.music = studioMusicSelect.value;
    if (audioPlaying) {
      stopAudioPreview();
      if (state.music !== "none") startAudioPreview();
    }
    renderStageCard();
    persistActiveState();
  });

  toggleAudioPreviewBtn.addEventListener("click", () => {
    if (audioPlaying) stopAudioPreview();
    else startAudioPreview();
  });

  replayEffectBtn.addEventListener("click", triggerCardEffect);

  document.querySelectorAll(".js-viewport-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".js-viewport-btn").forEach((b) => b.classList.toggle("active", b === btn));
      studioDeviceFrame.classList.toggle("is-wide", btn.dataset.viewport === "wide");
    });
  });

  // Envelope / PIN Lock Test
  testUnlockModeBtn.addEventListener("click", () => {
    const isPin = state.templateId === "interactive";
    lockOverlayTitle.textContent = state.title || "Ada Kejutan Untukmu";
    lockOverlayHint.textContent = isPin
      ? "Masukkan PIN rahasia untuk membuka kartu."
      : "Ketuk tombol di bawah untuk membuka kartu ucapan.";
    pinInputGroup.classList.toggle("d-none", !isPin);
    unlockPinAttempt.value = "";
    unlockPinError.classList.add("d-none");
    cardLockOverlay.classList.remove("d-none");
  });

  confirmUnlockBtn.addEventListener("click", () => {
    if (state.templateId === "interactive") {
      if (unlockPinAttempt.value.trim() !== (state.pinCode || "2408").trim()) {
        unlockPinError.classList.remove("d-none");
        return;
      }
    }
    cardLockOverlay.classList.add("d-none");
    triggerCardEffect();
  });

  // Topbar Actions
  saveDraftBtn.addEventListener("click", () => {
    const drafts = readJson(DRAFTS_KEY, []);
    const nowLabel = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    drafts.unshift({ ...state, savedAt: nowLabel });
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts.slice(0, 8)));
    renderDraftsList();
    studioSaveBadge.textContent = "Draft disimpan";
  });

  resetStudioBtn.addEventListener("click", () => {
    loadTemplate(state.templateId, false);
    studioPhotoInput.value = "";
    persistActiveState();
    studioSaveBadge.textContent = "Direset ke template";
  });

  exportPngBtn.addEventListener("click", exportCardPng);

  // Share & Save to Customer Panel
  function buildShareLink() {
    const slug = (state.title || "kartu").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24);
    const url = new URL("./index.html", window.location.href);
    url.searchParams.set("demo", state.templateId);
    url.hash = "simulasi-ar";
    return {
      displayUrl: "https://kartaar.id/" + (slug || "kartu-spesial"),
      previewUrl: url.href,
    };
  }

  publishCardBtn.addEventListener("click", () => {
    const links = buildShareLink();
    studioShareUrl.value = links.previewUrl;
    studioQrImage.src =
      "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
      encodeURIComponent(links.previewUrl);
    studioShareStatus.textContent =
      "QR siap dicetak untuk kado atau dibagikan ke WhatsApp.";
    studioShareModal.show();
  });

  copyStudioUrlBtn.addEventListener("click", () => {
    navigator.clipboard?.writeText(studioShareUrl.value);
    studioShareStatus.textContent = "Tautan kartu berhasil disalin ke clipboard.";
  });

  shareWaStudioBtn.addEventListener("click", () => {
    const text = "Aku membuatkan kartu ucapan spesial untukmu di Bingkay AR: " + studioShareUrl.value;
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
  });

  saveOrderFromStudioBtn.addEventListener("click", () => {
    const tpl = TEMPLATES[state.templateId] || TEMPLATES.interactive;
    const orders = readJson(ORDERS_KEY, []);
    const code = "MYR-STD-" + Math.floor(100000 + Math.random() * 900000);
    orders.unshift({
      id: code,
      invoice: code,
      title: tpl.name + " (Studio)",
      price: tpl.price,
      recipient: state.title,
      message: state.message,
      link: studioShareUrl.value,
      status: "active",
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 20)));
    studioShareStatus.textContent = "Tersimpan ke Panel Pelanggan (" + code + ").";
  });

  window.addEventListener("pagehide", stopAudioPreview);

  // Boot from URL param or saved active state
  const params = new URLSearchParams(window.location.search);
  const requestedTemplate = params.get("template");
  const savedActive = readJson(ACTIVE_STATE_KEY, null);

  if (requestedTemplate && TEMPLATES[requestedTemplate]) {
    loadTemplate(requestedTemplate, false);
  } else if (savedActive && TEMPLATES[savedActive.templateId]) {
    Object.assign(state, savedActive);
    syncControlsFromState();
    renderAll();
  } else {
    loadTemplate("interactive", false);
  }

  renderDraftsList();
})();
