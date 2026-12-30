export const DUMMY_ACCOUNTS = [
  {
    memberName: "Aria Pradipta",
    memberId: "SL-2026-0142",
    role: "Peneliti Arsip Utama"
  },
  {
    memberName: "Bima Wijaya",
    memberId: "SL-2026-0889",
    role: "Penjelajah Malam"
  },
  {
    memberName: "Nadia Kusuma",
    memberId: "SL-2026-0317",
    role: "Kurator Tamu"
  }
];

export const BOOKS_CATALOG = [
  // Section I — Sastra Nusantara & Klasik
  {
    id: "bumi-manusia",
    title: "Bumi Manusia",
    author: "Pramoedya Ananta Toer",
    year: 1980,
    sectionName: "Sastra Nusantara & Klasik",
    shelfCode: "SPIRAL-I · LINGKAR +01 · RAK B2",
    synopsis:
      "Kisah Minke di tengah pusaran kolonialisme awal abad ke-20, ketika pena, cinta, dan keberanian melawan ketidakadilan hukum Eropa.",
    coverColor: "#6B2720",
    spiralPos: { turn: 0, angleDeg: 58, shelfRow: 2 }
  },
  {
    id: "laskar-pelangi",
    title: "Laskar Pelangi",
    author: "Andrea Hirata",
    year: 2005,
    sectionName: "Sastra Nusantara & Klasik",
    shelfCode: "SPIRAL-I · LINGKAR +01 · RAK B3",
    synopsis:
      "Sepuluh anak Belitung di sekolah Muhammadiyah yang nyaris roboh menyalakan mimpi besar lewat persahabatan dan ketekunan belajar.",
    coverColor: "#264E5A",
    spiralPos: { turn: 0, angleDeg: 86, shelfRow: 1 }
  },
  {
    id: "cantik-itu-luka",
    title: "Cantik Itu Luka",
    author: "Eka Kurniawan",
    year: 2002,
    sectionName: "Sastra Nusantara & Klasik",
    shelfCode: "SPIRAL-I · LINGKAR +01 · RAK C1",
    synopsis:
      "Epos realisme magis pesisir Halimunda yang merajut sejarah kelam, kutukan keluarga, dan kebangkitan Dewi Ayu dari kuburnya.",
    coverColor: "#5E2338",
    spiralPos: { turn: 0, angleDeg: 118, shelfRow: 2 }
  },
  {
    id: "ronggeng-dukuh-paruk",
    title: "Ronggeng Dukuh Paruk",
    author: "Ahmad Tohari",
    year: 1982,
    sectionName: "Sastra Nusantara & Klasik",
    shelfCode: "SPIRAL-I · LINGKAR +01 · RAK C4",
    synopsis:
      "Perjalanan Srintil dan Rasus di pedukuhan sunyi yang terombang-ambing antara tradisi sakral ronggeng dan badai sejarah politik.",
    coverColor: "#5A3D28",
    spiralPos: { turn: 0, angleDeg: 146, shelfRow: 1 }
  },
  {
    id: "pulang-leila",
    title: "Pulang",
    author: "Leila S. Chudori",
    year: 2012,
    sectionName: "Sastra Nusantara & Klasik",
    shelfCode: "SPIRAL-I · LINGKAR +01 · RAK D2",
    synopsis:
      "Jejak eksil politik Indonesia di Paris yang merindukan tanah air lewat aroma masakan Nusantara dan ingatan generasi kedua.",
    coverColor: "#2D3B4E",
    spiralPos: { turn: 0, angleDeg: 206, shelfRow: 3 }
  },

  // Section II — Filsafat & Pemikiran
  {
    id: "dunia-sophie",
    title: "Dunia Sophie",
    author: "Jostein Gaarder",
    year: 1991,
    sectionName: "Filsafat & Pemikiran",
    shelfCode: "SPIRAL-II · LINGKAR +02 · RAK A2",
    synopsis:
      "Sepucuk surat misterius bertuliskan 'Siapakah kamu?' membawa Sophie Amundsen menelusuri tiga ribu tahun sejarah filsafat Barat.",
    coverColor: "#2A4D3E",
    spiralPos: { turn: 1, angleDeg: 36, shelfRow: 2 }
  },
  {
    id: "meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
    year: 180,
    sectionName: "Filsafat & Pemikiran",
    shelfCode: "SPIRAL-II · LINGKAR +02 · RAK A4",
    synopsis:
      "Catatan pribadi Kaisar Romawi di tenda medan perang tentang ketenangan batin Stoik, kefanaan kekuasaan, dan kendali atas pikiran sendiri.",
    coverColor: "#4A2E2B",
    spiralPos: { turn: 1, angleDeg: 74, shelfRow: 1 }
  },
  {
    id: "madilog",
    title: "Madilog",
    author: "Tan Malaka",
    year: 1943,
    sectionName: "Filsafat & Pemikiran",
    shelfCode: "SPIRAL-II · LINGKAR +02 · RAK B1",
    synopsis:
      "Gagasan Materialisme, Dialektika, dan Logika yang ditulis dalam persembunyian untuk membebaskan nalar bangsa dari cara berpikir mistis.",
    coverColor: "#632822",
    spiralPos: { turn: 1, angleDeg: 112, shelfRow: 2 }
  },
  {
    id: "republik-plato",
    title: "Republik",
    author: "Plato",
    year: -375,
    sectionName: "Filsafat & Pemikiran",
    shelfCode: "SPIRAL-II · LINGKAR +02 · RAK B3",
    synopsis:
      "Dialog Sokrates mengenai hakikat keadilan, tata kota ideal, dan alegori gua tentang bayang-bayang serta cahaya kebenaran.",
    coverColor: "#3D3552",
    spiralPos: { turn: 1, angleDeg: 152, shelfRow: 3 }
  },
  {
    id: "myth-of-sisyphus",
    title: "The Myth of Sisyphus",
    author: "Albert Camus",
    year: 1942,
    sectionName: "Filsafat & Pemikiran",
    shelfCode: "SPIRAL-II · LINGKAR +02 · RAK C2",
    synopsis:
      "Renungan tajam tentang absurditas hidup manusia modern dan mengapa kita mesti membayangkan Sisyphus tetap berbahagia di lereng bukitnya.",
    coverColor: "#283A48",
    spiralPos: { turn: 1, angleDeg: 198, shelfRow: 1 }
  },

  // Section III — Kosmologi & Sains
  {
    id: "cosmos",
    title: "Cosmos",
    author: "Carl Sagan",
    year: 1980,
    sectionName: "Kosmologi & Sains",
    shelfCode: "SPIRAL-III · LINGKAR +02 · RAK D1",
    synopsis:
      "Pelayaran puitis melintasi miliaran tahun evolusi kosmik, dari Perpustakaan Alexandria kuno hingga debu bintang pembentuk kesadaran kita.",
    coverColor: "#1B3254",
    spiralPos: { turn: 1, angleDeg: 244, shelfRow: 2 }
  },
  {
    id: "brief-history-of-time",
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    year: 1988,
    sectionName: "Kosmologi & Sains",
    shelfCode: "SPIRAL-III · LINGKAR +02 · RAK D3",
    synopsis:
      "Penjelajahan ruang-waktu dari dentuman besar Big Bang menuju cakrawala peristiwa lubang hitam dan pencarian teori segalanya.",
    coverColor: "#222A42",
    spiralPos: { turn: 1, angleDeg: 286, shelfRow: 1 }
  },
  {
    id: "sapiens",
    title: "Sapiens: Riwayat Singkat Umat Manusia",
    author: "Yuval Noah Harari",
    year: 2011,
    sectionName: "Kosmologi & Sains",
    shelfCode: "SPIRAL-III · LINGKAR +02 · RAK E2",
    synopsis:
      "Bagaimana kemampuan merajut imajinasi kolektif mengubah kera penjelajah sabana menjadi penguasa planet melalui revolusi kognitif dan sains.",
    coverColor: "#6B4522",
    spiralPos: { turn: 1, angleDeg: 326, shelfRow: 2 }
  },
  {
    id: "selfish-gene",
    title: "The Selfish Gene",
    author: "Richard Dawkins",
    year: 1976,
    sectionName: "Kosmologi & Sains",
    shelfCode: "SPIRAL-III · LINGKAR +03 · RAK A1",
    synopsis:
      "Perspektif evolusi berpusat pada gen sebagai replikator abadi serta lahirnya konsep meme dalam pewarisan budaya manusia.",
    coverColor: "#244A42",
    spiralPos: { turn: 2, angleDeg: 44, shelfRow: 1 }
  },
  {
    id: "astrophysics-hurry",
    title: "Astrophysics for People in a Hurry",
    author: "Neil deGrasse Tyson",
    year: 2017,
    sectionName: "Kosmologi & Sains",
    shelfCode: "SPIRAL-III · LINGKAR +03 · RAK A3",
    synopsis:
      "Intisari hukum fisika semesta, materi gelap, dan energi gelap yang disajikan ringkas bagi pembaca di tengah kesibukan zaman.",
    coverColor: "#1F2D4A",
    spiralPos: { turn: 2, angleDeg: 92, shelfRow: 2 }
  },

  // Section IV — Arsitektur & Seni Ruang
  {
    id: "invisible-cities",
    title: "Invisible Cities",
    author: "Italo Calvino",
    year: 1972,
    sectionName: "Arsitektur & Seni Ruang",
    shelfCode: "SPIRAL-IV · LINGKAR -01 · RAK A2",
    synopsis:
      "Percakapan imajiner Marco Polo dan Kublai Khan tentang lima puluh lima kota impian yang terbuat dari ingatan, cermin, dan keinginan.",
    coverColor: "#4E3629",
    spiralPos: { turn: -1, angleDeg: 48, shelfRow: 2 }
  },
  {
    id: "eyes-of-the-skin",
    title: "The Eyes of the Skin",
    author: "Juhani Pallasmaa",
    year: 1996,
    sectionName: "Arsitektur & Seni Ruang",
    shelfCode: "SPIRAL-IV · LINGKAR -01 · RAK B1",
    synopsis:
      "Kritik arsitektur yang mengembalikan peran gema suara, bayangan, aroma kayu, dan sentuhan kulit dalam merasakan ruang bangunan.",
    coverColor: "#584231",
    spiralPos: { turn: -1, angleDeg: 94, shelfRow: 1 }
  },
  {
    id: "atmospheres",
    title: "Atmospheres",
    author: "Peter Zumthor",
    year: 2006,
    sectionName: "Arsitektur & Seni Ruang",
    shelfCode: "SPIRAL-IV · LINGKAR -01 · RAK B4",
    synopsis:
      "Sembilan bab pendek tentang kepekaan puitis ruang: bagaimana cahaya jatuh di permukaan batu dan menciptakan getaran emosi seketika.",
    coverColor: "#3B3734",
    spiralPos: { turn: -1, angleDeg: 138, shelfRow: 2 }
  },
  {
    id: "pattern-language",
    title: "A Pattern Language",
    author: "Christopher Alexander",
    year: 1977,
    sectionName: "Arsitektur & Seni Ruang",
    shelfCode: "SPIRAL-IV · LINGKAR -01 · RAK C2",
    synopsis:
      "Kamus 253 pola tata kota dan bangunan abadi—mulai dari ceruk jendela baca hingga serambi publik—yang memanusiakan penghuninya.",
    coverColor: "#633224",
    spiralPos: { turn: -1, angleDeg: 218, shelfRow: 2 }
  },
  {
    id: "in-praise-of-shadows",
    title: "In Praise of Shadows",
    author: "Jun'ichirō Tanizaki",
    year: 1933,
    sectionName: "Arsitektur & Seni Ruang",
    shelfCode: "SPIRAL-IV · LINGKAR -01 · RAK D1",
    synopsis:
      "Esai klasik estetika Jepang yang merayakan keremangan ruang, kilau lembut pernis emas di dalam gelap, dan keteduhan kertas shoji.",
    coverColor: "#2E2824",
    spiralPos: { turn: -1, angleDeg: 268, shelfRow: 1 }
  },

  // Section V — Fiksi Spekulatif & Labirin
  {
    id: "ficciones-babel",
    title: "Ficciones (The Library of Babel)",
    author: "Jorge Luis Borges",
    year: 1944,
    sectionName: "Fiksi Spekulatif & Labirin",
    shelfCode: "SPIRAL-V · LINGKAR +01 · RAK E1",
    synopsis:
      "Semesta yang dibayangkan sebagai perpustakaan tanpa ujung berisi seluruh kemungkinan kombinasi aksara, tempat para pustakawan mencari makna.",
    coverColor: "#5C2420",
    spiralPos: { turn: 0, angleDeg: 248, shelfRow: 2 }
  },
  {
    id: "piranesi",
    title: "Piranesi",
    author: "Susanna Clarke",
    year: 2020,
    sectionName: "Fiksi Spekulatif & Labirin",
    shelfCode: "SPIRAL-V · LINGKAR +01 · RAK E3",
    synopsis:
      "Catatan harian penghuni Rumah Tak Berbatas berisi aula-aula patung tak terhitung yang lantai bawahnya dipenuhi pasang surut samudra.",
    coverColor: "#2C4852",
    spiralPos: { turn: 0, angleDeg: 284, shelfRow: 2 }
  },
  {
    id: "dune",
    title: "Dune",
    author: "Frank Herbert",
    year: 1965,
    sectionName: "Fiksi Spekulatif & Labirin",
    shelfCode: "SPIRAL-V · LINGKAR +01 · RAK F1",
    synopsis:
      "Intrik ekologi, ramalan mesianik, dan perebutan rempah melange di hamparan gurun planet Arrakis yang keras.",
    coverColor: "#754621",
    spiralPos: { turn: 0, angleDeg: 318, shelfRow: 1 }
  },
  {
    id: "neuromancer",
    title: "Neuromancer",
    author: "William Gibson",
    year: 1984,
    sectionName: "Fiksi Spekulatif & Labirin",
    shelfCode: "SPIRAL-V · LINGKAR -02 · RAK A3",
    synopsis:
      "Novel pelopor cyberpunk tentang peretas konsol Case yang direkrut menembus kecerdasan buatan kembar di matriks ruang siber.",
    coverColor: "#233446",
    spiralPos: { turn: -2, angleDeg: 64, shelfRow: 2 }
  },
  {
    id: "name-of-the-rose",
    title: "The Name of the Rose",
    author: "Umberto Eco",
    year: 1980,
    sectionName: "Fiksi Spekulatif & Labirin",
    shelfCode: "SPIRAL-V · LINGKAR -02 · RAK B2",
    synopsis:
      "Penyelidikan misteri kematian para biarawan abad ke-14 yang bermuara pada perpustakaan menara labirin terlarang.",
    coverColor: "#4F2224",
    spiralPos: { turn: -2, angleDeg: 118, shelfRow: 2 }
  },

  // Section VI — Rekayasa & Ilmu Komputer
  {
    id: "pragmatic-programmer",
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt & David Thomas",
    year: 1999,
    sectionName: "Rekayasa & Ilmu Komputer",
    shelfCode: "SPIRAL-VI · LINGKAR -02 · RAK C1",
    synopsis:
      "Prinsip ketukangan perangkat lunak abadi: kode yang lentur, ortogonalitas arsitektur, otomatisasi, dan tanggung jawab rekayasa.",
    coverColor: "#254438",
    spiralPos: { turn: -2, angleDeg: 214, shelfRow: 2 }
  },
  {
    id: "sicp",
    title: "Structure and Interpretation of Computer Programs",
    author: "Harold Abelson & Gerald Jay Sussman",
    year: 1985,
    sectionName: "Rekayasa & Ilmu Komputer",
    shelfCode: "SPIRAL-VI · LINGKAR -02 · RAK C4",
    synopsis:
      "Karya klasik MIT yang membedah esensi komputasi lewat abstraksi prosedur, abstraksi data, aliran state, dan interpreter meta-sirkular.",
    coverColor: "#3D2B4C",
    spiralPos: { turn: -2, angleDeg: 256, shelfRow: 1 }
  },
  {
    id: "ddia",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    year: 2017,
    sectionName: "Rekayasa & Ilmu Komputer",
    shelfCode: "SPIRAL-VI · LINGKAR -02 · RAK D2",
    synopsis:
      "Peta mendalam mesin penyimpanan, replikasi, partisi konsensus terdistribusi, dan pemrosesan aliran data berskala besar.",
    coverColor: "#5E2B27",
    spiralPos: { turn: -2, angleDeg: 298, shelfRow: 2 }
  },
  {
    id: "clean-architecture",
    title: "Clean Architecture",
    author: "Robert C. Martin",
    year: 2017,
    sectionName: "Rekayasa & Ilmu Komputer",
    shelfCode: "SPIRAL-VI · LINGKAR +03 · RAK C2",
    synopsis:
      "Pemisahan tegas aturan bisnis inti dari detail framework, database, dan antarmuka agar sistem berumur panjang.",
    coverColor: "#1F3B4D",
    spiralPos: { turn: 2, angleDeg: 212, shelfRow: 2 }
  },
  {
    id: "mythical-man-month",
    title: "The Mythical Man-Month",
    author: "Frederick P. Brooks Jr.",
    year: 1975,
    sectionName: "Rekayasa & Ilmu Komputer",
    shelfCode: "SPIRAL-VI · LINGKAR +03 · RAK D1",
    synopsis:
      "Refleksi jujur rekayasa sistem besar tentang integritas konseptual dan mengapa menambah orang ke proyek terlambat membuatnya makin lambat.",
    coverColor: "#4C3826",
    spiralPos: { turn: 2, angleDeg: 266, shelfRow: 1 }
  }
];

export const FEATURED_SUGGESTIONS = [
  "Bumi Manusia",
  "Cosmos",
  "Ficciones",
  "Dunia Sophie",
  "Piranesi",
  "The Pragmatic Programmer"
];

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchBooks(rawQuery) {
  const q = normalize(rawQuery);
  if (!q) return [];
  const tokens = q.split(" ").filter(Boolean);

  const scored = [];
  for (const book of BOOKS_CATALOG) {
    const title = normalize(book.title);
    const author = normalize(book.author);
    const section = normalize(book.sectionName);
    const haystack = `${title} ${author} ${section}`;

    let score = 0;
    if (title === q) score += 200;
    else if (title.startsWith(q)) score += 130;
    else if (title.includes(q)) score += 95;

    if (author.includes(q)) score += 55;
    if (section.includes(q)) score += 35;

    let matchedTokens = 0;
    for (const tok of tokens) {
      if (title.split(" ").some((w) => w.startsWith(tok))) {
        score += 32;
        matchedTokens++;
      } else if (haystack.includes(tok)) {
        score += 16;
        matchedTokens++;
      }
    }

    if (tokens.length > 1 && matchedTokens === tokens.length) {
      score += 40;
    }

    if (score > 0) {
      scored.push({ book, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.book.title.localeCompare(b.book.title));
  return scored.map((item) => item.book);
}
