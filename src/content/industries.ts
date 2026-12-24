import type { Line } from '../i18n/types';

/**
 * Industry pages for ads and search (Uzbek only): /mebel and /talim. Everything here is either our own way of working
 * or a project from the site. Figures only from PROOF (confirmed period and calculation); no promises, no invented reviews.
 */
export type Industry = {
  path: string; industry: string; name: string;
  title: Line[]; intro: string; seoTitle: string; seoDescription: string;
  leaksTitle: Line[]; leaks: { h: string; p: string }[];
  workTitle: Line[]; work: { h: string; p: string }[];
  /** `proof` = the confirmed furniture project; otherwise related projects by slug. */
  proof: boolean; related: string[]; relatedNote: string;
  faq: { q: string; a: string }[];
  cta: string; ctaText: string;
};

export const INDUSTRIES: Industry[] = [
  {
    path: '/mebel', industry: 'furniture', name: 'Mebel',
    title: [{ t: 'Mebel do‘koni va sexlari uchun' }, { t: 'reklama va SMM', accent: true }],
    intro: 'Mahsulotingizni Instagram’da ko‘rsatamiz, narx so‘raganlarni sotuvchiga yetkazamiz va qaysi reklama xarid olib kelganini hisoblaymiz.',
    seoTitle: 'Mebel do‘koni va sexlari uchun reklama va SMM | FAZO Digital',
    seoDescription: 'Mebel sotuvchi va ishlab chiqaruvchilar uchun targeting, SMM va CRM. 15–28 avgust 2026: $902 reklama xarajati, 190 mijoz, 404 dona mahsulot.',
    leaksTitle: [{ t: 'Xaridor qayerda' }, { t: 'yo‘qoladi' }],
    leaks: [
      { h: 'Reklamada narx yo‘q', p: 'Direct “narxi qancha?” degan savolga to‘lib ketadi, sotuvchi esa xarid qiladigan odamga ulgurmaydi.' },
      { h: 'Rasm bilan mahsulot boshqa', p: 'Rangi o‘zgartirilgan rasmni ko‘rib kelgan mijoz haqiqiy mahsulotni ko‘rganda ishonchi yo‘qoladi.' },
      { h: 'Uy uchun oluvchi va ulgurji xaridorga bitta reklama', p: 'Bir dona krovat oladigan oila bilan ellik dona oladigan mehmonxonaga boshqa-boshqa taklif kerak.' },
      { h: 'Javob bermagan mijozga qayta yozilmaydi', p: 'Mebel birinchi suhbatda kam olinadi. Qayta aloqa bo‘lmasa, sarflangan reklama puli ham ketadi.' },
    ],
    workTitle: [{ t: 'Ishni qanday' }, { t: 'olib boramiz' }],
    work: [
      { h: 'Taklif', p: 'Qaysi mahsulotni, qaysi narx va shart bilan ko‘rsatishni siz bilan tanlaymiz: yetkazish, yig‘ish, muddatli to‘lov bo‘lsa, shular ham.' },
      { h: 'Suratga olish va kreativ', p: 'Mahsulotning haqiqiy rangi saqlanadi. Bitta mahsulotga bir nechta kreativ tayyorlab, sinab ko‘ramiz.' },
      { h: 'Reklama', p: 'Chakana va ulgurji xaridor uchun alohida kampaniya. Qimmatga tushayotgan reklama to‘xtatiladi, ishlagani kuchaytiriladi.' },
      { h: 'Direct va sotuv', p: 'Har bir murojaat manbasi bilan yoziladi. Kim javob berdi, kimga qayta yozish kerak, nechta sotildi — bir joyda ko‘rinadi.' },
    ],
    proof: true, related: [], relatedNote: '',
    faq: [
      { q: 'Faqat targeting olsak bo‘ladimi?', a: 'Ha. Suratga olish va sahifani o‘zingiz yuritsangiz, Targeting xizmati yetadi. U butun O‘zbekistonda ishlaydi.' },
      { q: 'Suratga olishni ham qilasizlarmi?', a: 'Ha, SMM + Targeting va Full Marketing xizmatlarida. Bu ikki xizmat hozircha Toshkent shahri va viloyatida.' },
      { q: 'Yuqoridagi natijani menda ham kutsam bo‘ladimi?', a: 'Aynan shu raqamlarni va’da qilmaymiz: narx, mahsulot, hudud va sotuvchining javob tezligi har bir do‘konda boshqacha. Birinchi haftalarda sizning raqamlaringizni ko‘rib, xulosa qilamiz.' },
    ],
    cta: 'Mebel bo‘yicha ariza qoldirish', ctaText: 'Qaysi mahsulotni ko‘proq sotmoqchi ekaningizni ayting, reklamani shundan boshlaymiz.',
  },
  {
    path: '/talim', industry: 'education', name: 'Ta’lim',
    title: [{ t: 'O‘quv markazlari uchun' }, { t: 'reklama va SMM', accent: true }],
    intro: 'Kursga ariza yig‘ish yetarli emas. Ariza qoldirgan odam sinov darsiga kelib, guruhga yozilguncha bo‘lgan yo‘lni birga tartibga solamiz.',
    seoTitle: 'O‘quv markazlari uchun reklama, SMM va qabul tizimi | FAZO Digital',
    seoDescription: 'O‘quv markazlari va kurslar uchun targeting, SMM va arizalarni qabulgacha olib borish tartibi. Targeting butun O‘zbekistonda.',
    leaksTitle: [{ t: 'Ariza bilan guruh orasida' }, { t: 'nima yo‘qoladi' }],
    leaks: [
      { h: 'Ariza ko‘p, darsga kelgan kam', p: 'Forma to‘ldirish oson. Kim, qaysi kursga va qachon o‘qimoqchi ekani so‘ralmasa, administrator vaqti bekor ketadi.' },
      { h: 'Javob ertasiga beriladi', p: 'Odam bir kechada uch-to‘rt markazga yozadi. Birinchi bo‘lib aniq javob bergan markaz ustun turadi.' },
      { h: 'O‘qituvchi ko‘rinmaydi', p: 'Kurs reklamasi chegirma haqida gapiradi, ota-ona va o‘quvchi esa kim dars berishini va dars qanday o‘tishini bilmoqchi.' },
      { h: 'Guruh to‘lgach reklama ham to‘xtaydi', p: 'Keyingi qabulga tayyor ro‘yxat bo‘lmaydi va har safar noldan boshlanadi.' },
    ],
    workTitle: [{ t: 'Ishni qanday' }, { t: 'olib boramiz' }],
    work: [
      { h: 'Taklif', p: 'Qaysi kurs, qaysi yosh va daraja uchun ekanini aniqlaymiz. Har bir yo‘nalishga alohida taklif yoziladi.' },
      { h: 'Kontent', p: 'O‘qituvchi, dars jarayoni va haqiqiy o‘quvchi ishlari. Rozilik olinmagan odam yoki bola reklamada ko‘rsatilmaydi.' },
      { h: 'Reklama', p: 'Ariza formasida bitta-ikkita saralovchi savol qoldiramiz: kurs, daraja, qulay vaqt. Ariza kamayishi mumkin, lekin suhbat osonlashadi.' },
      { h: 'Qabul', p: 'Ariza kelishi bilan javob ketadi, administrator sinov darsiga yozadi. Kelmaganlar ro‘yxati alohida turadi va ularga qayta aloqa qilinadi.' },
    ],
    proof: false, related: ['zk-academy'], relatedNote: 'Shu yo‘nalishda ZK Academy bilan ishlaganmiz. Tasdiqlangan raqamli hisobot e’lon qilinmagani uchun bu yerda faqat bajarilgan ish yozilgan.',
    faq: [
      { q: 'Bitta kurs uchun ham ishlaysizlarmi?', a: 'Ha. Ko‘pincha bitta kursdan boshlab, ishlagan taklifni keyin boshqa yo‘nalishlarga ko‘chirgan ma’qul.' },
      { q: 'Viloyatdagi markaz uchun nima mos?', a: 'Targeting xizmati: u butun O‘zbekistonda ishlaydi. SMM + Targeting va Full Marketing hozircha Toshkent shahri va viloyatida.' },
      { q: 'Nechta o‘quvchi keladi?', a: 'Oldindan son aytmaymiz. Kurs narxi, joylashuv va administrator ishi natijaga reklamadek ta’sir qiladi. Har hafta ariza, sinov darsi va guruhga yozilganlar sonini birga ko‘ramiz.' },
    ],
    cta: 'Ta’lim bo‘yicha ariza qoldirish', ctaText: 'Qaysi kursga guruh to‘plamoqchi ekaningizni ayting, taklifni shundan boshlaymiz.',
  },
];
export const industryAt = (path: string) => INDUSTRIES.find((x) => x.path === path);
