/**
 * Saytdagi barcha matn va ma'lumotlar shu faylda.
 * fazodigital.uz/avazbek sahifasi shu ma'lumotdan quriladi (src/avazbek/).
 *
 * QOIDA: faqat tasdiqlangan ma'lumot yozing. Bo'sh qoldirilgan maydonlar
 * (null, "" yoki bo'sh massiv) saytda ham, PDF'da ham umuman ko'rsatilmaydi.
 */

export const site = {
  name: "Avazbek Meliqoziyev",
  shortName: "AVAZBEK.",
  role: "Marketing • SMM • Target • Kontent",
  title: "Avazbek Meliqoziyev | Marketing, SMM & Target Portfolio",
  description:
    "Avazbek Meliqoziyev — marketing, SMM, Meta Ads, target reklama, kontent va video production bo‘yicha professional portfolio.",
  url: "https://www.fazodigital.uz/avazbek",
  location: "Toshkent, O‘zbekiston",
  resumePdf: "/avazbek/resume/avazbek-meliqoziyev-resume.pdf",
};

export const contacts = {
  telegram: { label: "@melikuziyev_avaz", href: "https://t.me/melikuziyev_avaz" },
  email: {
    label: "avazbekmeliqoziyev15@gmail.com",
    href: "mailto:avazbekmeliqoziyev15@gmail.com",
  },
  phone: { label: "+998 91 010 75 66", href: "tel:+998910107566" },
};

export const nav = [
  { label: "Portfolio", href: "#portfolio" },
  { label: "Tajriba", href: "#experience" },
  { label: "Rezyume", href: "#resume" },
  { label: "Men haqimda", href: "#about" },
];

export const hero = {
  label: "Marketing • SMM • Target • Kontent",
  statement: "Marketingni biznes natijasiga bog‘layman.",
  subtitle: "SMM, Meta Ads, kontent va marketing strategiyasi orqali brendlarning o‘sishi ustida ishlayman.",
  /** Reference uslubidagi hero matnlari */
  backdropWord: "Portfolio",
  hello: "Salom, men",
  roleLine: "Marketing • SMM • Target",
  short: "Marketing, reklama va kontentni biznes natijasiga bog‘layman.",
  topLeft: ["Marketing specialist", "SMM • Target • Kontent"],
  topRight: "Open for collaboration",
  bottomLeft: "Toshkent — O‘zbekiston",
  bottomRight: "2026",
  coords: "41.31° N · 69.24° E",
  /** Faqat tasdiqlangan ko‘rsatkichlar (19+ brend — Shukrullo tasdiqlagan) */
  stats: [
    { value: "19+", label: "Brendlar" },
    { value: "3", label: "Asosiy yo‘nalish" },
    { value: "SMM", label: "Meta Ads · Kontent" },
  ],
  /** Fon ostidagi giant so'zlar (intro bo'limi) */
  bands: ["Marketing", "SMM", "Target", "Kontent"],
};

export const about = {
  title: "Men haqimda",
  lead: "Men Avazbek Meliqoziyev — marketing, SMM, target reklama, kontent va video yo‘nalishlarida ishlayman.",
  text: "Asosiy yondashuvim — strategiya, kreativ va reklamani biznesning real maqsadlari bilan bog‘lash.",
  facts: ["Marketing / SMM / Target", "Meta Ads", "Kontent va video", "Toshkent, O‘zbekiston"],
};

export const approach = {
  title: "Ishlash yondashuvim",
  steps: ["Biznes", "Auditoriya", "Offer", "Kontent", "Reklama", "Natija"],
};

/** Natijalar: FAQAT tasdiqlangan raqam. Yangi tasdiqlangan raqam bo'lsa shu yerga qo'shiladi. */
export const trust = {
  /** 19+ — Shukrullo tasdiqlagan (2026-11). */
  value: "19+",
  label: "Brendlar",
  title: "Turli sohalardagi brendlar bilan ishlaganman",
  text: "Avtosalon, restoran, ko‘chmas mulk, ta’lim va ishlab chiqarish yo‘nalishidagi bizneslar bilan marketing, target va kontent loyihalari.",
};

/**
 * Logolar: /public/avazbek/images/brands/brand-XX.webp.
 * `name: null` — brend nomi aniq bo'lmasa: UI'da nom chiqmaydi, alt = "Brand logo".
 */
/** `scale` — logotiplarni optik jihatdan tenglashtirish (ko‘rinadigan maydon bo‘yicha); `ratio` — asl eni/bo‘yi. */
export const brands: { name: string | null; logo: string; scale: number; ratio: number }[] = [
  { name: "Fazilat Estate", logo: "/avazbek/images/brands/brand-01.webp", scale: 0.96, ratio: 1.088 },
  { name: "Rose Flowers", logo: "/avazbek/images/brands/brand-02.webp", scale: 1.38, ratio: 0.852 },
  { name: "Bliss", logo: "/avazbek/images/brands/brand-03.webp", scale: 0.96, ratio: 1.077 },
  { name: "West", logo: "/avazbek/images/brands/brand-04.webp", scale: 0.78, ratio: 1.803 },
  { name: "UZ Style Catering", logo: "/avazbek/images/brands/brand-05.webp", scale: 0.83, ratio: 2.700 },
  { name: "Boost", logo: "/avazbek/images/brands/brand-06.webp", scale: 0.98, ratio: 1.055 },
  { name: "Alleya", logo: "/avazbek/images/brands/brand-07.webp", scale: 1.38, ratio: 1.045 },
  { name: "Leapmotor · Exeed · Geely Auto", logo: "/avazbek/images/brands/brand-08.webp", scale: 0.93, ratio: 1.121 },
  { name: "LaminoX Factory", logo: "/avazbek/images/brands/brand-09.webp", scale: 0.79, ratio: 2.800 },
  { name: "Aura", logo: "/avazbek/images/brands/brand-10.webp", scale: 0.99, ratio: 1.044 },
  { name: null, logo: "/avazbek/images/brands/brand-11.webp", scale: 1.01, ratio: 1.090 },
  { name: "IFAR Home Confectionery", logo: "/avazbek/images/brands/brand-12.webp", scale: 0.95, ratio: 1.099 },
  { name: "Tatneft 777", logo: "/avazbek/images/brands/brand-13.webp", scale: 0.96, ratio: 1.066 },
  { name: "ZK Academy", logo: "/avazbek/images/brands/brand-14.webp", scale: 0.94, ratio: 1.110 },
  { name: null, logo: "/avazbek/images/brands/brand-15.webp", scale: 0.96, ratio: 1.066 },
  { name: null, logo: "/avazbek/images/brands/brand-16.webp", scale: 1.0, ratio: 1.033 },
  { name: "Dilbar Restaurant", logo: "/avazbek/images/brands/brand-17.webp", scale: 0.77, ratio: 1.469 },
  { name: null, logo: "/avazbek/images/brands/brand-18.webp", scale: 1.2, ratio: 1.022 },
];

export const brandsCopy = {
  title: "Ishlagan brendlarim",
  text: "Avtosalon, restoran, ko‘chmas mulk, ta’lim va ishlab chiqarish — marketing, reklama va kontent loyihalari.",
};

export const portfolio = {
  kicker: "Tanlangan ishlar",
  title: "Portfolio",
  text: "Marketing, kontent va reklama yo‘nalishidagi ishlardan namunalar.",
  worksTitle: "Video ishlari",
  worksText: "Suratga olish, montaj va qisqa formatdagi kontent — real loyihalardan.",
  creativeTitle: "Marketing & Creative",
  worldTitle: "Loyihalar olami",
  worldText: "Brendlar, videolar va kreativlar — bitta marketing tizimi atrofida.",
};

/** Marketing & Creative — 3 ta vizual blok. Vizuallar illyustratsiya, real kabinet ma'lumoti emas. */
export const creative = [
  {
    no: "01",
    title: "Marketing strategiyasi",
    text: "Biznes, auditoriya, offer va kontentni bitta yo‘nalishga bog‘layman.",
    visual: "strategy" as const,
  },
  {
    no: "02",
    title: "Target reklama",
    text: "Meta Ads kampaniyalarini test, optimizatsiya va performance asosida boshqaraman.",
    visual: "ads" as const,
  },
  {
    no: "03",
    title: "Kontent va video",
    text: "Reels, reklama kreativlari va qisqa formatdagi kontent ishlab chiqaman.",
    visual: "content" as const,
  },
];

/**
 * Videolar. `seen` — faqat kadrda ko'rinadigan fakt. Mijoz nomi, vazifa, Avazbekning roli va natija
 * tasdiqlangach `client`, `task`, `role`, `result` maydonlarini qo'shing — ular kartochkada avtomatik chiqadi.
 */
export const videos: {
  src: string;
  poster: string;
  title: string;
  category: string;
  seen: string;
  client?: string;
  task?: string;
  role?: string;
  result?: string;
}[] = [
  {
    src: "/avazbek/videos/video-01.mp4",
    poster: "/avazbek/videos/posters/video-01.jpg",
    title: "Kontent yaratish",
    category: "Intervyu • Reels",
    seen: "Ofis muhitida rahbar bilan suhbat: Avazbek savol beradi, video Reels formatida montaj qilingan.",
  },
  {
    src: "/avazbek/videos/video-02.mp4",
    poster: "/avazbek/videos/posters/video-02.jpg",
    title: "Marketing uchrashuvi",
    category: "Tadbir • Reels",
    seen: "Marketing mavzusidagi uchrashuvdan qisqa video: spiker, taqdimot ekrani va ishtirokchilar.",
  },
  {
    src: "/avazbek/videos/video-03.mp4",
    poster: "/avazbek/videos/posters/video-03.jpg",
    title: "Ish jarayonidan",
    category: "Ish jarayoni",
    seen: "Avazbek noutbuk va telefonda ishlayotgan payt — ish jarayonidan kadrlar.",
  },
  {
    src: "/avazbek/videos/video-04.mp4",
    poster: "/avazbek/videos/posters/video-04.jpg",
    title: "Biznes uchrashuv",
    category: "Korporativ kontent",
    seen: "Stol atrofidagi muhokama: Avazbek suhbatda o‘z fikrini bildiradi.",
  },
];

export const network = {
  title: "Professional muhit",
  text: "Marketingdagi ishlarim biznes egalari, jamoalar va kreativ mutaxassislar bilan doimiy hamkorlikni talab qiladi.",
};

export const resume = {
  title: "Rezyume",
  roles: "Marketing • SMM • Target • Video montaj",
  summary:
    "Biznesning auditoriyasi, taklifi, kontenti va reklamasini yagona tizim sifatida ko‘rib, sotuv va o‘sishga yo‘naltirilgan marketing ustida ishlayman.",
  /** Yo'nalishlar — Experience ma'lumoti kiritilmaguncha shu ko'rsatiladi */
  directions: [
    { title: "Marketing va SMM", text: "Strategiya, kontent rejasi va brend kommunikatsiyasi." },
    { title: "Target reklama", text: "Meta Ads kampaniyalari: sozlash, kreativ test, optimizatsiya." },
    { title: "Kontent va video", text: "Reels, reklama videolari va qisqa formatdagi kontent." },
  ],
  /**
   * Real ish tajribasi. Bo'sh bo'lsa timeline saytda ham, PDF'da ham chiqmaydi.
   * Format: { role, company, period?, points: [] } — period bo'lmasa ko'rsatilmaydi.
   */
  experience: [] as { role: string; company: string; period?: string; points: string[] }[],
  coreExpertise: [
    "Marketing Strategy",
    "SMM",
    "Meta Ads",
    "Targeting",
    "Content Strategy",
    "Video Editing",
    "Creative Strategy",
  ],
  /** Saytda ko'rsatiladigan o'zbekcha ro'yxatlar (PDF inglizcha `skills` dan foydalanadi) */
  skillsUz: [
    {
      group: "Ko‘nikmalar",
      items: ["Marketing strategiyasi", "SMM", "Meta Ads", "Target reklama", "Auditoriya tahlili", "Taklif (offer) ishlab chiqish", "Kontent strategiyasi", "Performance marketing"],
    },
    {
      group: "Kreativ",
      items: ["Video montaj", "Reels tayyorlash", "Motion grafika", "Kreativ strategiya", "Kopirayting", "Vizual kontent"],
    },
    {
      group: "Ishlatadigan dasturlar",
      items: ["Adobe Premiere Pro", "Adobe After Effects", "Adobe Photoshop", "Figma", "CapCut", "VN", "Meta Ads Manager", "Tilda", "amoCRM", "Bitrix24"],
    },
  ],
  skills: [
    {
      group: "Marketing",
      items: ["Marketing Strategy", "SMM", "Meta Ads", "Targeting", "Audience Research", "Offer Development", "Content Strategy", "Performance Marketing"],
    },
    {
      group: "Creative",
      items: ["Video Editing", "Reels Production", "Motion Graphics", "Creative Strategy", "Copywriting", "Visual Content"],
    },
    {
      group: "Tools",
      items: ["Adobe Premiere Pro", "Adobe After Effects", "Adobe Photoshop", "Figma", "CapCut", "VN", "Meta Ads Manager", "Tilda", "amoCRM", "Bitrix24"],
    },
  ],
  /** Bo'sh bo'lsa PDF'da bo'lim chiqmaydi */
  languages: "",
  education: "",
};

export const contact = {
  title: "Birga ishlaymizmi?",
  text: "Marketing, reklama yoki kontent bo‘yicha loyiha bo‘lsa, men bilan to‘g‘ridan-to‘g‘ri bog‘lanishingiz mumkin.",
};

/**
 * Ish tajribasi — Shukrullo yuborgan matn asosida (2026-12-30). Yangisi birinchi.
 * Raqamli natijalar berilmagan — qo'shilmasin.
 */
export const experience = {
  title: "Tajriba",
  text: "Agentliklarda SMM, kontent va kreativ marketing bo‘yicha ishlaganman.",
  items: [
    {
      company: "Dora Agency",
      logo: "/avazbek/images/agencies/dora.webp",
      role: "SMM Manager",
      period: "Mart 2026 — Sentyabr 2026",
      duration: "7 oy",
      points: [
        "Ijtimoiy tarmoqlarni yuritish va rivojlantirish.",
        "Instagram va boshqa platformalar uchun kontent-rejalar tuzish.",
        "Post, Stories va Reels uchun kreativ g‘oyalar ishlab chiqish.",
        "Kontent strategiyasini shakllantirish.",
        "Auditoriya bilan muloqot qilish va faollikni oshirish.",
        "Kontent natijalarini tahlil qilish.",
        "Dizayner, videograf va boshqa jamoa a’zolari bilan hamkorlik qilish.",
        "Brendning ijtimoiy tarmoqlardagi imijini rivojlantirish.",
      ],
    },
    {
      company: "605 Agency",
      logo: "/avazbek/images/agencies/605.webp",
      role: "Kreativ marketing",
      period: "May 2025 — Yanvar 2026",
      duration: "9 oy",
      points: [
        "Kreativ marketing g‘oyalarini ishlab chiqish.",
        "Reklama kampaniyalari uchun kreativ konsepsiyalar yaratish.",
        "Ijtimoiy tarmoqlar uchun kontent g‘oyalarini tayyorlash.",
        "Brend imijini rivojlantirishga qaratilgan loyihalarda ishtirok etish.",
        "Marketing trendlarini tahlil qilish.",
        "Jamoa bilan hamkorlikda kreativ loyihalarni amalga oshirish.",
      ],
    },
    {
      company: "Fargo Marketing Group",
      logo: "/avazbek/images/agencies/fargo.webp",
      role: "SMM Manager",
      period: "Iyun 2025 — Noyabr 2025",
      duration: "6 oy",
      points: [
        "Kompaniyaning ijtimoiy tarmoqlardagi sahifalarini yuritish va rivojlantirish.",
        "Instagram, Telegram va boshqa platformalar uchun kontent strategiyasini ishlab chiqish.",
        "Kontent-rejalar tuzish va ularning bajarilishini nazorat qilish.",
        "Post, Stories va Reels uchun kreativ g‘oyalar ishlab chiqish.",
        "Brend imijini shakllantirish va uning tanilishini oshirish.",
        "Maqsadli auditoriyani o‘rganish va ular bilan samarali muloqot qilish.",
        "Marketing va reklama kampaniyalarida ishtirok etish.",
        "Kontent samaradorligini tahlil qilish va natijalarni yaxshilash.",
        "Dizayner, videograf va marketing jamoasi bilan hamkorlik qilish.",
      ],
    },
  ],
};
