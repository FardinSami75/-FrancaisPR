// TEF Canada and TCF Canada formats (from Le français des affaires / CCI Paris Île-de-France
// and France Éducation international, read 15 Nov 2026), plus practice prompts.

import type { Exam, Skill } from '@/lib/nclc';

export interface Section {
  skill: Skill;
  name: string;
  format: string;
  minutes: number;
}

export const EXAM_INFO: Record<Exam, { name: string; sections: Section[]; note: string }> = {
  TEF: {
    name: 'TEF Canada',
    note: 'Each skill is scored out of 699. For Express Entry you enter the "Équivalence ancien score" column from your results sheet.',
    sections: [
      { skill: 'listening', name: 'Compréhension orale', format: '40 multiple-choice questions', minutes: 40 },
      { skill: 'reading', name: 'Compréhension écrite', format: '40 multiple-choice questions', minutes: 60 },
      { skill: 'writing', name: 'Expression écrite', format: 'Section A: continue a news article (80+ words, 25 min). Section B: argue a point of view (200+ words, 35 min).', minutes: 60 },
      { skill: 'speaking', name: 'Expression orale', format: 'Section A: get information (5 min). Section B: argue to convince (10 min).', minutes: 15 },
    ],
  },
  TCF: {
    name: 'TCF Canada',
    note: 'Listening and reading are scored out of 699; writing and speaking out of 20. Questions get harder as the test goes on.',
    sections: [
      { skill: 'listening', name: 'Compréhension orale', format: '39 multiple-choice questions', minutes: 35 },
      { skill: 'reading', name: 'Compréhension écrite', format: '39 multiple-choice questions', minutes: 60 },
      { skill: 'writing', name: 'Expression écrite', format: 'Three tasks: a short message, an article or post, and a comparison of two viewpoints.', minutes: 60 },
      { skill: 'speaking', name: 'Expression orale', format: 'Three tasks with an examiner: guided interview, interaction, and expressing a point of view.', minutes: 12 },
    ],
  },
};

export interface WritingTask {
  id: string;
  exam: Exam;
  label: string;
  minutes: number;
  minWords: number;
  maxWords?: number;
  instructions: string; // English guidance
  prompts: string[]; // French prompts
}

export const WRITING_TASKS: WritingTask[] = [
  {
    id: 'tef-a', exam: 'TEF', label: 'Section A · Fait divers', minutes: 25, minWords: 80,
    instructions: 'You get the opening of a short news story. Write the rest of the article: what happened next, how it ended, and a reaction. Use past tenses.',
    prompts: [
      "Montréal — Hier matin, les passagers du métro de la ligne orange ont eu une grande surprise : un jeune renard est monté dans une voiture à la station Berri-UQAM…",
      "Calgary — Un livreur de pizza a retrouvé, lundi soir, un portefeuille contenant 3 000 $ sur le trottoir d'un quartier résidentiel. Au lieu de le garder, il a décidé de…",
      "Québec — Une panne d'électricité a plongé tout un quartier dans le noir samedi soir, en plein milieu d'un mariage qui réunissait deux cents invités…",
      "Ottawa — Une élève de 12 ans a surpris ses enseignants la semaine dernière en présentant une invention qu'elle avait construite seule dans son garage…",
    ],
  },
  {
    id: 'tef-b', exam: 'TEF', label: 'Section B · Lettre argumentée', minutes: 35, minWords: 200,
    instructions: 'You read a statement in a newspaper. Write a letter to the editor giving your point of view with at least three arguments and examples.',
    prompts: [
      "« Le télétravail devrait devenir obligatoire deux jours par semaine pour tous les employés de bureau. » Écrivez au journal pour donner votre opinion.",
      "« Les téléphones cellulaires devraient être interdits dans toutes les écoles, y compris pendant les pauses. » Écrivez au journal pour donner votre opinion.",
      "« Les nouveaux arrivants devraient s'installer dans les petites villes plutôt que dans les grandes métropoles. » Écrivez au journal pour donner votre opinion.",
      "« Le transport en commun devrait être gratuit pour tout le monde. » Écrivez au journal pour donner votre opinion.",
    ],
  },
  {
    id: 'tcf-1', exam: 'TCF', label: 'Tâche 1 · Message', minutes: 10, minWords: 60, maxWords: 120,
    instructions: 'Write a short message to describe, tell or explain something to one or more people.',
    prompts: [
      "Vous venez d'emménager dans un nouvel appartement. Écrivez un message à un ami pour le décrire et l'inviter à venir le voir.",
      "Vous ne pouvez pas aller à votre cours de français samedi. Écrivez un courriel à votre professeur pour expliquer pourquoi et demander le travail à faire.",
      "Vous vendez votre vélo. Rédigez une petite annonce pour un site Internet : description, état, prix, comment vous joindre.",
    ],
  },
  {
    id: 'tcf-2', exam: 'TCF', label: 'Tâche 2 · Article ou récit', minutes: 20, minWords: 120, maxWords: 150,
    instructions: 'Write an article, letter or post for several readers: report an experience and give your comments or opinion.',
    prompts: [
      "Vous avez participé à un festival d'hiver au Canada. Racontez cette expérience sur votre blogue et dites ce que vous en avez pensé.",
      "Vous avez commencé un nouvel emploi le mois dernier. Écrivez un article pour le journal de votre association : racontez vos premières semaines et donnez des conseils.",
      "Vous avez suivi un cours en ligne pendant trois mois. Racontez votre expérience sur un forum et dites si vous le recommandez.",
    ],
  },
  {
    id: 'tcf-3', exam: 'TCF', label: 'Tâche 3 · Deux points de vue', minutes: 30, minWords: 120, maxWords: 180,
    instructions: 'Two short texts give opposing views. Part 1 (40–60 words): summarize both views in your own words. Part 2 (80–120 words): give your own position.',
    prompts: [
      "Document 1 : « Les voitures électriques sont la solution : elles ne polluent pas en ville et coûtent moins cher à utiliser. »\nDocument 2 : « Fabriquer les batteries pollue beaucoup, et ces voitures restent trop chères pour la plupart des familles. Il vaut mieux investir dans l'autobus et le train. »",
      "Document 1 : « Les réseaux sociaux rapprochent les gens : grâce à eux, je parle chaque jour avec ma famille à l'étranger. »\nDocument 2 : « On passe des heures devant un écran et on ne parle plus à ses voisins. Les réseaux sociaux nous isolent. »",
      "Document 1 : « Faire des études universitaires longues est le meilleur moyen de trouver un bon emploi. »\nDocument 2 : « Les métiers manuels manquent de travailleurs et paient bien. Une formation courte et pratique est souvent plus utile. »",
    ],
  },
];

export interface Roleplay {
  id: string;
  title: string;
  exam: Exam | 'Daily';
  level: string;
  minutes: number;
  setup: string; // shown to the learner (English)
  goal: string; // what the learner must do
  aiRole: string; // instructions for the model
  opening: string; // model's first line (French)
}

export const ROLEPLAYS: Roleplay[] = [
  { id: 'cafe', title: 'Au café', exam: 'Daily', level: 'NCLC 2–3', minutes: 4,
    setup: 'You walk into a café in Montréal.', goal: 'Order a drink and something to eat, ask the price, pay.',
    aiRole: 'a friendly barista in a Montréal café. Speak simply and slowly.', opening: 'Bonjour ! Qu\'est-ce que je peux vous servir aujourd\'hui ?' },
  { id: 'directions', title: 'Demander son chemin', exam: 'Daily', level: 'NCLC 3–4', minutes: 4,
    setup: 'You are lost near a metro station.', goal: 'Ask how to get to the public library and confirm you understood.',
    aiRole: 'a helpful passer-by near a metro station in Québec City.', opening: 'Bonjour ! Vous avez l\'air perdu. Je peux vous aider ?' },
  { id: 'clinic', title: 'Prendre rendez-vous', exam: 'Daily', level: 'NCLC 4–5', minutes: 5,
    setup: 'You phone a medical clinic.', goal: 'Book an appointment, explain the reason briefly, and agree on a date and time.',
    aiRole: 'the receptionist of a medical clinic in Ottawa. Ask for name, reason, availability, and health card.', opening: 'Clinique médicale du Centre, bonjour ! Comment puis-je vous aider ?' },
  { id: 'landlord', title: 'Un problème au logement', exam: 'Daily', level: 'NCLC 5–6', minutes: 6,
    setup: 'The heating in your apartment has been broken for three days in January.', goal: 'Explain the problem to your landlord, insist politely, and get a firm repair date.',
    aiRole: 'a busy landlord who first tries to delay the repair, then agrees if the tenant is clear and firm.', opening: 'Oui, allô ? C\'est à quel sujet ?' },
  { id: 'interview', title: "Entrevue d'embauche", exam: 'Daily', level: 'NCLC 6–7', minutes: 8,
    setup: 'You are interviewing for a junior position in your field at a company in Montréal.', goal: 'Present yourself, describe your experience and strengths, and ask two questions.',
    aiRole: 'a professional but warm hiring manager. Ask about background, a challenge they overcame, and why they want to work in French.', opening: 'Bonjour et bienvenue. Merci d\'être venu. Pour commencer, pouvez-vous vous présenter en quelques mots ?' },
  { id: 'tef-a-gym', title: 'TEF A · Annonce : centre sportif', exam: 'TEF', level: 'NCLC 5–7', minutes: 5,
    setup: 'You saw this ad: « Centre sportif Énergie — abonnements dès 29 $ par mois. Cours de groupe, piscine, entraîneurs. Appelez-nous ! » You call for details.',
    goal: 'Ask at least ten varied questions (hours, prices, contract, classes, location, trial, cancellation…). You lead the call.',
    aiRole: 'an employee of the gym answering the phone. Only answer what is asked, briefly, so the candidate must keep asking questions. Do not volunteer information.', opening: 'Centre sportif Énergie, bonjour !' },
  { id: 'tef-a-course', title: 'TEF A · Annonce : cours de cuisine', exam: 'TEF', level: 'NCLC 5–7', minutes: 5,
    setup: 'You saw this ad: « Ateliers de cuisine québécoise — samedis matin, petits groupes, tous niveaux. Inscriptions ouvertes. » You call for details.',
    goal: 'Ask at least ten varied questions. Use formal "vous".',
    aiRole: 'the organizer of the cooking workshops answering the phone. Answer only what is asked, briefly. Do not volunteer information.', opening: 'Les Ateliers gourmands, bonjour !' },
  { id: 'tef-b-volunteer', title: 'TEF B · Convaincre un ami : bénévolat', exam: 'TEF', level: 'NCLC 6–8', minutes: 10,
    setup: 'You read about a volunteer program: « Devenez bénévole dans un centre communautaire : 3 heures par semaine, formation offerte. » You want your friend to join with you.',
    goal: 'Present the program, then convince your friend. Answer each objection with a new argument. Use informal "tu".',
    aiRole: 'a close friend who is reluctant. Raise objections one at a time (no time, tired after work, not useful, shy with strangers) and only give in after several good arguments.', opening: 'Salut ! Tu voulais me parler de quelque chose ?' },
  { id: 'tef-b-carpool', title: 'TEF B · Convaincre un ami : covoiturage', exam: 'TEF', level: 'NCLC 6–8', minutes: 10,
    setup: 'You saw an ad for a carpooling app: « Partagez vos trajets, économisez jusqu\'à 200 $ par mois. » You want your friend, who drives alone every day, to try it.',
    goal: 'Present the app and convince your friend despite objections.',
    aiRole: 'a friend who loves driving alone. Objections: wants freedom, does not trust strangers, schedule changes often, likes own music.', opening: 'Allô ! Ça va ? Qu\'est-ce qui se passe ?' },
  { id: 'tcf-1', title: 'TCF Tâche 1 · Entretien dirigé', exam: 'TCF', level: 'NCLC 4–6', minutes: 2,
    setup: 'The examiner asks about you: your life, work or studies, interests, plans.', goal: 'Answer with full, developed sentences. No preparation time.',
    aiRole: 'a TCF examiner conducting the guided interview. Ask 4–5 personal questions, one at a time, moving from simple to more open.', opening: 'Bonjour. Pour commencer, pouvez-vous vous présenter ?' },
  { id: 'tcf-2', title: 'TCF Tâche 2 · Interaction', exam: 'TCF', level: 'NCLC 5–7', minutes: 4,
    setup: 'You want to rent a room in a shared apartment. The examiner plays the current tenant.', goal: 'Ask questions to get all the information you need (rent, rules, roommates, neighbourhood, move-in date).',
    aiRole: 'the current tenant of a shared apartment in Montréal. Answer naturally but briefly; let the candidate lead with questions.', opening: 'Bonjour ! Vous venez pour la chambre, c\'est ça ?' },
  { id: 'tcf-3', title: 'TCF Tâche 3 · Point de vue', exam: 'TCF', level: 'NCLC 6–8', minutes: 4,
    setup: 'Question: « Pensez-vous qu\'il soit nécessaire de parler plusieurs langues pour réussir sa vie professionnelle ? »', goal: 'Give a structured opinion: position, two or three arguments with examples, conclusion.',
    aiRole: 'a TCF examiner. Listen, then ask one or two follow-up questions that challenge the candidate\'s position.', opening: 'Voici la question : pensez-vous qu\'il soit nécessaire de parler plusieurs langues pour réussir sa vie professionnelle ? Je vous écoute.' },
];
