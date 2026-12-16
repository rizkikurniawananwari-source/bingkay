export type GiftFilterKey =
  | "all"
  | "ar-gift"
  | "ulang-tahun"
  | "anniversary"
  | "ungkapin-perasaan"
  | "minta-maaf"
  | "kangen"
  | "seru-seruan"
  | "terima-kasih"
  | "pakai-lagu"
  | "pakai-foto";

export interface GiftFilterOption {
  key: GiftFilterKey;
  label: string;
}

export type DigitalGiftSlug =
  | "ujian-sayang"
  | "interactive-gift"
  | "buket-digital"
  | "scrap-memo"
  | "couple-receipt"
  | "memory-map"
  | "our-wrapped"
  | "songs-for-you"
  | "birthday-cake-ar"
  | "graduation-toga-ar"
  | "sorry-note-ar"
  | "festive-lantern-ar";

export interface DigitalGiftItem {
  slug: DigitalGiftSlug;
  title: string;
  description: string;
  originalPrice: number;
  price: number;
  durationLabel: string;
  categories: GiftFilterKey[];
  keywords: string;
  customizableItems: string[];
  templateSummary: string;
  demoKey: string;
  isAr?: boolean;
  defaultRecipient: string;
  defaultSender: string;
  defaultMessage: string;
  themes: Array<{ id: string; name: string; bg: string; accent: string }>;
}

export const GIFT_FILTERS: GiftFilterOption[] = [
  { key: "all", label: "Semua" },
  { key: "ar-gift", label: "AR Gift 3D" },
  { key: "ulang-tahun", label: "Ulang tahun" },
  { key: "anniversary", label: "Anniversary" },
  { key: "ungkapin-perasaan", label: "Ungkapin perasaan" },
  { key: "minta-maaf", label: "Minta maaf" },
  { key: "kangen", label: "Kangen" },
  { key: "seru-seruan", label: "Seru-seruan" },
  { key: "terima-kasih", label: "Terima kasih" },
  { key: "pakai-lagu", label: "Pakai lagu" },
  { key: "pakai-foto", label: "Pakai foto" },
];

export const DIGITAL_GIFTS: DigitalGiftItem[] = [
  {
    slug: "ujian-sayang",
    title: "Ujian Sayang",
    description:
      "Kado yang dimainkan: kuis jebakan, sakit hati atau aman, sefrekuensi, atau tebak gombal. Dia jawab di HP-nya atau kalian main bareng di satu HP, lalu nilainya jadi kartu vonis buat story dan ditutup surat darimu.",
    originalPrice: 39000,
    price: 19500,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["anniversary", "ungkapin-perasaan", "kangen", "seru-seruan", "pakai-lagu", "pakai-foto"],
    keywords: "kuis jebakan ujian sayang gombal sefrekuensi story surat",
    customizableItems: [
      "Cara main",
      "Soal",
      "Pembuka & hukuman",
      "Nama",
      "Surat",
      "Tampilan",
      "Musik",
    ],
    templateSummary: "4 template teks · 4 tema warna",
    demoKey: "interactive",
    defaultRecipient: "Nadia",
    defaultSender: "Raka",
    defaultMessage: "Jawab jujur ya, Nadia. Tiap salah = traktir boba. Tiap salah dicatat, nggak bisa nego!",
    themes: [
      { id: "kertas", name: "Kertas Ujian", bg: "#f6f1e6", accent: "#1f2e45" },
      { id: "sage", name: "Sage Lembut", bg: "#eef5f2", accent: "#286b5b" },
      { id: "peach", name: "Peach Hangat", bg: "#fdf1e8", accent: "#b8503c" },
      { id: "malam", name: "Malam Tenang", bg: "#1c2529", accent: "#e8b86d" },
    ],
  },
  {
    slug: "interactive-gift",
    title: "Interactive Gift",
    description:
      "Hadiah interaktif multi-step — storytelling layar per layar, dari sambutan sampai reveal hadiah terakhir.",
    originalPrice: 38000,
    price: 19000,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["ulang-tahun", "anniversary", "ungkapin-perasaan", "terima-kasih", "pakai-lagu", "pakai-foto"],
    keywords: "kado interaktif multi step storytelling reveal kejutan ulang tahun",
    customizableItems: ["Steps", "Asset", "Config"],
    templateSummary: "5 template teks · 6 tema warna",
    demoKey: "interactive",
    defaultRecipient: "Dinda",
    defaultSender: "Arga",
    defaultMessage: "Ada kejutan kecil buat kamu. Ketuk layarnya pelan-pelan sampai kotak kadonya kebuka ya!",
    themes: [
      { id: "ivory", name: "Ivory Teal", bg: "#fbf9f5", accent: "#286b5b" },
      { id: "blush", name: "Blush Cream", bg: "#fdf4f2", accent: "#c45c6c" },
      { id: "butter", name: "Butter Gold", bg: "#fdf9ec", accent: "#a87424" },
      { id: "lavender", name: "Lavender", bg: "#f6f4fc", accent: "#6d4aa6" },
    ],
  },
  {
    slug: "buket-digital",
    title: "Buket Digital",
    description:
      "Pilih 6–10 bunga, boleh dobel. Kami rangkai jadi buket penuh dengan filler dan pita, lalu kamu selipkan kartu. Dia membukanya seperti menerima buket langsung, dan yang ini nggak layu.",
    originalPrice: 49000,
    price: 24500,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["ulang-tahun", "anniversary", "minta-maaf", "kangen", "terima-kasih", "pakai-lagu", "pakai-foto"],
    keywords: "bunga buket digital minta maaf terima kasih kangen kartu pita",
    customizableItems: [
      "Buket",
      "Kartu",
      "Foto",
      "Pesan suara",
      "Pembuka & penutup",
      "Tampilan",
      "Musik",
    ],
    templateSummary: "4 template teks · 5 tema warna",
    demoKey: "festive",
    defaultRecipient: "Salsa",
    defaultSender: "Bima",
    defaultMessage: "Bunga ini nggak bakal layu. Maaf ya kemarin bikin kamu bete, semoga harimu lebih cerah hari ini.",
    themes: [
      { id: "meadow", name: "Botanical Sage", bg: "#f3f7f4", accent: "#286b5b" },
      { id: "blush", name: "Rose Cream", bg: "#fcf4f3", accent: "#b85c6b" },
      { id: "sunlit", name: "Sunlit Ivory", bg: "#fcf8ee", accent: "#9e6b21" },
      { id: "linen", name: "Warm Linen", bg: "#f7f3ec", accent: "#5c4d3c" },
    ],
  },
  {
    slug: "scrap-memo",
    title: "ScrapMemo",
    description:
      "Scrapbook digital yang digeser ke kanan. Tempel foto, tulisan tangan, stiker, pesan suara, dan video — susun langsung di kertasnya.",
    originalPrice: 70000,
    price: 35000,
    durationLabel: "Sekali bayar · berlaku 6 bulan",
    categories: ["ulang-tahun", "anniversary", "kangen", "terima-kasih", "pakai-foto"],
    keywords: "scrapbook memo polaroid stiker kertas pesan suara video kenangan",
    customizableItems: [
      "Sampai 6 lembar kertas",
      "Foto, video 15 detik, dan pesan suara",
      "Backsound dari katalog lagu",
      "Tanpa watermark setelah terbit",
      "Berlaku 6 bulan",
    ],
    templateSummary: "6 lembar scrapbook · bebas susun",
    demoKey: "memory",
    defaultRecipient: "Alya",
    defaultSender: "Fajar",
    defaultMessage: "Setiap lembar di buku kecil ini berisi potongan cerita favorit kita yang nggak mau aku lupain.",
    themes: [
      { id: "kraft", name: "Kertas Kraft", bg: "#f5efe4", accent: "#6e4e35" },
      { id: "ivory", name: "Ivory Note", bg: "#fbf9f5", accent: "#286b5b" },
      { id: "grid", name: "Grid Notebook", bg: "#f3f6f4", accent: "#355e53" },
      { id: "peach", name: "Pastel Diary", bg: "#fcf3ed", accent: "#a65446" },
    ],
  },
  {
    slug: "couple-receipt",
    title: "Couple Receipt",
    description: "Pesan cinta format struk belanja",
    originalPrice: 38000,
    price: 19000,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["anniversary", "seru-seruan", "pakai-lagu", "pakai-foto"],
    keywords: "struk belanja couple receipt love receipt lucu unik",
    customizableItems: ["Pembuka", "Konten", "Pengaturan"],
    templateSummary: "3 template teks · 4 tema warna",
    demoKey: "receipt",
    defaultRecipient: "Naya",
    defaultSender: "Reno",
    defaultMessage: "Daftar semua momen kecil bareng kamu — total harganya PRICELESS!",
    themes: [
      { id: "thermal", name: "Kertas Struk", bg: "#fbf8f2", accent: "#202d28" },
      { id: "mint", name: "Mint Receipt", bg: "#eef6f3", accent: "#286b5b" },
      { id: "pink", name: "Blush Printer", bg: "#fcf2f4", accent: "#b04860" },
      { id: "retro", name: "Retro Cream", bg: "#f8f3e6", accent: "#8c5b24" },
    ],
  },
  {
    slug: "memory-map",
    title: "Memory Map",
    description:
      "Lorong kenangan horizontal — scroll menyusuri momen-momen bersama pasangan, satu kartu per kenangan.",
    originalPrice: 70000,
    price: 35000,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["anniversary", "kangen", "pakai-foto"],
    keywords: "peta kenangan memory map timeline perjalanan lorong momen",
    customizableItems: ["Konten", "Config"],
    templateSummary: "4 template teks · 6 tema warna",
    demoKey: "memory",
    defaultRecipient: "Klara",
    defaultSender: "Davin",
    defaultMessage: "Dari titik pertama kita ketemu sampai hari ini, terima kasih sudah jalan bareng sejauh ini.",
    themes: [
      { id: "parchment", name: "Peta Klasik", bg: "#f7f2e7", accent: "#286b5b" },
      { id: "forest", name: "Jejak Hutan", bg: "#eef4f0", accent: "#1e5347" },
      { id: "sand", name: "Warm Sand", bg: "#f8f3eb", accent: "#8c6232" },
      { id: "night", name: "Starlight Map", bg: "#182420", accent: "#9fd8c6" },
    ],
  },
  {
    slug: "our-wrapped",
    title: "Our Wrapped",
    description: "Recap hubungan ala Spotify Wrapped",
    originalPrice: 49000,
    price: 24500,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["anniversary", "seru-seruan", "pakai-lagu", "pakai-foto"],
    keywords: "wrapped spotify recap hubungan tahunan story seru",
    customizableItems: ["Konten", "Slide", "Pengaturan"],
    templateSummary: "5 template teks · 8 tema warna",
    demoKey: "songs",
    defaultRecipient: "Caca",
    defaultSender: "Gilang",
    defaultMessage: "Siap lihat rangkuman tahun kita berdua? Dari lagu terfavorit sampai obrolan tengah malam!",
    themes: [
      { id: "pop", name: "Pop Wrapped", bg: "#141d1a", accent: "#a3e635" },
      { id: "neon", name: "Emerald Pulse", bg: "#0f241f", accent: "#34d399" },
      { id: "berry", name: "Magenta Pop", bg: "#221226", accent: "#f472b6" },
      { id: "sunset", name: "Warm Sunset", bg: "#261812", accent: "#fb923c" },
    ],
  },
  {
    slug: "songs-for-you",
    title: "Songs For You",
    description:
      "Album cinta versi kalian — vinyl player interaktif, pesan personal, dan polaroid memories.",
    originalPrice: 38000,
    price: 19000,
    durationLabel: "Sekali bayar · aktif 3 bulan",
    categories: ["anniversary", "ungkapin-perasaan", "kangen", "pakai-lagu", "pakai-foto"],
    keywords: "lagu musik album vinyl piringan hitam playlist polaroid",
    customizableItems: ["Album Cover", "Pesan", "Kenangan", "Lagu", "Config"],
    templateSummary: "5 template teks · 6 tema warna",
    demoKey: "songs",
    defaultRecipient: "Tiara",
    defaultSender: "Nando",
    defaultMessage: "Setiap lagu di piringan ini selalu mengingatkanku pada cerita kita berdua.",
    themes: [
      { id: "vinyl", name: "Warm Vinyl", bg: "#fbf7ef", accent: "#286b5b" },
      { id: "espresso", name: "Espresso Disc", bg: "#f4eee6", accent: "#5c3d2e" },
      { id: "midnight", name: "Midnight LP", bg: "#182320", accent: "#d9b56c" },
      { id: "rose", name: "Soft Rose", bg: "#fdf4f4", accent: "#a64c5f" },
    ],
  },
  {
    slug: "birthday-cake-ar",
    title: "Birthday Cake AR",
    description:
      "Kue ulang tahun 3D muncul langsung di kamera HP dengan 3 lilin menyala yang bisa ditiup lewat mikrofon + musik ceria & konfeti.",
    originalPrice: 55000,
    price: 35000,
    durationLabel: "Sekali bayar · AR 3D aktif 6 bulan",
    categories: ["ar-gift", "ulang-tahun", "seru-seruan", "pakai-lagu", "pakai-foto"],
    keywords: "ar 3d kue ulang tahun lilin tiup mic birthday cake kamera",
    customizableItems: [
      "Objek 3D Kue & 3 Lilin",
      "Tiup lilin via mikrofon HP",
      "Foto kenangan di kartu 3D",
      "Musik ulang tahun & konfeti",
      "QR siap cetak untuk kado",
    ],
    templateSummary: "WebAR Kamera 3D · 6 palet warna",
    demoKey: "birthday",
    isAr: true,
    defaultRecipient: "Nadia",
    defaultSender: "Raka",
    defaultMessage: "Selamat ulang tahun! Make a wish lalu tiup lilin 3D-nya di layar HP kamu ya!",
    themes: [
      { id: "warm-cake", name: "Warm Ivory", bg: "#fff9ec", accent: "#c2410c" },
      { id: "sage-ar", name: "Sage AR", bg: "#f3f7f4", accent: "#286b5b" },
      { id: "midnight-ar", name: "Midnight Gold", bg: "#14212b", accent: "#efb54e" },
      { id: "blush-ar", name: "Blush Cream", bg: "#fff6f6", accent: "#be5676" },
    ],
  },
  {
    slug: "graduation-toga-ar",
    title: "Graduation Toga AR",
    description:
      "Topi toga 3D melayang di ruang nyata yang bisa dilempar ke udara dengan swipe up — pas ditempel QR-nya di buket wisuda.",
    originalPrice: 55000,
    price: 35000,
    durationLabel: "Sekali bayar · AR 3D aktif 6 bulan",
    categories: ["ar-gift", "terima-kasih", "seru-seruan", "pakai-foto"],
    keywords: "ar 3d wisuda toga graduation buket bunga lempar topi",
    customizableItems: [
      "Objek 3D Topi Toga & Buku",
      "Interaksi lempar toga (swipe up)",
      "Bingkai foto wisudawan 3D",
      "Fanfare perayaan & konfeti",
      "QR siap tempel di buket",
    ],
    templateSummary: "WebAR Kamera 3D · 6 palet warna",
    demoKey: "graduation",
    isAr: true,
    defaultRecipient: "Pratama",
    defaultSender: "Keluarga",
    defaultMessage: "Selamat atas kelulusannya! Geser ke atas untuk melempar topi toga 3D-nya!",
    themes: [
      { id: "indigo-grad", name: "Royal Indigo", bg: "#f8f7ff", accent: "#3730a3" },
      { id: "sage-grad", name: "Sage Editorial", bg: "#fbf9f5", accent: "#286b5b" },
      { id: "gold-grad", name: "Midnight Gold", bg: "#14212b", accent: "#efb54e" },
    ],
  },
  {
    slug: "sorry-note-ar",
    title: "Sorry Note AR",
    description:
      "Amplop bersegel 3D yang terbuka perlahan di kamera AR dengan taburan kelopak bunga dan alunan piano lembut.",
    originalPrice: 45000,
    price: 29000,
    durationLabel: "Sekali bayar · AR 3D aktif 6 bulan",
    categories: ["ar-gift", "minta-maaf", "ungkapin-perasaan", "kangen", "pakai-lagu", "pakai-foto"],
    keywords: "ar 3d maaf sorry note amplop surat kelopak bunga tenang",
    customizableItems: [
      "Objek 3D Amplop & Segel",
      "Animasi kelopak bunga 3D",
      "Surat permintaan maaf personal",
      "Musik piano lembut otomatis",
      "Link WA & QR instan",
    ],
    templateSummary: "WebAR Kamera 3D · 6 palet warna",
    demoKey: "sorry",
    isAr: true,
    defaultRecipient: "Salsa",
    defaultSender: "Bima",
    defaultMessage: "Maafkan aku soal kemarin ya. Ketuk segel amplop 3D ini untuk membaca suratku.",
    themes: [
      { id: "rose-sorry", name: "Soft Rose", bg: "#fff8f8", accent: "#be5676" },
      { id: "ivory-sorry", name: "Ivory Teal", bg: "#fbf9f5", accent: "#286b5b" },
      { id: "linen-sorry", name: "Warm Linen", bg: "#f6f2ea", accent: "#6e5642" },
    ],
  },
  {
    slug: "festive-lantern-ar",
    title: "Festive Lantern AR",
    description:
      "Buket bunga mekar & lentera 3D hangat di ruang nyata — cocok untuk pelengkap hampers, Hari Raya, Natal, atau apresiasi.",
    originalPrice: 58000,
    price: 38000,
    durationLabel: "Sekali bayar · AR 3D aktif 6 bulan",
    categories: ["ar-gift", "terima-kasih", "anniversary", "pakai-lagu", "pakai-foto"],
    keywords: "ar 3d hampers lebaran natal festive lentera bunga mekar",
    customizableItems: [
      "Objek 3D Buket & Lentera",
      "Animasi bunga mekar interaktif",
      "Logo / footer toko hampers",
      "Musik lonceng & harpa hangat",
      "QR siap cetak di pita parcel",
    ],
    templateSummary: "WebAR Kamera 3D · 6 palet warna",
    demoKey: "festive",
    isAr: true,
    defaultRecipient: "Keluarga Besar",
    defaultSender: "Bingkay Studio",
    defaultMessage: "Terima kasih & salam hangat untuk Anda sekeluarga. Ketuk buket 3D untuk memekarkan bunga.",
    themes: [
      { id: "amber-festive", name: "Warm Gold", bg: "#fffaf0", accent: "#9a6b16" },
      { id: "emerald-festive", name: "Emerald Sage", bg: "#f3f8f6", accent: "#286b5b" },
      { id: "night-festive", name: "Midnight Lantern", bg: "#14212b", accent: "#efb54e" },
    ],
  },
];

export function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}
