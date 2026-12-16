import type { DigitalGiftSlug } from "../lib/digital-gifts";

interface DigitalGiftCoverProps {
  slug: DigitalGiftSlug;
}

export function DigitalGiftCover({ slug }: DigitalGiftCoverProps) {
  switch (slug) {
    case "ujian-sayang":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Ujian Sayang">
          <rect width="360" height="230" fill="#fce8d8" />
          <circle cx="52" cy="48" r="28" fill="#f9d8be" opacity="0.65" />
          <circle cx="316" cy="184" r="34" fill="#f6cdb2" opacity="0.55" />
          {/* Exam paper */}
          <g transform="translate(82 18) rotate(-4)">
            <rect width="192" height="196" rx="10" fill="#fffdf9" stroke="#d8c3b2" strokeWidth="2" />
            <line x1="16" y1="54" x2="176" y2="54" stroke="#eadcd0" strokeWidth="1.5" />
            <line x1="16" y1="90" x2="176" y2="90" stroke="#eadcd0" strokeWidth="1.5" />
            <line x1="16" y1="126" x2="176" y2="126" stroke="#eadcd0" strokeWidth="1.5" />
            <line x1="16" y1="162" x2="176" y2="162" stroke="#eadcd0" strokeWidth="1.5" />
            <text x="20" y="34" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="19" fill="#2c3e55">Ujian</text>
            <text x="20" y="50" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="19" fill="#2c3e55">Sayang</text>
            {/* Red 100 circle */}
            <circle cx="144" cy="34" r="20" fill="none" stroke="#d94f4f" strokeWidth="2.5" />
            <text x="144" y="40" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="16" fill="#d94f4f">100</text>
            {/* Bubbles */}
            {[72, 108, 144].map((y, idx) => (
              <g key={y}>
                {[34, 62, 90, 118].map((x, j) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={y}
                    r="8"
                    fill={j === idx ? "#f8c9c4" : "#fff"}
                    stroke="#5a6c82"
                    strokeWidth="1.6"
                  />
                ))}
                <path d={`M144 ${y - 2} l5 5 l11 -11`} fill="none" stroke="#d94f4f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
            <circle cx="136" cy="176" r="14" fill="#fde4e4" stroke="#e48b8b" strokeWidth="1.4" />
            <text x="136" y="181" textAnchor="middle" fontSize="13" fill="#d94f4f">♥</text>
          </g>
          {/* Pencil left */}
          <g transform="translate(36 88) rotate(24)">
            <rect width="10" height="58" rx="2" fill="#f3c86c" stroke="#9e742d" strokeWidth="1.4" />
            <polygon points="0,58 10,58 5,70" fill="#f6dec0" stroke="#9e742d" strokeWidth="1.2" />
            <polygon points="3.5,66 6.5,66 5,70" fill="#444" />
          </g>
          {/* Boba cup right */}
          <g transform="translate(292 84) rotate(8)">
            <rect x="14" y="-14" width="5" height="22" rx="2" fill="#286b5b" />
            <path d="M4 6 h28 l-4 42 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 z" fill="#f7dec2" stroke="#9c7958" strokeWidth="1.6" />
            <ellipse cx="18" cy="6" rx="15" ry="4" fill="#fffaf2" stroke="#9c7958" strokeWidth="1.4" />
            <circle cx="13" cy="40" r="3" fill="#4e3729" />
            <circle cx="21" cy="42" r="3" fill="#4e3729" />
            <circle cx="17" cy="34" r="2.6" fill="#4e3729" />
          </g>
          {/* Red pen bottom right */}
          <g transform="translate(256 174) rotate(-42)">
            <rect width="10" height="62" rx="4" fill="#d9534f" stroke="#8f2d2a" strokeWidth="1.4" />
          </g>
        </svg>
      );

    case "interactive-gift":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Interactive Gift">
          <rect width="360" height="230" fill="#f6e7d4" />
          {/* Tablet frame */}
          <g transform="translate(36 28) rotate(-8)">
            <rect width="236" height="162" rx="18" fill="#2a2826" />
            <rect x="11" y="11" width="214" height="140" rx="10" fill="#fdfaf4" />
            {/* Confetti rays */}
            <path d="M118 70 L78 26 M118 70 L108 18 M118 70 L152 22 M118 70 L176 42 M118 70 L62 56" stroke="#e8b85d" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 6" />
            {/* Stars & hearts */}
            <circle cx="72" cy="42" r="4" fill="#286b5b" />
            <circle cx="164" cy="34" r="4.5" fill="#e57878" />
            <circle cx="144" cy="52" r="3.5" fill="#e8b85d" />
            <text x="86" y="34" fontSize="13" fill="#e57878">♥</text>
            <text x="150" y="30" fontSize="12" fill="#286b5b">★</text>
            {/* Gift box */}
            <g transform="translate(82 64)">
              <rect y="16" width="72" height="54" rx="6" fill="#e88a8a" stroke="#a64d52" strokeWidth="1.8" />
              <rect x="30" y="16" width="12" height="54" fill="#286b5b" />
              <g transform="translate(-4 0) rotate(-9)">
                <rect width="80" height="16" rx="4" fill="#f2a2a2" stroke="#a64d52" strokeWidth="1.8" />
                <rect x="34" width="12" height="16" fill="#286b5b" />
              </g>
            </g>
            {/* Progress bar */}
            <rect x="26" y="130" width="160" height="5" rx="3" fill="#e6e0d5" />
            <rect x="26" y="130" width="96" height="5" rx="3" fill="#286b5b" />
          </g>
          {/* Tapping hand */}
          <g transform="translate(214 114)">
            <path d="M22 48 C14 38 6 20 12 14 C18 9 28 24 34 32 L36 10 C37 4 46 4 47 12 L48 34 L56 18 C60 12 68 16 65 24 L59 42 L68 32 C72 28 78 34 74 42 L64 68 C58 84 40 94 24 88 C12 84 12 64 22 48 Z" fill="#f7cfb4" stroke="#b58367" strokeWidth="2" />
            <circle cx="14" cy="14" r="10" fill="none" stroke="#286b5b" strokeWidth="1.8" strokeDasharray="3 3" />
          </g>
        </svg>
      );

    case "buket-digital":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Buket Digital">
          <rect width="360" height="230" fill="#f9ece6" />
          {/* Bouquet wrapper */}
          <polygon points="82,118 278,118 228,224 132,224" fill="#f1d5c8" stroke="#c89e8e" strokeWidth="2" />
          <polygon points="94,118 266,118 218,214 142,214" fill="#fbf3ec" stroke="#d9b7a8" strokeWidth="1.5" />
          {/* Leaves */}
          <ellipse cx="104" cy="96" rx="26" ry="12" transform="rotate(-32 104 96)" fill="#588e76" />
          <ellipse cx="256" cy="94" rx="26" ry="12" transform="rotate(30 256 94)" fill="#588e76" />
          <ellipse cx="180" cy="48" rx="14" ry="26" fill="#286b5b" />
          {/* Flowers */}
          <circle cx="132" cy="94" r="24" fill="#a9c2e8" stroke="#7693be" strokeWidth="1.6" />
          <circle cx="176" cy="76" r="25" fill="#f4c451" stroke="#b9831c" strokeWidth="1.6" />
          <circle cx="176" cy="76" r="11" fill="#7a4c20" />
          <circle cx="222" cy="92" r="24" fill="#f7b7c4" stroke="#c46c7f" strokeWidth="1.6" />
          <circle cx="154" cy="112" r="21" fill="#e98492" stroke="#b24e5d" strokeWidth="1.6" />
          <circle cx="204" cy="112" r="21" fill="#f49d72" stroke="#ba653d" strokeWidth="1.6" />
          {/* Ribbon banner */}
          <path d="M98 144 Q180 132 262 144 L254 176 Q180 166 106 176 Z" fill="#fffdf9" stroke="#c8a898" strokeWidth="1.8" />
          <text x="180" y="160" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="19" fill="#202d28">Buket Digital</text>
          <text x="180" y="172" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="#56655e">by Bingkay AR</text>
          {/* Bow */}
          <circle cx="180" cy="196" r="8" fill="#286b5b" />
          <path d="M174 196 L150 186 L154 206 Z M186 196 L210 186 L206 206 Z" fill="#3a8472" />
        </svg>
      );

    case "scrap-memo":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi ScrapMemo">
          <rect width="360" height="230" fill="#f7efe3" />
          {/* Open scrapbook */}
          <g transform="translate(46 28) rotate(-3)">
            <rect width="266" height="172" rx="10" fill="#d8a896" stroke="#9e6d5c" strokeWidth="2" />
            <rect x="8" y="8" width="124" height="156" rx="4" fill="#fffdf8" stroke="#dfd3c3" strokeWidth="1.5" />
            <rect x="134" y="8" width="124" height="156" rx="4" fill="#fffcf5" stroke="#dfd3c3" strokeWidth="1.5" />
            <line x1="133" y1="8" x2="133" y2="164" stroke="#b99c89" strokeWidth="2" />
            {/* Left page title */}
            <rect x="24" y="54" width="94" height="54" rx="4" fill="#f3efe7" stroke="#d8cfc2" strokeWidth="1.2" />
            <text x="71" y="79" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="16" fill="#202d28">ScrapMemo</text>
            <text x="71" y="96" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="#286b5b">by Bingkay AR</text>
            {/* Washi tape */}
            <rect x="20" y="18" width="38" height="12" rx="2" transform="rotate(-12 20 18)" fill="#a5cfc1" opacity="0.85" />
            {/* Right page polaroid */}
            <g transform="translate(154 34) rotate(5)">
              <rect width="84" height="94" rx="3" fill="#ffffff" stroke="#d5ccc0" strokeWidth="1.4" />
              <rect x="7" y="7" width="70" height="62" fill="#e2ede8" />
              <circle cx="32" cy="36" r="10" fill="#56655e" />
              <circle cx="52" cy="39" r="9" fill="#286b5b" />
              <path d="M18 69 Q42 50 66 69" fill="#3b5249" />
              <text x="42" y="84" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="9" fill="#56655e">our day ♥</text>
            </g>
          </g>
        </svg>
      );

    case "couple-receipt":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Couple Receipt">
          <rect width="360" height="230" fill="#f8ede2" />
          {/* Mini printer */}
          <rect x="116" y="16" width="128" height="56" rx="14" fill="#e9a99d" stroke="#b57166" strokeWidth="2" />
          <rect x="132" y="34" width="96" height="8" rx="4" fill="#7a4740" />
          <circle cx="222" cy="28" r="3.5" fill="#286b5b" />
          {/* Printing receipt */}
          <g transform="translate(136 38) rotate(3)">
            <path d="M0 0 h88 v162 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 z" fill="#fffdf8" stroke="#d8cec0" strokeWidth="1.6" />
            <text x="44" y="22" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="9.5" fill="#202d28">LOVE RECEIPT</text>
            <line x1="10" y1="30" x2="78" y2="30" stroke="#c8bfb2" strokeDasharray="3 2" />
            {["First Hello", "Coffee Dates", "Sweet Texts", "Late Talks", "Road Trips"].map((label, i) => (
              <g key={label}>
                <text x="12" y={46 + i * 16} fontFamily="JetBrains Mono, monospace" fontSize="7.5" fill="#56655e">{label}</text>
                <text x="76" y={46 + i * 16} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fill="#286b5b">∞</text>
              </g>
            ))}
            <line x1="10" y1="126" x2="78" y2="126" stroke="#c8bfb2" strokeDasharray="3 2" />
            <text x="12" y="140" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="8" fill="#202d28">TOTAL</text>
            <text x="76" y="140" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="8" fill="#286b5b">PRICELESS</text>
          </g>
          {/* Side polaroid */}
          <g transform="translate(46 44) rotate(-10)">
            <rect width="62" height="72" rx="3" fill="#fff" stroke="#d8cfc2" strokeWidth="1.4" />
            <rect x="6" y="6" width="50" height="46" fill="#dfece7" />
          </g>
          {/* Side note */}
          <g transform="translate(256 44) rotate(8)">
            <rect width="64" height="54" rx="4" fill="#fffaf0" stroke="#d8cfc2" strokeWidth="1.4" />
            <line x1="10" y1="18" x2="54" y2="18" stroke="#c8bfb2" strokeWidth="1.4" />
            <line x1="10" y1="30" x2="46" y2="30" stroke="#c8bfb2" strokeWidth="1.4" />
            <text x="32" y="46" textAnchor="middle" fontSize="11" fill="#d96b6b">♥</text>
          </g>
        </svg>
      );

    case "memory-map":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Memory Map">
          <rect width="360" height="230" fill="#f5efe3" />
          {/* Scroll map */}
          <rect x="48" y="34" width="264" height="162" rx="8" fill="#efe4ce" stroke="#bda885" strokeWidth="2" />
          <rect x="38" y="28" width="284" height="14" rx="7" fill="#d9c39e" stroke="#a68d65" strokeWidth="1.6" />
          <rect x="38" y="188" width="284" height="14" rx="7" fill="#d9c39e" stroke="#a68d65" strokeWidth="1.6" />
          {/* Dotted route */}
          <path d="M84 148 Q128 70 182 114 T276 86" fill="none" stroke="#286b5b" strokeWidth="2.4" strokeDasharray="5 5" />
          {/* Pinned photo cards */}
          <g transform="translate(76 58) rotate(-6)">
            <rect width="58" height="62" rx="3" fill="#fff" stroke="#c8bfb2" strokeWidth="1.3" />
            <rect x="5" y="5" width="48" height="42" fill="#d9eae3" />
            <circle cx="29" cy="-1" r="4" fill="#d95b5b" />
          </g>
          <g transform="translate(152 68) rotate(4)">
            <rect width="60" height="64" rx="3" fill="#fff" stroke="#c8bfb2" strokeWidth="1.3" />
            <rect x="5" y="5" width="50" height="44" fill="#f3dfc8" />
            <circle cx="30" cy="-1" r="4" fill="#286b5b" />
          </g>
          <g transform="translate(226 56) rotate(-4)">
            <rect width="58" height="62" rx="3" fill="#fff" stroke="#c8bfb2" strokeWidth="1.3" />
            <rect x="5" y="5" width="48" height="42" fill="#dce6f2" />
            <circle cx="29" cy="-1" r="4" fill="#d95b5b" />
          </g>
          {/* Memory note */}
          <g transform="translate(216 128) rotate(5)">
            <rect width="74" height="54" rx="4" fill="#fffdf8" stroke="#c8bfb2" strokeWidth="1.3" />
            <text x="37" y="25" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="11" fill="#202d28">our</text>
            <text x="37" y="40" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="11" fill="#286b5b">memories</text>
          </g>
        </svg>
      );

    case "our-wrapped":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Our Wrapped">
          <rect width="360" height="230" fill="#172420" />
          {/* Vibrant geometric shapes */}
          <circle cx="64" cy="48" r="64" fill="#286b5b" />
          <circle cx="306" cy="54" r="56" fill="#d9468f" opacity="0.88" />
          <circle cx="176" cy="196" r="78" fill="#a3e635" />
          <path d="M0 148 Q120 96 220 144 T360 118 L360 230 L0 230 Z" fill="#6d28d9" opacity="0.82" />
          {/* Floating cards */}
          <g transform="translate(22 24) rotate(-8)">
            <rect width="92" height="72" rx="10" fill="#fffdf8" />
            <text x="10" y="22" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="10" fill="#202d28">Top Songs</text>
            <rect x="10" y="30" width="72" height="8" rx="4" fill="#e6f2ee" />
            <rect x="10" y="44" width="58" height="8" rx="4" fill="#fde68a" />
            <rect x="10" y="58" width="44" height="6" rx="3" fill="#fbcfe8" />
          </g>
          <g transform="translate(248 22) rotate(7)">
            <rect width="90" height="68" rx="10" fill="#fffdf8" />
            <text x="10" y="22" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="9.5" fill="#202d28">Favorite Moment</text>
            <rect x="10" y="30" width="70" height="28" rx="6" fill="#286b5b" />
          </g>
          <g transform="translate(26 132) rotate(6)">
            <rect width="88" height="64" rx="10" fill="#1f2937" />
            <text x="10" y="24" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="9.5" fill="#a3e635">Late Night</text>
            <text x="10" y="38" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="9.5" fill="#fff">Talks · 240h</text>
          </g>
          <g transform="translate(248 134) rotate(-6)">
            <rect width="92" height="66" rx="10" fill="#fffdf8" />
            <text x="10" y="22" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="9.5" fill="#202d28">Best Memories</text>
            <rect x="10" y="30" width="32" height="26" rx="4" fill="#d9468f" />
            <rect x="48" y="30" width="32" height="26" rx="4" fill="#286b5b" />
          </g>
          {/* Center badge */}
          <rect x="98" y="72" width="164" height="82" rx="16" fill="#a3e635" stroke="#172420" strokeWidth="4" />
          <text x="180" y="106" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="26" fill="#172420">Our</text>
          <text x="180" y="132" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="24" fill="#172420">Wrapped</text>
          <text x="180" y="147" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="8.5" fill="#172420">by Bingkay AR</text>
        </svg>
      );

    case "songs-for-you":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Songs For You">
          <rect width="360" height="230" fill="#f9efe4" />
          {/* Suitcase lid */}
          <g transform="translate(34 26) rotate(-7)">
            <rect width="170" height="96" rx="12" fill="#d9ab8a" stroke="#966a4c" strokeWidth="2" />
            <rect x="10" y="10" width="150" height="76" rx="6" fill="#fdf6ec" />
            <text x="85" y="54" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="22" fill="#7d4a3a">for you ♥</text>
          </g>
          {/* Suitcase base & turntable */}
          <g transform="translate(46 98) rotate(-4)">
            <rect width="184" height="96" rx="12" fill="#c99672" stroke="#8a5e40" strokeWidth="2" />
            <rect x="12" y="10" width="160" height="76" rx="8" fill="#ebd9c5" />
            {/* Vinyl disc */}
            <circle cx="84" cy="48" r="34" fill="#202d28" />
            <circle cx="84" cy="48" r="24" fill="none" stroke="#3c4f48" strokeWidth="1.2" />
            <circle cx="84" cy="48" r="14" fill="#286b5b" />
            <circle cx="84" cy="48" r="4" fill="#fbf9f5" />
            {/* Tonearm */}
            <line x1="146" y1="24" x2="112" y2="54" stroke="#6b5c50" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="146" cy="24" r="6" fill="#9c8a7a" />
          </g>
          {/* Playlist card */}
          <g transform="translate(232 68) rotate(8)">
            <rect width="102" height="122" rx="10" fill="#fffdf8" stroke="#d8cfc2" strokeWidth="1.6" />
            <text x="51" y="34" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="16" fill="#202d28">Our</text>
            <text x="51" y="52" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="16" fill="#286b5b">Playlist</text>
            <line x1="18" y1="74" x2="84" y2="74" stroke="#e6e0d5" strokeWidth="4" strokeLinecap="round" />
            <line x1="18" y1="74" x2="54" y2="74" stroke="#286b5b" strokeWidth="4" strokeLinecap="round" />
            <circle cx="51" cy="98" r="12" fill="#286b5b" />
            <polygon points="48,93 57,98 48,103" fill="#fff" />
          </g>
          {/* Floating music notes */}
          <text x="228" y="48" fontSize="18" fill="#286b5b">♪</text>
          <text x="262" y="38" fontSize="15" fill="#b86b5e">♫</text>
          <text x="296" y="54" fontSize="17" fill="#8c6a32">♪</text>
        </svg>
      );

    case "birthday-cake-ar":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Birthday Cake AR">
          <rect width="360" height="230" fill="#fdf2df" />
          {/* AR Camera brackets */}
          <g stroke="#286b5b" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.65">
            <path d="M44 46 V28 H62" />
            <path d="M316 46 V28 H298" />
            <path d="M44 184 V202 H62" />
            <path d="M316 184 V202 H298" />
          </g>
          {/* Floating AR shadow ring */}
          <ellipse cx="180" cy="184" rx="92" ry="18" fill="#e6d6bc" />
          <ellipse cx="180" cy="184" rx="74" ry="11" fill="none" stroke="#286b5b" strokeWidth="1.6" strokeDasharray="5 4" />
          {/* 3D Cake */}
          <rect x="112" y="120" width="136" height="58" rx="14" fill="#f7c8a6" stroke="#b3754a" strokeWidth="2" />
          <path d="M112 134 Q134 148 156 134 T200 134 T248 134 V124 Q248 118 238 118 H122 Q112 118 112 124 Z" fill="#fffdf8" />
          <rect x="134" y="84" width="92" height="38" rx="10" fill="#f29b9b" stroke="#b35959" strokeWidth="1.8" />
          {/* 3 Candles */}
          {[156, 180, 204].map((x) => (
            <g key={x}>
              <rect x={x - 4} y="56" width="8" height="28" rx="3" fill="#fffdf8" stroke="#c8a882" strokeWidth="1.4" />
              <ellipse cx={x} cy="45" rx="6" ry="10" fill="#f5b041" />
              <ellipse cx={x} cy="47" rx="3" ry="5" fill="#fff3c4" />
            </g>
          ))}
          {/* Sparkles */}
          <circle cx="88" cy="76" r="4" fill="#286b5b" />
          <circle cx="274" cy="72" r="4.5" fill="#e57878" />
          <circle cx="264" cy="128" r="3.5" fill="#f5b041" />
        </svg>
      );

    case "graduation-toga-ar":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Graduation Toga AR">
          <rect width="360" height="230" fill="#eef1fb" />
          <g stroke="#286b5b" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.65">
            <path d="M44 46 V28 H62" />
            <path d="M316 46 V28 H298" />
            <path d="M44 184 V202 H62" />
            <path d="M316 184 V202 H298" />
          </g>
          <ellipse cx="180" cy="184" rx="88" ry="16" fill="#d8dff5" />
          {/* Toga Cap floating */}
          <g transform="translate(180 96) rotate(-7)">
            <path d="M-44 14 H44 V42 C44 54 -44 54 -44 42 Z" fill="#26334d" stroke="#182236" strokeWidth="2" />
            <polygon points="0,-32 82,4 0,36 -82,4" fill="#324363" stroke="#182236" strokeWidth="2" />
            <circle cx="0" cy="4" r="6" fill="#efb54e" />
            <path d="M0 4 Q48 16 62 52" fill="none" stroke="#efb54e" strokeWidth="3" strokeLinecap="round" />
            <circle cx="62" cy="54" r="6" fill="#efb54e" />
          </g>
          {/* Diploma roll */}
          <g transform="translate(88 152) rotate(-8)">
            <rect width="92" height="18" rx="9" fill="#fffdf8" stroke="#c8bfb2" strokeWidth="1.6" />
            <rect x="40" width="12" height="18" fill="#286b5b" />
          </g>
          <text x="274" y="68" fontSize="16" fill="#efb54e">★</text>
          <text x="82" y="72" fontSize="14" fill="#286b5b">✦</text>
        </svg>
      );

    case "sorry-note-ar":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Sorry Note AR">
          <rect width="360" height="230" fill="#fceff1" />
          <g stroke="#286b5b" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.6">
            <path d="M44 46 V28 H62" />
            <path d="M316 46 V28 H298" />
            <path d="M44 184 V202 H62" />
            <path d="M316 184 V202 H298" />
          </g>
          <ellipse cx="180" cy="186" rx="88" ry="15" fill="#edd5da" />
          {/* Envelope */}
          <g transform="translate(100 66)">
            <rect width="160" height="106" rx="10" fill="#fffdf8" stroke="#d4b7be" strokeWidth="2" />
            <polygon points="0,4 80,62 160,4" fill="#f7e4e8" stroke="#d4b7be" strokeWidth="1.8" />
            {/* Wax seal */}
            <circle cx="80" cy="58" r="16" fill="#c95b74" stroke="#96394e" strokeWidth="1.8" />
            <text x="80" y="64" textAnchor="middle" fontSize="15" fill="#fffdf8">♥</text>
          </g>
          {/* Floating petals */}
          <ellipse cx="82" cy="84" rx="11" ry="6" transform="rotate(-24 82 84)" fill="#e894a6" />
          <ellipse cx="284" cy="88" rx="12" ry="6" transform="rotate(28 284 88)" fill="#e894a6" />
          <ellipse cx="268" cy="152" rx="9" ry="5" transform="rotate(-18 268 152)" fill="#286b5b" opacity="0.75" />
        </svg>
      );

    case "festive-lantern-ar":
      return (
        <svg viewBox="0 0 360 230" className="dg-cover-svg" role="img" aria-label="Ilustrasi Festive Lantern AR">
          <rect width="360" height="230" fill="#f7f2e4" />
          <g stroke="#286b5b" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.65">
            <path d="M44 46 V28 H62" />
            <path d="M316 46 V28 H298" />
            <path d="M44 184 V202 H62" />
            <path d="M316 184 V202 H298" />
          </g>
          <ellipse cx="180" cy="186" rx="88" ry="15" fill="#e6dcc6" />
          {/* Warm glow halo */}
          <circle cx="180" cy="112" r="58" fill="#fbe7b2" opacity="0.65" />
          {/* Lantern */}
          <g transform="translate(148 44)">
            <circle cx="32" cy="10" r="8" fill="none" stroke="#8c6a32" strokeWidth="2.4" />
            <path d="M12 24 Q32 8 52 24 Z" fill="#286b5b" stroke="#1e5347" strokeWidth="1.8" />
            <rect x="10" y="24" width="44" height="72" rx="12" fill="#fff7dd" stroke="#8c6a32" strokeWidth="2.2" />
            <ellipse cx="32" cy="60" rx="12" ry="20" fill="#efb54e" opacity="0.7" />
            <rect x="6" y="96" width="52" height="12" rx="5" fill="#286b5b" stroke="#1e5347" strokeWidth="1.8" />
          </g>
          {/* Decorative blooms */}
          <circle cx="114" cy="156" r="14" fill="#e98492" />
          <circle cx="246" cy="156" r="14" fill="#efb54e" />
          <text x="94" y="64" fontSize="15" fill="#8c6a32">✦</text>
          <text x="262" y="68" fontSize="15" fill="#286b5b">✦</text>
        </svg>
      );
  }
}
