// Trilingual Phonetics Lab: every French sound mapped to IPA, the closest Bangla
// letter, and an English reference.
//
// Bangla transliteration conventions used across the app:
//   র        = /ʁ/  গলার র (আরবি غ "গাইন"-এর কাছাকাছি)
//   জ়       = /z/  ইংরেজি z
//   ঝ়       = /ʒ/  ইংরেজি "measure"-এর s
//   ্যু      = /y/  ঠোঁট গোল করে "ই"
//   ্যো      = /ø/  ঠোঁট গোল করে "এ"
//   ্য / ্যর = /ə/ , /œ/
//   ঁ        = নাসিক্য স্বর (শেষে ন/ম উচ্চারণ হয় না)

export type Fit = 'same' | 'close' | 'new';
export type SoundType = 'vowel' | 'nasal' | 'glide' | 'consonant' | 'rule' | 'quebec';

export interface Sound {
  id: string;
  ipa: string;
  type: SoundType;
  spellings: string;
  bn: string; // closest Bangla anchor
  fit: Fit;
  en: string; // English tip
  bnTip: string; // Bangla tip
  examples: [fr: string, ipa: string, bn: string, en: string][];
  pair?: [a: string, b: string, note: string]; // minimal pair for ear training
}

const S = (
  id: string, ipa: string, type: SoundType, spellings: string, bn: string, fit: Fit,
  en: string, bnTip: string, examples: Sound['examples'], pair?: Sound['pair'],
): Sound => ({ id, ipa, type, spellings, bn, fit, en, bnTip, examples, pair });

export const SOUNDS: Sound[] = [
  // ---------- Oral vowels ----------
  S('i', 'i', 'vowel', 'i, î, y', 'ই', 'same',
    'Like "ee" in "see", but short and tense. Never the lazy English "i" of "sit".',
    'বাংলা "ই"-এর মতোই। ছোট ও টানটান রাখুন।',
    [['si', 'si', 'সি', 'if'], ['vie', 'vi', 'ভি', 'life'], ['ami', 'a.mi', 'আমি', 'friend']]),
  S('e', 'e', 'vowel', 'é, er, ez, et', 'এ', 'same',
    'A pure "ay" with no glide. English "day" slides to "ee"; French stops on the first half.',
    'বাংলা "এ" (যেমন "কে")। ইংরেজির মতো "এই" করবেন না, এক জায়গায় স্থির রাখুন।',
    [['été', 'e.te', 'এতে', 'summer'], ['parler', 'paʁ.le', 'পার্লে', 'to speak'], ['café', 'ka.fe', 'কাফে', 'coffee']],
    ['les', 'le', 'é /e/ vs e /ə/: "les" (plural) vs "le" (singular) — this difference carries grammar.']),
  S('eh', 'ɛ', 'vowel', 'è, ê, ai, ei, e + two consonants', 'এ / অ্যা', 'close',
    'Like "e" in "bed". Mouth more open than é.',
    '"এ" আর "অ্যা"-র মাঝামাঝি। "এক" বলার সময় যে খোলা "অ্যা" ধ্বনি হয়, তার কাছাকাছি।',
    [['père', 'pɛʁ', 'পের', 'father'], ['mais', 'mɛ', 'মে', 'but'], ['merci', 'mɛʁ.si', 'মের্সি', 'thank you']]),
  S('a', 'a', 'vowel', 'a, à, â', 'আ', 'same',
    'Like "a" in "father" but shorter and further forward.',
    'বাংলা "আ"। কোনো পরিবর্তন লাগবে না।',
    [['papa', 'pa.pa', 'পাপা', 'dad'], ['chat', 'ʃa', 'শা', 'cat'], ['là', 'la', 'লা', 'there']]),
  S('oh-open', 'ɔ', 'vowel', 'o (before a pronounced consonant)', 'অ', 'same',
    'Like "o" in British "hot". English speakers struggle; you already own this sound.',
    'বাংলা "অ" হুবহু এই ধ্বনি। এটা আপনার সুবিধা: ইংরেজিভাষীদের এটা শিখতে হয়।',
    [['porte', 'pɔʁt', 'পর্ত', 'door'], ['homme', 'ɔm', 'অম', 'man'], ['école', 'e.kɔl', 'একল', 'school']]),
  S('o', 'o', 'vowel', 'o (final), ô, au, eau', 'ও', 'same',
    'A pure "oh" with no glide to "oo".',
    'বাংলা "ও"। ইংরেজি "go"-এর মতো "ওউ" করবেন না।',
    [['eau', 'o', 'ও', 'water'], ['beau', 'bo', 'বো', 'beautiful'], ['mot', 'mo', 'মো', 'word']],
    ['beau', 'bon', 'Oral /o/ vs nasal /ɔ̃/: air goes through the nose for "bon".']),
  S('u', 'u', 'vowel', 'ou, où, oû', 'উ', 'same',
    'Like "oo" in "food". Lips firmly rounded.',
    'বাংলা "উ"। মনে রাখুন: ফরাসিতে "ou" লিখলে "উ", শুধু "u" লিখলে অন্য ধ্বনি।',
    [['vous', 'vu', 'ভু', 'you'], ['nous', 'nu', 'নু', 'we'], ['tout', 'tu', 'তু', 'all']]),
  S('y', 'y', 'vowel', 'u, û', 'ই + গোল ঠোঁট', 'new',
    'Say "ee" and, without moving your tongue, round your lips as for "oo". Not in English or Bangla.',
    'জিভ "ই"-এর জায়গায় রাখুন, কিন্তু ঠোঁট "উ"-এর মতো গোল করুন। বাংলায় নেই, তাই আলাদা করে অনুশীলন করুন।',
    [['tu', 'ty', 'ত্যু', 'you'], ['rue', 'ʁy', 'র‍্যু', 'street'], ['salut', 'sa.ly', 'সাল্যু', 'hi']],
    ['tu', 'tout', '/y/ vs /u/: "tu" (you) vs "tout" (all). The most common mix-up for Bangla and English speakers.']),
  S('eu-closed', 'ø', 'vowel', 'eu, œu (at the end of a syllable)', 'এ + গোল ঠোঁট', 'new',
    'Say "ay" (é) and round your lips. Closest English: the vowel in "bird" without the r.',
    'জিভ "এ"-এর জায়গায়, ঠোঁট গোল। বাংলায় নেই।',
    [['deux', 'dø', 'দ্যো', 'two'], ['peu', 'pø', 'প্যো', 'little'], ['bleu', 'blø', 'ব্ল্যো', 'blue']],
    ['deux', 'doux', '/ø/ vs /u/: "deux" (two) vs "doux" (soft).']),
  S('eu-open', 'œ', 'vowel', 'eu, œu (before a pronounced consonant)', 'অ্যা + গোল ঠোঁট', 'new',
    'Say "e" as in "bed" and round your lips. More open than /ø/.',
    'জিভ "অ্যা"-র কাছাকাছি, ঠোঁট গোল। /ø/-এর চেয়ে মুখ বেশি খোলা।',
    [['sœur', 'sœʁ', 'স্যর', 'sister'], ['heure', 'œʁ', 'অ্যর', 'hour'], ['neuf', 'nœf', 'ন্যফ', 'nine']],
    ['peur', 'père', '/œ/ vs /ɛ/: "peur" (fear) vs "père" (father). Only the lips change.']),
  S('schwa', 'ə', 'vowel', 'e (no accent, open syllable)', 'হালকা অ', 'close',
    'Like "a" in "about", lips slightly rounded. Often dropped in fast speech: "samedi" → "sam\'di".',
    'খুব হালকা, ছোট "অ"-জাতীয় ধ্বনি, ঠোঁট একটু গোল। দ্রুত কথায় প্রায়ই বাদ পড়ে।',
    [['le', 'lə', 'ল্য', 'the'], ['je', 'ʒə', 'ঝ়্য', 'I'], ['petit', 'pə.ti', 'প্যতি', 'small']]),

  // ---------- Nasal vowels ----------
  S('an', 'ɑ̃', 'nasal', 'an, am, en, em', 'আঁ', 'same',
    'Open "ah" through the nose. Do not pronounce the n. English has no true nasal vowels; Bangla does.',
    'বাংলা চন্দ্রবিন্দু! "চাঁদ"-এর "আঁ"। শেষে "ন" বলবেন না। এটা বাংলাভাষীদের বড় সুবিধা।',
    [['France', 'fʁɑ̃s', 'ফ্রাঁস', 'France'], ['enfant', 'ɑ̃.fɑ̃', 'আঁফাঁ', 'child'], ['temps', 'tɑ̃', 'তাঁ', 'time/weather']]),
  S('on', 'ɔ̃', 'nasal', 'on, om', 'ওঁ', 'same',
    'Rounded "oh" through the nose. No n at the end.',
    '"ওঁ"-এর মতো। ঠোঁট গোল, শেষে "ন" নেই।',
    [['bon', 'bɔ̃', 'বোঁ', 'good'], ['nom', 'nɔ̃', 'নোঁ', 'name'], ['maison', 'mɛ.zɔ̃', 'মেজ়োঁ', 'house']],
    ['vent', 'vont', '/ɑ̃/ vs /ɔ̃/: "vent" (wind) vs "vont" (they go). Lips spread vs lips rounded.']),
  S('in', 'ɛ̃', 'nasal', 'in, im, ain, aim, ein, (i)en', 'অ্যাঁ', 'same',
    'Nasal version of "a" in "cat". No n at the end.',
    '"অ্যাঁ" (যেমন অবাক হয়ে "অ্যাঁ?")। শেষে "ন" নেই।',
    [['vin', 'vɛ̃', 'ভ্যাঁ', 'wine'], ['pain', 'pɛ̃', 'প্যাঁ', 'bread'], ['matin', 'ma.tɛ̃', 'মাত্যাঁ', 'morning']],
    ['vin', 'vent', '/ɛ̃/ vs /ɑ̃/: "vin" (wine) vs "vent" (wind).']),
  S('un', 'œ̃', 'nasal', 'un, um', 'অ্যাঁ + গোল ঠোঁট', 'close',
    'Nasal /œ/. In France it has merged with /ɛ̃/, but Canadian French keeps it distinct.',
    '"অ্যাঁ" বলুন, ঠোঁট একটু গোল করে। ফ্রান্সে এটা /ɛ̃/-এর সাথে মিশে গেছে, কিন্তু কানাডায় আলাদা শোনা যায়।',
    [['un', 'œ̃', 'অ্যাঁ', 'one/a'], ['lundi', 'lœ̃.di', 'ল্যাঁদি', 'Monday'], ['brun', 'bʁœ̃', 'ব্র্যাঁ', 'brown']]),

  // ---------- Glides ----------
  S('j', 'j', 'glide', 'y, i + vowel, ill, ail, eil', 'য়', 'same',
    'Like "y" in "yes".',
    'বাংলা "য়"।',
    [['fille', 'fij', 'ফিয়', 'girl'], ['travail', 'tʁa.vaj', 'ত্রাভায়', 'work'], ['bien', 'bjɛ̃', 'বিয়্যাঁ', 'well']]),
  S('w', 'w', 'glide', 'ou + vowel, oi (= wa), oin (= wɛ̃)', 'ওয়', 'same',
    'Like English "w". "oi" is always "wa".',
    '"ওয়"। মনে রাখুন "oi" সবসময় "ওয়া"।',
    [['oui', 'wi', 'উই', 'yes'], ['moi', 'mwa', 'মোয়া', 'me'], ['trois', 'tʁwa', 'ত্রোয়া', 'three']]),
  S('hw', 'ɥ', 'glide', 'u + vowel (ui, ué, ua)', 'য়্যু (দ্রুত)', 'new',
    'A very quick /y/ gliding into the next vowel. Start with rounded lips, tongue forward.',
    '/y/ ধ্বনিটা খুব দ্রুত বলে পরের স্বরে চলে যান। "উই" নয়।',
    [['huit', 'ɥit', 'য়্যুইত', 'eight'], ['lui', 'lɥi', 'ল্যুই', 'him'], ['nuit', 'nɥi', 'ন্যুই', 'night']],
    ['lui', 'Louis', '/ɥ/ vs /w/: "lui" (him) vs "Louis".']),

  // ---------- Consonants ----------
  S('ptk', 'p t k', 'consonant', 'p, t, c/k/qu', 'প ত ক', 'same',
    'No puff of air, unlike English "pin, tin, kin". And t is made on the teeth, not the gum ridge.',
    'প, ত, ক: মহাপ্রাণ নয় (ফ, থ, খ করবেন না)। ফরাসি t দন্ত্য, তাই "ত" বলুন, "ট" নয়। ইংরেজিভাষীদের এটা কঠিন লাগে, আপনার জন্য সহজ।',
    [['Paris', 'pa.ʁi', 'পারি', 'Paris'], ['table', 'tabl', 'তাব্ল', 'table'], ['quatre', 'katʁ', 'কাত্র', 'four']]),
  S('bdg', 'b d ɡ', 'consonant', 'b, d, g (+ a, o, u)', 'ব দ গ', 'same',
    'Fully voiced. d is dental like t.',
    'ব, দ, গ। d দন্ত্য: "দ" বলুন, "ড" নয়।',
    [['bonjour', 'bɔ̃.ʒuʁ', 'বোঁঝ়ুর', 'hello'], ['deux', 'dø', 'দ্যো', 'two'], ['gare', 'ɡaʁ', 'গার', 'station']]),
  S('f', 'f', 'consonant', 'f, ph', 'ফ (f-এর মতো)', 'close',
    'English "f": top teeth on bottom lip.',
    'ঠোঁট-দাঁত দিয়ে "f"। দুই ঠোঁট দিয়ে "ফ" (ph) নয়।',
    [['café', 'ka.fe', 'কাফে', 'coffee'], ['photo', 'fɔ.to', 'ফতো', 'photo'], ['neuf', 'nœf', 'ন্যফ', 'nine']]),
  S('v', 'v', 'consonant', 'v, w (some loanwords)', 'ভ (v-এর মতো)', 'new',
    'English "v". Top teeth touch the bottom lip and the voice buzzes.',
    'বাংলা "ভ" (bh) বা "ব" নয়। উপরের দাঁত নিচের ঠোঁটে রেখে গুঞ্জন তুলুন, ইংরেজি "very"-র v।',
    [['vous', 'vu', 'ভু', 'you'], ['vie', 'vi', 'ভি', 'life'], ['avoir', 'a.vwaʁ', 'আভোয়ার', 'to have']],
    ['vous', 'bout', '/v/ vs /b/: "vous" (you) vs "bout" (end).']),
  S('s', 's', 'consonant', 's, ss, c (+ e, i), ç, t in -tion', 'স (s)', 'close',
    'Clean English "s" as in "sun".',
    'ইংরেজি "s"। বাংলায় "স" প্রায়ই "শ" হয়ে যায় ("সকাল"); ফরাসিতে সবসময় পরিষ্কার s রাখুন।',
    [['merci', 'mɛʁ.si', 'মের্সি', 'thanks'], ['français', 'fʁɑ̃.sɛ', 'ফ্রাঁসে', 'French'], ['poisson', 'pwa.sɔ̃', 'পোয়াসোঁ', 'fish']],
    ['poisson', 'poison', '/s/ vs /z/: "poisson" (fish) vs "poison" (poison). Double s = /s/, single s between vowels = /z/.']),
  S('z', 'z', 'consonant', 'z, s between two vowels', 'জ়', 'new',
    'English "z" as in "zoo".',
    'ইংরেজি z। বাংলা "জ" (j) নয়। জিভ s-এর জায়গায় রেখে গুঞ্জন তুলুন।',
    [['zéro', 'ze.ʁo', 'জ়েরো', 'zero'], ['maison', 'mɛ.zɔ̃', 'মেজ়োঁ', 'house'], ['rose', 'ʁoz', 'রোজ়', 'pink/rose']]),
  S('sh', 'ʃ', 'consonant', 'ch', 'শ', 'same',
    'English "sh". French "ch" is never the "ch" of "chair".',
    'বাংলা "শ"। ফরাসি "ch" কখনো "চ" নয়।',
    [['chat', 'ʃa', 'শা', 'cat'], ['chose', 'ʃoz', 'শোজ়', 'thing'], ['riche', 'ʁiʃ', 'রিশ', 'rich']],
    ['chat', 'ça', '/ʃ/ vs /s/: "chat" (cat) vs "ça" (that).']),
  S('zh', 'ʒ', 'consonant', 'j, g (+ e, i, y)', 'ঝ়', 'new',
    'The "s" in "measure" or "vision". Never the "j" of "jam".',
    '"শ" বলুন আর গলায় গুঞ্জন যোগ করুন। বাংলা "জ" (জিভ তালুতে লাগে) নয়; এখানে জিভ কোথাও লাগে না।',
    [['je', 'ʒə', 'ঝ়্য', 'I'], ['bonjour', 'bɔ̃.ʒuʁ', 'বোঁঝ়ুর', 'hello'], ['rouge', 'ʁuʒ', 'রুঝ়', 'red']],
    ['gens', 'chant', '/ʒ/ vs /ʃ/: "gens" (people) vs "chant" (song). Voice on vs off.']),
  S('l', 'l', 'consonant', 'l, ll', 'ল', 'same',
    'Always a clear, light "l" (as in "leaf"), never the dark English "l" of "full".',
    'বাংলা "ল"। সবসময় হালকা।',
    [['lire', 'liʁ', 'লির', 'to read'], ['belle', 'bɛl', 'বেল', 'beautiful'], ['ville', 'vil', 'ভিল', 'city']]),
  S('mn', 'm n', 'consonant', 'm, n (before a vowel)', 'ম ন', 'same',
    'As in English. After a vowel at the end of a syllable they vanish and make the vowel nasal.',
    'ম, ন। তবে স্বরের পরে শব্দের শেষে থাকলে এরা উচ্চারিত হয় না, স্বরটাকে নাসিক্য করে দেয়।',
    [['madame', 'ma.dam', 'মাদাম', 'madam'], ['nous', 'nu', 'নু', 'we'], ['année', 'a.ne', 'আনে', 'year']]),
  S('gn', 'ɲ', 'consonant', 'gn', 'ঞ / নিয়', 'close',
    'Like "ny" in "canyon".',
    '"ঞ", বা দ্রুত "নিয়"।',
    [['montagne', 'mɔ̃.taɲ', 'মোঁতাঞ', 'mountain'], ['gagner', 'ɡa.ɲe', 'গাঞে', 'to win/earn'], ['signer', 'si.ɲe', 'সিঞে', 'to sign']]),
  S('r', 'ʁ', 'consonant', 'r, rr', 'গলার র (غ)', 'new',
    'Made at the back of the throat, like a soft gargle. Not the English r and not a rolled r.',
    'জিভের ডগা নিচে রাখুন; গলার পেছনে হালকা গার্গলের মতো ঘর্ষণ। আরবি غ (গাইন) জানলে সেটাই সবচেয়ে কাছের। বাংলা "র" (জিভ কাঁপানো) নয়।',
    [['rouge', 'ʁuʒ', 'রুঝ়', 'red'], ['Paris', 'pa.ʁi', 'পারি', 'Paris'], ['merci', 'mɛʁ.si', 'মের্সি', 'thanks']]),

  // ---------- Spelling-to-sound rules ----------
  S('h', '—', 'rule', 'h', 'হ নেই', 'new',
    'h is never pronounced. "hôtel" starts with the vowel o.',
    'ফরাসিতে h কখনো উচ্চারিত হয় না। "হ" বলার অভ্যাস ছাড়ুন: hôtel = "ওতেল"।',
    [['hôtel', 'o.tɛl', 'ওতেল', 'hotel'], ['homme', 'ɔm', 'অম', 'man'], ['heure', 'œʁ', 'অ্যর', 'hour']]),
  S('final', '—', 'rule', 'final consonants', 'শেষ ব্যঞ্জন নীরব', 'new',
    'Most final consonants are silent. The letters in "CaReFuL" (c, r, f, l) are usually pronounced.',
    'শব্দের শেষের ব্যঞ্জন সাধারণত নীরব (petit = প্যতি)। তবে c, r, f, l প্রায়ই উচ্চারিত হয় (avec, pour, neuf, il)।',
    [['petit', 'pə.ti', 'প্যতি', 'small'], ['grand', 'ɡʁɑ̃', 'গ্রাঁ', 'big'], ['avec', 'a.vɛk', 'আভেক', 'with']]),
  S('liaison', '‿', 'rule', 'liaison', 'সন্ধি', 'new',
    'A silent final consonant wakes up before a vowel: "les amis" = lé-z-ami. s/x → /z/, d → /t/, n stays /n/.',
    'পরের শব্দ স্বর দিয়ে শুরু হলে নীরব ব্যঞ্জন জেগে ওঠে, অনেকটা বাংলা সন্ধির মতো: les amis = "লে-জ়-আমি"।',
    [['les amis', 'le.z‿a.mi', 'লেজ়ামি', 'the friends'], ['vous avez', 'vu.z‿a.ve', 'ভুজ়াভে', 'you have'], ['un grand homme', 'œ̃ ɡʁɑ̃.t‿ɔm', 'অ্যাঁ গ্রাঁতম', 'a great man']]),
  S('e-final', '—', 'rule', 'final -e, -es, -ent (verbs)', 'শেষ e নীরব', 'new',
    'Final -e is silent but makes the consonant before it heard: "petit" (peti) vs "petite" (petit). Verb ending -ent is silent.',
    'শেষের e নীরব, কিন্তু আগের ব্যঞ্জনকে উচ্চারিত করায়: petit = প্যতি, petite = প্যতিত। ক্রিয়ার শেষে -ent নীরব: ils parlent = ইল পার্ল।',
    [['petite', 'pə.tit', 'প্যতিত', 'small (f.)'], ['ils parlent', 'il paʁl', 'ইল পার্ল', 'they speak'], ['grande', 'ɡʁɑ̃d', 'গ্রাঁদ', 'big (f.)']],
    ['petit', 'petite', 'Masculine vs feminine: the only audible difference is the final t.']),

  // ---------- Canadian French ----------
  S('qc-affrication', 'tˢ dᶻ', 'quebec', 't, d before i and u (/i/, /y/)', 'ৎস / দ্জ়', 'new',
    'In Quebec, t and d get a small s/z before /i/ and /y/: "tu" sounds like "tsu", "dire" like "dzir". The clearest marker of Canadian French.',
    'কুইবেকে i ও u (/y/)-র আগে t → "ৎস", d → "দ্জ়": tu = "ৎস্যু", dire = "দ্জ়ির", petit = "প্যৎসি"। কানাডীয় ফরাসি চেনার সবচেয়ে সহজ চিহ্ন।',
    [['tu dis', 'tˢy dᶻi', 'ৎস্যু দ্জ়ি', 'you say'], ['petit', 'pə.tˢi', 'প্যৎসি', 'small'], ['mardi', 'maʁ.dᶻi', 'মার্দ্জ়ি', 'Tuesday']]),
  S('qc-lax', 'ɪ ʏ ʊ', 'quebec', 'i, u, ou in a closed syllable', 'ঢিলা ই / উ', 'close',
    'Short i, u, ou relax before a final consonant: "vite" sounds like English "vit" with the vowel of "sit".',
    'শেষে ব্যঞ্জন থাকলে ই/উ ঢিলা হয়ে যায়: vite ≈ ইংরেজি "sit"-এর স্বর, toute ≈ "put"-এর স্বর।',
    [['vite', 'vɪt', 'ভিত্', 'fast'], ['toute', 'tʊt', 'তুত্', 'all (f.)'], ['jupe', 'ʒʏp', 'ঝ়্যুপ', 'skirt']]),
  S('qc-diph', 'aɛ̯ aɔ̯', 'quebec', 'long vowels: ê, aî, â, ô, eu + r', 'আএ / আও', 'new',
    'Long vowels glide: "père" ≈ "pa-ère", "fête" ≈ "fa-ête", "fort" ≈ "fa-ort". Common in everyday speech and on TEF/TCF audio with Canadian speakers.',
    'দীর্ঘ স্বর ভেঙে দুটো হয়: père ≈ "পাএর", fête ≈ "ফাএত", cœur ≈ "কাঅ্যর"। রোজকার কথায় খুব শোনা যায়।',
    [['père', 'paɛ̯ʁ', 'পাএর', 'father'], ['fête', 'faɛ̯t', 'ফাএত', 'party'], ['neige', 'naɛ̯ʒ', 'নাএঝ়', 'snow']]),
  S('qc-oi', 'we / wɛ', 'quebec', 'oi in informal speech; final -a', 'ওয়ে ; অ', 'close',
    'Informal "moi, toi" become "moé, toé". A final "a" often moves toward "o": "Canada" ≈ "Canadô", "ça" ≈ "sô".',
    'ঘরোয়া কথায় moi, toi → "মোয়ে, তোয়ে"। শব্দের শেষের a প্রায়ই "অ"-র দিকে যায়: Canada ≈ "কানাদঅ", ça ≈ "সঅ"।',
    [['moi', 'mwe', 'মোয়ে', 'me (informal)'], ['Canada', 'ka.na.dɔ', 'কানাদঅ', 'Canada'], ['là', 'lɔ', 'লঅ', 'there']]),
  S('qc-contractions', '—', 'quebec', 'spoken contractions', 'সংক্ষিপ্ত রূপ', 'new',
    '"je suis" → "chu", "tu sais" → "tsé", "puis" → "pis", "il y a" → "y\'a", "je ne sais pas" → "ch\'sais pas". And the question particle -tu: "Tu veux-tu?" = "Do you want to?"',
    'কথ্য রূপ: je suis → "শ্যু", tu sais → "ৎসে", puis → "পি", il y a → "ইয়া"। প্রশ্নে -tu যোগ হয়: "Tu veux-tu?" = "তুমি কি চাও?"',
    [['chu fatigué', 'ʃy fa.tˢi.ɡe', 'শ্যু ফাৎসিগে', "I'm tired"], ['tsé', 'tˢe', 'ৎসে', 'you know'], ['Tu viens-tu?', 'tˢy vjɛ̃ tˢy', 'ৎস্যু ভিয়্যাঁ ৎস্যু', 'Are you coming?']]),
];

/** Everyday Canadian French words that differ from European French. */
export const QUEBEC_WORDS: [qc: string, meaning: string, bn: string, note: string][] = [
  ['déjeuner / dîner / souper', 'breakfast / lunch / dinner', 'সকালের নাস্তা / দুপুরের খাবার / রাতের খাবার', 'France: petit-déjeuner / déjeuner / dîner'],
  ['un dépanneur', 'corner store', 'পাড়ার দোকান', 'France: une épicerie de quartier'],
  ['magasiner', 'to shop', 'কেনাকাটা করা', 'France: faire du shopping'],
  ['la fin de semaine', 'weekend', 'সপ্তাহান্ত', 'France: le week-end'],
  ['un courriel', 'email', 'ইমেইল', 'France: un mail'],
  ['un cellulaire', 'mobile phone', 'মোবাইল ফোন', 'France: un portable'],
  ['un char', 'car (informal)', 'গাড়ি', 'France: une voiture'],
  ['stationner / un stationnement', 'to park / parking lot', 'পার্ক করা / পার্কিং', 'France: se garer / un parking'],
  ['une tuque', 'winter hat', 'শীতের টুপি', 'France: un bonnet'],
  ['bienvenue', "you're welcome", 'স্বাগত (ধন্যবাদের উত্তরে)', 'France: de rien'],
  ['une blonde / un chum', 'girlfriend / boyfriend', 'প্রেমিকা / প্রেমিক', 'informal'],
  ['présentement', 'right now', 'এই মুহূর্তে', 'France: actuellement'],
  ['une job', 'a job', 'চাকরি', 'feminine in Quebec'],
  ["c'est correct", "it's fine / okay", 'ঠিক আছে', 'France: ça va / c\'est bon'],
  ['il fait frette', "it's freezing", 'প্রচণ্ড ঠান্ডা', 'informal for "il fait très froid"'],
  ['un breuvage', 'a drink', 'পানীয়', 'France: une boisson'],
];

export const FIT_LABEL: Record<Fit, string> = {
  same: 'Same as Bangla',
  close: 'Close to Bangla',
  new: 'New sound',
};
export const TYPE_LABEL: Record<SoundType, string> = {
  vowel: 'Vowels', nasal: 'Nasal vowels', glide: 'Glides', consonant: 'Consonants',
  rule: 'Spelling rules', quebec: 'Canadian French',
};
