import { getCardInteractionMeta, type OrnamentKey } from "./card-ornament";
import { getPreset } from "./presets";
import type { DemoKey } from "../types";

export type CardFrameStyle = "classic" | "double" | "minimal";
export type CardFontStyle = "serif" | "sans" | "mono";

export interface CardDesignConfig {
  presetKey: DemoKey;
  ornamentKey?: OrnamentKey;
  recipient: string;
  message: string;
  footerText: string;
  paperColor?: string;
  inkColor?: string;
  frameStyle?: CardFrameStyle;
  fontStyle?: CardFontStyle;
  ornamentScale?: number;
  ornamentY?: number;
  ornamentZ?: number;
  revealLocked?: boolean;
  photoDataUrl?: string;
}

export interface StudioPalette {
  id: string;
  name: string;
  paper: string;
  ink: string;
}

export const STUDIO_PALETTES: StudioPalette[] = [
  { id: "ivory-teal", name: "Ivory Teal", paper: "#fffdf8", ink: "#0f766e" },
  { id: "sage-leaf", name: "Sage Leaf", paper: "#f5fbfa", ink: "#2f6b55" },
  { id: "blush-rose", name: "Blush Rose", paper: "#fff8f8", ink: "#be5676" },
  { id: "midnight-gold", name: "Midnight Gold", paper: "#14212b", ink: "#efb54e" },
  { id: "lavender", name: "Lavender", paper: "#fbfaff", ink: "#6d28d9" },
  { id: "warm-clay", name: "Warm Clay", paper: "#fffaf0", ink: "#b45309" },
];

function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

function getFontFamily(fontStyle: CardFontStyle): { heading: string; body: string } {
  if (fontStyle === "mono") {
    return {
      heading: '"JetBrains Mono", Consolas, monospace',
      body: '"JetBrains Mono", Consolas, monospace',
    };
  }
  if (fontStyle === "sans") {
    return {
      heading: '"Plus Jakarta Sans", Arial, sans-serif',
      body: '"Plus Jakarta Sans", Arial, sans-serif',
    };
  }
  return {
    heading: 'Georgia, "Fraunces", serif',
    body: '"Plus Jakarta Sans", Arial, sans-serif',
  };
}

export function renderCardCanvas(
  canvas: HTMLCanvasElement,
  config: CardDesignConfig,
  options?: { concealed?: boolean; photoImage?: HTMLImageElement | null }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const cur = getPreset(config.presetKey);
  const meta = getCardInteractionMeta(config.ornamentKey || cur.key);

  const paper = config.paperColor || cur.theme.paper;
  const ink = config.inkColor || cur.theme.ink;
  const dark = isDarkHex(paper);
  const headingColor = dark ? "#f8fafc" : "#14211f";
  const bodyColor = dark ? "#cbd5e1" : "#475569";
  const frameStyle = config.frameStyle || "classic";
  const fonts = getFontFamily(config.fontStyle || "serif");

  // Background paper
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  // Border / frame style
  ctx.strokeStyle = ink;
  if (frameStyle === "classic") {
    ctx.lineWidth = 12;
    ctx.strokeRect(22, 22, w - 44, h - 44);
  } else if (frameStyle === "double") {
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, w - 76, h - 76);
  } else {
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.globalAlpha = 1;
  }

  // Top category tag
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.font = `600 30px ${fonts.body}`;
  ctx.fillText(cur.tag.toUpperCase(), w / 2, 102, w - 110);

  // Optional uploaded photo in upper area
  const hasPhoto = Boolean(options?.photoImage && options.photoImage.complete && options.photoImage.naturalWidth > 0);
  let headingY = 230;
  let bodyStartY = 322;

  if (hasPhoto && options?.photoImage) {
    const img = options.photoImage;
    const frameW = 280;
    const frameH = 210;
    const fx = (w - frameW) / 2;
    const fy = 132;

    // Polaroid backing
    ctx.save();
    ctx.fillStyle = dark ? "#1e293b" : "#ffffff";
    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 18;
    ctx.fillRect(fx - 12, fy - 12, frameW + 24, frameH + 34);
    ctx.restore();

    // Cover crop
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = frameW / frameH;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, fx, fy, frameW, frameH);

    headingY = 438;
    bodyStartY = 515;
  }

  // Recipient heading
  ctx.fillStyle = headingColor;
  ctx.font = `bold ${hasPhoto ? 54 : 64}px ${fonts.heading}`;
  ctx.fillText("Untuk " + (config.recipient.trim() || "Sahabat Spesial"), w / 2, headingY, w - 110);

  // Message or concealed interaction prompt
  const concealed = Boolean(options?.concealed && config.revealLocked !== false);
  const textToShow = concealed ? meta.prompt : config.message.trim() || cur.defaultMessage;
  ctx.fillStyle = concealed ? ink : bodyColor;
  ctx.font = `${concealed ? "600 " : ""}${hasPhoto ? 31 : 34}px ${fonts.body}`;

  const words = textToShow.split(/\s+/);
  let line = "";
  let y = bodyStartY;
  const maxY = hasPhoto ? h - 460 : h - 430;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 140 && line) {
      ctx.fillText(line, w / 2, y, w - 140);
      line = word;
      y += hasPhoto ? 44 : 48;
      if (y > maxY) break;
    } else {
      line = test;
    }
  }
  if (line && y <= maxY + 30) {
    ctx.fillText(line, w / 2, y, w - 140);
  }

  // Footer text
  ctx.fillStyle = ink;
  ctx.font = `500 25px ${fonts.body}`;
  ctx.fillText(config.footerText.trim() || "Dibuat dengan Bingkay AR", w / 2, h - 65, w - 110);
}
