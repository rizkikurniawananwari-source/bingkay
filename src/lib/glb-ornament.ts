import type { OrnamentKey } from "./card-ornament";

/* eslint-disable @typescript-eslint/no-explicit-any */
const BLENDER_MODEL_KEYS = new Set<OrnamentKey>([
  "interactive",
  "songs",
  "receipt",
  "memory",
  "sorry",
  "birthday",
  "graduation",
  "festive",
]);

const THEME_GLOW_COLOR: Record<OrnamentKey, string> = {
  interactive: "#ffcf66",
  songs: "#7be3ff",
  receipt: "#ffd070",
  memory: "#6be5ff",
  sorry: "#7be3ff",
  birthday: "#ffcf66",
  graduation: "#ffd266",
  festive: "#ffe07d",
  heart: "#ff88a8",
  trophy: "#ffd266",
  rocket: "#7be3ff",
};

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

async function waitForGltfLoader(): Promise<any | null> {
  const deadline = Date.now() + 4500;
  while (Date.now() < deadline) {
    const Loader = (window as any).THREE_GLTF_LOADER;
    if (Loader) return Loader;
    await new Promise((r) => setTimeout(r, 80));
  }
  return null;
}

// =========================================================
// Procedural Canvas Textures for 3D Glow, Shadow & Printed Surfaces
// =========================================================

function makeCanvasTex(T: any, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function addBaseAuraAndShadow(T: any, model: any, glowHex: string) {
  // Soft dark tabletop contact shadow
  const shadowTex = makeCanvasTex(T, 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(0, 0, 0, 0.52)");
    g.addColorStop(0.58, "rgba(0, 0, 0, 0.22)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const shadowPlane = new T.Mesh(
    new T.PlaneGeometry(2.25, 2.25),
    new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  model.add(shadowPlane);

  // Additive glowing AR ring aura
  const auraTex = makeCanvasTex(T, 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.5);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.45, glowHex + "66");
    g.addColorStop(0.62, glowHex + "bb");
    g.addColorStop(0.8, glowHex + "33");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const auraPlane = new T.Mesh(
    new T.PlaneGeometry(2.5, 2.5),
    new T.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  auraPlane.rotation.x = -Math.PI / 2;
  auraPlane.position.y = 0.006;
  model.add(auraPlane);
  return auraPlane;
}

function makeLightBeamTex(T: any, hex: string) {
  return makeCanvasTex(T, 128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, hex + "dd");
    g.addColorStop(0.45, hex + "55");
    g.addColorStop(1, hex + "00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeReceiptTexture(T: any) {
  return makeCanvasTex(T, 512, 768, (ctx, w, h) => {
    ctx.fillStyle = "#fff4e6";
    ctx.fillRect(0, 0, w, h);

    // Subtle paper warmth gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255, 224, 185, 0.25)");
    g.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    g.addColorStop(1, "rgba(255, 212, 175, 0.28)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#1f1a1c";
    ctx.textAlign = "center";
    ctx.font = 'bold italic 46px Georgia, "Fraunces", serif';
    ctx.fillText("Couple Receipt", w / 2, 108);

    // Pink divider & heart
    ctx.strokeStyle = "rgba(232, 118, 138, 0.55)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(54, 148);
    ctx.lineTo(w - 54, 148);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#f26b82";
    ctx.font = "34px Arial";
    ctx.fillText("♥", w / 2, 160);

    // Receipt items
    const items = [
      ["Kesabaran", "∞"],
      ["Pengertian", "∞"],
      ["Dukungan", "∞"],
      ["Cinta", "∞"],
    ];
    ctx.font = '600 32px "Plus Jakarta Sans", Arial, sans-serif';
    items.forEach(([label, val], idx) => {
      const y = 228 + idx * 62;
      ctx.fillStyle = "#262022";
      ctx.textAlign = "left";
      ctx.fillText(label, 58, y);
      ctx.textAlign = "right";
      ctx.font = 'bold 36px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(val, w - 58, y);
      ctx.font = '600 32px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.strokeStyle = "rgba(0,0,0,0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(58, y + 18);
      ctx.lineTo(w - 58, y + 18);
      ctx.stroke();
    });

    // Total Priceless
    ctx.fillStyle = "#181315";
    ctx.font = 'bold 38px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("Total", 58, 504);
    ctx.textAlign = "right";
    ctx.fillText("Priceless", w - 58, 504);

    // Crisp barcode
    ctx.fillStyle = "#1a1718";
    const widths = [6, 3, 9, 4, 3, 8, 3, 5, 9, 3, 4, 7, 3, 8, 4, 3, 9, 5, 3, 6, 8, 3, 4, 9, 3, 6];
    let bx = 86;
    widths.forEach((bw, idx) => {
      if (idx % 2 === 0) ctx.fillRect(bx, 558, bw * 1.45, 108);
      bx += bw * 1.45 + 5;
    });

    // Small hearts & code
    ctx.fillStyle = "#f26b82";
    ctx.font = "26px Arial";
    ctx.textAlign = "left";
    ctx.fillText("♥", 52, 622);
    ctx.textAlign = "right";
    ctx.fillText("♥", w - 52, 622);

    ctx.fillStyle = "#3f3638";
    ctx.textAlign = "center";
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText("♡ 5241 ♡", w / 2, 704);
  });
}

function makeSorryLetterTexture(T: any) {
  return makeCanvasTex(T, 512, 440, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.72, 20, w / 2, h / 2, w * 0.65);
    g.addColorStop(0, "#fff8e8");
    g.addColorStop(1, "#f9e3cf");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Delicate rose-gold corner border
    ctx.strokeStyle = "rgba(196, 128, 114, 0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    ctx.fillStyle = "#3b231d";
    ctx.textAlign = "center";
    ctx.font = 'italic bold 82px Georgia, "Fraunces", serif';
    ctx.fillText("Sorry...", w / 2, 182);

    // Subtle divider & coral heart
    ctx.strokeStyle = "rgba(218, 120, 112, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 250);
    ctx.lineTo(w / 2 - 36, 250);
    ctx.moveTo(w / 2 + 36, 250);
    ctx.lineTo(w - 110, 250);
    ctx.stroke();

    ctx.fillStyle = "#e86366";
    ctx.font = "46px Arial";
    ctx.fillText("♥", w / 2, 266);

    ctx.fillStyle = "#7a534a";
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText("dengan sepenuh hati", w / 2, 336);
  });
}

function makeBirthdayPlaqueTexture(T: any) {
  return makeCanvasTex(T, 512, 240, (ctx, w, h) => {
    ctx.fillStyle = "#fff5e6";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#d69a5c";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    ctx.fillStyle = "#2b1c17";
    ctx.textAlign = "center";
    ctx.font = 'italic bold 66px Georgia, "Fraunces", serif';
    ctx.fillText("Happy", w / 2, 102);
    ctx.fillText("Birthday", w / 2 - 26, 178);

    ctx.fillStyle = "#dc2626";
    ctx.font = "54px Arial";
    ctx.fillText("♥", w / 2 + 150, 176);
  });
}

function makeScenicPhotoTexture(T: any, variant: number) {
  return makeCanvasTex(T, 256, 256, (ctx, w, h) => {
    const palettes = [
      { skyTop: "#5b8fd9", skyBot: "#f8c89c", hill1: "#3c6e47", hill2: "#24472c", sun: "#fff1b8" },
      { skyTop: "#7c6bc4", skyBot: "#f6a69c", hill1: "#4d6b53", hill2: "#2a443b", sun: "#ffe099" },
      { skyTop: "#4ea8c9", skyBot: "#d9f2e6", hill1: "#3d7a4c", hill2: "#235232", sun: "#fff6cc" },
      { skyTop: "#d9826c", skyBot: "#fbe0a2", hill1: "#5b733e", hill2: "#344724", sun: "#fff4c4" },
    ];
    const pal = palettes[variant % palettes.length];
    const sg = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sg.addColorStop(0, pal.skyTop);
    sg.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);

    // Sun
    ctx.fillStyle = pal.sun;
    ctx.beginPath();
    ctx.arc(w * (0.3 + variant * 0.14), h * 0.34, 24, 0, Math.PI * 2);
    ctx.fill();

    // Distant hills
    ctx.fillStyle = pal.hill1;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.62);
    ctx.quadraticCurveTo(w * 0.32, h * 0.42, w * 0.65, h * 0.58);
    ctx.quadraticCurveTo(w * 0.85, h * 0.48, w, h * 0.6);
    ctx.lineTo(w, h);
    ctx.fill();

    // Foreground hill + winding golden path
    ctx.fillStyle = pal.hill2;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.74);
    ctx.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.fill();

    ctx.strokeStyle = "#f6d89c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.quadraticCurveTo(w * 0.42, h * 0.78, w * 0.58, h * 0.62);
    ctx.stroke();
  });
}

export interface GlbAnimator {
  reveal: (progress: number) => void;
  update: (now: number, progress: number) => void;
}

function bindBlenderAnimations(T: any, key: OrnamentKey, model: any): GlbAnimator {
  const byName = (name: string) => model.getObjectByName(name) || null;
  const saveBase = (obj: any) =>
    obj
      ? {
          x: obj.position.x,
          y: obj.position.y,
          z: obj.position.z,
          rx: obj.rotation.x,
          ry: obj.rotation.y,
          rz: obj.rotation.z,
          sx: obj.scale.x,
          sy: obj.scale.y,
          sz: obj.scale.z,
        }
      : null;

  const auraPlane = addBaseAuraAndShadow(T, model, THEME_GLOW_COLOR[key] || "#ffd266");

  switch (key) {
    case "interactive": {
      const lid = byName("Lid");
      const glow = byName("GlowCore");
      const sparkles = byName("Sparkles");
      const baseLid = saveBase(lid);
      const baseSpark = saveBase(sparkles);

      // Volumetric golden light beam shooting out from inside the gift box
      const beamTex = makeLightBeamTex(T, "#ffd972");
      const beam = new T.Mesh(
        new T.CylinderGeometry(0.68, 0.36, 1.05, 24, 1, true),
        new T.MeshBasicMaterial({
          map: beamTex,
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
        })
      );
      beam.position.set(0, 1.15, 0);
      beam.visible = false;
      model.add(beam);

      const sparkChildren: Array<{ obj: any; baseY: number; phase: number }> = [];
      if (sparkles) {
        sparkles.children.forEach((ch: any, idx: number) => {
          sparkChildren.push({ obj: ch, baseY: ch.position.y, phase: idx * 0.9 });
        });
      }

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          const b = easeOutBack(clamp01(p * 1.15));
          if (lid && baseLid) {
            lid.position.set(baseLid.x - 0.14 * c, baseLid.y + 0.58 * b, baseLid.z);
            lid.rotation.z = baseLid.rz + 0.34 * c;
          }
          if (glow) {
            glow.scale.setScalar(0.9 + 0.35 * c);
          }
          beam.visible = p > 0.08;
          beam.scale.set(0.75 + 0.35 * c, Math.max(0.001, c), 0.75 + 0.35 * c);
          beam.position.y = 0.78 + 0.42 * c;
          if (sparkles && baseSpark) {
            sparkles.visible = p > 0.1;
            sparkles.scale.setScalar(Math.max(0.001, c));
            sparkles.position.y = baseSpark.y + 0.18 * c;
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.4) * 0.04 + p * 0.12);
          if (beam.visible) {
            beam.rotation.y = now * 0.65;
          }
          if (sparkles && p > 0.1) {
            sparkles.rotation.y = now * 1.15;
            sparkChildren.forEach((s) => {
              s.obj.position.y = s.baseY + Math.sin(now * 2.6 + s.phase) * 0.09;
            });
          }
        },
      };
    }

    case "songs": {
      const disc = byName("Disc");
      const arm = byName("Tonearm");
      const wave = byName("Waveform");
      const notes = byName("Notes");
      const baseArm = saveBase(arm);
      const baseNotes = saveBase(notes);

      const waveBars: Array<{ obj: any; phase: number }> = [];
      for (let i = 0; i < 13; i++) {
        const bar = byName(`WaveBar_${i}`);
        if (bar) waveBars.push({ obj: bar, phase: i * 0.55 });
      }
      const noteItems: Array<{ obj: any; baseY: number; phase: number }> = [];
      for (let i = 0; i < 3; i++) {
        const n = byName(`Note_${i}`);
        if (n) noteItems.push({ obj: n, baseY: n.position.y, phase: i * 1.8 });
      }

      let spin = 0;
      let lastNow: number | null = null;
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (arm && baseArm) {
            arm.rotation.y = baseArm.ry - 0.35 + 0.68 * c;
          }
          if (notes && baseNotes) {
            notes.visible = p > 0.15;
            notes.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.15) / 0.85))));
          }
          if (wave && p === 0) {
            waveBars.forEach((b) => {
              b.obj.scale.y = 0.28;
            });
          }
        },
        update: (now, p) => {
          const dt = lastNow === null ? 0 : Math.min(0.05, Math.max(0, now - lastNow));
          lastNow = now;
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.2) * 0.04 + p * 0.08);
          if (disc && p > 0.05) {
            spin -= dt * (2.5 * p);
            disc.rotation.y = spin;
          }
          if (p > 0.08) {
            waveBars.forEach((b, idx) => {
              const beat = 0.45 + 0.65 * Math.abs(Math.sin(now * (4.2 + (idx % 3) * 1.1) + b.phase));
              b.obj.scale.y = 0.25 + beat * p;
            });
          }
          if (p > 0.15) {
            noteItems.forEach((n) => {
              n.obj.position.y = n.baseY + Math.sin(now * 2.5 + n.phase) * 0.09;
              n.obj.rotation.z = Math.sin(now * 2.1 + n.phase) * 0.18;
            });
          }
        },
      };
    }

    case "receipt": {
      const body = byName("ReceiptBody");
      const scan = byName("ScanBar");
      const hearts = byName("Hearts");
      const baseBody = saveBase(body);
      const baseScan = saveBase(scan);

      // Hide old placeholder black bars & mount a real crisp printed receipt face!
      if (body) {
        body.traverse((node: any) => {
          if (
            node.name.startsWith("TitleBar") ||
            node.name.startsWith("ItemL_") ||
            node.name.startsWith("ItemR_") ||
            node.name.startsWith("Total") ||
            node.name.startsWith("Bar_") ||
            node.name.startsWith("MiniHeart")
          ) {
            node.visible = false;
          }
        });
        const receiptTex = makeReceiptTexture(T);
        const face = new T.Mesh(
          new T.PlaneGeometry(0.9, 1.16),
          new T.MeshStandardMaterial({ map: receiptTex, roughness: 0.55, metalness: 0.02 })
        );
        face.position.set(0, 0.67, 0.155);
        face.rotation.x = -0.24;
        body.add(face);
      }

      const heartItems: Array<{ obj: any; baseY: number; phase: number }> = [];
      for (let i = 0; i < 4; i++) {
        const h = byName(`FloatHeart_${i}`);
        if (h) heartItems.push({ obj: h, baseY: h.position.y, phase: i * 1.4 });
      }

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          const scanPhase = clamp01(p / 0.52);
          if (body && baseBody) {
            body.position.y = baseBody.y + 0.14 * c;
            body.rotation.y = Math.sin(p * Math.PI) * -0.14;
          }
          if (scan && baseScan) {
            scan.visible = p < 0.88;
            scan.position.y = baseScan.y + scanPhase * 0.98;
          }
          if (hearts) {
            hearts.visible = p > 0.18;
            hearts.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.18) / 0.72))));
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.5) * 0.04 + p * 0.1);
          if (scan && baseScan && p === 0) {
            scan.visible = true;
            scan.position.y = baseScan.y + Math.sin(now * 2.8) * 0.08;
          }
          if (p > 0.18) {
            heartItems.forEach((h) => {
              h.obj.position.y = h.baseY + Math.sin(now * 2.3 + h.phase) * 0.08;
              h.obj.rotation.y = Math.sin(now * 1.6 + h.phase) * 0.35;
            });
          }
        },
      };
    }

    case "memory": {
      const traveler = byName("Traveler");
      const pin = byName("MainPin");
      const photos = byName("Photos");
      const clouds = byName("Clouds");
      const dots: any[] = [];
      for (let i = 0; i < 6; i++) {
        const d = byName(`TrailDot_${i}`);
        if (d) dots.push(d.position.clone());
      }
      const basePin = saveBase(pin);
      const baseClouds = saveBase(clouds);

      // Paint 4 real scenic photos onto each 3D polaroid and prepare sequential stagger!
      const polaroids: Array<{ obj: any; baseY: number; threshold: number }> = [];
      for (let i = 0; i < 4; i++) {
        const pg = byName(`Polaroid_${i}`);
        if (pg) {
          pg.traverse((node: any) => {
            if (node.name.startsWith("PSky_") || node.name.startsWith("PLand_")) {
              node.visible = false;
            }
          });
          const photoTex = makeScenicPhotoTexture(T, i);
          const photoPlane = new T.Mesh(
            new T.PlaneGeometry(0.28, 0.27),
            new T.MeshStandardMaterial({ map: photoTex, roughness: 0.35 })
          );
          photoPlane.position.set(0, 0.03, 0.017);
          pg.add(photoPlane);
          polaroids.push({ obj: pg, baseY: pg.position.y, threshold: 0.14 + i * 0.18 });
        }
      }

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (traveler && dots.length >= 2) {
            const idxF = c * (dots.length - 1);
            const i0 = Math.min(dots.length - 2, Math.floor(idxF));
            const frac = idxF - i0;
            traveler.position.lerpVectors(dots[i0], dots[i0 + 1], frac);
          }
          if (pin && basePin) {
            const pinPhase = clamp01((p - 0.72) / 0.28);
            const bounce = p > 0.72 ? easeOutBack(pinPhase) : 0.85;
            pin.scale.setScalar(0.85 + 0.32 * bounce);
            pin.position.y = basePin.y + (p > 0.72 ? 0.12 * bounce : 0);
          }
          if (photos) {
            photos.visible = p > 0.1;
          }
          // Pop each polaroid one by one as the golden traveler passes!
          polaroids.forEach((pol) => {
            const local = clamp01((p - pol.threshold) / 0.24);
            pol.obj.visible = local > 0.02;
            const e = easeOutBack(local);
            pol.obj.scale.setScalar(Math.max(0.001, e));
            pol.obj.position.y = pol.baseY - 0.12 * (1 - local);
          });
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.1) * 0.04 + p * 0.08);
          if (clouds && baseClouds) {
            clouds.position.x = baseClouds.x + Math.sin(now * 0.85) * 0.09;
          }
          if (pin && basePin && p > 0.75) {
            pin.position.y = basePin.y + 0.12 + Math.sin(now * 3.0) * 0.045;
          }
        },
      };
    }

    case "sorry": {
      const flap = byName("Flap");
      const letter = byName("Letter");
      const seal = byName("Seal");
      const petals = byName("Petals");
      const baseFlap = saveBase(flap);
      const baseLetter = saveBase(letter);

      // Real printed "Sorry... ♥" parchment face on LetterSheet
      if (letter) {
        letter.traverse((node: any) => {
          if (node.name.startsWith("SorryLine") || node.name === "LetterHeart") {
            node.visible = false;
          }
        });
        const letterTex = makeSorryLetterTexture(T);
        const face = new T.Mesh(
          new T.PlaneGeometry(1.04, 0.84),
          new T.MeshStandardMaterial({
            map: letterTex,
            roughness: 0.48,
            emissive: new T.Color(0xffe0b2),
            emissiveIntensity: 0.18,
          })
        );
        face.position.set(0, 0.14, 0.02);
        letter.add(face);
      }

      // Warm envelope inner glow halo
      const glowTex = makeLightBeamTex(T, "#ffd28a");
      const envGlow = new T.Mesh(
        new T.PlaneGeometry(1.1, 0.75),
        new T.MeshBasicMaterial({
          map: glowTex,
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
        })
      );
      envGlow.position.set(0, 0.75, 0.05);
      envGlow.visible = false;
      model.add(envGlow);

      const petalItems: Array<{ obj: any; baseX: number; baseY: number; phase: number }> = [];
      for (let i = 0; i < 5; i++) {
        const pt = byName(`FloatPetal_${i}`);
        if (pt) petalItems.push({ obj: pt, baseX: pt.position.x, baseY: pt.position.y, phase: i * 1.3 });
      }

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (seal) {
            seal.visible = p < 0.16;
            seal.scale.setScalar(Math.max(0.001, 1 - p * 4.5));
          }
          if (flap && baseFlap) {
            flap.rotation.x = baseFlap.rx - c * Math.PI * 0.85;
          }
          if (letter && baseLetter) {
            letter.position.y = baseLetter.y - 0.16 + 0.44 * c;
            letter.scale.y = 0.65 + 0.35 * c;
          }
          envGlow.visible = p > 0.12;
          envGlow.scale.setScalar(Math.max(0.001, c));
          if (petals) {
            petals.scale.setScalar(0.9 + 0.18 * c);
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.0) * 0.04);
          // Graceful falling & swirling rose petals
          petalItems.forEach((pt, idx) => {
            if (p > 0.15) {
              const cycle = ((now * (0.28 + idx * 0.04) + pt.phase) % 1);
              pt.obj.position.y = pt.baseY + 0.35 - cycle * 0.62;
              pt.obj.position.x = pt.baseX + Math.sin(now * 1.9 + pt.phase) * 0.12;
              pt.obj.rotation.z = now * 1.2 + pt.phase;
              pt.obj.rotation.x = Math.sin(now * 1.5 + pt.phase) * 0.6;
            } else {
              pt.obj.position.y = pt.baseY + Math.sin(now * 1.6 + pt.phase) * 0.035;
              pt.obj.position.x = pt.baseX;
            }
          });
        },
      };
    }

    case "birthday": {
      const flames = byName("Flames");
      const smokes = byName("Smokes");
      const confetti = byName("Confetti");
      const plaque = byName("PlaqueBoard");
      const baseConf = saveBase(confetti);

      // Real printed "Happy Birthday ♥" plaque face
      if (plaque) {
        ["PlaqueTxt1", "PlaqueTxt2", "PlaqueHeart"].forEach((n) => {
          const old = byName(n);
          if (old) old.visible = false;
        });
        const plaqueTex = makeBirthdayPlaqueTexture(T);
        const face = new T.Mesh(
          new T.PlaneGeometry(0.72, 0.27),
          new T.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
        );
        face.position.set(0, 0, 0.028);
        plaque.add(face);
      }

      const flameItems: Array<{ obj: any; phase: number }> = [];
      const smokeItems: Array<{ obj: any; baseX: number; baseY: number; phase: number }> = [];
      for (let i = 0; i < 7; i++) {
        const fl = byName(`Flame_${i}`);
        if (fl) flameItems.push({ obj: fl, phase: i * 1.1 });
        const sm = byName(`Smoke_${i}`);
        if (sm) smokeItems.push({ obj: sm, baseX: sm.position.x, baseY: sm.position.y, phase: i * 0.85 });
      }

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          // Flicker & shrink flames over first 14% instead of hard 1-frame snap
          if (flames) {
            flames.visible = p < 0.14;
            const shrink = clamp01(1 - p / 0.14);
            flames.scale.set(0.8 + 0.2 * shrink, Math.max(0.001, shrink), 0.8 + 0.2 * shrink);
          }
          if (smokes) {
            smokes.visible = p > 0.1 && p < 0.92;
            const smP = clamp01((p - 0.1) / 0.82);
            smokeItems.forEach((s, idx) => {
              s.obj.position.y = s.baseY + smP * (0.38 + (idx % 3) * 0.1);
              s.obj.position.x = s.baseX + Math.sin(smP * Math.PI * 2 + s.phase) * 0.06;
              s.obj.scale.setScalar(Math.max(0.001, (1 - smP * 0.88) * 1.1));
            });
          }
          if (confetti && baseConf) {
            confetti.visible = p > 0.16;
            confetti.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.16) / 0.72))));
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.6) * 0.04 + p * 0.1);
          if (p < 0.1) {
            flameItems.forEach((f) => {
              f.obj.scale.y = 0.9 + Math.sin(now * 10.5 + f.phase) * 0.18;
              f.obj.rotation.z = Math.sin(now * 7.2 + f.phase) * 0.12;
            });
          }
          if (confetti && baseConf && p > 0.16) {
            confetti.rotation.y = now * 1.05;
            confetti.position.y = baseConf.y + Math.sin(now * 2.2) * 0.07;
          }
        },
      };
    }

    case "graduation": {
      const toga = byName("TogaCap");
      const scroll = byName("Scroll");
      const confetti = byName("Confetti");
      const tassel = byName("TasselFringe");
      const ribbon1 = byName("RibbonTail1");
      const ribbon2 = byName("RibbonTail2");
      const baseToga = saveBase(toga);
      const baseScroll = saveBase(scroll);
      const baseConf = saveBase(confetti);
      const baseTassel = saveBase(tassel);
      const baseR1 = saveBase(ribbon1);
      const baseR2 = saveBase(ribbon2);

      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          const arc = Math.sin(p * Math.PI) * 0.46;
          if (toga && baseToga) {
            toga.position.y = baseToga.y + 0.3 * c + arc;
            toga.rotation.y = baseToga.ry + c * Math.PI * 2;
          }
          if (scroll && baseScroll) {
            scroll.position.y = baseScroll.y + 0.08 * c;
          }
          if (confetti && baseConf) {
            confetti.visible = p > 0.14;
            confetti.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.14) / 0.72))));
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.2) * 0.04 + p * 0.1);
          if (toga && baseToga && p === 0) {
            toga.position.y = baseToga.y + Math.sin(now * 1.9) * 0.045;
          }
          // Secondary lively sway on tassel and diploma ribbon tails!
          if (tassel && baseTassel) {
            tassel.rotation.z = baseTassel.rz + Math.sin(now * (p > 0 ? 5.5 : 2.2)) * (p > 0 ? 0.28 : 0.1);
          }
          if (ribbon1 && baseR1 && ribbon2 && baseR2) {
            const amp = p > 0.1 ? 0.18 : 0.04;
            ribbon1.rotation.z = baseR1.rz + Math.sin(now * 3.8) * amp;
            ribbon2.rotation.z = baseR2.rz - Math.sin(now * 3.8 + 0.6) * amp;
          }
          if (confetti && baseConf && p > 0.14) {
            confetti.rotation.y = now * 1.25;
          }
        },
      };
    }

    case "festive": {
      const petals = byName("Petals");
      const stamen = byName("Stamen");
      const sparkles = byName("Sparkles");
      const basePetals = saveBase(petals);
      const baseSpark = saveBase(sparkles);

      // True per-petal hinge blooming: outer tier opens first, inner tier follows!
      const outerPetals: Array<{ obj: any; baseRz: number; baseX: number }> = [];
      const innerPetals: Array<{ obj: any; baseRz: number; baseX: number }> = [];
      for (let i = 0; i < 8; i++) {
        const op = byName(`OuterPetal_${i}`);
        if (op) outerPetals.push({ obj: op, baseRz: op.rotation.z, baseX: op.position.x });
        const ip = byName(`InnerPetal_${i}`);
        if (ip) innerPetals.push({ obj: ip, baseRz: ip.rotation.z, baseX: ip.position.x });
      }

      // Warm golden lotus heart glow sprite
      const coreGlowTex = makeCanvasTex(T, 128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        g.addColorStop(0, "rgba(255, 240, 160, 0.95)");
        g.addColorStop(0.5, "rgba(255, 200, 80, 0.45)");
        g.addColorStop(1, "rgba(255, 200, 80, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      const coreSprite = new T.Sprite(
        new T.SpriteMaterial({
          map: coreGlowTex,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      );
      coreSprite.position.set(0, 0.72, 0);
      model.add(coreSprite);

      return {
        reveal: (p) => {
          const outerP = easeOutCubic(clamp01(p / 0.75));
          const innerP = easeOutCubic(clamp01((p - 0.18) / 0.82));

          // Rotate each petal outward from closed upright bud to wide lotus chalice!
          outerPetals.forEach((op) => {
            op.obj.rotation.z = op.baseRz + 0.62 * (1 - outerP) - 0.12 * outerP;
            op.obj.position.x = op.baseX * (0.68 + 0.36 * outerP);
          });
          innerPetals.forEach((ip) => {
            ip.obj.rotation.z = ip.baseRz + 0.48 * (1 - innerP) - 0.08 * innerP;
            ip.obj.position.x = ip.baseX * (0.72 + 0.32 * innerP);
          });

          if (petals && basePetals) {
            petals.position.y = basePetals.y - 0.05 + 0.08 * outerP;
          }
          if (stamen) {
            stamen.scale.setScalar(0.65 + 0.45 * innerP);
          }
          coreSprite.scale.setScalar(0.35 + 0.65 * innerP);
          if (sparkles && baseSpark) {
            sparkles.visible = p > 0.12;
            sparkles.scale.setScalar(Math.max(0.001, innerP));
          }
        },
        update: (now, p) => {
          auraPlane.scale.setScalar(0.96 + Math.sin(now * 2.0) * 0.04 + p * 0.12);
          if (petals) {
            petals.rotation.y = now * (p > 0.1 ? 0.35 : 0.12);
          }
          if (sparkles && baseSpark && p > 0.12) {
            sparkles.rotation.y = -now * 0.65;
            sparkles.position.y = baseSpark.y + Math.sin(now * 2.1) * 0.06;
          }
        },
      };
    }

    default:
      return { reveal: () => {}, update: () => {} };
  }
}

export function attachBlenderGlbIfAvailable(
  T: any,
  key: OrnamentKey,
  containerGroup: any,
  onReady: (animator: GlbAnimator) => void
): void {
  if (!BLENDER_MODEL_KEYS.has(key)) return;

  let cancelled = false;
  containerGroup.userData.cancelGlb = () => {
    cancelled = true;
  };

  void (async () => {
    const GLTFLoader = await waitForGltfLoader();
    if (!GLTFLoader || cancelled) return;

    const loader = new GLTFLoader();
    loader.load(
      `./assets/models/${key}.glb`,
      (gltf: any) => {
        if (cancelled || !gltf?.scene) return;
        const model = gltf.scene;
        // Tabletop diorama placement: base ring rests cleanly on y = 0
        model.scale.setScalar(1.0);
        model.position.set(0, 0, 0);
        model.rotation.set(0, 0, 0);

        // Boost material richness for WebGL PBR rendering
        model.traverse((node: any) => {
          if (node.isMesh && node.material) {
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            mats.forEach((m: any) => {
              if (typeof m.envMapIntensity === "number") m.envMapIntensity = 1.5;
              if (m.emissive && m.emissiveIntensity && m.emissiveIntensity > 0) {
                m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.45);
              }
            });
          }
        });

        // Hide procedural fallback meshes cleanly and mount the Blender GLB model
        containerGroup.children.forEach((child: any) => {
          child.visible = false;
        });
        containerGroup.add(model);

        const animator = bindBlenderAnimations(T, key, model);
        onReady(animator);
      },
      undefined,
      () => {
        // Keep procedural fallback silently if GLB fails to fetch
      }
    );
  })();
}
