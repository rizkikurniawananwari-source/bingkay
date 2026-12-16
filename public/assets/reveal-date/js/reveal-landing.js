/*! Nganten Reveal Date Editorial Landing Page Interactive Controller */
(function (global) {
  "use strict";

  const E = global.NgantenRevealEngine;
  const CFG = Object.assign(
    {
      imgBase: "../assets/reveal-date/img/",
      buatUrl: "./buat/",
    },
    global.NGANTEN_REVEAL_LANDING_CONFIG || {}
  );

  if (E) {
    E.setAssetBase(CFG.imgBase, CFG.imgVersion);
    E.muatFont(E.daftarFont ? Object.values(E.daftarFont) : []);
  }

  const loader = E ? new E.Loader({ kecil: true }) : null;

  // ── 1. Quick-Start Hero Form -> /tenclip/buat/?nama1=...&nama2=... ──
  const heroForm = document.getElementById("rl-hero-form");
  if (heroForm) {
    heroForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const n1 = (heroForm.querySelector('[name="nama1"]')?.value || "").trim();
      const n2 = (heroForm.querySelector('[name="nama2"]')?.value || "").trim();
      const qs = new URLSearchParams();
      if (n1) qs.set("nama1", n1);
      if (n2) qs.set("nama2", n2);
      const sep = CFG.buatUrl.includes("?") ? "&" : "?";
      global.location.href = qs.toString() ? CFG.buatUrl + sep + qs.toString() : CFG.buatUrl;
    });
  }

  // ── 3. Hero Live Canvas Stage (Cycles 6 Featured Themes) ──
  const heroStage = document.getElementById("rl-hero-layar");
  const heroCanvas = document.getElementById("rl-hero-canvas");
  const heroPauseBtn = document.getElementById("rl-hero-jeda");
  const leftCover = document.getElementById("rl-sampul-kiri");
  const rightCover = document.getElementById("rl-sampul-kanan");

  if (E && loader && heroStage && heroCanvas) {
    const FEATURED = ["jawa", "sunda", "kerajaan", "minang", "floral", "betawi"];
    let idx = 0;
    let playing = !global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let film = null;
    let dur = 10;
    let t = 0;
    let last = performance.now();
    const ctx = heroCanvas.getContext("2d", { alpha: false });

    function loadFeatured(i) {
      idx = (i + FEATURED.length) % FEATURED.length;
      const kode = FEATURED[idx];
      const prevKode = FEATURED[(idx - 1 + FEATURED.length) % FEATURED.length];
      const nextKode = FEATURED[(idx + 1) % FEATURED.length];

      if (leftCover) leftCover.src = E.urlAset("sampul/" + prevKode);
      if (rightCover) rightCover.src = E.urlAset("sampul/" + nextKode);

      const nextFilm = E.filmTema(kode, { nama1: "Laras", nama2: "Bagas" }, true);
      const imgs = E.daftarGambar(nextFilm);
      loader.muatSemua(imgs).then(() => {
        film = nextFilm;
        dur = Math.min(8.5, E.durasi(film));
        t = 0;
        E.siapkan(film, loader);
        E.gambar(ctx, film, 0, loader, { skala: heroCanvas.width / E.WIDTH });
        heroStage.classList.add("is-siap");
      });
    }

    if (heroPauseBtn) {
      const updatePauseIcon = () => {
        heroPauseBtn.setAttribute("aria-label", playing ? "Jeda contoh video" : "Putar contoh video");
        heroPauseBtn.innerHTML = playing
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
      };
      updatePauseIcon();
      heroPauseBtn.addEventListener("click", () => {
        playing = !playing;
        updatePauseIcon();
      });
    }

    loadFeatured(0);

    let heroVisible = true;
    let heroRaf = null;
    function tickHero(now) {
      heroRaf = null;
      if (!heroVisible) return;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      if (playing && film && !document.hidden) {
        t += dt;
        if (t >= dur) {
          t = 0;
          loadFeatured(idx + 1);
        } else {
          E.gambar(ctx, film, t, loader, { skala: heroCanvas.width / E.WIDTH });
        }
      }
      heroRaf = requestAnimationFrame(tickHero);
    }
    const ensureHeroLoop = () => {
      if (heroVisible && !heroRaf) {
        last = performance.now();
        heroRaf = requestAnimationFrame(tickHero);
      }
    };
    if ("IntersectionObserver" in global) {
      const heroObs = new IntersectionObserver(
        (entries) => {
          heroVisible = !!entries[0]?.isIntersecting;
          if (heroVisible) {
            ensureHeroLoop();
          } else if (heroRaf) {
            cancelAnimationFrame(heroRaf);
            heroRaf = null;
          }
        },
        { threshold: 0.01 }
      );
      heroObs.observe(heroCanvas);
    }
    ensureHeroLoop();
  }

  // ── 4. 17 Themes Showcase Hover Live Canvas Preview ──
  if (E && loader) {
    let stopActiveCard = null;
    document.querySelectorAll(".rl-tema__kartu").forEach((card) => {
      const kode = card.getAttribute("data-tema");
      const poster = card.querySelector(".rd-poster");
      const canvas = card.querySelector("canvas");
      if (!kode || !poster || !canvas) return;

      card.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType !== "mouse") return;
        if (stopActiveCard) stopActiveCard();
        let alive = true;
        let raf = null;
        const f = E.filmTema(kode, { nama1: "Laras", nama2: "Bagas" }, true);
        const d = E.durasi(f);
        stopActiveCard = () => {
          alive = false;
          if (raf) cancelAnimationFrame(raf);
          poster.classList.remove("is-siap");
        };
        loader.muatSemua(E.daftarGambar(f)).then(() => {
          if (!alive) return;
          E.siapkan(f, loader);
          const ctx = canvas.getContext("2d", { alpha: false });
          let cur = 0;
          let prev = performance.now();
          poster.classList.add("is-siap");
          function step(now) {
            if (!alive) return;
            cur += Math.min(0.08, (now - prev) / 1000);
            if (cur >= d) cur = 0;
            prev = now;
            E.gambar(ctx, f, cur, loader, { skala: canvas.width / E.WIDTH });
            raf = requestAnimationFrame(step);
          }
          raf = requestAnimationFrame(step);
        });
      });

      card.addEventListener("pointerleave", () => {
        if (stopActiveCard) {
          stopActiveCard();
          stopActiveCard = null;
        }
      });
    });
  }

  // ── 5. Scroll-Scrubbed 4-Scene Songket Minang Breakdown ──
  const alurWrap = document.getElementById("rl-alur");
  const alurCanvas = document.getElementById("rl-alur-canvas");
  const alurSteps = Array.from(document.querySelectorAll("#rl-alur-steps li"));

  if (E && loader && alurWrap && alurCanvas) {
    const minangFilm = E.filmTema("minang", { nama1: "Laras", nama2: "Bagas" }, true);
    const minangDur = E.durasi(minangFilm);
    const ctx = alurCanvas.getContext("2d", { alpha: false });
    let minangReady = false;

    const renderAlurAt = (ratio) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      if (minangReady) {
        E.gambar(ctx, minangFilm, clamped * minangDur, loader, { skala: alurCanvas.width / E.WIDTH });
      }
      const seg = 1 / alurSteps.length;
      alurSteps.forEach((li, i) => {
        const start = i * seg;
        const local = Math.max(0, Math.min(1, (clamped - start) / seg));
        const active = clamped >= start && (i === alurSteps.length - 1 || clamped < start + seg);
        li.classList.toggle("on", active);
        const bar = li.querySelector(".rl-alur__bilah i");
        if (bar) bar.style.transform = "scaleY(" + (clamped >= start ? local : 0) + ")";
      });
    };

    let alurVisible = false;
    let minangLoading = false;
    let alurRafPending = false;

    const loadMinangOnce = () => {
      if (minangLoading || minangReady) return;
      minangLoading = true;
      loader.muatSemua(E.daftarGambar(minangFilm)).then(() => {
        minangReady = true;
        E.siapkan(minangFilm, loader);
        onScrollAlur();
      });
    };

    const onScrollAlur = () => {
      const rect = alurWrap.getBoundingClientRect();
      const total = Math.max(1, alurWrap.offsetHeight - global.innerHeight);
      const progressed = -rect.top / total;
      renderAlurAt(progressed);
    };

    const scheduleScrollAlur = () => {
      if (!alurVisible || alurRafPending) return;
      alurRafPending = true;
      requestAnimationFrame(() => {
        alurRafPending = false;
        onScrollAlur();
      });
    };

    if ("IntersectionObserver" in global) {
      const alurObs = new IntersectionObserver(
        (entries) => {
          alurVisible = !!entries[0]?.isIntersecting;
          if (alurVisible) {
            loadMinangOnce();
            scheduleScrollAlur();
          }
        },
        { rootMargin: "300px 0px" }
      );
      alurObs.observe(alurWrap);
    } else {
      alurVisible = true;
      loadMinangOnce();
    }

    global.addEventListener("scroll", scheduleScrollAlur, { passive: true });
    global.addEventListener("resize", scheduleScrollAlur, { passive: true });
  }

  // ── 6. IntersectionObservers (Scroll Reveal, Couples Stagger, Sticky Mobile CTA) ──
  if ("IntersectionObserver" in global) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("masuk");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll("[data-muncul]").forEach((el) => revealObs.observe(el));

    const couplesStrip = document.getElementById("rl-pasangan-strip");
    if (couplesStrip) {
      const coupleObs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            couplesStrip.classList.add("is-tampil");
            coupleObs.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      coupleObs.observe(couplesStrip);
    }

    const ctaHp = document.getElementById("rl-cta-hp");
    const heroEl = document.getElementById("rl-hero");
    if (ctaHp && heroEl) {
      const heroObs = new IntersectionObserver(
        (entries) => {
          ctaHp.classList.toggle("tampil", !entries[0].isIntersecting);
        },
        { threshold: 0.1 }
      );
      heroObs.observe(heroEl);
    }
  } else {
    document.querySelectorAll("[data-muncul]").forEach((el) => el.classList.add("masuk"));
    const couplesStrip = document.getElementById("rl-pasangan-strip");
    if (couplesStrip) couplesStrip.classList.add("is-tampil");
  }
})(window);
