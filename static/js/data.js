/* =========================================================
   Horizon Stream — VAQTINCHALIK (mock) MA'LUMOTLAR
   ---------------------------------------------------------
   Backend tayyor bo'lgach bu faylni o'chirasiz va
   app.js dagi API.getMovies() / API.getMovie() funksiyalarini
   fetch('/api/movies') ga almashtirasiz.
   ========================================================= */

// CC0 (erkin litsenziyali) namuna video — haqiqiy videolar backenddan keladi
const SAMPLE_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const MOVIES = [
  {
    id: 1, title: "Ufq ortida", type: "movie", year: 2025, rating: 8.4,
    duration: "2 soat 14 daq", age: "16+", country: "AQSh",
    genres: ["Fantastika", "Drama"], colors: ["#1e3a8a", "#7c3aed"],
    description: "Uzoq kosmik ekspeditsiyadan qaytgan uchuvchi Yerda vaqt butunlay boshqacha o'tganini anglaydi. U yo'qotgan oilasini topish uchun so'nggi imkoniyatni izlaydi.",
    poster: "", video: SAMPLE_VIDEO, featured: true, trending: true, isNew: true
  },
  {
    id: 2, title: "Tungi shahar", type: "movie", year: 2024, rating: 7.9,
    duration: "1 soat 58 daq", age: "18+", country: "Buyuk Britaniya",
    genres: ["Triller", "Kriminal"], colors: ["#0f172a", "#dc2626"],
    description: "Yomg'irli metropolda bir kecha ichida sodir bo'lgan o'g'irlik butun shaharni larzaga soladi. Tajribali detektiv vaqtga qarshi poyga boshlaydi.",
    poster: "", video: SAMPLE_VIDEO, featured: true, trending: true, isNew: false
  },
  {
    id: 3, title: "Oltin vodiy", type: "series", year: 2025, rating: 8.8,
    duration: "2 mavsum", age: "12+", country: "O'zbekiston",
    genres: ["Drama", "Tarixiy"], colors: ["#78350f", "#f59e0b"],
    description: "XIX asr. Farg'ona vodiysidagi ikki savdogar oilasining raqobati, sevgi va sadoqat haqidagi epik hikoya.",
    seasons: [{ n: 1, episodes: 8 }, { n: 2, episodes: 6 }],
    poster: "", video: SAMPLE_VIDEO, featured: true, trending: true, isNew: true
  },
  {
    id: 4, title: "Kod: Feniks", type: "movie", year: 2023, rating: 7.2,
    duration: "2 soat 05 daq", age: "16+", country: "Germaniya",
    genres: ["Jangari", "Fantastika"], colors: ["#7f1d1d", "#f97316"],
    description: "Sun'iy intellekt nazoratdan chiqqan dunyoda bir guruh xakerlar insoniyatning so'nggi umidiga aylanadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: true, isNew: false
  },
  {
    id: 5, title: "Sokin dengiz", type: "movie", year: 2022, rating: 8.1,
    duration: "1 soat 47 daq", age: "12+", country: "Fransiya",
    genres: ["Drama", "Romantika"], colors: ["#0c4a6e", "#22d3ee"],
    description: "Kichik qirg'oq shaharchasiga ko'chib kelgan rassom mahalliy baliqchi bilan kutilmagan do'stlik topadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: false
  },
  {
    id: 6, title: "Qorong'u o'rmon", type: "series", year: 2024, rating: 7.6,
    duration: "1 mavsum", age: "18+", country: "Norvegiya",
    genres: ["Qo'rqinchli", "Sirli"], colors: ["#052e16", "#4ade80"],
    description: "O'rmon yonidagi qishloqda bolalar birin-ketin g'oyib bo'la boshlaydi. Yangi kelgan politsiyachi qadimiy sirni ochadi.",
    seasons: [{ n: 1, episodes: 10 }],
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: true, isNew: true
  },
  {
    id: 7, title: "Kichkina qahramon", type: "movie", year: 2025, rating: 8.0,
    duration: "1 soat 32 daq", age: "0+", country: "Yaponiya",
    genres: ["Multfilm", "Oilaviy"], colors: ["#831843", "#f472b6"],
    description: "Jasur kichkina robot o'z do'stlarini qutqarish uchun katta sarguzashtga otlanadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: true
  },
  {
    id: 8, title: "Cho'l shamoli", type: "movie", year: 2021, rating: 7.4,
    duration: "2 soat 20 daq", age: "16+", country: "Ispaniya",
    genres: ["Sarguzasht", "Vestern"], colors: ["#713f12", "#facc15"],
    description: "Yo'qolgan karvon izidan ketgan yolg'iz otliq cho'lning shafqatsiz qonunlariga duch keladi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: false
  },
  {
    id: 9, title: "Ofis 404", type: "series", year: 2023, rating: 8.3,
    duration: "3 mavsum", age: "12+", country: "AQSh",
    genres: ["Komediya"], colors: ["#312e81", "#a78bfa"],
    description: "Hech narsa ishlamaydigan IT kompaniyasidagi kulgili kundalik hayot.",
    seasons: [{ n: 1, episodes: 10 }, { n: 2, episodes: 10 }, { n: 3, episodes: 8 }],
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: true, isNew: false
  },
  {
    id: 10, title: "So'nggi signal", type: "movie", year: 2024, rating: 6.9,
    duration: "1 soat 50 daq", age: "16+", country: "Kanada",
    genres: ["Fantastika", "Triller"], colors: ["#164e63", "#94a3b8"],
    description: "Antarktidadagi stansiya xodimlari koinotdan kelgan sirli signalni qabul qilishadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: true
  },
  {
    id: 11, title: "Ipak yo'li", type: "series", year: 2022, rating: 8.6,
    duration: "1 mavsum", age: "12+", country: "O'zbekiston",
    genres: ["Tarixiy", "Sarguzasht"], colors: ["#7c2d12", "#fdba74"],
    description: "Samarqanddan chiqqan karvonning Xitoygacha bo'lgan xavfli va hayratlanarli safari.",
    seasons: [{ n: 1, episodes: 12 }],
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: true, isNew: false
  },
  {
    id: 12, title: "Ikki yurak", type: "movie", year: 2023, rating: 7.1,
    duration: "1 soat 44 daq", age: "12+", country: "Turkiya",
    genres: ["Romantika", "Komediya"], colors: ["#9f1239", "#fda4af"],
    description: "Bir-birini yomon ko'radigan ikki qo'shni bir to'y tufayli birga ishlashga majbur bo'lishadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: false
  },
  {
    id: 13, title: "Temir qal'a", type: "movie", year: 2025, rating: 7.8,
    duration: "2 soat 31 daq", age: "16+", country: "Janubiy Koreya",
    genres: ["Jangari", "Tarixiy"], colors: ["#1f2937", "#9ca3af"],
    description: "Qamal qilingan qal'aning so'nggi himoyachilari dushmanga qarshi turishadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: true
  },
  {
    id: 14, title: "Yulduzlar maktabi", type: "series", year: 2025, rating: 7.7,
    duration: "1 mavsum", age: "6+", country: "Yaponiya",
    genres: ["Multfilm", "Fantastika"], colors: ["#1e1b4b", "#38bdf8"],
    description: "Koinot akademiyasida o'qiyotgan bolalarning sarguzashtlari.",
    seasons: [{ n: 1, episodes: 12 }],
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: true
  },
  {
    id: 15, title: "Soyalar o'yini", type: "movie", year: 2022, rating: 8.2,
    duration: "2 soat 02 daq", age: "18+", country: "Italiya",
    genres: ["Kriminal", "Drama"], colors: ["#18181b", "#a16207"],
    description: "Mafiya oilasining kenja o'g'li oilaviy biznesdan qutulishga harakat qiladi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: true, isNew: false
  },
  {
    id: 16, title: "Tog' ortidagi qishloq", type: "movie", year: 2021, rating: 7.5,
    duration: "1 soat 39 daq", age: "0+", country: "O'zbekiston",
    genres: ["Oilaviy", "Komediya"], colors: ["#14532d", "#bef264"],
    description: "Shahardan qishloqqa ta'tilga kelgan bolalar buvisining uyida unutilmas yoz o'tkazishadi.",
    poster: "", video: SAMPLE_VIDEO, featured: false, trending: false, isNew: false
  }
];
