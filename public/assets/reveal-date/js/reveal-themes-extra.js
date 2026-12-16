/*! Nganten tenClip additional wedding, anniversary, and birthday themes */
(function (global) {
  "use strict";

  const E = global.NgantenRevealEngine;
  if (!E) return;

  const config = global.NGANTEN_REVEAL_CONFIG || global.NGANTEN_REVEAL_LANDING_CONFIG || {};
  const SCENE_ARTWORK_THEMES = new Set([
    "bali", "batak", "betawi", "bugis", "jawa", "minang", "sunda", "tropika",
    "floral", "buket", "eropa", "kerajaan", "minimalis", "vintage", "burgundy",
    "rumah", "panggung", "ultah-balon", "ultah-panggung", "ultah-kerajaan",
    "anniversary-burgundy", "anniversary-floral", "anniversary-eropa",
  ]);

  // ── Bespoke 2D Canvas Cultural Openings & Procedural Motifs for 8 Nusantara Themes ──
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (v) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
  const easeOutCubic = (v) => 1 - Math.pow(1 - clamp01(v), 3);
  const easeInOutSine = (v) => -(Math.cos(Math.PI * clamp01(v)) - 1) / 2;

  function drawCoverImg(ctx, img, x, y, w, h) {
    if (!img) return;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawSigerCrown(ctx, cx, cy, w, h, strokeColor, fillColor, progress) {
    const p = smoothstep(progress);
    if (p <= 0.01) return;
    const peaks = [
      [-0.50, 0.28], [-0.46, -0.05], [-0.39, 0.14], [-0.33, -0.22],
      [-0.25, 0.08], [-0.19, -0.34], [-0.11, 0.02], [-0.06, -0.44],
      [0.0, -0.62],
      [0.06, -0.44], [0.11, 0.02], [0.19, -0.34], [0.25, 0.08],
      [0.33, -0.22], [0.39, 0.14], [0.46, -0.05], [0.50, 0.28],
    ];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.82 + 0.18 * p, 0.82 + 0.18 * p);
    ctx.globalAlpha *= p;
    ctx.beginPath();
    ctx.moveTo(peaks[0][0] * w, peaks[0][1] * h);
    for (let i = 1; i < peaks.length; i++) {
      ctx.lineTo(peaks[i][0] * w, peaks[i][1] * h);
    }
    ctx.quadraticCurveTo(0, h * 0.44, peaks[0][0] * w, peaks[0][1] * h);
    ctx.closePath();
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fill();
    }
    ctx.lineWidth = Math.max(2.5, w * 0.012);
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    // Jewel dots at each peak
    ctx.fillStyle = strokeColor;
    for (let i = 1; i < peaks.length; i += 2) {
      ctx.beginPath();
      ctx.arc(peaks[i][0] * w, peaks[i][1] * h - h * 0.05, Math.max(3, w * 0.013), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPabarreAllo(ctx, cx, cy, r, rot, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    // Outer carved ring
    ctx.fillStyle = "#2A1512";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = r * 0.06;
    ctx.strokeStyle = "#E8BA56";
    ctx.stroke();
    // 16 alternating crimson & gold sun rays
    const rays = 16;
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = ((i + 0.5) / rays) * Math.PI * 2;
      const a2 = ((i + 1) / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * r * 0.34, Math.sin(a0) * r * 0.34);
      ctx.lineTo(Math.cos(a1) * r * 0.94, Math.sin(a1) * r * 0.94);
      ctx.lineTo(Math.cos(a2) * r * 0.34, Math.sin(a2) * r * 0.34);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "#A8261E" : "#E6B64E";
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, r * 0.015);
      ctx.strokeStyle = "#FBF0D9";
      ctx.stroke();
    }
    // Inner rosette
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = "#7A201A";
    ctx.fill();
    ctx.lineWidth = r * 0.04;
    ctx.strokeStyle = "#F8E5B8";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = "#F2CA66";
    ctx.fill();
    ctx.restore();
  }

  function registerHeritageOpenings() {
    if (typeof global.__ngantenRegisterPembuka !== "function" || !global.__ngantenPembukaUtils) return;
    const reg = global.__ngantenRegisterPembuka;
    const U = global.__ngantenPembukaUtils;
    const W = E.WIDTH, H = E.HEIGHT, CX = W / 2, CY = H / 2;

    // 1. ACEH: Pintoe Aceh Filigree Doors + Golden Lantern Light
    reg("aceh-pintu", {
      nama: "Pintoe Aceh", tipe: "pintu", teksSendiri: true, useTexture: true, lama: 3.8, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 198, warna: "#F8DC88", w: 860, jarak: 1.0, emas: true, halo: "rgba(10,32,26,.88)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const open = easeInOutSine((p - 0.34) / 0.66);
        const textA = 1 - smoothstep((p - 0.28) / 0.24);
        const shift = open * (W * 0.56);

        // Left & Right carved emerald doors
        for (const side of [-1, 1]) {
          ctx.save();
          const dx = side * shift;
          ctx.beginPath();
          ctx.rect(side < 0 ? dx : CX + dx, 0, CX, H);
          ctx.clip();
          ctx.fillStyle = "#0F312A";
          ctx.fillRect(dx, 0, W, H);
          if (tex) {
            ctx.save();
            ctx.translate(dx, 0);
            drawCoverImg(ctx, tex, 0, 0, W, H);
            ctx.restore();
          }
          // Subtle inner door trim
          ctx.strokeStyle = "#E8C067";
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(CX + dx - side * 5, 0);
          ctx.lineTo(CX + dx - side * 5, H);
          ctx.stroke();
          ctx.restore();
        }

        // Glowing Pintoe Aceh pointed arch filigree medallion splitting with doors
        const medA = 1 - smoothstep((p - 0.55) / 0.35);
        if (medA > 0.01) {
          for (const side of [-1, 1]) {
            ctx.save();
            const dx = side * shift;
            ctx.beginPath();
            ctx.rect(side < 0 ? dx : CX + dx, 0, CX, H);
            ctx.clip();
            ctx.translate(CX + dx, CY - 80);
            ctx.globalAlpha *= medA;
            ctx.fillStyle = "rgba(14,48,40,.92)";
            ctx.strokeStyle = "#F0C96E";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(0, -250);
            ctx.quadraticCurveTo(210, -110, 175, 130);
            ctx.quadraticCurveTo(0, 235, 0, 235);
            ctx.quadraticCurveTo(0, 235, -175, 130);
            ctx.quadraticCurveTo(-210, -110, 0, -250);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(255,232,168,.75)";
            ctx.beginPath();
            ctx.moveTo(0, -195);
            ctx.lineTo(118, 0);
            ctx.lineTo(0, 170);
            ctx.lineTo(-118, 0);
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }
        }
        // Golden light rays pouring from center seam as doors part
        if (open > 0.02) {
          U.cahaya(ctx, CX, CY - 40, 760, "255,226,156", Math.sin(open * Math.PI) * 0.72);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY + 290, textA, { t });
        }
      },
    });

    // 2. PALEMBANG: Kipas Songket Emas 13-Blade Folding Fan Reveal
    reg("palembang-kipas", {
      nama: "Kipas Songket", tipe: "kipas", teksSendiri: true, useTexture: true, lama: 3.8, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 204, warna: "#F8D882", w: 860, jarak: 1.0, emas: true, halo: "rgba(44,8,18,.9)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const veilA = 1 - smoothstep((p - 0.35) / 0.45);
        const fanSweep = easeInOutSine((p - 0.30) / 0.68);
        const textA = 1 - smoothstep((p - 0.28) / 0.24);

        if (veilA > 0.01) {
          ctx.save();
          ctx.globalAlpha *= veilA;
          ctx.fillStyle = "#3D0E1E";
          ctx.fillRect(0, 0, W, H);
          if (tex) drawCoverImg(ctx, tex, 0, 0, W, H);
          ctx.restore();
        }

        // Giant 13-blade radial Songket folding fan sweeping open from bottom-center
        const pivotX = CX, pivotY = H + 120;
        const radius = H * 1.18;
        const blades = 13;
        const totalArc = Math.PI * 1.05;
        const openAngle = totalArc * (1 - fanSweep);
        if (openAngle > 0.03) {
          const step = openAngle / blades;
          const startAng = -Math.PI / 2 - openAngle / 2;
          for (let i = 0; i < blades; i++) {
            const a0 = startAng + i * step;
            const a1 = a0 + step + 0.012;
            ctx.save();
            ctx.translate(pivotX, pivotY);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius, a0, a1);
            ctx.closePath();
            ctx.clip();
            ctx.fillStyle = i % 2 === 0 ? "#6C1630" : "#521024";
            ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
            if (tex) {
              ctx.rotate((a0 + a1) / 2 + Math.PI / 2);
              drawCoverImg(ctx, tex, -W / 2, -radius, W, radius);
            }
            ctx.restore();

            // Gold fan rib & scalloped edge
            ctx.save();
            ctx.translate(pivotX, pivotY);
            ctx.strokeStyle = "#F0C562";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
            ctx.stroke();
            ctx.restore();
          }
        }
        if (fanSweep > 0.05 && fanSweep < 0.95) {
          U.cahaya(ctx, CX, CY, 820, "255,216,136", Math.sin(fanSweep * Math.PI) * 0.6);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY - 40, textA, { t });
        }
      },
    });

    // 3. LAMPUNG: Mahkota Siger Pepadun Emas + Tapis Proscenium Veil
    reg("lampung-siger", {
      nama: "Siger Pepadun", tipe: "siger", teksSendiri: true, useTexture: true, lama: 3.9, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 198, warna: "#FCE29A", w: 860, jarak: 1.0, emas: true, halo: "rgba(38,22,6,.9)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const lift = easeInOutSine((p - 0.36) / 0.64);
        const crownIn = easeOutCubic(p / 0.30);
        const textA = 1 - smoothstep((p - 0.30) / 0.24);
        const offsetY = -lift * (H + 220);

        ctx.save();
        ctx.translate(0, offsetY);
        ctx.fillStyle = "#24160A";
        ctx.fillRect(0, 0, W, H);
        if (tex) drawCoverImg(ctx, tex, 0, 0, W, H);
        // Subtle dark center vignette for gold Siger contrast
        const vig = ctx.createRadialGradient(CX, CY - 120, 80, CX, CY - 120, 620);
        vig.addColorStop(0, "rgba(26,14,4,.62)");
        vig.addColorStop(1, "rgba(26,14,4,.15)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        // Glowing golden Siger Pepadun crown
        const grad = ctx.createLinearGradient(CX - 260, CY - 340, CX + 260, CY - 60);
        grad.addColorStop(0, "#B88228");
        grad.addColorStop(0.5, "#FFE394");
        grad.addColorStop(1, "#A66E1C");
        drawSigerCrown(ctx, CX, CY - 180, 560, 290, "#FFF2C2", grad, crownIn);

        // Golden bottom Tapis hem border
        ctx.fillStyle = "#E6B84C";
        ctx.fillRect(0, H - 16, W, 16);
        ctx.restore();

        if (lift > 0.04) {
          U.cahaya(ctx, CX, H + offsetY, 720, "255,222,138", Math.sin(lift * Math.PI) * 0.65);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY + 140 + offsetY * 0.4, textA, { t });
        }
      },
    });

    // 4. BANJAR: Riak Air Sungai Barito & Teratai Sasirangan
    reg("banjar-air", {
      nama: "Riak Sasirangan", tipe: "riak", teksSendiri: true, useTexture: true, lama: 3.6, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 198, warna: "#FFF3E0", w: 860, jarak: 1.0, halo: "rgba(44,16,52,.85)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const iris = easeInOutSine((p - 0.30) / 0.70);
        const textA = 1 - smoothstep((p - 0.26) / 0.22);
        const holeR = iris * 1260;

        // Sasirangan cloth with expanding ripple-iris cutout
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        if (holeR > 2) ctx.arc(CX, CY, holeR, 0, Math.PI * 2, true);
        ctx.clip("evenodd");
        ctx.fillStyle = "#3B1B42";
        ctx.fillRect(0, 0, W, H);
        if (tex) drawCoverImg(ctx, tex, 0, 0, W, H);
        ctx.restore();

        // Concentric glowing golden-lilac water ripples expanding from center
        for (let i = 0; i < 4; i++) {
          const rp = clamp01(p * 1.45 - i * 0.14);
          if (rp <= 0 || rp >= 1) continue;
          const r = 60 + easeOutCubic(rp) * 1160;
          ctx.save();
          ctx.strokeStyle = i % 2 === 0 ? "rgba(255,228,176,.72)" : "rgba(232,196,248,.62)";
          ctx.lineWidth = Math.max(2, (1 - rp) * 10);
          ctx.beginPath();
          ctx.arc(CX, CY, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (iris > 0.02 && iris < 0.92) {
          U.cahaya(ctx, CX, CY, 620, "245,214,255", Math.sin(iris * Math.PI) * 0.55);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY, textA, { t });
        }
      },
    });

    // 5. DAYAK KENYAH: Sayap Burung Enggang (Hornbill Shield Wings)
    reg("kenyah-sayap", {
      nama: "Sayap Enggang", tipe: "sayap", teksSendiri: true, useTexture: true, lama: 3.8, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 196, warna: "#FCE4A6", w: 860, jarak: 1.0, halo: "rgba(18,40,34,.88)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const spread = easeInOutSine((p - 0.34) / 0.66);
        const textA = 1 - smoothstep((p - 0.28) / 0.22);

        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(CX, H * 0.72);
          ctx.rotate(side * spread * 1.15);
          ctx.translate(side * spread * 340, -H * 0.72);
          ctx.beginPath();
          ctx.rect(side < 0 ? -W : 0, -240, W, H + 480);
          ctx.clip();
          ctx.fillStyle = "#163A33";
          ctx.fillRect(-W, -240, W * 2, H + 480);
          if (tex) drawCoverImg(ctx, tex, -CX, 0, W, H);
          // Dayak Kenyah geometric beadwork vertical trim along the wing seam
          const colors = ["#F0C448", "#C83428", "#2B9CA8", "#FAF2DF"];
          for (let k = 0; k < 24; k++) {
            ctx.fillStyle = colors[k % colors.length];
            ctx.beginPath();
            ctx.arc(-side * 22, 80 + k * 76, 11, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = "#F0C448";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(-side * 4, 0);
          ctx.lineTo(-side * 4, H);
          ctx.stroke();
          ctx.restore();
        }
        if (spread > 0.04) {
          U.cahaya(ctx, CX, CY - 80, 740, "255,238,186", Math.sin(spread * Math.PI) * 0.62);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY - 30, textA, { t });
        }
      },
    });

    // 6. SASAK: Alat Tenun Subahnale Interlacing Loom Bands
    reg("sasak-tenun", {
      nama: "Tenun Subahnale", tipe: "tenun", teksSendiri: true, useTexture: true, lama: 3.8, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 198, warna: "#FFF3DC", w: 860, jarak: 1.0, halo: "rgba(24,32,56,.9)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const part = easeInOutSine((p - 0.34) / 0.66);
        const textA = 1 - smoothstep((p - 0.28) / 0.22);
        const bands = 10;
        const bandH = Math.ceil(H / bands);

        for (let i = 0; i < bands; i++) {
          const dir = i % 2 === 0 ? -1 : 1;
          const stagger = clamp01((part - (i % 3) * 0.06) / 0.82);
          const dx = dir * easeInOutSine(stagger) * (W + 80);
          const y = i * bandH;
          ctx.save();
          ctx.beginPath();
          ctx.rect(dx, y, W, bandH + 1);
          ctx.clip();
          ctx.fillStyle = "#222E4C";
          ctx.fillRect(dx, y, W, bandH + 1);
          if (tex) {
            ctx.save();
            ctx.translate(dx, 0);
            drawCoverImg(ctx, tex, 0, 0, W, H);
            ctx.restore();
          }
          // Glowing golden-terracotta weft thread along band edge
          ctx.fillStyle = i % 2 === 0 ? "rgba(232,162,92,.65)" : "rgba(245,226,184,.5)";
          ctx.fillRect(dx, y, W, 3);
          ctx.restore();
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY, textA, { t });
        }
      },
    });

    // 7. TORAJA: Ukiran Pa'barre Allo Berputar & Pintu Tongkonan
    reg("toraja-matahari", {
      nama: "Pa'barre Allo", tipe: "matahari", teksSendiri: true, useTexture: true, lama: 3.9, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 198, warna: "#FCE4A4", w: 860, jarak: 1.0, emas: true, halo: "rgba(44,12,8,.92)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const open = easeInOutSine((p - 0.36) / 0.64);
        const textA = 1 - smoothstep((p - 0.30) / 0.22);
        const shift = open * (W * 0.58);

        for (const side of [-1, 1]) {
          ctx.save();
          const dx = side * shift;
          ctx.beginPath();
          ctx.rect(side < 0 ? dx : CX + dx, 0, CX, H);
          ctx.clip();
          ctx.fillStyle = "#3E1410";
          ctx.fillRect(dx, 0, W, H);
          if (tex) {
            ctx.save();
            ctx.translate(dx, 0);
            drawCoverImg(ctx, tex, 0, 0, W, H);
            ctx.restore();
          }
          ctx.strokeStyle = "#E8B952";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(CX + dx - side * 4, 0);
          ctx.lineTo(CX + dx - side * 4, H);
          ctx.stroke();
          ctx.restore();
        }

        // Spinning Pa'barre Allo Toraja sun-disc in center
        const sunA = 1 - smoothstep((p - 0.42) / 0.36);
        const sunScale = 0.65 + easeOutCubic(p / 0.32) * 0.35 + open * 0.45;
        if (sunA > 0.01) {
          drawPabarreAllo(ctx, CX, CY - 140, 210 * sunScale, p * 1.4, sunA);
        }
        if (open > 0.03) {
          U.cahaya(ctx, CX, CY - 140, 820, "255,214,132", Math.sin(open * Math.PI) * 0.72);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY + 230, textA, { t });
        }
      },
    });

    // 8. BIAK: Ombak Pirus Pasifik & Kilau Mutiara
    reg("biak-ombak", {
      nama: "Ombak Biak", tipe: "ombak", teksSendiri: true, useTexture: true, lama: 3.7, src: [],
      gaya: { huruf: "Great Vibes", ukuran: 200, warna: "#FFF8EC", w: 860, jarak: 1.0, halo: "rgba(12,56,74,.88)" },
      gambar(ctx, aset, p, t, state) {
        const tex = aset.ambil(state.desain?.pembuka?.tekstur);
        const sweep = easeInOutSine((p - 0.32) / 0.68);
        const textA = 1 - smoothstep((p - 0.28) / 0.22);

        // Top & bottom ocean wave curtains sweeping apart
        const waveColors = ["#114B60", "#1E728A", "#56B2C4", "#D8F4F8"];
        for (const dir of [-1, 1]) {
          const baseY = CY + dir * sweep * (CY + 240);
          ctx.save();
          ctx.beginPath();
          if (dir < 0) {
            ctx.moveTo(0, 0);
            ctx.lineTo(W, 0);
            ctx.lineTo(W, baseY);
            for (let x = W; x >= 0; x -= 45) {
              ctx.lineTo(x, baseY + Math.sin(x * 0.014 + t * 2.5) * 34);
            }
          } else {
            ctx.moveTo(0, H);
            ctx.lineTo(W, H);
            ctx.lineTo(W, baseY);
            for (let x = W; x >= 0; x -= 45) {
              ctx.lineTo(x, baseY - Math.sin(x * 0.014 - t * 2.5) * 34);
            }
          }
          ctx.closePath();
          ctx.clip();
          ctx.fillStyle = waveColors[0];
          ctx.fillRect(0, 0, W, H);
          if (tex) drawCoverImg(ctx, tex, 0, 0, W, H);
          ctx.restore();

          // Luminous sea-foam crest line
          ctx.save();
          ctx.strokeStyle = "rgba(235,252,255,.88)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 30) {
            const wy = baseY + dir * -Math.sin(x * 0.014 + dir * t * 2.5) * 34;
            x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
          }
          ctx.stroke();
          ctx.restore();
        }
        if (sweep > 0.04) {
          U.cahaya(ctx, CX, CY, 740, "210,248,255", Math.sin(sweep * Math.PI) * 0.65);
        }
        if (textA > 0.01) {
          U.teks(ctx, state, this.gaya, CX, CY, textA, { t });
        }
      },
    });
  }

  // Register procedural cultural motifs & ornate dividers drawn inside scenes
  global.__ngantenDrawAdatMotif = function (ctx, layer, opts) {
    const p = smoothstep(opts?.p == null ? 1 : opts.p);
    const t = opts?.t || 0;
    const w = layer.w || 300;
    const h = layer.h || 60;
    const c1 = layer.isi || "#C89B3C";
    const c2 = layer.isi2 || "#794536";
    if (p <= 0.005) return;

    ctx.save();
    ctx.globalAlpha *= p;

    switch (layer.motif) {
      case "aceh-arch": {
        // Delicate animated Pintoe Aceh pointed filigree crown above names/Save the Date
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-w * 0.45 * p, h * 0.35);
        ctx.quadraticCurveTo(-w * 0.22 * p, -h * 0.15, 0, -h * 0.48);
        ctx.quadraticCurveTo(w * 0.22 * p, -h * 0.15, w * 0.45 * p, h * 0.35);
        ctx.stroke();
        // Center diamond jewel
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.48 - 14);
        ctx.lineTo(10, -h * 0.48);
        ctx.lineTo(0, -h * 0.48 + 14);
        ctx.lineTo(-10, -h * 0.48);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "palembang-songket": {
        // Rotating subtle golden lotus-starburst medallion behind Save the Date
        ctx.rotate(t * 0.12);
        const r = Math.min(w, h) * 0.48 * p;
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.32);
          ctx.quadraticCurveTo(r * 0.18, -r * 0.65, 0, -r);
          ctx.quadraticCurveTo(-r * 0.18, -r * 0.65, 0, -r * 0.32);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.setLineDash([8, 8]);
        ctx.stroke();
        break;
      }
      case "lampung-siger": {
        const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        grad.addColorStop(0, c2);
        grad.addColorStop(0.5, "#F6D478");
        grad.addColorStop(1, c2);
        drawSigerCrown(ctx, 0, 0, w, h, "#FFF0BE", grad, p);
        break;
      }
      case "banjar-lampion": {
        // Gentle glowing floating river lanterns rising softly
        for (let i = 0; i < 5; i++) {
          const seed = i * 1.7 + 0.4;
          const lx = Math.sin(seed * 3.1) * (w * 0.42) + Math.sin(t * 0.6 + seed) * 18;
          const ly = ((h * 0.5 - ((t * 36 + i * 110) % h)) * 0.85);
          const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46);
          glow.addColorStop(0, "rgba(255,228,156,.75)");
          glow.addColorStop(0.5, "rgba(255,196,120,.28)");
          glow.addColorStop(1, "rgba(255,196,120,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx, ly, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFF1C8";
          ctx.beginPath();
          ctx.ellipse(lx, ly, 9, 13, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "kenyah-manik": {
        // Animated Dayak Kenyah diamond beadwork crest
        const colors = ["#2B9CA8", "#F0C448", "#C83428", "#FAF2DF"];
        const r = Math.min(w, h) * 0.45 * p;
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 1.5, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 1.5, 0);
        ctx.closePath();
        ctx.stroke();
        const dots = 12;
        for (let i = 0; i < dots; i++) {
          const u = i / dots;
          const seg = Math.floor(u * 4);
          const f = (u * 4) % 1;
          const pts = [[0, -r], [r * 1.5, 0], [0, r], [-r * 1.5, 0]];
          const a = pts[seg], b = pts[(seg + 1) % 4];
          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "sasak-benang": {
        // Woven indigo & terracotta threads drawing left-to-right & right-to-left
        const hw = (w / 2) * p;
        ctx.lineWidth = 4;
        ctx.strokeStyle = c1;
        ctx.beginPath();
        ctx.moveTo(-hw, -h * 0.35);
        ctx.lineTo(hw, -h * 0.35);
        ctx.stroke();
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(-hw, h * 0.35);
        ctx.lineTo(hw, h * 0.35);
        ctx.stroke();
        ctx.setLineDash([]);
        // Subahnale center diamond
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(14, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-14, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "toraja-allo": {
        drawPabarreAllo(ctx, 0, 0, Math.min(w, h) * 0.46 * p, t * 0.18, 0.24);
        break;
      }
      case "biak-kompas": {
        // Rotating coastal compass rose + subtle pearl glint
        const r = Math.min(w, h) * 0.46 * p;
        ctx.rotate(t * 0.14);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          const len = i % 2 === 0 ? r : r * 0.62;
          ctx.fillStyle = i % 2 === 0 ? c1 : c2;
          ctx.beginPath();
          ctx.moveTo(0, -len);
          ctx.lineTo(8, 0);
          ctx.lineTo(0, -len * 0.18);
          ctx.lineTo(-8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      default: {
        // Ornate cultural divider with central diamond / wave accent
        const hw = (w / 2) * p;
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-hw, 0);
        ctx.lineTo(-22, 0);
        ctx.moveTo(22, 0);
        ctx.lineTo(hw, 0);
        ctx.stroke();
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(13, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  registerHeritageOpenings();

  // Bespoke motion direction for the 8 Nusantara heritage themes, each with its own
  // signature opening, procedural cultural motifs, typography treatment, and living atmosphere.
  const HERITAGE_DIRECTION = {
    aceh: {
      opening: "aceh-pintu",
      openingTexture: "adegan/aceh-pembuka",
      kabarY: [620, 770],
      namaStyle: { emas: false, masuk: "tulis" },
      nama: { tipe: "maju", lama: 1.85, x: 540, y: 1120, jauh: 2.3, cahaya: "255,236,192" },
      simpan: { tipe: "halaman", lama: 1.7, kertas: "#F1E3C6" },
      tanggal: { tipe: "geser", arah: "atas", lama: 1.95, lembut: 440, kabut: { warna: "252,244,228", lebar: 540, pekat: 0.85 } },
      motifs: [
        { adegan: "nama", motif: "aceh-arch", x: 540, y: 315, w: 540, h: 110, isi: "#C69538", mulai: 1.0, lama: 1.2 },
        { adegan: "simpan", motif: "aceh-arch", x: 540, y: 550, w: 560, h: 120, isi: "#C69538", mulai: 1.1, lama: 1.1 },
      ],
      props: [{
        adegan: "kabar", src: "gerak/aceh", x: 540, y: 1690, w: 410, h: 258, dalam: 1.08, bayangan: true,
        masuk: { tipe: "jalur", mulai: 0.6, lama: 2.0, jalur: [{ p: 0, dy: 340, s: 1.08, a: 0 }, { p: 0.35, dy: 90, s: 1.03, a: 1, e: "keluar" }, { p: 1, dy: 0, s: 1, e: "mulus" }] },
        hidup: { tipe: "napas", besar: 0.5 },
      }],
      atmosphere: [
        ["floral", "sinar", "kabar", 0.48],
        ["minang", "emas", "kabar", 0.72],
        ["floral", "sinar-nama", "nama", 0.45],
        ["jawa", "serbuk", "nama", 0.65],
        ["jawa", "serbuk", "simpan", 0.55],
        ["floral", "kelopak-simpan", "simpan", 0.55],
        ["jawa", "sinar", "tanggal", 0.5],
        ["jawa", "serbuk-tanggal", "tanggal", 0.68],
      ],
    },
    palembang: {
      opening: "palembang-kipas",
      openingTexture: "adegan/palembang-tirai",
      kabarY: [580, 735],
      namaStyle: { emas: false, masuk: "tulis" },
      nama: { tipe: "maju", lama: 1.85, x: 540, y: 1120, jauh: 2.35, cahaya: "255,226,182" },
      simpan: { tipe: "tirai", lama: 2.1, src: "adegan/palembang-tirai" },
      simpanDelay: 1.85,
      tanggal: { tipe: "tinta", lama: 1.9 },
      motifs: [
        { adegan: "simpan", motif: "palembang-songket", x: 540, y: 810, w: 620, h: 620, isi: "rgba(182,126,38,.36)", mulai: 1.6, lama: 1.3 },
      ],
      props: [{
        adegan: "simpan", src: "gerak/palembang", x: 540, y: 1690, w: 940, h: 470, dalam: 1.08, bayangan: true,
        masuk: { tipe: "jalur", mulai: 1.55, lama: 1.9, jalur: [{ p: 0, sx: 0.16, sy: 0.84, dy: 160, a: 0 }, { p: 0.42, sx: 0.78, sy: 0.96, dy: 28, a: 1, e: "keluar" }, { p: 1, sx: 1, sy: 1, dy: 0, e: "mulus" }] },
        hidup: { tipe: "ayun", besar: 0.35 },
      }],
      atmosphere: [
        ["minang", "sinar", "kabar", 0.52],
        ["minang", "emas", "kabar", 0.7],
        ["batak", "riak", "kabar", 0.55],
        ["minang", "emas-nama", "nama", 0.75],
        ["floral", "kelopak-nama", "nama", 0.55],
        ["minang", "emas-nama", "simpan", 0.7],
        ["jawa", "sinar", "tanggal", 0.5],
        ["jawa", "serbuk-tanggal", "tanggal", 0.72],
      ],
    },
    lampung: {
      opening: "lampung-siger",
      openingTexture: "adegan/lampung-tirai",
      kabarY: [540, 695],
      namaStyle: { masuk: "ukir" },
      nama: { tipe: "buka", lama: 1.85, cahaya: "255,232,184" },
      simpan: { tipe: "tirai", lama: 2.1, src: "adegan/lampung-tirai" },
      simpanDelay: 1.85,
      tanggal: { tipe: "kipas", lama: 2.0, warna: ["#583A19", "#9B6C24", "#DFC082"] },
      motifs: [
        { adegan: "nama", motif: "lampung-siger", x: 540, y: 270, w: 300, h: 145, isi: "#F0C866", isi2: "#9B6C24", mulai: 0.9, lama: 1.1 },
      ],
      props: [
        {
          adegan: "simpan", src: "gerak/lampung", x: 310, y: 1580, w: 660, h: 195, putar: -6, dalam: 1.06, bayangan: true,
          masuk: { tipe: "jalur", mulai: 1.55, lama: 1.85, jalur: [{ p: 0, dx: -760, dy: 40, a: 0 }, { p: 0.55, dx: 24, dy: -6, a: 1, e: "keluar" }, { p: 1, dx: 0, dy: 0, e: "mulus" }] },
        },
        {
          adegan: "simpan", src: "gerak/lampung", x: 770, y: 1715, w: 640, h: 190, putar: 7, balik: true, dalam: 1.08, bayangan: true,
          masuk: { tipe: "jalur", mulai: 1.8, lama: 1.85, jalur: [{ p: 0, dx: 760, dy: 45, a: 0 }, { p: 0.55, dx: -24, dy: -6, a: 1, e: "keluar" }, { p: 1, dx: 0, dy: 0, e: "mulus" }] },
        },
      ],
      atmosphere: [
        ["floral", "sinar", "kabar", 0.5],
        ["minang", "awan", "kabar", 0.55],
        ["minang", "emas", "kabar", 0.62],
        ["minang", "emas-nama", "nama", 0.72],
        ["floral", "sinar-nama", "nama", 0.48],
        ["jawa", "serbuk", "simpan", 0.62],
        ["floral", "sinar", "tanggal", 0.55],
        ["jawa", "serbuk-tanggal", "tanggal", 0.68],
      ],
    },
    banjar: {
      opening: "banjar-air",
      openingTexture: "adegan/banjar-pembuka",
      kabarY: [560, 715],
      namaStyle: { masuk: "tulis" },
      nama: { tipe: "geser", arah: "bawah", lama: 2.0, lembut: 420, kabut: { warna: "244,234,248", lebar: 580, pekat: 0.92 } },
      simpan: { tipe: "tinta", lama: 1.9 },
      tanggal: { tipe: "awan", lama: 1.95, warna: "244,232,248", dasar: "#E8D8EE" },
      motifs: [
        { adegan: "simpan", motif: "banjar-lampion", x: 540, y: 960, w: 920, h: 1300, mulai: 0.8, lama: 1.2 },
      ],
      props: [{
        adegan: "kabar", src: "gerak/banjar", x: 540, y: 1615, w: 390, h: 106, dalam: 1.04, bayangan: false,
        masuk: { tipe: "jalur", mulai: 0.2, lama: 6.2, jalur: [{ p: 0, dx: -740, dy: 0, r: 0, a: 0 }, { p: 0.1, dx: -590, dy: 2, r: 0.5, a: 1, e: "lurus" }, { p: 0.55, dx: 60, dy: -2, r: -0.5, a: 1, e: "lurus" }, { p: 0.9, dx: 590, dy: 2, r: 0.5, a: 1, e: "lurus" }, { p: 1, dx: 760, dy: 0, r: 0, a: 0, e: "lurus" }] },
        hidup: { tipe: "apung", besar: 0.32 },
      }],
      atmosphere: [
        ["batak", "riak", "kabar", 0.68],
        ["sunda", "kabut-jauh", "kabar", 0.55],
        ["eropa", "kunang", "nama", 0.65],
        ["floral", "kelopak-nama", "nama", 0.55],
        ["floral", "kelopak-simpan", "simpan", 0.58],
        ["rumah", "kilau-simpan", "simpan", 0.55],
        ["batak", "riak", "tanggal", 0.62],
        ["sunda", "kabut-jauh", "tanggal", 0.58],
      ],
    },
    kenyah: {
      opening: "kenyah-sayap",
      openingTexture: "adegan/kenyah-pembuka",
      kabarY: [535, 690],
      namaStyle: { masuk: "ukir" },
      nama: { tipe: "geser", arah: "kanan", lama: 1.95, lembut: 380, kabut: { warna: "242,246,232", lebar: 540, pekat: 0.88 } },
      simpan: { tipe: "halaman", lama: 1.75, kertas: "#EFE2C4" },
      tanggal: { tipe: "buka", lama: 1.85, cahaya: "255,244,208" },
      motifs: [
        { adegan: "simpan", motif: "kenyah-manik", x: 540, y: 540, w: 280, h: 140, isi: "#8C5A24", mulai: 1.0, lama: 1.1 },
      ],
      props: [{
        adegan: "kabar", src: "gerak/kenyah", x: 118, y: 385, w: 124, h: 556, dalam: 1.1, bayangan: true,
        masuk: { tipe: "jalur", mulai: 0.25, lama: 2.1, tumpu: "atas", jalur: [{ p: 0, dy: -660, r: -11 }, { p: 0.56, dy: 16, r: 9, e: "keluar" }, { p: 0.82, dy: -6, r: -4, e: "mulus" }, { p: 1, dy: 0, r: 1.5, e: "mulus" }] },
        hidup: { tipe: "gantung", besar: 0.82 },
      }],
      atmosphere: [
        ["sunda", "kabut-jauh", "kabar", 0.62],
        ["floral", "sinar", "kabar", 0.48],
        ["jawa", "burung", "kabar", 0.55],
        ["floral", "sinar-nama", "nama", 0.48],
        ["batak", "debu", "nama", 0.65],
        ["jawa", "serbuk", "simpan", 0.58],
        ["sunda", "kabut-jauh", "tanggal", 0.58],
        ["floral", "sinar", "tanggal", 0.52],
      ],
    },
    sasak: {
      opening: "sasak-tenun",
      openingTexture: "adegan/sasak-pembuka",
      kabarY: [570, 725],
      namaStyle: { masuk: "tulis" },
      nama: { tipe: "geser", arah: "atas", lama: 1.9, lembut: 460 },
      simpan: { tipe: "kain", lama: 1.9, dari: "kanan", src: "adegan/sasak-pembuka" },
      simpanDelay: 1.75,
      tanggal: { tipe: "halaman", lama: 1.75, kertas: "#ECDAC0" },
      motifs: [
        { adegan: "simpan", motif: "sasak-benang", x: 540, y: 1120, w: 680, h: 70, isi: "#303D61", isi2: "#9B4A32", mulai: 1.65, lama: 1.4 },
      ],
      props: [{
        adegan: "simpan", src: "gerak/sasak", x: 540, y: 1585, w: 420, h: 128, dalam: 1.08, bayangan: true,
        hilang: 4.5, lamaHilang: 0.35,
        masuk: { tipe: "jalur", mulai: 1.65, lama: 3.1, jalur: [{ p: 0, dx: -780, dy: -14, r: -4 }, { p: 0.36, dx: 260, dy: -6, r: 3, e: "keluar" }, { p: 0.68, dx: -210, dy: 28, r: -4, e: "masukKeluarSinus" }, { p: 1, dx: 790, dy: 64, r: 2, e: "mulus" }] },
      }],
      atmosphere: [
        ["sunda", "awan", "kabar", 0.62],
        ["floral", "sinar", "kabar", 0.48],
        ["floral", "kelopak", "kabar", 0.5],
        ["floral", "sinar-nama", "nama", 0.45],
        ["jawa", "serbuk", "nama", 0.6],
        ["minang", "emas-nama", "simpan", 0.62],
        ["jawa", "sinar", "tanggal", 0.52],
        ["jawa", "burung-tanggal", "tanggal", 0.55],
      ],
    },
    toraja: {
      opening: "toraja-matahari",
      openingTexture: "adegan/toraja-pembuka",
      kabarY: [560, 715],
      namaStyle: { masuk: "ukir" },
      nama: { tipe: "geser", arah: "kanan", lama: 2.0, lembut: 280, jembatan: [{ src: "gerak/toraja", w: 470, bawah: 1980, laju: 1.72 }] },
      simpan: { tipe: "maju", lama: 1.85, x: 540, y: 1120, jauh: 2.25, cahaya: "255,234,192" },
      tanggal: { tipe: "geser", arah: "atas", lama: 1.95, lembut: 420, kabut: { warna: "248,242,230", lebar: 560, pekat: 0.88 } },
      motifs: [
        { adegan: "simpan", motif: "toraja-allo", x: 540, y: 810, w: 660, h: 660, mulai: 0.85, lama: 1.3 },
      ],
      props: [],
      atmosphere: [
        ["sunda", "kabut-jauh", "kabar", 0.68],
        ["minang", "awan", "kabar", 0.55],
        ["jawa", "burung", "kabar", 0.58],
        ["sunda", "kabut-jauh", "nama", 0.56],
        ["floral", "sinar-nama", "nama", 0.48],
        ["minang", "emas-nama", "simpan", 0.65],
        ["sunda", "kabut-jauh", "tanggal", 0.62],
        ["jawa", "sinar", "tanggal", 0.52],
      ],
    },
    biak: {
      opening: "biak-ombak",
      openingTexture: "adegan/biak-pembuka",
      kabarY: [540, 695],
      namaStyle: { masuk: "tulis" },
      nama: { tipe: "awan", lama: 1.95, warna: "242,252,255", dasar: "#D6EEF6" },
      simpan: { tipe: "tinta", lama: 1.9 },
      tanggal: { tipe: "buka", lama: 1.85, cahaya: "255,236,198" },
      motifs: [
        { adegan: "simpan", motif: "biak-kompas", x: 830, y: 1470, w: 280, h: 280, isi: "rgba(25,82,104,.55)", isi2: "rgba(155,90,66,.55)", mulai: 1.0, lama: 1.3 },
      ],
      props: [{
        adegan: "kabar", src: "gerak/biak", x: 540, y: 1405, w: 350, h: 148, dalam: 0.9, bayangan: false,
        masuk: { tipe: "jalur", mulai: 0.15, lama: 6.4, jalur: [{ p: 0, dx: -440, dy: 68, s: 0.84, r: -1, a: 0 }, { p: 0.12, dx: -300, dy: 48, s: 0.78, r: 0, a: 1, e: "lurus" }, { p: 0.55, dx: 120, dy: -18, s: 0.60, r: 0.8, a: 1, e: "lurus" }, { p: 0.9, dx: 480, dy: -74, s: 0.45, r: 0, a: 0.9, e: "lurus" }, { p: 1, dx: 620, dy: -94, s: 0.40, r: 0, a: 0, e: "lurus" }] },
        hidup: { tipe: "apung", besar: 0.3 },
      }],
      atmosphere: [
        ["bugis", "awan", "kabar", 0.65],
        ["bugis", "kawanan", "kabar", 0.62],
        ["batak", "riak", "kabar", 0.65],
        ["bali", "kabut-nama", "nama", 0.48],
        ["bali", "kilau", "nama", 0.55],
        ["bali", "air", "simpan", 0.58],
        ["bali", "kilau", "simpan", 0.58],
        ["bali", "air-tanggal", "tanggal", 0.65],
        ["bali", "matahari", "tanggal", 0.55],
      ],
    },
  };

  const EXTRA_THEMES = [
    {
      kode: "anniversary-burgundy",
      base: "burgundy",
      poster: "anniversary-burgundy",
      gambar: ["burgundy/bingkai", "burgundy/anniversary-burgundy-bingkai"],
      nama: "Anniversary Elegan",
      deskripsi: "Beludru burgundy, lilin hangat, dan liontin emas untuk merayakan hari jadi pernikahan.",
      kategori: ["anniversary", "elegan"],
      tag: ["Anniversary", "Elegan"],
      mode: "anniversary",
      contoh: {
        nama1: "Raka",
        nama2: "Nadia",
        tempat: "The Glass House",
        kota: "Jakarta",
      },
      pembukaTeks: "Happy\nAnniversary",
      kabarTeks: ["merayakan", "Tahun Cinta"],
      simpanTeks: ["Save", "the", "Date"],
    },
    {
      kode: "anniversary-floral",
      base: "floral",
      poster: "anniversary-floral",
      nama: "Anniversary Floral",
      deskripsi: "Taman bunga romantis dengan kolibri dan kelopak bermekaran untuk momen anniversary.",
      kategori: ["anniversary", "floral"],
      tag: ["Anniversary", "Floral"],
      mode: "anniversary",
      contoh: {
        nama1: "Dimas",
        nama2: "Clara",
        tempat: "Taman Langit",
        kota: "Bandung",
      },
      pembukaTeks: "Happy\nAnniversary",
      kabarTeks: ["selamat", "Anniversary"],
      simpanTeks: ["Save", "the", "Date"],
    },
    {
      kode: "anniversary-eropa",
      base: "eropa",
      poster: "anniversary-eropa",
      nama: "Anniversary Romantis",
      deskripsi: "Senja Tuscany, balon udara, dan mobil klasik untuk merayakan perjalanan cinta bersama.",
      kategori: ["anniversary", "elegan"],
      tag: ["Anniversary", "Elegan"],
      mode: "anniversary",
      contoh: {
        nama1: "Bima",
        nama2: "Salsa",
        tempat: "Villa Toscana",
        kota: "Bali",
      },
      pembukaTeks: "Perjalanan Cinta",
      kabarTeks: ["happy", "Anniversary"],
      simpanTeks: ["Save", "the", "Date"],
    },
    {
      kode: "ultah-balon",
      base: "rumah",
      poster: "ultah-balon",
      gambar: ["rumah/rias", "rumah/ultah-balon-rias"],
      tokohSrc: "ultah/balon-tokoh",
      tokohRatio: 453 / 1050,
      tokohVarian: {
        cewek: { src: "ultah/balon-tokoh", ratio: 453 / 1050 },
        cowok: { src: "ultah/balon-cowo", ratio: 449 / 1050 },
      },
      nama: "Ulang Tahun Balon",
      deskripsi: "Balon emas dan pastel di ruang ceria, cocok untuk undangan ulang tahun dan Sweet 17th.",
      kategori: ["ulang-tahun"],
      tag: ["Ulang Tahun"],
      mode: "ultah",
      contoh: {
        nama1: "Alya",
        nama2: "Sweet 17th",
        tempat: "Sky Lounge Ballroom",
        kota: "Jakarta",
      },
      pembukaTeks: "Kabar Seru!",
      kabarTeks: ["happy", "Birthday!"],
      simpanTeks: ["Save", "the", "Date"],
    },
    {
      kode: "ultah-panggung",
      base: "panggung",
      poster: "ultah-panggung",
      gambar: ["panggung/bingkai", "panggung/ultah-panggung-bingkai"],
      tokohSrc: "ultah/panggung-tokoh",
      tokohRatio: 532 / 1050,
      tokohVarian: {
        cewek: { src: "ultah/panggung-tokoh", ratio: 532 / 1050 },
        cowok: { src: "ultah/panggung-cowo", ratio: 507 / 1050 },
      },
      nama: "Ulang Tahun Panggung",
      deskripsi: "Panggung kertas penuh warna dengan pita dan awan ceria untuk pesta ulang tahun.",
      kategori: ["ulang-tahun"],
      tag: ["Ulang Tahun"],
      mode: "ultah",
      contoh: {
        nama1: "Kaira",
        nama2: "Turning 21",
        tempat: "Pavilion Garden",
        kota: "Surabaya",
      },
      pembukaTeks: "Ada Pesta\nSeru!",
      kabarTeks: ["you're", "Invited!"],
      simpanTeks: ["Save", "the", "Date"],
    },
    {
      kode: "ultah-kerajaan",
      base: "kerajaan",
      poster: "ultah-kerajaan",
      tokohSrc: "ultah/kerajaan-tokoh",
      tokohRatio: 652 / 1050,
      tokohVarian: {
        cewek: { src: "ultah/kerajaan-tokoh", ratio: 652 / 1050 },
        cowok: { src: "ultah/kerajaan-cowo", ratio: 372 / 1050 },
      },
      nama: "Ulang Tahun Kerajaan",
      deskripsi: "Istana dongeng, kereta kencana, dan malam berbintang untuk perayaan ulang tahun megah.",
      kategori: ["ulang-tahun", "elegan"],
      tag: ["Ulang Tahun", "Elegan"],
      mode: "ultah",
      contoh: {
        nama1: "Nayla",
        nama2: "ke-17",
        tempat: "Grand Royal Hall",
        kota: "Yogyakarta",
      },
      pembukaTeks: "Hari Istimewa...",
      kabarTeks: ["happy", "Birthday!"],
      simpanTeks: ["Save", "the", "Date"],
    },
  ];

  for (const theme of config.heritageThemes || []) {
    EXTRA_THEMES.push({
      ...theme,
      kode: theme.id,
      base: "floral",
      poster: theme.id,
      tokohSrc: theme.id + "/pasangan",
      kategori: ["adat"],
      tag: ["Adat " + theme.adat],
      mode: "nikah",
    });
  }

  const EXTRA_MAP = {};
  EXTRA_THEMES.forEach((t) => {
    EXTRA_MAP[t.kode] = t;
    if (!E.PETA_TEMA[t.kode]) {
      E.TEMA.push({
        kode: t.kode,
        base: t.base,
        nama: t.nama,
        deskripsi: t.deskripsi,
        mode: t.mode,
        contoh: t.contoh,
      });
      E.PETA_TEMA[t.kode] = E.TEMA[E.TEMA.length - 1];
    }
  });

  const EXTRA_CATS = [
    { kode: "anniversary", nama: "Anniversary" },
    { kode: "ulang-tahun", nama: "Ulang Tahun" },
  ];

  const origFilmTema = E.filmTema;
  const origFilmDariRancangan = E.filmDariRancangan;
  const origRancanganBaru = E.rancanganBaru;
  const origKategoriTema = E.kategoriTema;
  const origTagTema = E.tagTema;
  const origCocokKategori = E.cocokKategori;

  function resolveTokoh(extra, varian) {
    if (!extra) return null;
    if (extra.tokohVarian) {
      return extra.tokohVarian[varian === "cowok" ? "cowok" : "cewek"] || extra.tokohVarian.cewek;
    }
    return extra.tokohSrc ? { src: extra.tokohSrc, ratio: extra.tokohRatio } : null;
  }

  function applySceneArtwork(film, kode) {
    if (!film || !SCENE_ARTWORK_THEMES.has(kode)) return film;

    for (const layer of film.lapisan || []) {
      if (layer.jenis !== "gambar") continue;

      const isOpeningBackdrop = layer.id === "latar" && layer.adegan === "kabar";
      const isNameBackdrop = layer.id === "latar-nama" && layer.adegan === "nama";
      if (isOpeningBackdrop || isNameBackdrop) {
        layer.src = "adegan/" + kode + "-" + layer.adegan;
      }
    }

    return film;
  }

  const referenceFilms = new Map();

  function referenceFilm(kode) {
    if (!referenceFilms.has(kode)) {
      referenceFilms.set(kode, origFilmTema(kode, {}, true));
    }
    return referenceFilms.get(kode);
  }

  function heritageScenes(timings, direction) {
    const cameras = {
      kabar: {
        apung: 0.35,
        jalur: [
          { t: 0, x: E.WIDTH / 2, y: E.HEIGHT / 2 - 20, z: 1.13 },
          { t: 2.6, x: E.WIDTH / 2, y: E.HEIGHT / 2 - 8, z: 1.06, e: "mulus" },
          { t: 5.8, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.01, e: "mulus" },
          { t: 7.4, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.0, e: "mulus" },
        ],
      },
      nama: {
        apung: 0.28,
        jalur: [
          { t: 0, x: E.WIDTH / 2, y: E.HEIGHT / 2 + 12, z: 1.06 },
          { t: 2.4, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.01, e: "mulus" },
          { t: 5.2, x: E.WIDTH / 2, y: E.HEIGHT / 2 - 6, z: 1.0, e: "mulus" },
        ],
      },
      simpan: {
        apung: 0.24,
        jalur: [
          { t: 0, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.07 },
          { t: 2.2, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.02, e: "mulus" },
          { t: 4.8, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.0, e: "mulus" },
        ],
      },
      tanggal: {
        apung: 0.28,
        jalur: [
          { t: 0, x: E.WIDTH / 2, y: E.HEIGHT / 2 - 14, z: 1.09 },
          { t: 2.6, x: E.WIDTH / 2, y: E.HEIGHT / 2, z: 1.02, e: "mulus" },
          { t: 5.6, x: E.WIDTH / 2, y: E.HEIGHT / 2 + 6, z: 1.0, e: "mulus" },
        ],
      },
    };
    return timings.map((scene) => {
      const editedScene = {
        ...scene,
        kamera: cameras[scene.id] || { apung: 0.25 },
      };
      if (direction[scene.id]) {
        editedScene.ganti = { ...direction[scene.id] };
      }
      return editedScene;
    });
  }

  function heritageAtmosphere(direction) {
    const out = [];
    (direction.atmosphere || []).forEach(([from, id, adegan, opacityScale], index) => {
      const layer = referenceFilm(from).lapisan.find((candidate) => candidate.id === id);
      if (!layer) return;
      out.push({
        ...layer,
        id: "suasana-adat-" + index,
        adegan,
        masuk: { ...(layer.masuk || {}), tipe: "pudar", mulai: adegan === "kabar" ? 1.2 : 0.7, lama: 1.1 },
        opasitas: Math.min(layer.opasitas == null ? 0.75 : layer.opasitas, 0.85) * (opacityScale || 0.65),
      });
    });
    return out;
  }

  function heritageProps(direction) {
    return (direction.props || []).map((prop, index) => ({
      ...prop,
      id: "gerak-adat-" + index,
      jenis: "gambar",
    }));
  }

  function heritageMotifs(direction) {
    return (direction.motifs || []).map((m, index) => ({
      id: "motif-adat-" + index,
      adegan: m.adegan,
      jenis: "bentuk",
      bentuk: "adat-motif",
      motif: m.motif,
      x: m.x,
      y: m.y,
      w: m.w,
      h: m.h,
      isi: m.isi,
      isi2: m.isi2,
      dalam: 1,
      masuk: { tipe: "pudar", mulai: m.mulai || 0.9, lama: m.lama || 1.1 },
    }));
  }

  function buildHeritageFilm(film, theme) {
    const direction = HERITAGE_DIRECTION[theme.kode] || HERITAGE_DIRECTION.sasak;
    const timings = [
      { id: "kabar", nama: "Kabar", lama: 7.4 },
      { id: "nama", nama: "Nama", lama: 5.2, sampul: true },
      { id: "simpan", nama: "Save the Date", lama: direction.simpanDelay ? 5.2 : 4.8 },
      { id: "tanggal", nama: "Tanggal", lama: 5.6 },
    ];

    film.tema = theme.kode;
    film.pembuka = {
      kode: direction.opening || "aceh-pintu",
      mulai: 1.0,
      lama: 3.8,
      teks: "Ada kabar\nbahagia",
      tekstur: direction.openingTexture || "adegan/" + theme.kode + "-pembuka",
    };
    film.adegan = heritageScenes(timings, direction);

    const backdrops = timings.map(({ id }) => ({
      id: "latar-" + id,
      jenis: "gambar",
      src: "adegan/" + theme.kode + "-" + id,
      adegan: id,
      latar: true,
      x: E.WIDTH / 2,
      y: E.HEIGHT / 2,
      w: E.WIDTH * 1.08,
      h: E.HEIGHT * 1.08,
      dalam: 0.65,
      masuk: { tipe: "tanpa" },
    }));

    const opening = {
      id: "judul-pembuka", peran: "pembuka", jenis: "teks", adegan: "kabar",
      teks: film.pembuka.teks, sembunyi: true,
    };

    const couple = film.lapisan.find((layer) => layer.peran === "pasangan");
    if (couple) {
      if (couple.src === "floral/pasangan") {
        Object.assign(couple, { src: theme.tokohSrc, x: E.WIDTH / 2, y: 1410, w: 610, h: 805 });
      }
      couple.dalam = 1;
      couple.bayangan = true;
      couple.masuk = { tipe: "lembut", mulai: 0.65, lama: 1.35 };
      couple.hidup = { tipe: "napas", besar: 0.65 };
    }

    const kabarStart = 4.0;
    const [kabarY1, kabarY2] = direction.kabarY || [560, 715];
    const namaShift = theme.geserNama || 0;
    const namaEnter = (direction.namaStyle && direction.namaStyle.masuk) || "tulis";
    const simpanStart = direction.simpanDelay || 1.35;

    const typography = {
      ajakan1: {
        x: E.WIDTH / 2, y: kabarY1, ukuran: 88, huruf: "Cormorant Garamond", tebal: 500, miring: true,
        sekunder: true, masuk: { tipe: "bayang", mulai: kabarStart, lama: 0.9 },
      },
      ajakan: {
        x: E.WIDTH / 2, y: kabarY2, ukuran: 256, huruf: "Great Vibes", tebal: 400, miring: false,
        masuk: { tipe: "tulis", mulai: kabarStart + 0.4, lama: 1.3 },
      },
      nama1: {
        x: E.WIDTH / 2, y: 372 + namaShift, ukuran: 214, huruf: "Great Vibes", tebal: 400, miring: false,
        masuk: { tipe: namaEnter, mulai: 1.25, lama: 1.35 },
      },
      dan: {
        x: E.WIDTH / 2, y: 518 + namaShift, ukuran: 96, huruf: "Great Vibes", tebal: 400, miring: false,
        sekunder: true, masuk: { tipe: "bayang", mulai: 2.1, lama: 0.8 },
      },
      nama2: {
        x: E.WIDTH / 2, y: 662 + namaShift, ukuran: 214, huruf: "Great Vibes", tebal: 400, miring: false,
        masuk: { tipe: namaEnter, mulai: 2.4, lama: 1.35 },
      },
      simpan1: {
        x: 426, y: 720, ukuran: 224, huruf: "Great Vibes", tebal: 400, miring: false, teks: "Save",
        masuk: { tipe: "tulis", mulai: simpanStart, lama: 0.9 },
      },
      simpan2: {
        x: 716, y: 778, ukuran: 74, huruf: "Cormorant Garamond", tebal: 500, miring: true, teks: "the",
        sekunder: true, masuk: { tipe: "bayang", mulai: simpanStart + 0.55, lama: 0.8 },
      },
      simpan3: {
        x: 598, y: 902, ukuran: 224, huruf: "Great Vibes", tebal: 400, miring: false, teks: "Date",
        masuk: { tipe: "tulis", mulai: simpanStart + 0.75, lama: 0.9 },
      },
      hari: {
        x: E.WIDTH / 2, y: 655, ukuran: 60, huruf: "Cormorant Garamond", tebal: 600, miring: false,
        sekunder: true, masuk: { tipe: "bayang", mulai: 1.35, lama: 0.9 },
      },
      tgl: {
        x: E.WIDTH / 2, y: 774, ukuran: 122, huruf: "Cormorant Garamond", tebal: 600, miring: false,
        masuk: { tipe: "bayang", mulai: 1.75, lama: 1.0 },
      },
      tempat: {
        x: E.WIDTH / 2, y: 974, ukuran: 80, huruf: "Cormorant Garamond", tebal: 600, miring: false,
        masuk: { tipe: "bayang", mulai: 2.6, lama: 1.0 },
      },
      kota: {
        x: E.WIDTH / 2, y: 1062, ukuran: 54, huruf: "Cormorant Garamond", tebal: 500, miring: false,
        sekunder: true, masuk: { tipe: "bayang", mulai: 3.05, lama: 0.9 },
      },
    };

    const titles = film.lapisan.filter((layer) => layer.jenis === "teks");
    for (const layer of titles) {
      const style = typography[layer.id];
      if (!style) continue;
      layer.warna = style.sekunder ? theme.aksen : theme.warna;
      layer.huruf = style.huruf;
      layer.tebal = style.tebal;
      layer.miring = Boolean(style.miring);
      layer.halo = "rgba(255,250,240,.74)";
      layer.x = style.x;
      layer.y = style.y;
      layer.ukuran = style.ukuran;
      layer.w = 860;
      layer.tinggi = style.ukuran * 1.28;
      layer.dalam = 1;
      layer.masuk = { ...style.masuk };
      if (style.teks) layer.teks = style.teks;
      delete layer.hilang;
      delete layer.lamaHilang;
    }

    const divider = {
      id: "garis-tanggal",
      adegan: "tanggal",
      jenis: "bentuk",
      bentuk: "adat-motif",
      motif: "divider",
      x: E.WIDTH / 2,
      y: 882,
      w: 280,
      h: 28,
      isi: theme.aksen,
      isi2: theme.warna,
      perlu: "tempat",
      dalam: 1,
      masuk: { tipe: "pudar", mulai: 2.3, lama: 0.85 },
    };

    const atmosphere = heritageAtmosphere(direction);
    const props = heritageProps(direction);
    const motifs = heritageMotifs(direction);
    const bgAtmosphere = atmosphere.filter((l) => /sinar|kabut|awan|riak|air|matahari|kawanan|burung/.test(l.butir || l.id));
    const fgAtmosphere = atmosphere.filter((l) => !bgAtmosphere.includes(l));

    film.lapisan = [
      ...backdrops,
      ...bgAtmosphere,
      ...motifs,
      ...(couple ? [couple] : []),
      ...props,
      opening,
      divider,
      ...titles,
      ...fgAtmosphere,
    ];
    return film;
  }

  function applyExtraOverrides(film, extra, info, contoh, varian) {
    if (!film || !extra) return film;
    if (film.pembuka && extra.pembukaTeks) {
      film.pembuka.teks = extra.pembukaTeks;
    }

    const tokoh = resolveTokoh(extra, varian);
    let kabarIdx = 0;
    let simpanIdx = 0;
    const hasSub = !!(
      (info && String(info.nama2 || "").trim()) ||
      (contoh && extra.contoh && extra.contoh.nama2)
    );

    (film.lapisan || []).forEach((l) => {
      if (extra.gambar && l.src === extra.gambar[0]) {
        l.src = extra.gambar[1];
      }

      // Replace default wedding couple sprite with solo birthday character (unless user uploaded custom photo)
      if (tokoh && tokoh.src && l.peran === "pasangan" && typeof l.src === "string" && !/^(blob:|data:|https?:)/.test(l.src)) {
        l.src = tokoh.src;
        if (tokoh.ratio && l.h) {
          l.w = Math.round(l.h * tokoh.ratio);
        }
      }

      if (l.jenis !== "teks" || l.sembunyi) return;
      const txt = String(l.teks || "");

      if (l.adegan === "kabar" && !/\{[^}]+\}/.test(txt) && extra.kabarTeks && kabarIdx < extra.kabarTeks.length) {
        l.teks = extra.kabarTeks[kabarIdx++];
      } else if (l.adegan === "simpan" && !/\{[^}]+\}/.test(txt) && extra.simpanTeks && simpanIdx < extra.simpanTeks.length) {
        l.teks = extra.simpanTeks[simpanIdx++];
      } else if (extra.mode === "ultah" && l.adegan === "nama" && txt.trim() === "&") {
        // For birthday themes, replace "&" with a clean subtle separator or empty string
        l.teks = hasSub ? "✦" : " ";
      }
    });

    // If birthday theme uses placeholder examples when form is empty
    if (contoh && extra.contoh && film.info) {
      if (!info || !info.nama1) film.info.nama1 = extra.contoh.nama1;
      if (!info || !info.nama2) film.info.nama2 = extra.contoh.nama2;
      if (!info || !info.tempat) film.info.tempat = extra.contoh.tempat;
      if (!info || !info.kota) film.info.kota = extra.contoh.kota;
    }

    return film;
  }

  E.filmTema = function (kode, info, contoh) {
    const extra = EXTRA_MAP[kode];
    if (!extra) return applySceneArtwork(origFilmTema(kode, info, contoh), kode);
    const mergedInfo = Object.assign({}, info || {});
    if (contoh && extra.contoh) {
      if (!mergedInfo.nama1) mergedInfo.nama1 = extra.contoh.nama1;
      if (!mergedInfo.nama2) mergedInfo.nama2 = extra.contoh.nama2;
      if (!mergedInfo.tempat) mergedInfo.tempat = extra.contoh.tempat;
      if (!mergedInfo.kota) mergedInfo.kota = extra.contoh.kota;
    }
    const film = origFilmTema(extra.base, mergedInfo, contoh);
    if (extra.adat) return buildHeritageFilm(film, extra);
    return applySceneArtwork(applyExtraOverrides(film, extra, info, contoh), kode);
  };

  E.rancanganBaru = function (kode, info) {
    const extra = EXTRA_MAP[kode];
    if (!extra) return origRancanganBaru(kode, info);
    const baseDraft = origRancanganBaru(extra.base, info);
    baseDraft.tema = kode;
    return baseDraft;
  };

  E.filmDariRancangan = function (rancangan, opts) {
    const kode = rancangan && rancangan.tema;
    const extra = EXTRA_MAP[kode];
    if (!extra) return applySceneArtwork(origFilmDariRancangan(rancangan, opts), kode);

    const o = opts || {};
    const contoh = !!o.contoh;
    const mergedInfo = Object.assign({}, (rancangan && rancangan.info) || {});
    if (contoh && extra.contoh) {
      if (!mergedInfo.nama1) mergedInfo.nama1 = extra.contoh.nama1;
      if (!mergedInfo.nama2) mergedInfo.nama2 = extra.contoh.nama2;
      if (!mergedInfo.tempat) mergedInfo.tempat = extra.contoh.tempat;
      if (!mergedInfo.kota) mergedInfo.kota = extra.contoh.kota;
    }
    const clonedDraft = Object.assign({}, rancangan, {
      tema: extra.base,
      info: mergedInfo,
    });
    const film = origFilmDariRancangan(clonedDraft, o);
    if (extra.adat) return buildHeritageFilm(film, extra);
    return applySceneArtwork(applyExtraOverrides(film, extra, rancangan && rancangan.info, contoh, o.varianTokoh), kode);
  };

  E.tagTema = function (kode) {
    const extra = EXTRA_MAP[kode];
    return extra ? extra.tag.slice() : origTagTema(kode);
  };

  E.cocokKategori = function (kode, kat) {
    if (!kat) return true;
    const extra = EXTRA_MAP[kode];
    if (extra) return extra.kategori.includes(kat);
    return origCocokKategori(kode, kat);
  };

  E.kategoriTema = function (list) {
    const baseCats = origKategoriTema(list);
    const adat = baseCats.find((category) => category.kode === "adat");
    const adatCount = list.filter((theme) => E.cocokKategori(theme.kode, "adat")).length;
    if (adat) {
      adat.jumlah = adatCount;
    } else if (adatCount) {
      baseCats.unshift({ kode: "adat", nama: "Adat", jumlah: adatCount });
    }
    const extraCats = EXTRA_CATS.map((c) => ({
      kode: c.kode,
      nama: c.nama,
      jumlah: list.filter((t) => E.cocokKategori(t.kode, c.kode)).length,
    })).filter((c) => c.jumlah > 0);
    return baseCats.concat(extraCats);
  };

  E.posterKode = function (kode) {
    const extra = EXTRA_MAP[kode];
    return extra ? extra.poster || extra.base : kode;
  };

  E.tokohDefaultSrc = function (kode, varian) {
    const extra = EXTRA_MAP[kode];
    const tokoh = resolveTokoh(extra, varian);
    if (tokoh && tokoh.src) return tokoh.src;
    const base = extra ? extra.base : kode;
    return base + "/pasangan";
  };

  E.modeTema = function (kode) {
    const extra = EXTRA_MAP[kode];
    return extra ? extra.mode : "nikah";
  };
})(typeof window !== "undefined" ? window : globalThis);
