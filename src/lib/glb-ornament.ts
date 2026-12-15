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

export interface GlbAnimator {
  reveal: (progress: number) => void;
  update: (now: number, progress: number) => void;
}

function bindBlenderAnimations(key: OrnamentKey, model: any): GlbAnimator {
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

  switch (key) {
    case "interactive": {
      const lid = byName("Lid");
      const glow = byName("GlowCore");
      const sparkles = byName("Sparkles");
      const baseLid = saveBase(lid);
      const baseSpark = saveBase(sparkles);
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (lid && baseLid) {
            lid.position.set(baseLid.x - 0.16 * c, baseLid.y + 0.52 * c, baseLid.z);
            lid.rotation.z = baseLid.rz + 0.32 * c;
          }
          if (glow) {
            glow.scale.setScalar(0.85 + 0.35 * c);
          }
          if (sparkles && baseSpark) {
            sparkles.visible = p > 0.08;
            sparkles.scale.setScalar(Math.max(0.001, c));
            sparkles.position.y = baseSpark.y + 0.15 * c;
          }
        },
        update: (now, p) => {
          if (sparkles && p > 0.08) {
            sparkles.rotation.y = now * 1.4;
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
      let spin = 0;
      let lastNow: number | null = null;
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (arm && baseArm) {
            arm.rotation.y = baseArm.ry - 0.35 + 0.65 * c;
          }
          if (notes && baseNotes) {
            notes.visible = p > 0.12;
            notes.scale.setScalar(Math.max(0.001, c));
          }
          if (wave) {
            wave.scale.y = 0.35 + 0.75 * c;
          }
        },
        update: (now, p) => {
          const dt = lastNow === null ? 0 : Math.min(0.05, Math.max(0, now - lastNow));
          lastNow = now;
          if (disc && p > 0.05) {
            spin -= dt * (2.4 * p);
            disc.rotation.y = spin;
          }
          if (wave && p > 0.1) {
            wave.scale.y = 0.85 + Math.sin(now * 6.5) * 0.25;
          }
          if (notes && baseNotes && p > 0.12) {
            notes.position.y = baseNotes.y + Math.sin(now * 2.4) * 0.08;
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
      const baseHearts = saveBase(hearts);
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          const scanPhase = clamp01(p / 0.6);
          if (body && baseBody) {
            body.position.y = baseBody.y + 0.12 * c;
            body.rotation.y = Math.sin(p * Math.PI) * -0.14;
          }
          if (scan && baseScan) {
            scan.visible = p < 0.92;
            scan.position.y = baseScan.y + scanPhase * 0.95;
          }
          if (hearts && baseHearts) {
            hearts.visible = p > 0.15;
            hearts.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.15) / 0.85))));
          }
        },
        update: (now, p) => {
          if (scan && baseScan && p === 0) {
            scan.visible = true;
            scan.position.y = baseScan.y + Math.sin(now * 2.8) * 0.08;
          }
          if (hearts && baseHearts && p > 0.15) {
            hearts.position.y = baseHearts.y + Math.sin(now * 2.1) * 0.06;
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
      const basePhotos = saveBase(photos);
      const baseClouds = saveBase(clouds);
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
            const bounce = p > 0.7 ? easeOutBack(clamp01((p - 0.7) / 0.3)) : 0.85;
            pin.scale.setScalar(0.85 + 0.3 * bounce);
            pin.position.y = basePin.y + (p > 0.7 ? 0.1 * bounce : 0);
          }
          if (photos && basePhotos) {
            photos.visible = p > 0.15;
            photos.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((p - 0.15) / 0.75))));
          }
        },
        update: (now, p) => {
          if (clouds && baseClouds) {
            clouds.position.x = baseClouds.x + Math.sin(now * 0.9) * 0.07;
          }
          if (pin && basePin && p > 0.7) {
            pin.position.y = basePin.y + 0.1 + Math.sin(now * 3.0) * 0.04;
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
      const basePetals = saveBase(petals);
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (seal) {
            seal.visible = p < 0.14;
            seal.scale.setScalar(Math.max(0.001, 1 - p * 4));
          }
          if (flap && baseFlap) {
            flap.rotation.x = baseFlap.rx - c * Math.PI * 0.82;
          }
          if (letter && baseLetter) {
            letter.position.y = baseLetter.y - 0.18 + 0.42 * c;
            letter.scale.y = 0.65 + 0.35 * c;
          }
          if (petals && basePetals) {
            petals.scale.setScalar(0.85 + 0.25 * c);
          }
        },
        update: (now, p) => {
          if (petals && basePetals) {
            petals.position.y = basePetals.y + p * 0.12 + Math.sin(now * 1.8) * 0.05;
            petals.rotation.y = Math.sin(now * 0.9) * 0.12;
          }
        },
      };
    }

    case "birthday": {
      const flames = byName("Flames");
      const smokes = byName("Smokes");
      const confetti = byName("Confetti");
      const baseSmokes = saveBase(smokes);
      const baseConf = saveBase(confetti);
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          if (flames) flames.visible = p < 0.08;
          if (smokes && baseSmokes) {
            smokes.visible = p > 0.08 && p < 0.92;
            smokes.position.y = baseSmokes.y + p * 0.42;
            smokes.scale.setScalar(Math.max(0.001, 1 - p * 0.85));
          }
          if (confetti && baseConf) {
            confetti.visible = p > 0.14;
            confetti.scale.setScalar(Math.max(0.001, c));
          }
        },
        update: (now, p) => {
          if (flames && p < 0.08) {
            flames.scale.y = 0.92 + Math.sin(now * 9.0) * 0.12;
          }
          if (confetti && baseConf && p > 0.14) {
            confetti.rotation.y = now * 1.1;
            confetti.position.y = baseConf.y + Math.sin(now * 2.0) * 0.06;
          }
        },
      };
    }

    case "graduation": {
      const toga = byName("TogaCap");
      const scroll = byName("Scroll");
      const confetti = byName("Confetti");
      const baseToga = saveBase(toga);
      const baseScroll = saveBase(scroll);
      const baseConf = saveBase(confetti);
      return {
        reveal: (p) => {
          const c = easeOutCubic(p);
          const arc = Math.sin(p * Math.PI) * 0.42;
          if (toga && baseToga) {
            toga.position.y = baseToga.y + 0.28 * c + arc;
            toga.rotation.y = baseToga.ry + c * Math.PI * 2;
          }
          if (scroll && baseScroll) {
            scroll.position.y = baseScroll.y + 0.08 * c;
          }
          if (confetti && baseConf) {
            confetti.visible = p > 0.14;
            confetti.scale.setScalar(Math.max(0.001, c));
          }
        },
        update: (now, p) => {
          if (toga && baseToga && p === 0) {
            toga.position.y = baseToga.y + Math.sin(now * 1.8) * 0.04;
          }
          if (confetti && baseConf && p > 0.14) {
            confetti.rotation.y = now * 1.3;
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
      return {
        reveal: (p) => {
          const e = easeOutBack(p);
          const c = easeOutCubic(p);
          if (petals && basePetals) {
            petals.scale.setScalar(0.58 + 0.5 * e);
            petals.position.y = basePetals.y - 0.08 + 0.12 * c;
          }
          if (stamen) {
            stamen.scale.setScalar(0.75 + 0.4 * c);
          }
          if (sparkles && baseSpark) {
            sparkles.visible = p > 0.1;
            sparkles.scale.setScalar(Math.max(0.001, c));
          }
        },
        update: (now, p) => {
          if (petals) {
            petals.rotation.y = now * (p > 0.1 ? 0.55 : 0.2);
          }
          if (sparkles && baseSpark && p > 0.1) {
            sparkles.rotation.y = -now * 0.7;
            sparkles.position.y = baseSpark.y + Math.sin(now * 2.0) * 0.05;
          }
        },
      };
    }

    default:
      return { reveal: () => {}, update: () => {} };
  }
}

export function attachBlenderGlbIfAvailable(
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
        // Tabletop diorama placement: base ring rests cleanly on y = 0, centered on the flat card
        model.scale.setScalar(1.0);
        model.position.set(0, 0, 0);
        model.rotation.set(0, 0, 0);

        // Boost material richness for WebGL PBR rendering
        model.traverse((node: any) => {
          if (node.isMesh && node.material) {
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            mats.forEach((m: any) => {
              if (typeof m.envMapIntensity === "number") m.envMapIntensity = 1.45;
              if (m.emissive && m.emissiveIntensity && m.emissiveIntensity > 0) {
                m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.35);
              }
            });
          }
        });

        // Hide procedural fallback meshes cleanly and mount the Blender GLB model
        containerGroup.children.forEach((child: any) => {
          child.visible = false;
        });
        containerGroup.add(model);

        const animator = bindBlenderAnimations(key, model);
        onReady(animator);
      },
      undefined,
      () => {
        // Keep procedural fallback silently if GLB fails to fetch
      }
    );
  })();
}
