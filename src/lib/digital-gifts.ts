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
  | "songs-for-you";

export interface GiftTextTemplate {
  id: string;
  name: string;
  headline: string;
  subheadline: string;
  message: string;
  extraLabel?: string;
}

export interface GiftColorTheme {
  id: string;
  name: string;
  bg: string;
  accent: string;
  surface?: string;
  ink?: string;
}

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
  defaultRecipient: string;
  defaultSender: string;
  defaultMessage: string;
  textTemplates: GiftTextTemplate[];
  themes: GiftColorTheme[];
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
    defaultMessage:
      "Mau nilaimu 0/8 atau 8/8, tetap kamu kok yang paling aku pilih setiap hari. Tapi traktir bobanya tetap ditagih ya!",
    textTemplates: [
      {
        id: "paket-jebakan",
        name: "Paket Jebakan",
        headline: "Jawab jujur ya. Tiap salah = traktir boba 😤",
        subheadline: "Tiap salah dicatat. Nggak bisa nego.",
        message: "Mau nilaimu 0/8 atau 8/8, tetap kamu kok yang paling aku pilih setiap hari. Tapi traktir bobanya tetap ditagih ya!",
        extraLabel: "traktir boba",
      },
      {
        id: "sakit-hati-aman",
        name: "Sakit Hati atau Aman",
        headline: "Tes kepekaan resmi — salah jawab langsung remedial!",
        subheadline: "Baca pelan-pelan, jangan asal klik.",
        message: "Makasih udah selalu belajar ngertiin aku pelan-pelan. Nilai ujiannya cuma buat seru-seruan, yang penting kamu tetap di sini.",
        extraLabel: "traktir es krim",
      },
      {
        id: "sefrekuensi",
        name: "Sefrekuensi",
        headline: "Seberapa sefrekuensi kita berdua? Buktikan di 8 soal ini!",
        subheadline: "Cocok buat dimainin bareng di satu HP.",
        message: "Ternyata dari hal-hal receh sampai hal besar, kita selalu ketemu di frekuensi yang sama.",
        extraLabel: "traktir kopi",
      },
      {
        id: "tebak-gombal",
        name: "Tebak Gombal",
        headline: "Ujian gombal tingkat lanjut — siap-siap senyum sendiri 😌",
        subheadline: "Hati-hati baper pas baca pembahasannya.",
        message: "Dari semua gombalan receh yang pernah aku lempar, satu yang paling serius: aku sayang banget sama kamu.",
        extraLabel: "peluk 10 detik",
      },
    ],
    themes: [
      { id: "kertas-ujian", name: "Kertas Ujian", bg: "#f5efe6", accent: "#1e293b", surface: "#fffdf9" },
      { id: "biru-kelas", name: "Biru Kampus", bg: "#eff6ff", accent: "#2563eb", surface: "#ffffff" },
      { id: "peach-hangat", name: "Peach Hangat", bg: "#fdf1e8", accent: "#b8503c", surface: "#fffdf9" },
      { id: "malam-tenang", name: "Malam Tenang", bg: "#0f172a", accent: "#60a5fa", surface: "#1e293b", ink: "#f8fafc" },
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
    keywords: "kado interaktif multi step storytelling reveal kejutan ulang tahun pin",
    customizableItems: ["Steps", "Asset", "Config"],
    templateSummary: "5 template teks · 6 tema warna",
    demoKey: "interactive",
    defaultRecipient: "Yuliana",
    defaultSender: "Arga",
    defaultMessage:
      "Selamat ya udah berhasil nebak PIN-nya! Terima kasih sudah selalu bikin hari-hariku jauh lebih hangat.",
    textTemplates: [
      {
        id: "anniversary-pin",
        name: "Anniversary & PIN",
        headline: "Ihh kamu keren bgt. Kamu siap kan buka hadiah dari aku?",
        subheadline: "Clue PIN-nya: hari jadian kita (contoh: 1402).",
        message: "Selamat ya udah berhasil nebak PIN-nya! Terima kasih sudah selalu bikin hari-hariku jauh lebih hangat.",
        extraLabel: "1402",
      },
      {
        id: "ultah-kejutan",
        name: "Kejutan Ulang Tahun",
        headline: "Happy Birthday! Ada kejutan berlapis khusus buat kamu hari ini.",
        subheadline: "Clue PIN-nya: tanggal & bulan lahirmu (contoh: 2408).",
        message: "Semoga di umur yang baru ini semua doamu dikabulkan, sehat selalu, dan selalu dikelilingi hal-hal baik.",
        extraLabel: "2408",
      },
      {
        id: "ungkapin-perasaan",
        name: "Ungkapin Perasaan",
        headline: "Ada sesuatu yang udah lama pengen aku bilang ke kamu…",
        subheadline: "Masukkan kode rahasia biar cuma kamu yang bisa baca.",
        message: "Jujur, setiap kali ngobrol sama kamu aku selalu merasa pulang. Terima kasih udah hadir di hidupku.",
        extraLabel: "1234",
      },
      {
        id: "terima-kasih",
        name: "Terima Kasih",
        headline: "Makasih banyak ya udah selalu jadi orang paling baik!",
        subheadline: "Buka hadiah kecil ini pelan-pelan ya.",
        message: "Mungkin aku jarang bilang langsung, tapi bantuan dan kehadiranmu selama ini berarti banget buatku.",
        extraLabel: "0000",
      },
      {
        id: "kangen-ldr",
        name: "Kangen LDR",
        headline: "Jaraknya boleh jauh, tapi kadonya tetap sampai duluan.",
        subheadline: "Buka tiap layarnya pas lagi kangen ya.",
        message: "Sabar sebentar lagi ya, nanti pas ketemu kita tebus semua waktu yang kepisah jarak ini.",
        extraLabel: "1111",
      },
    ],
    themes: [
      { id: "peach-blush", name: "Peach Blush", bg: "#fdf1ec", accent: "#c85a64" },
      { id: "sky-blue", name: "Sky Blue", bg: "#eff6ff", accent: "#2563eb" },
      { id: "butter-cream", name: "Butter Cream", bg: "#fdf8ea", accent: "#b4781f" },
      { id: "lavender-mist", name: "Lavender Mist", bg: "#f5f3ff", accent: "#6d28d9" },
      { id: "rose-quartz", name: "Rose Quartz", bg: "#fdf2f8", accent: "#be185d" },
      { id: "midnight-navy", name: "Midnight Navy", bg: "#0f172a", accent: "#60a5fa", ink: "#f8fafc" },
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
    defaultRecipient: "Nadia",
    defaultSender: "Raka",
    defaultMessage:
      "Tiga tahun, dan aku masih suka cara kamu ketawa sebelum ceritanya selesai. Makasih udah sabar sama aku. Hari ini, buket kecil dulu. Sisanya aku bilang langsung.",
    textTemplates: [
      {
        id: "anniversary-buket",
        name: "Anniversary Hangat",
        headline: "Dirangkai pelan-pelan, khusus buatmu.",
        subheadline: "Yang ini nggak akan layu.",
        message: "Tiga tahun, dan aku masih suka cara kamu ketawa sebelum ceritanya selesai. Makasih udah sabar sama aku. Hari ini, buket kecil dulu. Sisanya aku bilang langsung.",
      },
      {
        id: "minta-maaf-buket",
        name: "Permintaan Maaf",
        headline: "Bunga kecil untuk menebus salahku kemarin.",
        subheadline: "Semoga hatimu sedikit lebih hangat hari ini.",
        message: "Maaf ya kemarin aku egois dan bikin kamu sedih. Aku beneran menghargai kamu dan nggak mau lihat kamu bete lama-lama.",
      },
      {
        id: "ultah-buket",
        name: "Selamat Ulang Tahun",
        headline: "Buket spesial di hari lahirmu.",
        subheadline: "Semoga hari ini secerah bunga-bunga ini.",
        message: "Selamat ulang tahun! Semoga setiap langkahmu di tahun yang baru selalu mekar dengan kebahagiaan dan rezeki yang lancar.",
      },
      {
        id: "semangat-buket",
        name: "Penyemangat Hari",
        headline: "Buat kamu yang hari ini udah berjuang keras.",
        subheadline: "Tarik napas dulu, kamu hebat banget.",
        message: "Kalau hari ini terasa berat, ingat ya selalu ada aku yang bangga sama semua usahamu. Istirahat yang cukup ya!",
      },
    ],
    themes: [
      { id: "blush-cream", name: "Blush Cream", bg: "#fcf4f3", accent: "#b85c6b" },
      { id: "sky-petal", name: "Sky Petal", bg: "#eff6ff", accent: "#2563eb" },
      { id: "sunlit-ivory", name: "Sunlit Ivory", bg: "#fcf8ee", accent: "#a87424" },
      { id: "lilac-bloom", name: "Lilac Bloom", bg: "#f6f3ff", accent: "#6d28d9" },
      { id: "warm-linen", name: "Warm Linen", bg: "#f7f3ec", accent: "#5c4d3c" },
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
    templateSummary: "6 lembar scrapbook · 4 tema kertas",
    demoKey: "memory",
    defaultRecipient: "Alya",
    defaultSender: "Fajar",
    defaultMessage:
      "Setiap lembar di buku kecil ini berisi potongan cerita favorit kita yang nggak mau aku lupain.",
    textTemplates: [
      {
        id: "cerita-kita",
        name: "Album Cerita Kita (6 Lembar)",
        headline: "Scrapbook kecil berisi 6 lembar kenangan favorit.",
        subheadline: "Geser ke kanan pelan-pelan ya.",
        message: "Setiap lembar di buku kecil ini berisi potongan cerita favorit kita yang nggak mau aku lupain.",
      },
      {
        id: "ultah-scrap",
        name: "Birthday Scrapbook",
        headline: "Kumpulan momen terbaikmu sepanjang tahun ini.",
        subheadline: "6 lembar penuh foto, stiker & doa.",
        message: "Selamat ulang tahun! Semoga lembar-lembar berikutnya di hidupmu makin penuh tawa dan cerita indah.",
      },
      {
        id: "bestie-scrap",
        name: "Bestie Memories",
        headline: "Buku kenangan buat sahabat paling seru.",
        subheadline: "Isinya foto aib + momen paling berharga.",
        message: "Terima kasih udah selalu nemenin dari zaman susah sampai sekarang. Jangan pernah berubah ya!",
      },
    ],
    themes: [
      { id: "kraft", name: "Kertas Kraft", bg: "#f5efe4", accent: "#6e4e35" },
      { id: "blue-grid", name: "Blue Grid", bg: "#eff6ff", accent: "#2563eb" },
      { id: "ivory-paper", name: "Ivory Paper", bg: "#fbf9f5", accent: "#1e293b" },
      { id: "pastel-diary", name: "Pastel Diary", bg: "#fcf3ed", accent: "#a65446" },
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
    defaultRecipient: "Nadia",
    defaultSender: "Raka",
    defaultMessage: "Terima kasih sudah jadi bagian hidupku yang ga bisa dibeli ❤️",
    textTemplates: [
      {
        id: "struk-cinta",
        name: "Struk Cinta (Default)",
        headline: "Struk Cinta",
        subheadline: "Satu struk berisi hal-hal yang ga bisa dibeli.",
        message: "Terima kasih sudah jadi bagian hidupku yang ga bisa dibeli ❤️",
      },
      {
        id: "struk-anniv",
        name: "Struk Anniversary",
        headline: "Anniversary Receipt",
        subheadline: "Rekap semua hal manis selama kita bareng.",
        message: "Totalnya PRICELESS — terima kasih udah milih jalan bareng aku sampai hari ini 💕",
      },
      {
        id: "struk-jajan",
        name: "Struk Utang Jajan",
        headline: "Struk Jajan & Sayang",
        subheadline: "Tagihan resmi momen lucu kita berdua.",
        message: "Nggak perlu dibayar pakai uang, cukup tetap di sini dan jangan lupa senyum hari ini!",
      },
    ],
    themes: [
      { id: "thermal-classic", name: "Kertas Struk", bg: "#fbf8f2", accent: "#0f172a" },
      { id: "blue-thermal", name: "Blue Thermal", bg: "#eff6ff", accent: "#2563eb" },
      { id: "blush-printer", name: "Blush Printer", bg: "#fcf2f4", accent: "#b04860" },
      { id: "retro-cream", name: "Retro Cream", bg: "#f8f3e6", accent: "#8c5b24" },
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
    keywords: "peta kenangan memory map timeline perjalanan lorong momen bucket list",
    customizableItems: ["Konten", "Config"],
    templateSummary: "4 template teks · 6 tema warna",
    demoKey: "memory",
    defaultRecipient: "Klara",
    defaultSender: "Davin",
    defaultMessage: "Bareng kamu, semua tempat berasa kayak rumah. Makasih udah selalu ada buat aku 🤍",
    textTemplates: [
      {
        id: "peta-kenangan",
        name: "Peta Kenangan Kita",
        headline: "Peta Kenangan Kita",
        subheadline: "7 KENANGAN · Scroll menyusuri jejak kita",
        message: "Bareng kamu, semua tempat berasa kayak rumah. Makasih udah selalu ada buat aku 🤍",
      },
      {
        id: "roadtrip-map",
        name: "Jejak Jalan-Jalan",
        headline: "Jejak Perjalanan Kita",
        subheadline: "7 TITIK · Dari kopi pertama sampai bucket list",
        message: "Masih banyak kota dan tempat seru yang mau aku tandai bareng kamu di peta ini.",
      },
      {
        id: "ldr-map",
        name: "Peta Rindu LDR",
        headline: "Peta Rindu Kita",
        subheadline: "7 MOMEN · Penawar kangen pas lagi jauh",
        message: "Tiap kali kangen, buka lagi 7 titik ini ya. Jarak cuma sementara, cerita kita selamanya.",
      },
      {
        id: "anniv-timeline",
        name: "Timeline Anniversary",
        headline: "Timeline Cinta Kita",
        subheadline: "7 BABAK · Dari awal kenal sampai hari ini",
        message: "Selamat anniversary! Terima kasih sudah berjalan sejauh ini dan tetap menggenggam tanganku.",
      },
    ],
    themes: [
      { id: "parchment", name: "Peta Klasik", bg: "#f7f2e7", accent: "#1e293b" },
      { id: "cobalt-atlas", name: "Cobalt Atlas", bg: "#eff6ff", accent: "#2563eb" },
      { id: "warm-sand", name: "Warm Sand", bg: "#f8f3eb", accent: "#8c6232" },
      { id: "blush-trail", name: "Blush Trail", bg: "#fdf2f4", accent: "#be185d" },
      { id: "lavender-route", name: "Lavender Route", bg: "#f5f3ff", accent: "#6d28d9" },
      { id: "starlight-map", name: "Starlight Map", bg: "#0f172a", accent: "#60a5fa", ink: "#f8fafc" },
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
    defaultRecipient: "Nadia",
    defaultSender: "Raka",
    defaultMessage:
      "Setahun ini penuh momen berdua. Yuk lihat rekap lengkapnya sebelum lanjut ke tahun depan.",
    textTemplates: [
      {
        id: "love-wrapped-2026",
        name: "Love Wrapped 2026",
        headline: "2026 WRAPPED",
        subheadline: "Setahun ini penuh momen berdua. Yuk lihat rekap lengkapnya sebelum lanjut ke tahun depan.",
        message: "Terima kasih sudah jadi highlight terbaik sepanjang 2026. Siap bikin rekap lebih seru tahun depan!",
      },
      {
        id: "anniv-wrapped",
        name: "Anniversary Wrapped",
        headline: "OUR ANNIVERSARY WRAPPED",
        subheadline: "Statistik lengkap perjalanan kita dalam 6 slide seru.",
        message: "Dari ratusan hari bersama sampai puluhan kencan, kamu tetap nomor satu di semua kategori!",
      },
      {
        id: "bestie-wrapped",
        name: "Bestie Wrapped",
        headline: "BESTIE WRAPPED",
        subheadline: "Rekap tahunan buat partner paling kocak dan solid.",
        message: "Makasih udah selalu jadi tempat curhat 24/7 dan partner jajan paling siap sedia!",
      },
      {
        id: "ldr-wrapped",
        name: "LDR Wrapped",
        headline: "LDR WRAPPED",
        subheadline: "Berapa jam video call & berapa kilometer yang kita lewati?",
        message: "Statistiknya membuktikan: jarak nggak pernah menang lawan kita berdua.",
      },
      {
        id: "birthday-wrapped",
        name: "Birthday Wrapped",
        headline: "YOUR YEAR WRAPPED",
        subheadline: "Merayakan semua momen kerenmu di usia yang baru.",
        message: "Selamat ulang tahun! Tahun ini kamu udah hebat banget, tahun depan bakal lebih luar biasa lagi.",
      },
    ],
    themes: [
      { id: "electric-blue", name: "Electric Blue", bg: "#0f172a", accent: "#38bdf8", ink: "#ffffff" },
      { id: "neon-lime", name: "Neon Lime", bg: "#141d1a", accent: "#a3e635", ink: "#ffffff" },
      { id: "magenta-pop", name: "Magenta Pop", bg: "#221226", accent: "#f472b6", ink: "#ffffff" },
      { id: "royal-indigo", name: "Royal Indigo", bg: "#1e1b4b", accent: "#818cf8", ink: "#ffffff" },
      { id: "sunset-orange", name: "Sunset Orange", bg: "#261812", accent: "#fb923c", ink: "#ffffff" },
      { id: "gold-noir", name: "Gold Noir", bg: "#18181b", accent: "#facc15", ink: "#ffffff" },
      { id: "crimson-beat", name: "Crimson Beat", bg: "#2a1215", accent: "#fb7185", ink: "#ffffff" },
      { id: "cyan-pulse", name: "Cyan Pulse", bg: "#0c2233", accent: "#22d3ee", ink: "#ffffff" },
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
    keywords: "lagu musik album vinyl piringan hitam playlist polaroid our story",
    customizableItems: ["Album Cover", "Pesan", "Kenangan", "Lagu", "Config"],
    templateSummary: "5 template teks · 6 tema warna",
    demoKey: "songs",
    defaultRecipient: "Tiara",
    defaultSender: "Nando",
    defaultMessage:
      "Setiap lagu di album OUR STORY ini selalu mengingatkanku pada cerita kita berdua.",
    textTemplates: [
      {
        id: "our-story",
        name: "OUR STORY (Default)",
        headline: "OUR STORY",
        subheadline: "love music · Album cinta versi kalian",
        message: "Setiap lagu di album OUR STORY ini selalu mengingatkanku pada cerita kita berdua.",
      },
      {
        id: "late-night-drive",
        name: "Late Night Drive",
        headline: "LATE NIGHT DRIVE",
        subheadline: "Playlist perjalanan malam paling tenang bareng kamu.",
        message: "Lagu-lagu ini paling enak diputar pas jalan malam berdua tanpa buru-buru pulang.",
      },
      {
        id: "kangen-mixtape",
        name: "Kangen Mixtape",
        headline: "MISSING YOU",
        subheadline: "Putar piringan ini tiap kali lagi kangen ya.",
        message: "Kalau lagi jauh dan kangen, putar side A sampai habis — anggap aku lagi duduk di sebelahmu.",
      },
      {
        id: "birthday-lp",
        name: "Birthday Mixtape",
        headline: "HAPPY BIRTHDAY LP",
        subheadline: "Edisi terbatas khusus hari ulang tahunmu.",
        message: "Selamat ulang tahun! Ini soundtrack kecil untuk merayakan kehadiranmu yang bikin hidupku penuh warna.",
      },
      {
        id: "first-love-lp",
        name: "First Love Side A",
        headline: "FOR YOU ♥",
        subheadline: "Lagu-lagu yang bikin aku jatuh cinta lagi dan lagi.",
        message: "Dari intro lagu pertama sampai track penutup, semuanya cuma tentang kamu.",
      },
    ],
    themes: [
      { id: "warm-vinyl", name: "Warm Vinyl", bg: "#fbf7ef", accent: "#1e293b" },
      { id: "blue-note", name: "Blue Note LP", bg: "#eff6ff", accent: "#2563eb" },
      { id: "espresso-disc", name: "Espresso Disc", bg: "#f4eee6", accent: "#5c3d2e" },
      { id: "rose-sleeve", name: "Soft Rose", bg: "#fdf4f4", accent: "#be185d" },
      { id: "violet-jazz", name: "Violet Jazz", bg: "#f5f3ff", accent: "#6d28d9" },
      { id: "midnight-lp", name: "Midnight LP", bg: "#0f172a", accent: "#60a5fa", ink: "#f8fafc" },
    ],
  },
];

export function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}
