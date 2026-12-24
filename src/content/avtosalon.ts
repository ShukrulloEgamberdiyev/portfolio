/** Copy and form options for the /avtosalon landing (Uzbek only). */

export const AV_FORM_ID = 'ariza';

export const hero = {
  eyebrow: 'Avtosalonlar uchun · Targeting butun O‘zbekistonda, to‘liq marketing Toshkent shahri va viloyatida',
  audience: 'Avtosalonlar uchun',
  region: 'Targeting butun O‘zbekistonda, to‘liq marketing Toshkent shahri va viloyatida',
  title: 'Avtosaloningiz uchun marketing va sotuv tizimini quramiz',
  text: 'Strategiya, kontent, target reklama, murojaatlar, CRM va sotuv jarayonlarini bitta tizimga bog‘laymiz.',
  /** Mobile hero: shorter line so the CTA fits the first screen (Instagram in-app browser). */
  textShort: 'Strategiya, reklama, murojaat, CRM va sotuvni bitta tizimga bog‘laymiz.',
  chain: ['Strategiya', 'Kontent', 'Reklama', 'Murojaat', 'CRM', 'Sotuv'],
  cta: 'Ariza qoldirish',
  note: 'Avtosaloningiz haqida qisqacha ma’lumot qoldiring — jamoamiz siz bilan bog‘lanadi.',
};

export const problems = {
  eyebrow: 'Muammo',
  title: 'Reklama ishlayapti. Murojaat sotuvgacha yetib boryaptimi?',
  text: 'Mijoz yo‘li: reklama → murojaat → operator → savdo. Ko‘p avtosalonlarda mijoz shu zanjirning bir bo‘g‘inida yo‘qoladi — reklama aybdor bo‘lmasa ham.',
  cards: [
    { at: 'Reklama → murojaat', t: 'Murojaat manbasi noma’lum', d: 'Qaysi reklama, qaysi taklif va qaysi kanaldan kelgan mijoz avtomobil sotib olganini hech kim ko‘rmaydi. Budjet taxmin bilan taqsimlanadi.' },
    { at: 'Murojaat → operator', t: 'Javob kechikadi', d: 'Murojaat Direct, Telegram yoki telefonga tushadi, lekin unga darhol javob beradigan aniq mas’ul yo‘q. Mijoz kutib turmaydi — boshqa salonga yozadi.' },
    { at: 'Operator → savdo', t: 'Qayta qo‘ng‘iroq qilinmaydi', d: 'Birinchi suhbatdan keyin mijoz “o‘ylab ko‘raman” deydi va unga qayta qo‘ng‘iroq qilish hech qayerda belgilanmaydi.' },
    { at: 'Savdo', t: 'Menejer ishi ko‘rinmaydi', d: 'Kim nechta mijoz bilan gaplashdi, kim qayerda to‘xtadi — rahbar buni faqat menejerning so‘zidan biladi.' },
  ],
  cta: 'Yechimni ko‘rish',
};

/** One section instead of three: system flow + marketing/sales bridge + full team. */
export const SYSTEM_ID = 'tizim';
export const system = {
  eyebrow: 'Biz nima qilamiz',
  title: 'Marketingdan sotuvgacha — bitta tizim',
  text: 'Bizning ishimiz reklama ishga tushirish bilan tugamaydi. Murojaat kelishidan boshlab sotuv bo‘limi u bilan to‘g‘ri ishlashigacha bo‘lgan jarayonni tizimlashtiramiz.',
  marketing: ['Strategiya', 'Taklif', 'Kontent', 'Reklama materiallari', 'Target reklama', 'Sahifa', 'Murojaat'],
  sales: ['CRM', 'Sotuv bosqichlari', 'Suhbat skriptlari', 'Menejerlar', 'Qayta aloqa', 'Nazorat', 'Analitika'],
  statement: 'Bularning barchasini bitta jamoa bilan yo‘lga qo‘yamiz.',
  sub: 'Strategiya, reklama matnlari, dizayn, kontent, reklama va sotuv tizimi uchun alohida-alohida mutaxassis qidirishingiz shart emas.',
  cta: 'Loyihani muhokama qilish',
};

export const expectations = {
  eyebrow: 'Natija',
  title: 'FAZO Digital’dan nima kutishingiz mumkin?',
  sub: 'Raqamlarni va’da qilmaymiz. Ishlaydigan tizim qurishga e’tibor beramiz.',
  cards: [
    { t: 'Sifatli murojaatlar uchun tizim', d: 'Kerakli auditoriyani jalb qilishga yo‘naltirilgan marketing va reklama.' },
    { t: 'Marketing + sotuv bog‘lanishi', d: 'Reklamadan kelgan murojaat sotuv jarayonigacha kuzatiladigan tizim.' },
    { t: 'CRM va murojaatlar nazorati', d: 'Har bir murojaat qayerda ekanini va u bilan qanday ishlanayotganini nazorat qilish.' },
    { t: 'Doimiy optimizatsiya', d: 'Qaysi taklif, reklama materiali va kanal yaxshiroq ishlayotganiga qarab marketingni rivojlantirish.' },
  ],
  cta: 'Ariza qoldirish',
};

export const how = {
  eyebrow: 'Jarayon',
  title: 'Qanday ishlaymiz?',
  steps: [
    { t: 'Ariza', d: 'Avtosaloningiz haqida qisqacha ma’lumot qoldirasiz.' },
    { t: 'Tahlil', d: 'Marketing va sotuvning hozirgi holatini o‘rganamiz.' },
    { t: 'Uchrashuv va strategiya', d: 'Vaziyatni muhokama qilib, sizga mos ishlash yo‘nalishini belgilaymiz.' },
    { t: 'Ishni boshlash', d: 'Kelishuvdan so‘ng marketing va sotuv tizimi ustida ish boshlaymiz.' },
  ],
  cta: 'Ariza qoldirish',
};

/* ───────── Form ───────── */

export const form = {
  eyebrow: 'Ariza',
  title: 'Avtosaloningiz haqida qisqacha ma’lumot qoldiring',
  text: 'Javoblaringiz orqali marketing va sotuv holatingizni oldindan tushunib, suhbatga tayyorlanamiz.',
  aside: [
    'Ariza 3–4 daqiqa oladi',
    'Xizmat narxi arizani ko‘rib chiqqach, individual muhokama qilinadi',
    'Ma’lumotlaringiz faqat siz bilan bog‘lanish uchun ishlatiladi',
  ],
  steps: ['Avtosalon', 'Marketing', 'Sotuv', 'Maqsad'],
  next: 'Davom etish',
  back: 'Orqaga',
  submit: 'Arizani yuborish',
  sending: 'Yuborilmoqda…',
  required: 'Belgilangan maydonlarni to‘ldiring.',
  errors: {
    network: 'Ariza yuborilmadi: aloqa uzildi yoki server javob bermadi. Internetni tekshirib, qayta yuboring — kiritilgan ma’lumotlar saqlanib qoldi.',
    busy: 'Hozir arizalar juda ko‘p. Bir necha daqiqadan so‘ng qayta yuboring — kiritilgan ma’lumotlar saqlanib qoldi.',
    contact: 'Shu telefon yoki Telegram orqali yaqinda bir nechta ariza yuborilgan. Keyinroq qayta urinib ko‘ring yoki Telegram orqali yozing — ma’lumotlaringiz saqlanib qoldi.',
    invalid: 'Ariza qabul qilinmadi: ba’zi maydonlar to‘liq emas. Javoblarni tekshirib, qayta yuboring.',
    generic: 'Ariza yuborilmadi. Qayta urinib ko‘ring — kiritilgan ma’lumotlar saqlanib qoldi.',
    corrections: 'Bu ariza juda ko‘p marta o‘zgartirildi. Qo‘shimcha o‘zgarishlarni Telegram orqali yozing.',
  },
  retry: 'Qayta yuborish',
  errorAlt: 'Muammo takrorlansa, Telegram orqali yozing:',
  successTitle: 'Arizangiz qabul qilindi.',
  successText: 'Jamoamiz ma’lumotlaringizni ko‘rib chiqadi va siz bilan bog‘lanadi.',
  privacy: 'Arizani yuborish orqali ma’lumotlaringiz',
  privacyLink: 'maxfiylik siyosati',
  privacyTail: 'asosida qayta ishlanishiga rozilik bildirasiz.',
};

export const REGIONS = [
  'Toshkent shahri', 'Toshkent viloyati', 'Andijon viloyati', 'Buxoro viloyati', 'Farg‘ona viloyati', 'Jizzax viloyati',
  'Xorazm viloyati', 'Namangan viloyati', 'Navoiy viloyati', 'Qashqadaryo viloyati', 'Qoraqalpog‘iston Respublikasi',
  'Samarqand viloyati', 'Sirdaryo viloyati', 'Surxondaryo viloyati',
];

export const OPT = {
  carTypes: ['Yangi avtomobillar', 'Ishlatilgan avtomobillar', 'Elektromobil / gibrid', 'Premium segment', 'Tijorat transporti'],
  branches: ['1', '2', '3–5', '6+'],
  stock: ['0–9', '10–29', '30–49', '50–99', '100+'],
  marketingOwner: ['Ichki jamoa', 'Agentlik', 'Freelancer', 'O‘zimiz', 'Hozir hech kim', 'Boshqa'],
  targetStatus: ['Ha', 'Yo‘q', 'Vaqti-vaqti bilan'],
  budget: ['$2,000–3,000', '$3,000–5,000', '$5,000–7,000', '$7,000–10,000+'],
  monthlySales: ['0–9', '10–29', '30–49', '50–99', '100+'],
  salesStaff: ['Hozir yo‘q', '1–2', '3–5', '6–9', '10+'],
  rop: ['Ha', 'Yo‘q'],
  crm: ['Ha', 'Yo‘q', 'Bilmayman'],
  leadSystem: ['CRM', 'Google Sheets', 'Excel', 'Telegram', 'Tizim yo‘q', 'Boshqa'],
  goals: [
    'Sifatli murojaatlar sonini oshirish',
    'Marketingni to‘liq tizimlashtirish',
    'Target reklamani kuchaytirish',
    'Kontent va brend ko‘rinishini yaxshilash',
    'CRM va murojaatlar nazoratini yo‘lga qo‘yish',
    'Mavjud sotuv bo‘limini kuchaytirish',
    'Sotuv bo‘limini noldan qurish',
    'Marketing va sotuvni bitta tizimga bog‘lash',
    'Kompleks marketing va sotuv boshqaruvi',
    'Boshqa',
  ],
  positions: ['Asoschi / egasi', 'Direktor', 'Tijorat direktori', 'Marketing rahbari', 'Sotuv bo‘limi rahbari'],
};
