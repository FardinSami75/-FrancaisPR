// 52-unit plan from zero to NCLC 7+. A unit is about one week at the target pace,
// but units close on mastery (checkpoint score), so the calendar flexes with the learner.

export interface Phase {
  id: 1 | 2 | 3 | 4;
  title: string;
  months: string;
  range: [number, number];
  nclc: string;
  method: string;
}

export const PHASES: Phase[] = [
  { id: 1, title: 'Sounds and cognates', months: 'Months 1–3', range: [1, 12], nclc: 'NCLC 1 → 4',
    method: 'Build a large vocabulary fast from English look-alikes, and fix pronunciation early using Bangla sounds you already have.' },
  { id: 2, title: 'Cognitive grammar', months: 'Months 4–6', range: [13, 26], nclc: 'NCLC 4 → 5',
    method: 'Learn each structure as a way of viewing a situation (closed event vs open scene, real vs imagined), not as a table to memorize.' },
  { id: 3, title: 'Canadian French comprehension', months: 'Months 7–9', range: [27, 40], nclc: 'NCLC 5 → 7',
    method: 'Train the ear on Quebec and Franco-Canadian speech at natural speed: news, announcements, workplace and service conversations.' },
  { id: 4, title: 'Exam mastery', months: 'Months 10–12', range: [41, 52], nclc: 'NCLC 7+',
    method: 'TEF Canada and TCF Canada task types under time pressure, with rubric-based feedback on writing and speaking.' },
];

export interface Unit {
  n: number;
  phase: 1 | 2 | 3 | 4;
  title: string;
  theme: string;
  grammar: string;
  canDo: string;
  vocab: string;
}

type Row = [title: string, theme: string, grammar: string, canDo: string, vocab: string];

const ROWS: Row[] = [
  // ---- Phase 1 ----
  ['Bonjour, Canada', 'Greetings and introductions', 'être; subject pronouns; tu vs vous', 'Greet someone politely and introduce yourself', 'greetings, politeness, -tion cognates'],
  ['Qui êtes-vous ?', 'Nationality, occupation, studies', 'avoir; articles un/une/le/la; noun gender', 'Say where you are from, what you do and what you study', 'countries, jobs, -té cognates'],
  ['Ma ville', 'Places in town, numbers 0–69', 'il y a; prepositions of place; ne…pas', 'Describe your neighbourhood and say what is and is not there', 'places, numbers, -ment cognates'],
  ['Le quotidien', 'Daily routine, clock time, days', 'present tense of -er verbs', 'Describe a typical day and tell the time', 'routine verbs, time, -able/-ible cognates'],
  ['La famille et les gens', 'Family and describing people', 'possessive adjectives; adjective agreement', 'Describe family members and their personalities', 'family, descriptions, -eux cognates'],
  ['Manger et magasiner', 'Food, shopping, prices, numbers 70–1000', 'partitive du/de la/des; quantities', 'Order food and buy things, ask prices', 'food, shops, -ique cognates'],
  ['Se déplacer', 'Transport and directions', 'aller, venir; au/du contractions; imperative', 'Ask for and give directions; buy a transit ticket', 'transport, directions, -aire cognates'],
  ['Le travail et les études', 'Jobs, workplace, school', 'faire, pouvoir, vouloir, devoir', 'Talk about your job, schedule and obligations', 'work, study, -eur cognates'],
  ['Le logement', 'Housing and renting', 'questions: est-ce que, inversion, question words', 'Ask questions about an apartment listing', 'housing, furniture, -ance/-ence cognates'],
  ['Le temps libre', 'Hobbies, weather, seasons', 'futur proche; -ir and -re verbs', 'Make plans for the weekend and talk about weather', 'leisure, weather, cognate verbs'],
  ['La santé et les services', 'Appointments, body, bank, pharmacy', 'reflexive verbs', 'Book an appointment and describe a simple problem', 'health, services, faux amis'],
  ['Bilan 1', 'Consolidation and first mini mock', 'review; first look at the passé composé', 'Hold a 3-minute basic conversation about yourself', 'review of units 1–11'],
  // ---- Phase 2 ----
  ['Raconter hier', 'Telling what happened', 'passé composé with avoir: the event as a closed box', 'Tell what you did yesterday', 'past time markers, common past participles'],
  ['Aller et revenir', 'Movement and change', 'passé composé with être; agreement', 'Narrate a trip from start to finish', 'movement verbs, travel'],
  ["C'était comment ?", 'Background, habits, descriptions in the past', 'imparfait: the open scene', 'Describe your childhood and how things used to be', 'childhood, habits, frequency'],
  ['Événement ou décor ?', 'Storytelling', 'passé composé vs imparfait: foreground vs background', 'Tell a short story with setting and events', 'narrative connectors'],
  ['Éviter la répétition', 'Referring to known people and things', 'object pronouns le, la, les, lui, leur', 'Answer questions without repeating the noun', 'communication verbs'],
  ['Y et en', 'Places and quantities', 'pronouns y and en', 'Talk about amounts and places already mentioned', 'quantities, containers'],
  ['Comparer et choisir', 'Comparing options', 'comparatives and superlatives', 'Compare two apartments, jobs or cities and justify a choice', 'adjectives of evaluation'],
  ['Demain et après', 'Plans and predictions', 'futur simple; si + présent, futur', 'Describe your plans for the next five years', 'career, projects'],
  ["Poliment, s'il vous plaît", 'Requests and hypotheticals', 'conditionnel présent: distance = politeness; si + imparfait', 'Make polite requests and talk about what you would do', 'service encounters'],
  ['Relier les idées', 'Building longer sentences', 'relative pronouns qui, que, où, dont', 'Define and describe using relative clauses', 'definitions, descriptions'],
  ['Il faut que…', 'Necessity and will', 'subjonctif présent (1): the not-yet-real', 'Say what must happen and what you want others to do', 'obligation, instructions'],
  ['Sentiments et doutes', 'Emotion and doubt', 'subjonctif (2) vs indicatif', 'React to news with feeling and express doubt', 'emotions, opinions'],
  ['Rapporter des paroles', 'Reporting what people said', 'discours indirect; plus-que-parfait', 'Report a conversation or a message accurately', 'reporting verbs'],
  ['Bilan 2', 'Consolidation and NCLC 5 mock', 'logical connectors: donc, pourtant, puisque, cependant', 'Give and justify an opinion in a short paragraph', 'review of units 13–25'],
  // ---- Phase 3 ----
  ["L'oreille québécoise 1", 'Sounds of Quebec French', 'affrication, lax vowels, diphthongs', 'Follow slow, clear Quebec speech on familiar topics', 'everyday Quebec vocabulary'],
  ["L'oreille québécoise 2", 'Informal spoken Canadian French', 'chu, tsé, pis; -tu questions; register', 'Understand casual conversation between friends', 'informal expressions'],
  ['Les nouvelles', 'Radio news bulletins', 'passive voice; numbers and dates by ear', 'Catch the main facts of a short news item', 'news, politics, economy'],
  ['Messages et annonces', 'Voicemails and public announcements', 'TEF and TCF listening formats', 'Extract key details from a voicemail or announcement', 'transport, events, services'],
  ['Au travail au Canada', 'Workplace conversations and meetings', 'gérondif; formal register', 'Follow a team meeting and take part briefly', 'workplace, HR'],
  ['Services publics', 'Government services, health card, taxes', 'nominalisation; administrative style', 'Understand official instructions and forms', 'administration'],
  ['Se loger et négocier', 'Tenant and landlord issues', 'cause and consequence connectors', 'Complain politely and negotiate a solution', 'housing problems, contracts'],
  ['Santé et bien-être', 'Clinic and pharmacy conversations', 'advice with the conditional; hypothesis', 'Describe symptoms and understand advice', 'health, lifestyle'],
  ['Éducation et carrière', 'Interviews and career paths', 'conditionnel passé: regret and reproach', 'Present your experience in a job interview', 'education, skills'],
  ['Environnement et société', 'Opinion pieces and debates', 'concession: bien que, même si, quoique', 'Summarize an opinion article and react to it', 'environment, social issues'],
  ['Technologie et médias', 'Arguing a position', 'nuanced agreement and disagreement', 'Take part in a debate and counter an argument', 'technology, media'],
  ['Culture francophone', 'Francophone communities across Canada', 'long-form listening strategies', 'Follow a long interview with different accents', 'culture, identity, history'],
  ['Lire vite et bien', 'Reading strategies', 'skimming, inference, text logic', 'Answer detail and inference questions under time pressure', 'text organization words'],
  ['Bilan 3', 'Full listening and reading mock', 'error analysis', 'Score at NCLC 6–7 on listening and reading sets', 'review of units 27–39'],
  // ---- Phase 4 ----
  ['Expression écrite 1', 'TEF Section A (continue a news article); TCF Task 1 (short message)', 'narrative past tenses in writing', 'Write 80–120 words clearly and on topic in 25 minutes', 'news story vocabulary'],
  ['Expression écrite 2', 'TEF Section B (argued letter); TCF Task 2 (article or blog post)', 'argument structure; formal letter conventions', 'Write 200 words defending a point of view', 'argument connectors'],
  ['Expression écrite 3', 'TCF Task 3 (compare two viewpoints, give yours)', 'synthesis and reformulation', 'Summarize two positions and argue your own', 'reformulation verbs'],
  ['Expression orale 1', 'TEF Section A: getting information', 'fast, varied question forms', 'Ask ten or more relevant questions in five minutes', 'ads, services, offers'],
  ['Expression orale 2', 'TEF Section B: convincing a friend', 'persuasion and counter-argument', 'Present, argue and answer objections for ten minutes', 'persuasion phrases'],
  ['Expression orale 3', 'TCF speaking tasks 1–3', 'structured monologue', 'Hold an interview, an interaction and a two-minute opinion', 'opinion and example phrases'],
  ['Précision grammaticale', 'Error clinic', 'agreement, prepositions, tense choice', 'Self-correct your most frequent errors', 'your personal error log'],
  ['Richesse lexicale', 'Range and precision of vocabulary', 'synonyms, collocations, avoiding anglicisms', 'Replace basic words with precise ones', 'collocations, idioms'],
  ['Compréhension orale avancée', 'Fast speech and implied meaning', 'distractor patterns in multiple-choice items', 'Handle the hardest third of the listening test', 'abstract topics'],
  ['Compréhension écrite avancée', 'Abstract and specialized texts', 'time management', 'Finish the reading test with time to check', 'academic and press vocabulary'],
  ['Examens blancs', 'Two full timed mock exams', 'error log analysis', 'Reach NCLC 7 in all four skills on mocks', 'all topics'],
  ['Dernière ligne droite', 'Test-day strategy and final check', 'weak-skill sprint', 'Walk into the test with a plan for each section', 'all topics'],
];

export const UNITS: Unit[] = ROWS.map(([title, theme, grammar, canDo, vocab], i) => {
  const n = i + 1;
  const phase = PHASES.find((p) => n >= p.range[0] && n <= p.range[1])!.id;
  return { n, phase, title, theme, grammar, canDo, vocab };
});

export const getUnit = (n: number) => UNITS[n - 1];
export const phaseOf = (n: number) => PHASES.find((p) => n >= p.range[0] && n <= p.range[1])!;

/** NCLC level the learner should be near when a unit is finished. */
export function expectedNclc(unit: number): number {
  const pts: [number, number][] = [[0, 0], [12, 4], [26, 5], [40, 7], [52, 7.5]];
  for (let i = 1; i < pts.length; i++) {
    const [u0, l0] = pts[i - 1], [u1, l1] = pts[i];
    if (unit <= u1) return Math.round((l0 + ((unit - u0) / (u1 - u0)) * (l1 - l0)) * 10) / 10;
  }
  return 7.5;
}
