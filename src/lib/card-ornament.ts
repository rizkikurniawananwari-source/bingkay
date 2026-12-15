import type { DemoKey } from "../types";
import { attachBlenderGlbIfAvailable, type GlbAnimator } from "./glb-ornament";

export type OrnamentKey = DemoKey | "heart" | "trophy" | "rocket";

export interface CardInteractionMeta {
  prompt: string;
  actionLabel: string;
  resetLabel: string;
  durationMs: number;
}

export interface OrnamentCatalogItem {
  key: OrnamentKey;
  label: string;
  category: string;
  actionLabel: string;
}

export interface BuiltCardOrnament {
  group: any;
  reveal: (progress: number) => void;
  update?: (now: number, progress: number) => void;
  durationMs: number;
}

const CARD_INTERACTIONS: Record<OrnamentKey, CardInteractionMeta> = {
  interactive: {
    prompt: "Ketuk pita kado untuk membuka kejutan",
    actionLabel: "Buka kado",
    resetLabel: "Tutup kado",
    durationMs: 1850,
  },
  songs: {
    prompt: "Ketuk piringan hitam untuk memutar lagu",
    actionLabel: "Putar lagu",
    resetLabel: "Jeda lagu",
    durationMs: 1800,
  },
  receipt: {
    prompt: "Ketuk struk untuk memindai & stempel",
    actionLabel: "Scan struk",
    resetLabel: "Scan ulang",
    durationMs: 1950,
  },
  memory: {
    prompt: "Ketuk peta untuk memulai perjalanan",
    actionLabel: "Mulai rute",
    resetLabel: "Ulangi rute",
    durationMs: 2400,
  },
  sorry: {
    prompt: "Ketuk segel amplop untuk membuka surat",
    actionLabel: "Buka surat",
    resetLabel: "Tutup surat",
    durationMs: 1900,
  },
  birthday: {
    prompt: "Ketuk lilin pada kue untuk meniup",
    actionLabel: "Padamkan lilin",
    resetLabel: "Nyalakan lagi",
    durationMs: 2100,
  },
  graduation: {
    prompt: "Ketuk topi toga untuk melempar ke udara",
    actionLabel: "Lempar toga",
    resetLabel: "Pasang lagi",
    durationMs: 2000,
  },
  festive: {
    prompt: "Ketuk buket untuk memekarkan bunga",
    actionLabel: "Mekarkan bunga",
    resetLabel: "Kuncupkan lagi",
    durationMs: 2100,
  },
  heart: {
    prompt: "Ketuk hati 3D untuk menyalakan kilau cinta",
    actionLabel: "Kirim cinta",
    resetLabel: "Ulangi efek",
    durationMs: 1750,
  },
  trophy: {
    prompt: "Ketuk piala emas untuk merayakan pencapaian",
    actionLabel: "Rayakan juara",
    resetLabel: "Turunkan piala",
    durationMs: 1900,
  },
  rocket: {
    prompt: "Ketuk roket 3D untuk meluncur ke bintang",
    actionLabel: "Luncurkan roket",
    resetLabel: "Kembali mendarat",
    durationMs: 2100,
  },
};

export const ORNAMENT_CATALOG: OrnamentCatalogItem[] = [
  { key: "interactive", label: "Kado & Pita", category: "Kejutan", actionLabel: "Buka kado" },
  { key: "songs", label: "Piringan Hitam", category: "Musik", actionLabel: "Putar lagu" },
  { key: "receipt", label: "Struk & Stempel", category: "Unik", actionLabel: "Scan struk" },
  { key: "memory", label: "Peta Kenangan", category: "Cerita", actionLabel: "Mulai rute" },
  { key: "sorry", label: "Amplop & Surat", category: "Surat", actionLabel: "Buka surat" },
  { key: "birthday", label: "Kue & 3 Lilin", category: "Ultah", actionLabel: "Padamkan lilin" },
  { key: "graduation", label: "Topi Toga", category: "Wisuda", actionLabel: "Lempar toga" },
  { key: "festive", label: "Buket & Lentera", category: "Festive", actionLabel: "Mekarkan bunga" },
  { key: "heart", label: "Hati 3D Kilau", category: "Bonus", actionLabel: "Kirim cinta" },
  { key: "trophy", label: "Piala Emas", category: "Bonus", actionLabel: "Rayakan juara" },
  { key: "rocket", label: "Roket Bintang", category: "Bonus", actionLabel: "Luncurkan roket" },
];

export function getCardInteractionMeta(key: OrnamentKey): CardInteractionMeta {
  return CARD_INTERACTIONS[key] ?? CARD_INTERACTIONS.interactive;
}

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

export function buildCardOrnament(
  T: any,
  key: OrnamentKey,
  animate: (mesh: any, kind: string) => void
): BuiltCardOrnament {
  const group = new T.Group();
  group.position.set(0, -0.23, 0.045);
  group.scale.setScalar(0.21);

  const ink = 0x304450;
  const cream = 0xfff2ce;
  const gold = 0xefb54e;
  const coral = 0xe47775;
  const teal = 0x398c81;
  const meta = getCardInteractionMeta(key);

  function mesh(shape: any, color: number, x: number, y: number, z: number, parent: any = group) {
    if (!shape.getAttribute("normal")) shape.computeVertexNormals();
    const item = new T.Mesh(shape, new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.48, metalness: color === gold ? 0.65 : 0.08 }));
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }

  function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, parent: any = group) {
    return mesh(new T.BoxGeometry(w, h, d), color, x, y, z, parent);
  }

  function oval(
    w: number,
    h: number,
    d: number,
    color: number,
    x: number,
    y: number,
    z: number,
    parent: any = group
  ) {
    const item = mesh(new T.SphereGeometry(1, 18, 12), color, x, y, z, parent);
    item.scale.set(w, h, d);
    return item;
  }

  function stroke(points: number[][], radius: number, color: number, parent: any = group) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    return mesh(new T.TubeGeometry(curve, 24, radius, 8, false), color, 0, 0, 0, parent);
  }

  function photo(x: number, y: number, z: number, parent: any = group) {
    const frame = new T.Group();
    frame.position.set(x, y, z);
    parent.add(frame);
    box(0.72, 0.85, 0.05, 0xfffcf2, 0, 0, 0, frame);
    box(0.60, 0.59, 0.02, 0x97c7cc, 0, 0.05, 0.04, frame);
    oval(0.08, 0.08, 0.02, gold, 0.15, 0.19, 0.06, frame);
    oval(0.27, 0.11, 0.02, teal, 0, -0.11, 0.06, frame);
    return frame;
  }

  function flower(x: number, y: number, color: number, parent: any = group) {
    stroke([[0, -0.45, 0.1], [x * 0.6, 0.04, 0.1], [x, y, 0.12]], 0.026, teal, parent);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      oval(0.13, 0.13, 0.07, color, x + 0.13 * Math.cos(a), y + 0.13 * Math.sin(a), 0.16, parent);
    }
    oval(0.09, 0.09, 0.08, gold, x, y, 0.22, parent);
  }

  function createConfettiBurst(count: number, radiusX: number, baseY: number, radiusY: number, colors: number[]) {
    const container = new T.Group();
    group.add(container);
    const pieces: Array<{ mesh: any; targetX: number; targetY: number; targetZ: number; phase: number }> = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.35;
      const targetX = Math.cos(angle) * radiusX;
      const targetY = baseY + Math.sin(angle) * radiusY;
      const targetZ = 0.22 + (i % 3) * 0.04;
      const piece = box(0.08, 0.14, 0.035, colors[i % colors.length], targetX, targetY, targetZ, container);
      pieces.push({ mesh: piece, targetX, targetY, targetZ, phase: i * 1.1 });
    }
    return { container, pieces };
  }

  let reveal: (progress: number) => void = () => {};
  let update: ((now: number, progress: number) => void) | undefined;

  switch (key) {
    case "interactive": {
      box(1.22, 0.7, 0.55, 0xfff1d6, 0, -0.21);
      box(0.18, 0.71, 0.57, gold, 0, -0.21);

      const cover = new T.Group();
      group.add(cover);
      box(1.33, 0.2, 0.62, 0xfff1d6, -0.12, 0.45, 0, cover);
      for (const sign of [-1, 1]) {
        stroke(
          [
            [0, 0.57, 0.14],
            [sign * 0.33, 0.82, 0.14],
            [sign * 0.46, 0.67, 0.14],
            [0, 0.57, 0.14],
          ],
          0.045,
          gold,
          cover
        );
      }

      const surprise = new T.Group();
      group.add(surprise);
      const starCore = mesh(new T.OctahedronGeometry(0.18, 0), gold, 0, 0.05, 0.18, surprise);

      const { container: confetti, pieces } = createConfettiBurst(8, 0.94, 0.32, 0.44, [gold, coral, teal]);

      reveal = (progress) => {
        const e = easeOutBack(progress);
        const c = easeOutCubic(progress);
        cover.position.set(0.12 - 0.36 * c, -0.2 + 0.65 * c, 0.05);
        cover.rotation.z = 0.4 * c;
        surprise.visible = progress > 0.12;
        surprise.position.y = -0.1 + 0.42 * e;
        surprise.scale.setScalar(Math.max(0.001, c));
        confetti.visible = progress > 0.1;
        confetti.scale.setScalar(Math.max(0.001, c));
      };

      update = (now, progress) => {
        if (progress > 0.1) {
          starCore.rotation.y = now * 2.2;
          starCore.rotation.z = Math.sin(now * 2.5) * 0.2;
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 1.8 + p.phase) * 0.06;
            p.mesh.rotation.z = now * 1.4 + p.phase;
          });
        }
      };
      break;
    }

    case "songs": {
      const polaroid = photo(-0.46, 0.04, 0);
      const disc = mesh(new T.CylinderGeometry(0.56, 0.56, 0.09, 56), ink, 0.38, 0, 0.14);
      disc.rotation.x = Math.PI / 2;
      for (const r of [0.45, 0.38, 0.31]) {
        mesh(new T.TorusGeometry(r, 0.009, 6, 48), 0x68717e, 0.38, 0, 0.2);
      }
      const label = mesh(new T.CircleGeometry(0.19, 28), 0xbba7dd, 0.38, 0, 0.21);
      const mark = box(0.08, 0.035, 0.01, cream, 0.38, 0.1, 0.23);
      label.attach(mark);

      // Tonearm pivoted at upper-right of the vinyl
      const tonearmPivot = new T.Group();
      tonearmPivot.position.set(0.95, 0.42, 0.24);
      group.add(tonearmPivot);
      mesh(new T.CylinderGeometry(0.075, 0.085, 0.06, 18), gold, 0, 0, 0, tonearmPivot).rotation.x = Math.PI / 2;
      box(0.032, 0.56, 0.032, gold, 0, -0.28, 0.02, tonearmPivot);
      box(0.09, 0.13, 0.05, coral, 0, -0.56, 0.03, tonearmPivot);

      const platter = new T.Group();
      const platterParts = group.children.filter((child: any) => child !== polaroid);
      platter.add(...platterParts);
      platter.position.set(-.30,-.23,.12);
      platter.rotation.x = -.95;
      platter.scale.setScalar(.9);
      group.add(platter);

      // Floating musical notes
      const notesGroup = new T.Group();
      group.add(notesGroup);
      const notes: Array<{ group: any; baseX: number; baseY: number; phase: number }> = [];
      const noteSpecs = [
        { x: 0.15, y: 0.56, color: coral },
        { x: 0.45, y: 0.68, color: gold },
        { x: 0.72, y: 0.52, color: teal },
      ];
      noteSpecs.forEach((spec, idx) => {
        const ng = new T.Group();
        ng.position.set(spec.x, spec.y, 0.26);
        notesGroup.add(ng);
        oval(0.065, 0.048, 0.03, spec.color, 0, 0, 0, ng);
        box(0.022, 0.2, 0.02, spec.color, 0.048, 0.1, 0, ng);
        box(0.08, 0.026, 0.02, spec.color, 0.08, 0.19, 0, ng);
        notes.push({ group: ng, baseX: spec.x, baseY: spec.y, phase: idx * 2.1 });
      });

      let spinAngle = 0;
      let lastNow: number | null = null;

      reveal = (progress) => {
        const e = easeOutCubic(progress);
        // Swing tonearm from parked (-0.42) onto vinyl grooves (+0.48)
        tonearmPivot.rotation.z = -0.42 + 0.9 * e;
        polaroid.rotation.z = 0.08 * e;
        polaroid.position.z = 0.04 * e;
        notesGroup.visible = progress > 0.15;
        notesGroup.scale.setScalar(Math.max(0.001, e));
      };

      update = (now, progress) => {
        const dt = lastNow === null ? 0 : Math.min(0.05, Math.max(0, now - lastNow));
        lastNow = now;
        if (progress > 0.05) {
          spinAngle -= dt * (2.6 * progress);
          label.rotation.z = spinAngle;
          notes.forEach((n) => {
            n.group.position.y = n.baseY + Math.sin(now * 2.8 + n.phase) * 0.09;
            n.group.position.x = n.baseX + Math.cos(now * 1.9 + n.phase) * 0.04;
            n.group.rotation.z = Math.sin(now * 2.4 + n.phase) * 0.18;
          });
        }
      };
      break;
    }

    case "receipt": {
      const paperGroup = new T.Group();
      group.add(paperGroup);
      box(0.95, 1.28, 0.07, cream, 0, 0, 0, paperGroup);
      for (let i = 0; i < 7; i++) {
        const tooth = box(0.096, 0.096, 0.07, cream, -0.4 + i * 0.133, -0.63, 0, paperGroup);
        tooth.rotation.z = Math.PI / 4;
      }
      box(0.57, 0.075, 0.02, ink, 0, 0.44, 0.05, paperGroup);
      for (let i = 0; i < 4; i++) {
        box(0.34 - i * 0.04, 0.035, 0.02, ink, -0.19, 0.24 - i * 0.15, 0.05, paperGroup);
        box(0.15, 0.035, 0.02, ink, 0.24, 0.24 - i * 0.15, 0.05, paperGroup);
      }
      for (let i = 0; i < 14; i++) {
        box(i % 3 === 0 ? 0.035 : 0.014, 0.14, 0.015, ink, -0.32 + i * 0.049, -0.44, 0.05, paperGroup);
      }
      const scanBar = box(0.76, 0.026, 0.016, teal, 0, -0.44, 0.08, paperGroup);

      // 3D approval stamp badge
      const stampGroup = new T.Group();
      stampGroup.position.set(0.22, -0.1, 0.11);
      stampGroup.rotation.z = -0.22;
      paperGroup.add(stampGroup);
      mesh(new T.TorusGeometry(0.23, 0.03, 10, 28), coral, 0, 0, 0, stampGroup);
      mesh(new T.CircleGeometry(0.19, 24), 0xfff8f6, 0, 0, -0.005, stampGroup);
      // Checkmark inside stamp
      const chk1 = box(0.1, 0.036, 0.02, coral, -0.045, -0.025, 0.015, stampGroup);
      chk1.rotation.z = -0.78;
      const chk2 = box(0.18, 0.036, 0.02, coral, 0.045, 0.015, 0.015, stampGroup);
      chk2.rotation.z = 0.78;

      const sparkles: any[] = [];
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        sparkles.push(
          mesh(new T.OctahedronGeometry(0.055, 0), gold, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.04, stampGroup)
        );
      }

      reveal = (progress) => {
        const scanPhase = clamp01(progress / 0.55);
        const stampPhase = clamp01((progress - 0.38) / 0.62);
        const stampEase = easeOutBack(stampPhase);

        paperGroup.position.z = 0.08 * easeOutCubic(progress);
        paperGroup.rotation.y = -0.08 * Math.sin(progress * Math.PI);

        if (progress > 0) {
          scanBar.position.y = -0.48 + scanPhase * 0.96;
          scanBar.scale.x = 1 + Math.sin(scanPhase * Math.PI) * 0.18;
          scanBar.visible = progress < 0.92;
        } else {
          scanBar.visible = true;
          scanBar.scale.x = 1;
        }

        stampGroup.visible = stampPhase > 0.02;
        stampGroup.position.z = 0.11 + (1 - stampEase) * 0.42;
        stampGroup.scale.setScalar(Math.max(0.001, stampEase));
      };

      update = (now, progress) => {
        if (progress === 0) {
          scanBar.position.y = -0.44 + Math.sin(now * 2.6) * 0.075;
        } else if (progress > 0.5) {
          sparkles.forEach((sp, idx) => {
            sp.rotation.z = now * 2.2 + idx;
            sp.scale.setScalar(0.85 + Math.sin(now * 4.5 + idx) * 0.25);
          });
        }
      };
      break;
    }

    case "memory": {
      box(1.7, 0.88, 0.06, 0xc9e3c2);
      const routePoints = [
        [-0.69, -0.19, 0.08],
        [-0.3, 0.14, 0.08],
        [0.06, -0.07, 0.08],
        [0.54, 0.22, 0.08],
      ];
      stroke(routePoints, 0.027, cream);
      const routeCurve = new T.CatmullRomCurve3(routePoints.map(([x, y, z]) => new T.Vector3(x, y, z + 0.07)));

      const traveler = oval(0.062, 0.062, 0.05, gold, 0, 0, 0);
      routeCurve.getPointAt(0, traveler.position);

      const pinCoords = [routePoints[0], routePoints[2], routePoints[3]];
      const pinThresholds = [0.05, 0.55, 0.92];
      const pins: Array<{ group: any; baseY: number }> = [];
      for (const [x, y] of pinCoords) {
        const pin = new T.Group();
        pin.position.set(x, y, 0.12);
        group.add(pin);
        mesh(new T.ConeGeometry(0.075, 0.17, 12), coral, 0, 0.07, 0, pin).rotation.z = Math.PI;
        oval(0.095, 0.095, 0.05, coral, 0, 0.18, 0, pin);
        oval(0.035, 0.035, 0.02, cream, 0, 0.18, 0.05, pin);
        pins.push({ group: pin, baseY: y });
      }

      const endStar = mesh(new T.OctahedronGeometry(0.09, 0), gold, 0.54, 0.55, 0.18);
      const polaroid = photo(-0.66, 0.43, -0.06);

      reveal = (progress) => {
        const t = easeOutCubic(progress);
        routeCurve.getPointAt(t, traveler.position);

        pins.forEach((p, idx) => {
          const local = clamp01((progress - pinThresholds[idx] * 0.85) / 0.22);
          const bounce = progress === 0 ? 1 : 0.9 + 0.3 * easeOutBack(local);
          p.group.scale.setScalar(bounce);
          p.group.position.y = p.baseY + (progress === 0 ? 0 : Math.sin(local * Math.PI) * 0.1);
        });

        const photoPhase = easeOutBack(clamp01((progress - 0.55) / 0.45));
        polaroid.position.set(-0.66 + 0.08 * photoPhase, 0.43 + 0.1 * photoPhase, -0.06 + 0.22 * photoPhase);
        polaroid.rotation.z = -0.1 * photoPhase;

        const starPhase = easeOutBack(clamp01((progress - 0.78) / 0.22));
        endStar.visible = starPhase > 0.02;
        endStar.scale.setScalar(Math.max(0.001, starPhase));
      };

      update = (now, progress) => {
        if (progress === 0) {
          const s = 0.062 * (0.9 + Math.sin(now * 4.2) * 0.15);
          traveler.scale.set(s, s, 0.05);
        } else {
          traveler.scale.set(0.068, 0.068, 0.055);
          if (progress > 0.8) {
            endStar.rotation.y = now * 2.4;
            endStar.position.y = 0.55 + Math.sin(now * 3.0) * 0.04;
          }
        }
      };
      break;
    }

    case "sorry": {
      box(1.23, 0.65, 0.1, 0xc67c77, 0, -0.15);
      const letter = new T.Group();
      group.add(letter);
      box(0.98, 0.8, 0.045, cream, 0, 0.15, 0.07, letter);
      for (let i = 0; i < 3; i++) {
        box(0.62 - i * 0.1, 0.028, 0.02, ink, 0, 0.4 - i * 0.12, 0.1, letter);
      }
      box(1.24, 0.54, 0.055, 0xe9a29a, 0, -0.22, 0.14);
      stroke(
        [
          [-0.6, 0.04, 0.18],
          [0, -0.27, 0.18],
          [0.6, 0.04, 0.18],
        ],
        0.017,
        0xb56265
      );
      const flap = mesh(
        new T.BufferGeometry().setAttribute(
          "position",
          new T.Float32BufferAttribute([-0.62, 0, 0, 0.62, 0, 0, 0, -0.34, 0.015], 3)
        ),
        0xd98482,
        0,
        0.055,
        0.2
      );
      const seal = oval(0.095, 0.095, 0.035, 0xa7474e, 0, -0.2, 0.235);

      const petals: Array<{ mesh: any; baseX: number; baseY: number; phase: number }> = [];
      for (let i = 0; i < 4; i++) {
        const bx = i % 2 ? 0.82 : -0.8;
        const by = i * 0.21 - 0.28;
        const p = oval(0.065, 0.11, 0.035, coral, bx, by, 0.18);
        petals.push({ mesh: p, baseX: bx, baseY: by, phase: i * 1.5 });
      }

      reveal = (progress) => {
        const e = easeOutCubic(progress);
        flap.rotation.x = -e * Math.PI * 0.88;
        seal.visible = progress < 0.12;
        letter.scale.y = 0.55 + 0.45 * e;
        letter.position.y = -0.27 + 0.68 * e;
      };

      update = (now, progress) => {
        const spread = 1 + progress * 0.18;
        const lift = progress * 0.22;
        petals.forEach((p) => {
          p.mesh.position.x = p.baseX * spread;
          p.mesh.position.y = p.baseY + lift + Math.sin(now * 1.8 + p.phase) * 0.045;
          p.mesh.rotation.z = Math.sin(now * 1.4 + p.phase) * 0.25;
        });
      };
      break;
    }

    case "birthday": {
      for (let i = 0; i < 2; i++) {
        const r = 0.65 - i * 0.2;
        const y = -0.29 + i * 0.3;
        mesh(new T.CylinderGeometry(r, r, 0.3, 40), i ? coral : 0xd29870, 0, y, 0);
        mesh(new T.CylinderGeometry(r + 0.014, r + 0.014, 0.09, 40), cream, 0, y + 0.12, 0);
      }
      const flames = new T.Group();
      group.add(flames);
      const smokes: Array<{ mesh: any; x: number }> = [];
      for (const x of [-0.24, 0, 0.24]) {
        box(0.055, 0.25, 0.055, teal, x, 0.31, 0.02);
        const flame = oval(0.047, 0.095, 0.05, gold, x, 0.51, 0.02, flames);
        animate(flame, "float");
        smokes.push({ mesh: oval(0.07, 0.08, 0.05, 0xcecbc5, x, 0.56, 0.04), x });
      }

      const { container: confetti, pieces } = createConfettiBurst(6, 0.88, 0.45, 0.35, [gold, coral, teal]);

      reveal = (progress) => {
        const e = easeOutCubic(progress);
        flames.visible = progress < 0.08;
        smokes.forEach((s, idx) => {
          s.mesh.visible = progress > 0.08 && progress < 0.94;
          s.mesh.position.y = 0.56 + progress * (0.42 + idx * 0.04);
          s.mesh.position.x = s.x + Math.sin(progress * Math.PI * 2 + idx) * 0.04;
          s.mesh.scale.setScalar(Math.max(0.001, 0.085 * (1 - progress)));
        });
        confetti.visible = progress > 0.15;
        confetti.scale.setScalar(Math.max(0.001, e));
      };

      update = (now, progress) => {
        if (progress > 0.15) {
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 1.9 + p.phase) * 0.05;
            p.mesh.rotation.z = now * 1.3 + p.phase;
          });
        }
      };

      group.rotation.x = 0.16;
      break;
    }

    case "graduation": {
      photo(-0.58, -0.07, 0);

      const capGroup = new T.Group();
      capGroup.position.set(0.25, 0.08, 0.16);
      group.add(capGroup);
      mesh(new T.CylinderGeometry(0.3, 0.24, 0.27, 28), ink, 0, 0, 0, capGroup);
      const board = box(0.87, 0.87, 0.08, 0x333253, 0, 0.25, 0.06, capGroup);
      board.rotation.order = "YXZ";
      board.rotation.x = -0.96;
      board.rotation.z = Math.PI / 4;
      stroke(
        [
          [0, 0.25, 0.13],
          [0.57, 0.2, 0.07],
          [0.6, -0.1, 0.04],
        ],
        0.024,
        gold,
        capGroup
      );
      const tassel = mesh(new T.ConeGeometry(0.06, 0.2, 10), gold, 0.6, -0.1, 0.04, capGroup);
      tassel.geometry.translate(0, -0.1, 0);
      animate(tassel, "sway");

      const scrollGroup = new T.Group();
      scrollGroup.position.set(0.35, -0.4, 0.22);
      group.add(scrollGroup);
      mesh(new T.CylinderGeometry(0.11, 0.11, 0.85, 20), cream, 0, 0, 0, scrollGroup).rotation.z = 1.31;
      mesh(new T.CylinderGeometry(0.119, 0.119, 0.14, 20), coral, 0, 0, 0, scrollGroup).rotation.z = 1.31;

      const { container: confetti, pieces } = createConfettiBurst(6, 0.92, 0.42, 0.36, [gold, 0x818cf8, coral]);

      reveal = (progress) => {
        const e = easeOutCubic(progress);
        const arc = Math.sin(progress * Math.PI) * 0.38;
        capGroup.position.set(0.25, 0.08 + 0.28 * e + arc, 0.16 + 0.12 * e);
        capGroup.rotation.y = e * Math.PI * 2;
        capGroup.rotation.z = -0.16 * e;

        scrollGroup.position.set(0.35, -0.4 + 0.07 * e, 0.22 + 0.08 * e);
        scrollGroup.rotation.z = 0.08 * e;

        confetti.visible = progress > 0.15;
        confetti.scale.setScalar(Math.max(0.001, e));
      };

      update = (now, progress) => {
        if (progress > 0.15) {
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 2.0 + p.phase) * 0.055;
            p.mesh.rotation.z = now * 1.5 + p.phase;
          });
        }
      };
      break;
    }

    case "festive": {
      const bouquet = new T.Group();
      group.add(bouquet);
      flower(-0.43, 0.22, coral, bouquet);
      flower(0.42, 0.29, 0xffcf85, bouquet);
      flower(0, 0.52, 0xe7828f, bouquet);
      animate(bouquet, "sway");

      mesh(new T.CylinderGeometry(0.48, 0.32, 0.46, 28), 0xdba86b, 0, -0.29, 0.12);
      mesh(new T.CylinderGeometry(0.45, 0.41, 0.1, 28), teal, 0, -0.22, 0.12);

      // Warm floating lanterns / festive sparkles
      const lanternsGroup = new T.Group();
      group.add(lanternsGroup);
      const lanterns: Array<{ group: any; baseY: number; phase: number }> = [];
      const lanternSpecs = [
        { x: -0.78, y: 0.42, z: 0.2 },
        { x: 0.78, y: 0.46, z: 0.2 },
        { x: -0.42, y: 0.74, z: 0.24 },
        { x: 0.44, y: 0.76, z: 0.24 },
      ];
      lanternSpecs.forEach((spec, idx) => {
        const lg = new T.Group();
        lg.position.set(spec.x, spec.y, spec.z);
        lanternsGroup.add(lg);
        oval(0.095, 0.12, 0.095, gold, 0, 0, 0, lg);
        box(0.09, 0.025, 0.09, ink, 0, 0.12, 0, lg);
        box(0.07, 0.025, 0.07, ink, 0, -0.12, 0, lg);
        lanterns.push({ group: lg, baseY: spec.y, phase: idx * 1.6 });
      });

      reveal = (progress) => {
        const e = easeOutBack(progress);
        const c = easeOutCubic(progress);
        bouquet.scale.setScalar(0.72 + 0.36 * e);
        bouquet.position.y = -0.12 + 0.16 * c;

        lanternsGroup.visible = progress > 0.12;
        lanternsGroup.scale.setScalar(Math.max(0.001, c));
      };

      update = (now, progress) => {
        if (progress > 0.12) {
          lanterns.forEach((l) => {
            l.group.position.y = l.baseY + Math.sin(now * 2.1 + l.phase) * 0.06;
            l.group.rotation.y = now * 1.2 + l.phase;
          });
        }
      };
      break;
    }

    case "heart": {
      const heartGroup = new T.Group();
      group.add(heartGroup);
      // 3D stylized heart using two upper lobes + tapered lower cone
      oval(0.32, 0.32, 0.22, coral, -0.22, 0.16, 0.08, heartGroup);
      oval(0.32, 0.32, 0.22, coral, 0.22, 0.16, 0.08, heartGroup);
      const bottom = mesh(new T.ConeGeometry(0.46, 0.62, 20), coral, 0, -0.17, 0.08, heartGroup);
      bottom.rotation.z = Math.PI;
      bottom.scale.z = 0.52;

      const ring = mesh(new T.TorusGeometry(0.68, 0.025, 10, 36), gold, 0, 0.04, 0.04);
      const { container: sparks, pieces } = createConfettiBurst(8, 0.92, 0.12, 0.52, [coral, gold, 0xf9a8d4]);

      reveal = (progress) => {
        const e = easeOutBack(progress);
        const c = easeOutCubic(progress);
        heartGroup.scale.setScalar(0.92 + 0.24 * e);
        heartGroup.position.y = 0.16 * c;
        heartGroup.rotation.y = c * Math.PI * 2;
        ring.scale.setScalar(0.75 + 0.42 * c);
        sparks.visible = progress > 0.1;
        sparks.scale.setScalar(Math.max(0.001, c));
      };

      update = (now, progress) => {
        const beat = 1 + Math.sin(now * (progress > 0.1 ? 5.2 : 2.6)) * 0.045;
        if (progress === 0) {
          heartGroup.scale.setScalar(0.92 * beat);
        }
        ring.rotation.z = now * 0.9;
        if (progress > 0.1) {
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 2.2 + p.phase) * 0.06;
            p.mesh.rotation.z = now * 1.6 + p.phase;
          });
        }
      };
      break;
    }

    case "trophy": {
      const trophyGroup = new T.Group();
      group.add(trophyGroup);
      // Base pedestal
      box(0.66, 0.16, 0.42, ink, 0, -0.46, 0.06, trophyGroup);
      box(0.5, 0.09, 0.34, gold, 0, -0.34, 0.06, trophyGroup);
      // Stem & cup
      mesh(new T.CylinderGeometry(0.08, 0.12, 0.28, 18), gold, 0, -0.17, 0.06, trophyGroup);
      mesh(new T.CylinderGeometry(0.36, 0.2, 0.48, 28), gold, 0, 0.18, 0.06, trophyGroup);
      // Handles
      for (const sign of [-1, 1]) {
        const handle = mesh(new T.TorusGeometry(0.16, 0.03, 10, 20), gold, sign * 0.34, 0.2, 0.06, trophyGroup);
        handle.scale.y = 1.2;
      }
      const crownStar = mesh(new T.OctahedronGeometry(0.14, 0), 0xffe082, 0, 0.62, 0.08, trophyGroup);
      const { container: confetti, pieces } = createConfettiBurst(8, 0.95, 0.32, 0.44, [gold, teal, coral]);

      reveal = (progress) => {
        const e = easeOutBack(progress);
        const c = easeOutCubic(progress);
        trophyGroup.position.y = 0.2 * c;
        trophyGroup.rotation.y = c * Math.PI * 2;
        crownStar.position.y = 0.56 + 0.18 * e;
        crownStar.scale.setScalar(0.7 + 0.45 * e);
        confetti.visible = progress > 0.12;
        confetti.scale.setScalar(Math.max(0.001, c));
      };

      update = (now, progress) => {
        crownStar.rotation.y = now * 2.4;
        if (progress > 0.12) {
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 2.0 + p.phase) * 0.06;
            p.mesh.rotation.z = now * 1.4 + p.phase;
          });
        }
      };
      break;
    }

    case "rocket": {
      const rocketGroup = new T.Group();
      group.add(rocketGroup);
      // Body & nose cone
      mesh(new T.CylinderGeometry(0.22, 0.24, 0.72, 24), cream, 0, 0.02, 0.08, rocketGroup);
      mesh(new T.ConeGeometry(0.22, 0.34, 24), coral, 0, 0.54, 0.08, rocketGroup);
      // Window porthole
      mesh(new T.CylinderGeometry(0.11, 0.11, 0.05, 20), teal, 0, 0.14, 0.29, rocketGroup).rotation.x = Math.PI / 2;
      // Fins
      for (const sign of [-1, 1]) {
        const fin = box(0.22, 0.28, 0.05, coral, sign * 0.28, -0.22, 0.08, rocketGroup);
        fin.rotation.z = sign * -0.45;
      }
      // Thruster flame
      const flame = mesh(new T.ConeGeometry(0.15, 0.42, 16), gold, 0, -0.52, 0.08, rocketGroup);
      flame.rotation.z = Math.PI;

      const { container: stars, pieces } = createConfettiBurst(6, 0.9, 0.2, 0.45, [gold, 0x93c5fd, cream]);

      reveal = (progress) => {
        const c = easeOutCubic(progress);
        rocketGroup.position.y = -0.05 + 0.55 * c;
        rocketGroup.rotation.z = -0.14 * c;
        flame.visible = progress > 0.05;
        flame.scale.set(1, Math.max(0.001, 0.6 + 0.8 * c), 1);
        stars.visible = progress > 0.12;
        stars.scale.setScalar(Math.max(0.001, c));
      };

      update = (now, progress) => {
        if (progress > 0.05) {
          rocketGroup.position.x = Math.sin(now * 24) * 0.015 * (1 - progress * 0.6);
          flame.scale.y = 0.9 + Math.sin(now * 28) * 0.25;
          pieces.forEach((p) => {
            p.mesh.position.y = p.targetY + Math.sin(now * 2.4 + p.phase) * 0.06;
            p.mesh.rotation.z = now * 1.8 + p.phase;
          });
        } else {
          rocketGroup.position.x = 0;
          rocketGroup.position.y = -0.05 + Math.sin(now * 2.0) * 0.03;
        }
      };
      break;
    }
  }

  addThemeStage(T, group, key, gold, teal);
  if (key === "festive") {
    const bloom = new T.Group();
    bloom.position.set(0,.45,.35);
    group.add(bloom);
    const petals: any[] = [];
    for (let i=0;i<10;i++) {
      const pivot = new T.Group();
      pivot.rotation.z = i*Math.PI/5;
      bloom.add(pivot);
      const petal = new T.Mesh(new T.SphereGeometry(1,18,12),
        new T.MeshStandardMaterial({color:0xffedc2,roughness:.35,metalness:.15}));
      petal.position.y = .22;
      petal.scale.set(.13,.32,.055);
      pivot.add(petal);
      petals.push(pivot);
    }
    const previousReveal = reveal;
    reveal = progress => {
      previousReveal(progress);
      petals.forEach(petal => { petal.rotation.x = 1.25*(1-easeOutCubic(progress)); });
      bloom.scale.setScalar(.5 + .5*easeOutCubic(progress));
    };
  }
  let lastProgress = 0;
  let glbAnimator: GlbAnimator | null = null;

  const combinedReveal = (progress: number) => {
    lastProgress = progress;
    if (glbAnimator) {
      glbAnimator.reveal(progress);
    } else {
      reveal(progress);
    }
  };

  const combinedUpdate = (now: number, progress: number) => {
    if (glbAnimator) {
      glbAnimator.update(now, progress);
    } else {
      update?.(now, progress);
    }
  };

  attachBlenderGlbIfAvailable(T, key, group, (animator) => {
    glbAnimator = animator;
    animator.reveal(lastProgress);
  });

  combinedReveal(0);
  return { group, reveal: combinedReveal, update: combinedUpdate, durationMs: meta.durationMs };
}

function addThemeStage(T: any, group: any, key: OrnamentKey, gold: number, teal: number) {
  const stage = new T.Group();
  group.add(stage);
  const accent = ["interactive", "memory", "sorry"].includes(key) ? teal : gold;
  function add(geometry: any, color: number, x: number, y: number, z: number, metalness = 0.08) {
    const item = new T.Mesh(geometry, new T.MeshStandardMaterial({
      color, roughness: 0.43, metalness, side: T.DoubleSide
    }));
    item.position.set(x, y, z);
    stage.add(item);
    return item;
  }
  function block(w: number, h: number, d: number, color: number, x: number, y: number, z: number) {
    return add(new T.BoxGeometry(w,h,d),color,x,y,z);
  }
  function ring(radius: number, x: number, y: number, z: number) {
    const item = add(new T.TorusGeometry(radius,.018,8,64),accent,x,y,z,.6);
    item.material.emissive.setHex(accent);
    item.material.emissiveIntensity = .65;
    return item;
  }
  const fill = new T.HemisphereLight(0xfff2db,0x596b86,2.4);
  stage.add(fill);
  const keyLight = new T.DirectionalLight(0xffe5c1,3);
  keyLight.position.set(-2,3,4);
  stage.add(keyLight);
  const rimLight = new T.DirectionalLight(0xbcece8,1.8);
  rimLight.position.set(2,1,-1);
  stage.add(rimLight);
  add(new T.CylinderGeometry(1.12,1.18,.10,56),0xede0cd,0,-.78,0);
  ring(1.13,0,-.72,0).rotation.x = Math.PI/2;

  if (key === "interactive") {
    block(.95,.035,.43,0x174b43,0,.13,0);
    const glow = ring(.45,0,.20,0);
    glow.rotation.x = Math.PI/2;
    for(let i=0;i<7;i++) {
      const beam = add(new T.CylinderGeometry(.007,.025,.42,6),gold,(i-3)*.13,.40,.14);
      beam.material.transparent = true;
      beam.material.opacity = .4;
      beam.material.emissive.setHex(gold);
    }
  }
  if (key === "songs") {
    block(1.56,.20,.72,0xbd8587,0,-.55,-.08);
    block(1.48,.14,.65,0xeab6ac,0,-.41,-.08);
    const lid = block(1.56,.85,.12,0xbd8587,0,.22,-.37);
    lid.rotation.x = -.12;
    block(1.36,.67,.04,0x81515c,0,.22,-.28);
    for(const x of [-.48,.48]) {
      block(.28,.10,.025,0x67564c,x,-.54,.30);
      for(let i=0;i<5;i++) block(.015,.07,.015,0xcaa987,x-.09+i*.045,-.54,.32);
    }
    block(.22,.08,.05,gold,0,-.54,.32);
  }
  if (key === "receipt") {
    const canvas = document.createElement("canvas");
    canvas.width=512; canvas.height=768;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle="#fff2ce"; ctx.fillRect(0,0,512,768);
    ctx.fillStyle="#304450"; ctx.textAlign="center";
    ctx.font="italic bold 42px Georgia"; ctx.fillText("Couple Receipt",256,80);
    ctx.font="26px Georgia";
    ["Kesabaran","Pengertian","Dukungan","Cinta"].forEach((line,i)=>{
      ctx.textAlign="left"; ctx.fillText(line,45,205+i*78);
      ctx.textAlign="right"; ctx.fillText("?",465,205+i*78);
    });
    ctx.fillRect(40,520,432,2);
    ctx.textAlign="left";ctx.fillText("Total",45,585);
    ctx.textAlign="right";ctx.font="italic 32px Georgia";ctx.fillText("Priceless",465,585);
    for(let i=0;i<58;i++)ctx.fillRect(55+i*7,640,i%3===0?4:2,65);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const print = new T.Mesh(new T.PlaneGeometry(.91,1.24),new T.MeshBasicMaterial({map:texture}));
    print.position.set(0,0,.078);
    // Keep the print attached to the paper during its scan animation.
    const paper = group.children.find((child:any)=>child.type==="Group" && child.children.length>20);
    (paper || stage).add(print);
    const curl=add(new T.CylinderGeometry(.11,.11,.95,24,1,true),0xfff2ce,0,.65,-.02);
    curl.rotation.z=Math.PI/2;
  }
  if (key === "memory") {
    for(let i=0;i<6;i++) {
      const hill = add(new T.ConeGeometry(.19+(i%2)*.08,.28,5),i%2?0x6b9e66:0x92b17a,-.72+i*.28,.32,-.10);
      hill.rotation.x = .25;
    }
    for(const x of [-.58,.46]) {
      const trunk=add(new T.CylinderGeometry(.018,.026,.20,8),0x896b45,x,-.31,.10);
      const crown=add(new T.ConeGeometry(.10,.25,9),0x3f805b,x,trunk.position.y+.16,.10);
      crown.rotation.z=.08;
    }
    for(const x of [-.65,.60]) {
      for(let i=0;i<3;i++) {
        const cloud=add(new T.SphereGeometry(.09,12,8),0xfffaf0,x+i*.08,.70+Math.sin(i)*.035,-.06);
        cloud.scale.y=.65;
      }
    }
  }
  if (key === "sorry" || key === "festive") {
    for(const sign of [-1,1]) {
      for(let i=0;i<5;i++) {
        const leaf=add(new T.SphereGeometry(1,12,8),key==="festive"?0x7e9851:0xa4ac72,sign*(.63+i*.07),-.45+i*.16,.10);
        leaf.scale.set(.16,.055,.035);
        leaf.rotation.z=sign*.5;
      }
    }
  }
  if (key === "birthday") {
    for(const x of [-.85,.85]) {
      const balloon=add(new T.SphereGeometry(.21,20,16),x<0?0xc6b5da:gold,x,.49,-.09,.4);
      balloon.scale.y=1.24;
      add(new T.CylinderGeometry(.005,.005,.70,5),0xdac9ac,x,-.08,-.09);
    }
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      add(new T.SphereGeometry(.045,10,8),0xb94a56,Math.cos(a)*.38,.22,Math.sin(a)*.21);
    }
    add(new T.CylinderGeometry(.77,.77,.035,48),0xfff5de,0,-.49,0);
  }
  if (key === "graduation") {
    for(let i=0;i<3;i++) {
      block(.77,.11,.40,[0x384954,0xc08c65,0x596c73][i],-.27,-.64+i*.12,-.10);
      block(.60,.06,.35,0xfff1cc,-.23,-.64+i*.12,-.08);
    }
    for(const sign of [-1,1])for(let i=0;i<7;i++) {
      const angle=-.8+i*.26;
      const leaf=add(new T.SphereGeometry(1,12,8),gold,sign*(.70+Math.sin(angle)*.20),-.38+i*.13,.05,.6);
      leaf.scale.set(.055,.11,.025);leaf.rotation.z=sign*-.6;
    }
  }
}
