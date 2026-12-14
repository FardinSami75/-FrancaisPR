// English-French cognate deck for Months 1-3. Each pattern is a conversion rule that
// turns English vocabulary you already own into French, with Bangla meaning and
// Bangla-script pronunciation.

export interface CardSeed {
  key: string;
  front: string; // French
  en: string;
  bn: string; // Bangla meaning
  ipa: string;
  bnPhon: string; // Bangla-script pronunciation
  emoji: string; // the visual code
  exFr?: string;
  exEn?: string;
  tag: string;
  unit: number;
}

export interface Pattern {
  id: string;
  unit: number; // unit that introduces it
  title: string;
  rule: string;
  sound: string;
}

export const PATTERNS: Pattern[] = [
  { id: 'tion', unit: 1, title: '-tion = -tion', rule: 'Same spelling as English. Always feminine: la nation.', sound: 'Ending sounds like "সিওঁ" /sjɔ̃/, not "shun".' },
  { id: 'te', unit: 2, title: '-ty → -té', rule: 'university → université. Always feminine.', sound: 'Ending "তে" /te/.' },
  { id: 'ment', unit: 3, title: '-ment = -ment', rule: 'Same spelling. Always masculine: le document.', sound: 'Ending "মাঁ" /mɑ̃/: nasal, silent t.' },
  { id: 'able', unit: 4, title: '-able / -ible', rule: 'Same spelling, same meaning in most cases.', sound: 'Ending "আব্ল / ইব্ল": stress falls at the end.' },
  { id: 'eux', unit: 5, title: '-ous → -eux', rule: 'dangerous → dangereux. Feminine: -euse.', sound: 'Ending "্যো" /ø/: rounded lips.' },
  { id: 'ique', unit: 6, title: '-ic / -ical → -ique', rule: 'music → musique, political → politique.', sound: 'Ending "ইক" /ik/.' },
  { id: 'aire', unit: 7, title: '-ary → -aire', rule: 'necessary → nécessaire, salary → salaire.', sound: 'Ending "এর" /ɛʁ/.' },
  { id: 'eur', unit: 8, title: '-or / -er → -eur', rule: 'doctor → docteur, visitor → visiteur.', sound: 'Ending "্যর" /œʁ/.' },
  { id: 'ance', unit: 9, title: '-ance / -ence', rule: 'Same spelling. Always feminine.', sound: 'Ending "আঁস" /ɑ̃s/ for both spellings.' },
  { id: 'verb', unit: 10, title: 'Verbs: add -er', rule: 'arrive → arriver, decide → décider, invite → inviter.', sound: 'Infinitive ends in "এ" /e/; the r is silent.' },
  { id: 'faux', unit: 11, title: 'Faux amis', rule: 'Look-alikes that mean something else. Learn these as exceptions.', sound: '' },
];

type Row = [fr: string, en: string, bn: string, ipa: string, bnPhon: string, emoji: string];

const DATA: Record<string, Row[]> = {
  tion: [
    ['la nation', 'nation', 'জাতি', 'na.sjɔ̃', 'নাসিওঁ', '🏳️'],
    ["l'information", 'information', 'তথ্য', 'ɛ̃.fɔʁ.ma.sjɔ̃', 'অ্যাঁফর্মাসিওঁ', 'ℹ️'],
    ['la situation', 'situation', 'পরিস্থিতি', 'si.tɥa.sjɔ̃', 'সিত্যুয়াসিওঁ', '🧭'],
    ['la question', 'question', 'প্রশ্ন', 'kɛs.tjɔ̃', 'কেস্তিওঁ', '❓'],
    ['la solution', 'solution', 'সমাধান', 'sɔ.ly.sjɔ̃', 'সল্যুসিওঁ', '💡'],
    ["l'éducation", 'education', 'শিক্ষা', 'e.dy.ka.sjɔ̃', 'এদ্যুকাসিওঁ', '🎓'],
    ["l'immigration", 'immigration', 'অভিবাসন', 'i.mi.ɡʁa.sjɔ̃', 'ইমিগ্রাসিওঁ', '🛂'],
    ['la population', 'population', 'জনসংখ্যা', 'pɔ.py.la.sjɔ̃', 'পপ্যুলাসিওঁ', '👥'],
  ],
  te: [
    ["l'université", 'university', 'বিশ্ববিদ্যালয়', 'y.ni.vɛʁ.si.te', 'য়্যুনিভের্সিতে', '🏫'],
    ['la société', 'society', 'সমাজ', 'sɔ.sje.te', 'সসিয়েতে', '🏙️'],
    ['la qualité', 'quality', 'গুণমান', 'ka.li.te', 'কালিতে', '⭐'],
    ['la liberté', 'liberty, freedom', 'স্বাধীনতা', 'li.bɛʁ.te', 'লিবের্তে', '🗽'],
    ['la sécurité', 'security, safety', 'নিরাপত্তা', 'se.ky.ʁi.te', 'সেক্যুরিতে', '🔒'],
    ["l'activité", 'activity', 'কার্যকলাপ', 'ak.ti.vi.te', 'আক্তিভিতে', '🏃'],
    ['la possibilité', 'possibility', 'সম্ভাবনা', 'pɔ.si.bi.li.te', 'পসিবিলিতে', '🌈'],
    ['la nationalité', 'nationality', 'জাতীয়তা', 'na.sjɔ.na.li.te', 'নাসিওনালিতে', '🪪'],
  ],
  ment: [
    ['le gouvernement', 'government', 'সরকার', 'ɡu.vɛʁ.nə.mɑ̃', 'গুভের্ন্যমাঁ', '🏛️'],
    ["l'appartement", 'apartment', 'ফ্ল্যাট', 'a.paʁ.tə.mɑ̃', 'আপার্ত্যমাঁ', '🏢'],
    ['le document', 'document', 'নথি', 'dɔ.ky.mɑ̃', 'দক্যুমাঁ', '📄'],
    ['le moment', 'moment', 'মুহূর্ত', 'mɔ.mɑ̃', 'মমাঁ', '⏱️'],
    ['le développement', 'development', 'উন্নয়ন', 'dev.lɔp.mɑ̃', 'দেভলপমাঁ', '📈'],
    ["l'environnement", 'environment', 'পরিবেশ', 'ɑ̃.vi.ʁɔn.mɑ̃', 'আঁভিরনমাঁ', '🌳'],
    ['le paiement', 'payment', 'পরিশোধ', 'pɛ.mɑ̃', 'পেমাঁ', '💳'],
    ['le département', 'department', 'বিভাগ', 'de.paʁ.tə.mɑ̃', 'দেপার্ত্যমাঁ', '🗂️'],
  ],
  able: [
    ['possible', 'possible', 'সম্ভব', 'pɔ.sibl', 'পসিব্ল', '✅'],
    ['impossible', 'impossible', 'অসম্ভব', 'ɛ̃.pɔ.sibl', 'অ্যাঁপসিব্ল', '🚫'],
    ['responsable', 'responsible', 'দায়িত্বশীল', 'ʁɛs.pɔ̃.sabl', 'রেসপোঁসাব্ল', '🧑‍💼'],
    ['disponible', 'available', 'পাওয়া যায় এমন', 'dis.pɔ.nibl', 'দিসপনিব্ল', '🟢'],
    ['confortable', 'comfortable', 'আরামদায়ক', 'kɔ̃.fɔʁ.tabl', 'কোঁফর্তাব্ল', '🛋️'],
    ['terrible', 'terrible', 'ভয়ানক', 'tɛ.ʁibl', 'তেরিব্ল', '😱'],
    ['acceptable', 'acceptable', 'গ্রহণযোগ্য', 'ak.sɛp.tabl', 'আকসেপ্তাব্ল', '👍'],
    ['flexible', 'flexible', 'নমনীয়', 'flɛk.sibl', 'ফ্লেকসিব্ল', '🤸'],
  ],
  eux: [
    ['dangereux', 'dangerous', 'বিপজ্জনক', 'dɑ̃ʒ.ʁø', 'দাঁঝ়র‍্যো', '⚠️'],
    ['sérieux', 'serious', 'গুরুতর', 'se.ʁjø', 'সেরিয়্যো', '🧐'],
    ['curieux', 'curious', 'কৌতূহলী', 'ky.ʁjø', 'ক্যুরিয়্যো', '🔍'],
    ['délicieux', 'delicious', 'সুস্বাদু', 'de.li.sjø', 'দেলিসিয়্যো', '😋'],
    ['nerveux', 'nervous', 'নার্ভাস', 'nɛʁ.vø', 'নের্ভ্যো', '😬'],
    ['généreux', 'generous', 'উদার', 'ʒe.ne.ʁø', 'ঝ়েনের‍্যো', '🎁'],
    ['fameux', 'famous', 'বিখ্যাত', 'fa.mø', 'ফাম্যো', '🌟'],
    ['nombreux', 'numerous', 'অসংখ্য', 'nɔ̃.bʁø', 'নোঁব্র্যো', '🔢'],
  ],
  ique: [
    ['la musique', 'music', 'সঙ্গীত', 'my.zik', 'ম্যুজ়িক', '🎵'],
    ['la politique', 'politics', 'রাজনীতি', 'pɔ.li.tik', 'পলিতিক', '🗳️'],
    ['économique', 'economic', 'অর্থনৈতিক', 'e.kɔ.nɔ.mik', 'একনমিক', '💹'],
    ['pratique', 'practical', 'ব্যবহারিক', 'pʁa.tik', 'প্রাতিক', '🛠️'],
    ['public', 'public', 'জনসাধারণের', 'py.blik', 'প্যুব্লিক', '📢'],
    ['électronique', 'electronic', 'ইলেকট্রনিক', 'e.lɛk.tʁɔ.nik', 'এলেকত্রনিক', '🔌'],
    ["l'informatique", 'computing, IT', 'কম্পিউটার বিজ্ঞান', 'ɛ̃.fɔʁ.ma.tik', 'অ্যাঁফর্মাতিক', '💻'],
    ['fantastique', 'fantastic', 'চমৎকার', 'fɑ̃.tas.tik', 'ফাঁতাস্তিক', '🤩'],
  ],
  aire: [
    ['nécessaire', 'necessary', 'প্রয়োজনীয়', 'ne.se.sɛʁ', 'নেসেসের', '📌'],
    ['le salaire', 'salary', 'বেতন', 'sa.lɛʁ', 'সালের', '💵'],
    ['ordinaire', 'ordinary', 'সাধারণ', 'ɔʁ.di.nɛʁ', 'অর্দিনের', '⚪'],
    ['le dictionnaire', 'dictionary', 'অভিধান', 'dik.sjɔ.nɛʁ', 'দিকসিওনের', '📖'],
    ["l'anniversaire", 'anniversary; birthday', 'বার্ষিকী; জন্মদিন', 'a.ni.vɛʁ.sɛʁ', 'আনিভের্সের', '🎂'],
    ['temporaire', 'temporary', 'অস্থায়ী', 'tɑ̃.pɔ.ʁɛʁ', 'তাঁপরের', '⏳'],
    ['le secrétaire', 'secretary', 'সচিব', 'sə.kʁe.tɛʁ', 'স্যক্রেতের', '🗒️'],
    ['le contraire', 'the contrary, opposite', 'বিপরীত', 'kɔ̃.tʁɛʁ', 'কোঁত্রের', '↔️'],
  ],
  eur: [
    ['le docteur', 'doctor', 'ডাক্তার', 'dɔk.tœʁ', 'দকত্যর', '🩺'],
    ['le professeur', 'professor, teacher', 'অধ্যাপক, শিক্ষক', 'pʁɔ.fɛ.sœʁ', 'প্রফেস্যর', '👩‍🏫'],
    ['le directeur', 'director, manager', 'পরিচালক', 'di.ʁɛk.tœʁ', 'দিরেকত্যর', '👔'],
    ["l'acteur", 'actor', 'অভিনেতা', 'ak.tœʁ', 'আকত্যর', '🎭'],
    ["l'erreur", 'error', 'ভুল', 'ɛ.ʁœʁ', 'এর‍্যর', '❌'],
    ['la couleur', 'colour', 'রঙ', 'ku.lœʁ', 'কুল্যর', '🎨'],
    ['le moteur', 'motor, engine', 'ইঞ্জিন', 'mɔ.tœʁ', 'মত্যর', '⚙️'],
    ['le visiteur', 'visitor', 'দর্শনার্থী', 'vi.zi.tœʁ', 'ভিজ়িত্যর', '🧳'],
  ],
  ance: [
    ['la différence', 'difference', 'পার্থক্য', 'di.fe.ʁɑ̃s', 'দিফেরাঁস', '⚖️'],
    ["l'expérience", 'experience', 'অভিজ্ঞতা', 'ɛk.spe.ʁjɑ̃s', 'একস্পেরিয়াঁস', '🧪'],
    ["l'importance", 'importance', 'গুরুত্ব', 'ɛ̃.pɔʁ.tɑ̃s', 'অ্যাঁপর্তাঁস', '❗'],
    ['la résidence', 'residence', 'বাসস্থান', 'ʁe.zi.dɑ̃s', 'রেজ়িদাঁস', '🏠'],
    ["l'assurance", 'insurance', 'বীমা', 'a.sy.ʁɑ̃s', 'আস্যুরাঁস', '🛡️'],
    ['la patience', 'patience', 'ধৈর্য', 'pa.sjɑ̃s', 'পাসিয়াঁস', '🧘'],
    ['la distance', 'distance', 'দূরত্ব', 'dis.tɑ̃s', 'দিস্তাঁস', '📏'],
    ['la science', 'science', 'বিজ্ঞান', 'sjɑ̃s', 'সিয়াঁস', '🔬'],
  ],
  verb: [
    ['arriver', 'to arrive', 'পৌঁছানো', 'a.ʁi.ve', 'আরিভে', '🛬'],
    ['continuer', 'to continue', 'চালিয়ে যাওয়া', 'kɔ̃.ti.nɥe', 'কোঁতিন্যুয়ে', '▶️'],
    ['préparer', 'to prepare', 'প্রস্তুত করা', 'pʁe.pa.ʁe', 'প্রেপারে', '🍳'],
    ['décider', 'to decide', 'সিদ্ধান্ত নেওয়া', 'de.si.de', 'দেসিদে', '🤔'],
    ['inviter', 'to invite', 'আমন্ত্রণ করা', 'ɛ̃.vi.te', 'অ্যাঁভিতে', '💌'],
    ['changer', 'to change', 'পরিবর্তন করা', 'ʃɑ̃.ʒe', 'শাঁঝ়ে', '🔄'],
    ['commencer', 'to commence, begin', 'শুরু করা', 'kɔ.mɑ̃.se', 'কমাঁসে', '🏁'],
    ['accepter', 'to accept', 'গ্রহণ করা', 'ak.sɛp.te', 'আকসেপ্তে', '🤝'],
    ['payer', 'to pay', 'টাকা দেওয়া', 'pe.je', 'পেয়ে', '💰'],
    ['visiter', 'to visit (a place)', 'ঘুরে দেখা', 'vi.zi.te', 'ভিজ়িতে', '🗺️'],
  ],
  faux: [
    ['actuellement', 'currently (not "actually")', 'বর্তমানে', 'ak.tɥɛl.mɑ̃', 'আকত্যুয়েলমাঁ', '📅'],
    ['la librairie', 'bookshop (not "library")', 'বইয়ের দোকান', 'li.bʁɛ.ʁi', 'লিব্রেরি', '📚'],
    ['assister à', 'to attend (not "assist")', 'উপস্থিত থাকা', 'a.sis.te', 'আসিস্তে', '🪑'],
    ['rester', 'to stay (not "rest")', 'থাকা, থেকে যাওয়া', 'ʁɛs.te', 'রেস্তে', '🏡'],
    ['attendre', 'to wait (not "attend")', 'অপেক্ষা করা', 'a.tɑ̃dʁ', 'আতাঁদ্র', '⏰'],
    ['éventuellement', 'possibly (not "eventually")', 'সম্ভবত', 'e.vɑ̃.tɥɛl.mɑ̃', 'এভাঁত্যুয়েলমাঁ', '🤷'],
    ['sensible', 'sensitive (not "sensible")', 'সংবেদনশীল', 'sɑ̃.sibl', 'সাঁসিব্ল', '🥺'],
    ['la monnaie', 'change, coins (not "money")', 'খুচরা পয়সা', 'mɔ.nɛ', 'মনে', '🪙'],
    ['la location', 'rental (not "location")', 'ভাড়া', 'lɔ.ka.sjɔ̃', 'লকাসিওঁ', '🔑'],
    ['formidable', 'great, wonderful (not "fearsome")', 'দারুণ', 'fɔʁ.mi.dabl', 'ফর্মিদাব্ল', '🎉'],
  ],
};

export const COGNATES: CardSeed[] = PATTERNS.flatMap((p) =>
  DATA[p.id].map(([front, en, bn, ipa, bnPhon, emoji]) => ({
    key: `cog:${p.id}:${front}`,
    front, en, bn, ipa, bnPhon, emoji,
    tag: p.title,
    unit: p.unit,
  })),
);

export const cognatesForUnit = (unit: number) => COGNATES.filter((c) => c.unit === unit);
export const patternForUnit = (unit: number) => PATTERNS.find((p) => p.unit === unit);
