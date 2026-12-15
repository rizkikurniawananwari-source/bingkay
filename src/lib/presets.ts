import type { DemoKey } from "../types";

export interface ArPreset {
  key: DemoKey;
  title: string;
  price: number;
  tag: string;
  caption: string;
  sub: string;
  defaultMessage: string;
  theme: { paper: string; ink: string; glow: number };
}

export const AR_PRESETS: Record<DemoKey, ArPreset> = {
  interactive: {
    key: "interactive",
    title: "Interactive Gift AR",
    price: 38000,
    tag: "Interactive Gift · PIN & Kejutan Berlapis",
    caption: "PIN Terbuka · Konfeti 3D & Musik Latar Aktif",
    sub: "Dilengkapi halaman sambutan, galeri foto, dan surat digital",
    defaultMessage: "Ada kejutan kecil buat kamu. Masukkan PIN rahasia kita lalu buka kartunya ya!",
    theme: { paper: "#fffdf8", ink: "#0f766e", glow: 0x2dd4bf },
  },
  songs: {
    key: "songs",
    title: "Songs For You AR",
    price: 38000,
    tag: "Songs For You · Album Musik & Polaroid",
    caption: "Piringan Hitam 3D Berputar · Words From My Heart",
    sub: "Lagu kenangan kita langsung diputar saat kartu dibuka",
    defaultMessage: "Setiap lagu di album ini selalu mengingatkan aku sama cerita kita berdua.",
    theme: { paper: "#fffaf1", ink: "#7c3aed", glow: 0xc4b5fd },
  },
  receipt: {
    key: "receipt",
    title: "Couple Receipt AR",
    price: 29000,
    tag: "Couple Receipt · Struk Momen Spesial",
    caption: "Struk Kenangan 3D Melayang di Layar",
    sub: "Kado santai & lucu dalam format struk belanja pribadi",
    defaultMessage: "Daftar momen paling berharga bareng kamu—total harganya tak ternilai!",
    theme: { paper: "#fffefb", ink: "#b45309", glow: 0xfbbf24 },
  },
  memory: {
    key: "memory",
    title: "Memory Map AR",
    price: 45000,
    tag: "Memory Map · Timeline Perjalanan",
    caption: "Lorong Kenangan 3D & Catatan Suara Aktif",
    sub: "Cocok untuk merayakan anniversary dan kejutan jarak jauh",
    defaultMessage: "Dari titik pertama kita kenal sampai hari ini, terima kasih sudah berjalan sejauh ini.",
    theme: { paper: "#f5fbfa", ink: "#0f766e", glow: 0x5eead4 },
  },
  sorry: {
    key: "sorry",
    title: "Sorry Note AR",
    price: 29000,
    tag: "Sorry Note · Surat Permintaan Maaf",
    caption: "Kelopak Bunga 3D & Musik Tenang Aktif",
    sub: "Sampaikan maaf yang tulus dengan alur cerita yang lembut",
    defaultMessage: "Maafkan aku soal kemarin ya. Aku benar-benar menghargai kamu dan ingin kita baik lagi.",
    theme: { paper: "#fff8f8", ink: "#be5676", glow: 0xf9a8d4 },
  },
  birthday: {
    key: "birthday",
    title: "Narra — Birthday Gift AR",
    price: 35000,
    tag: "Narra Series · Birthday Gift AR",
    caption: "Kue Ulang Tahun 3D & Lilin Menyala",
    sub: "Musik ceria dan konfeti ikut muncul di layar HP",
    defaultMessage: "Selamat ulang tahun! Semoga sehat selalu, penuh rezeki, dan semua impianmu tercapai.",
    theme: { paper: "#fff9ec", ink: "#c2410c", glow: 0xfb923c },
  },
  graduation: {
    key: "graduation",
    title: "Narra — Graduation AR",
    price: 35000,
    tag: "Narra Series · Graduation AR",
    caption: "Topi Toga 3D & Bingkai Foto Wisudawan",
    sub: "Pas untuk ditempel di buket bunga atau kado kelulusan",
    defaultMessage: "Selamat atas kelulusannya! Semoga ilmunya membawa manfaat dan sukses di langkah berikutnya.",
    theme: { paper: "#f8f7ff", ink: "#3730a3", glow: 0xc4b5fd },
  },
  festive: {
    key: "festive",
    title: "Narra — Klasik & Festive AR",
    price: 38000,
    tag: "Narra Series · Klasik, Hampers & Hari Raya",
    caption: "Bunga & Lentera 3D · Siap Tempel QR Hampers",
    sub: "Cocok untuk Hari Raya, Natal, atau ucapan terima kasih toko",
    defaultMessage: "Terima kasih & salam hangat untuk Anda sekeluarga. Semoga selalu dilimpahi kebahagiaan.",
    theme: { paper: "#fffaf0", ink: "#9a6b16", glow: 0xfcd34d },
  },
};

export function getPreset(key: string): ArPreset {
  return AR_PRESETS[(key as DemoKey) in AR_PRESETS ? (key as DemoKey) : "interactive"];
}
