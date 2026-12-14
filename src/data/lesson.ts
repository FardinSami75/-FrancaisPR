// Lesson shape shared by the built-in Unit 1 and the lessons Claude writes for later units.

export interface Vocab {
  fr: string; en: string; bn: string; ipa: string; bnPhon: string; emoji: string;
  exFr: string; exEn: string;
}
export interface Mcq {
  q: string;
  options: string[];
  answer: number;
  why: string;
}
export interface Lesson {
  objectives: string[];
  bridge: string; // what English and Bangla already give you for this unit
  vocab: Vocab[];
  grammar: { title: string; explanation: string; bnNote: string; examples: { fr: string; en: string }[] };
  dialogue: { title: string; lines: { who: string; fr: string; en: string }[] };
  exercises: Mcq[];
  checkpoint: Mcq[];
}

/** Unit 1 ships with the app so there is something to study before the AI key is set. */
export const UNIT_1: Lesson = {
  objectives: [
    'Greet someone at the right level of formality',
    'Introduce yourself with "je suis" and "je m\'appelle"',
    'Use tu and vous correctly',
  ],
  bridge:
    'Bangla already has the tu/vous idea: tu = তুমি, vous = আপনি (and also "তোমরা/আপনারা" for more than one person). English lost this distinction, so trust your Bangla instinct here. From English you get the whole -tion family for free: nation, question, information are spelled the same in French, only the ending is pronounced "সিওঁ".',
  vocab: [
    { fr: 'bonjour', en: 'hello, good morning', bn: 'শুভ দিন, নমস্কার/সালাম', ipa: 'bɔ̃.ʒuʁ', bnPhon: 'বোঁঝ়ুর', emoji: '👋', exFr: 'Bonjour, madame !', exEn: 'Hello, ma\'am!' },
    { fr: 'bonsoir', en: 'good evening', bn: 'শুভ সন্ধ্যা', ipa: 'bɔ̃.swaʁ', bnPhon: 'বোঁসোয়ার', emoji: '🌆', exFr: 'Bonsoir, monsieur.', exEn: 'Good evening, sir.' },
    { fr: 'salut', en: 'hi / bye (informal)', bn: 'হাই / বিদায় (ঘরোয়া)', ipa: 'sa.ly', bnPhon: 'সাল্যু', emoji: '🙋', exFr: 'Salut, ça va ?', exEn: 'Hi, how\'s it going?' },
    { fr: 'merci', en: 'thank you', bn: 'ধন্যবাদ', ipa: 'mɛʁ.si', bnPhon: 'মের্সি', emoji: '🙏', exFr: 'Merci beaucoup !', exEn: 'Thank you very much!' },
    { fr: "s'il vous plaît", en: 'please (formal)', bn: 'দয়া করে', ipa: 'sil vu plɛ', bnPhon: 'সিল ভু প্লে', emoji: '🤲', exFr: 'Un café, s\'il vous plaît.', exEn: 'A coffee, please.' },
    { fr: 'au revoir', en: 'goodbye', bn: 'বিদায়', ipa: 'o ʁə.vwaʁ', bnPhon: 'ও র‍্যভোয়ার', emoji: '👋', exFr: 'Au revoir et bonne journée !', exEn: 'Goodbye and have a nice day!' },
    { fr: 'oui / non', en: 'yes / no', bn: 'হ্যাঁ / না', ipa: 'wi / nɔ̃', bnPhon: 'উই / নোঁ', emoji: '✅', exFr: 'Oui, je suis étudiant.', exEn: 'Yes, I am a student.' },
    { fr: "je m'appelle…", en: 'my name is…', bn: 'আমার নাম…', ipa: 'ʒə ma.pɛl', bnPhon: 'ঝ়্য মাপেল', emoji: '🪪', exFr: 'Je m\'appelle Sami.', exEn: 'My name is Sami.' },
    { fr: 'enchanté(e)', en: 'pleased to meet you', bn: 'পরিচিত হয়ে খুশি হলাম', ipa: 'ɑ̃.ʃɑ̃.te', bnPhon: 'আঁশাঁতে', emoji: '🤝', exFr: 'Enchanté, Sami !', exEn: 'Pleased to meet you, Sami!' },
    { fr: 'comment allez-vous ?', en: 'how are you? (formal)', bn: 'আপনি কেমন আছেন?', ipa: 'kɔ.mɑ̃.t‿a.le vu', bnPhon: 'কমাঁতালে ভু', emoji: '🙂', exFr: 'Bonjour, comment allez-vous ?', exEn: 'Hello, how are you?' },
    { fr: 'ça va', en: "I'm fine / how's it going", bn: 'ভালো আছি / কেমন চলছে', ipa: 'sa va', bnPhon: 'সা ভা', emoji: '👌', exFr: 'Ça va bien, merci.', exEn: 'I\'m doing well, thanks.' },
    { fr: 'étudiant / étudiante', en: 'student (m. / f.)', bn: 'ছাত্র / ছাত্রী', ipa: 'e.ty.djɑ̃ / e.ty.djɑ̃t', bnPhon: 'এত্যুদিয়াঁ / এত্যুদিয়াঁত', emoji: '🎓', exFr: 'Je suis étudiant à Calgary.', exEn: 'I am a student in Calgary.' },
  ],
  grammar: {
    title: 'être (to be) and the people it goes with',
    explanation:
      'French verbs change with the subject, as Bangla verbs do (আমি আছি, তুমি আছ, সে আছে). être is the most used verb:\n\nje suis · tu es · il/elle est · nous sommes · vous êtes · ils/elles sont\n\nSeveral forms sound alike: "es" and "est" are both /ɛ/. "vous êtes" needs liaison: vou-z-êtes. Use tu with friends, family, children and classmates; use vous with strangers, anyone older, at work, in shops and offices, and for any group.',
    bnNote:
      'tu = তুমি, vous = আপনি। সন্দেহ হলে vous ব্যবহার করুন; কানাডায় দোকান, অফিস বা পরীক্ষায় vous-ই নিরাপদ। বাংলার মতো ফরাসিতেও ক্রিয়াপদ কর্তা অনুযায়ী বদলায়, তবে "তুই"-এর মতো তৃতীয় স্তর নেই।',
    examples: [
      { fr: 'Je suis Sami.', en: 'I am Sami.' },
      { fr: 'Tu es étudiant ?', en: 'Are you a student? (to a peer)' },
      { fr: 'Vous êtes canadien ?', en: 'Are you Canadian? (formal)' },
      { fr: 'Elle est de Montréal.', en: 'She is from Montréal.' },
      { fr: 'Nous sommes à Calgary.', en: 'We are in Calgary.' },
    ],
  },
  dialogue: {
    title: 'À la bibliothèque de l\'université',
    lines: [
      { who: 'Julie', fr: 'Bonjour ! Je m\'appelle Julie. Et vous ?', en: 'Hello! My name is Julie. And you?' },
      { who: 'Sami', fr: 'Bonjour, Julie. Je m\'appelle Sami. Enchanté !', en: 'Hello, Julie. My name is Sami. Pleased to meet you!' },
      { who: 'Julie', fr: 'Enchantée ! Vous êtes étudiant ici ?', en: 'Pleased to meet you! Are you a student here?' },
      { who: 'Sami', fr: 'Oui, je suis étudiant en informatique. Et vous ?', en: 'Yes, I am a computer science student. And you?' },
      { who: 'Julie', fr: 'Moi aussi ! On peut se dire « tu », non ?', en: 'Me too! We can say "tu" to each other, right?' },
      { who: 'Sami', fr: 'Oui, bien sûr. Tu es de Calgary ?', en: 'Yes, of course. Are you from Calgary?' },
      { who: 'Julie', fr: 'Non, je suis de Québec. Bon, j\'ai une question pour toi…', en: 'No, I am from Québec City. Well, I have a question for you…' },
    ],
  },
  exercises: [
    { q: 'You walk into a bank at 10 a.m. What do you say to the teller?', options: ['Salut !', 'Bonjour !', 'Bonsoir !', 'Au revoir !'], answer: 1, why: '"Bonjour" is the standard daytime greeting with strangers. "Salut" is for friends.' },
    { q: 'Je ___ étudiant.', options: ['es', 'est', 'suis', 'êtes'], answer: 2, why: 'je → suis.' },
    { q: 'Speaking to your professor: "___ êtes canadienne ?"', options: ['Tu', 'Vous', 'Je', 'Elle'], answer: 1, why: 'A professor gets "vous" (আপনি), and "êtes" only goes with vous.' },
    { q: 'Which word ends with the sound "সিওঁ" /sjɔ̃/?', options: ['merci', 'nation', 'salut', 'bonsoir'], answer: 1, why: '-tion is pronounced /sjɔ̃/ in French.' },
    { q: 'How is "salut" pronounced?', options: ['সালুত', 'সাল্যু', 'সালু', 'স্যালুট'], answer: 1, why: 'u = /y/ (rounded "ই") and the final t is silent.' },
    { q: 'Nous ___ à Calgary.', options: ['sont', 'sommes', 'êtes', 'suis'], answer: 1, why: 'nous → sommes.' },
  ],
  checkpoint: [
    { q: 'Elle ___ de Montréal.', options: ['es', 'est', 'suis', 'sont'], answer: 1, why: 'il/elle → est.' },
    { q: 'Ils ___ étudiants.', options: ['sont', 'sommes', 'est', 'êtes'], answer: 0, why: 'ils/elles → sont.' },
    { q: 'Which is right when meeting your friend\'s grandmother?', options: ['Salut, ça va ?', 'Bonjour, comment allez-vous ?', 'Tu es qui ?', 'Salut, tu vas bien ?'], answer: 1, why: 'An older person you do not know well gets "vous".' },
    { q: '"Enchanté" means…', options: ['thank you', 'goodbye', 'pleased to meet you', 'please'], answer: 2, why: 'It is what you say when introduced.' },
    { q: 'In "vous êtes", what do you hear between the two words?', options: ['nothing', 'a /z/ sound', 'a /t/ sound', 'an /s/ sound'], answer: 1, why: 'Liaison: the silent s of "vous" becomes /z/ before a vowel.' },
    { q: 'Tu ___ étudiant ?', options: ['est', 'es', 'êtes', 'suis'], answer: 1, why: 'tu → es.' },
    { q: 'Which pair is the same word in English and French?', options: ['question', 'merci', 'bonjour', 'salut'], answer: 0, why: '"Question" is a -tion cognate.' },
    { q: 'It is 8 p.m. You enter a restaurant. You say:', options: ['Bonjour', 'Bonsoir', 'Au revoir', 'Merci'], answer: 1, why: '"Bonsoir" is used in the evening.' },
    { q: '"Je m\'appelle Sami" means…', options: ['I call Sami', 'My name is Sami', 'I am calling Sami', 'Sami is here'], answer: 1, why: 'Literally "I call myself Sami".' },
    { q: 'Which Bangla word matches "vous" for one person?', options: ['তুই', 'তুমি', 'আপনি', 'সে'], answer: 2, why: 'vous = আপনি; tu = তুমি.' },
  ],
};
