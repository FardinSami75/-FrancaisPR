// Checks what you paste back from Claude before it touches your data.
// Every validator returns either a clean value or a list of human-readable problems.

export type Checked<T> = { ok: true; value: T } | { ok: false; errors: string[] };

/** Pull the JSON object out of a whole pasted Claude reply (code fences, chatter around it). */
export function extractJson(raw: string): unknown {
  const text = raw.replace(/[“”]/g, (c) => c).trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fence ? fence[1] : text;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No JSON found. Copy Claude\'s whole reply, including the code block.');
  try {
    return JSON.parse(body.slice(start, end + 1));
  } catch (e) {
    throw new Error(`The JSON is broken or cut off (${(e as Error).message}). If Claude's reply stopped mid-way, ask it to "continue" and paste the complete JSON.`);
  }
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

function mcqList(v: unknown, path: string, min: number, errors: string[], extra?: (o: Obj, p: string) => void) {
  if (!Array.isArray(v)) {
    errors.push(`"${path}" must be a list`);
    return [];
  }
  if (v.length < min) errors.push(`"${path}" needs at least ${min} items (got ${v.length})`);
  return v.map((it, i) => {
    const p = `${path}[${i + 1}]`;
    if (!isObj(it)) {
      errors.push(`${p} is not an object`);
      return null;
    }
    const q = str(it.q ?? it.question);
    const options = Array.isArray(it.options) ? it.options.map(str) : [];
    const answer = num(it.answer);
    if (!q) errors.push(`${p} has no question text`);
    if (options.length !== 4 || options.some((o) => !o)) errors.push(`${p} needs exactly 4 non-empty options`);
    if (!Number.isInteger(answer) || answer < 0 || answer > 3) errors.push(`${p}: "answer" must be a number 0-3 (the index of the correct option)`);
    extra?.(it, p);
    return { q, options, answer, why: str(it.why) };
  });
}

export interface LessonOut {
  objectives: string[];
  bridge: string;
  vocab: { fr: string; en: string; bn: string; ipa: string; bnPhon: string; emoji: string; exFr: string; exEn: string }[];
  grammar: { title: string; explanation: string; bnNote: string; examples: { fr: string; en: string }[] };
  dialogue: { title: string; lines: { who: string; fr: string; en: string }[] };
  exercises: { q: string; options: string[]; answer: number; why: string }[];
  checkpoint: { q: string; options: string[]; answer: number; why: string }[];
}

export function checkLesson(j: unknown): Checked<LessonOut> {
  const e: string[] = [];
  if (!isObj(j)) return { ok: false, errors: ['The reply is not a JSON object'] };
  const objectives = Array.isArray(j.objectives) ? j.objectives.map(str).filter(Boolean) : [];
  if (!objectives.length) e.push('"objectives" is missing or empty');
  const vocabRaw = Array.isArray(j.vocab) ? j.vocab : [];
  if (vocabRaw.length < 6) e.push(`"vocab" needs at least 6 words (got ${vocabRaw.length})`);
  const vocab = vocabRaw.filter(isObj).map((v) => ({
    fr: str(v.fr), en: str(v.en), bn: str(v.bn), ipa: str(v.ipa).replace(/^\/|\/$/g, ''), bnPhon: str(v.bnPhon),
    emoji: str(v.emoji), exFr: str(v.exFr), exEn: str(v.exEn),
  }));
  vocab.forEach((v, i) => { if (!v.fr || !v.en) e.push(`vocab[${i + 1}] needs "fr" and "en"`); });
  const g = isObj(j.grammar) ? j.grammar : null;
  if (!g || !str(g.title) || !str(g.explanation)) e.push('"grammar" needs "title" and "explanation"');
  const d = isObj(j.dialogue) ? j.dialogue : null;
  const lines = d && Array.isArray(d.lines) ? d.lines.filter(isObj).map((l) => ({ who: str(l.who), fr: str(l.fr), en: str(l.en) })) : [];
  if (lines.length < 2) e.push('"dialogue.lines" needs at least 2 lines');
  const exercises = mcqList(j.exercises, 'exercises', 3, e);
  const checkpoint = mcqList(j.checkpoint, 'checkpoint', 5, e);
  if (e.length) return { ok: false, errors: e };
  return {
    ok: true,
    value: {
      objectives, bridge: str(j.bridge), vocab,
      grammar: {
        title: str(g!.title), explanation: str(g!.explanation), bnNote: str(g!.bnNote),
        examples: Array.isArray(g!.examples) ? g!.examples.filter(isObj).map((x) => ({ fr: str(x.fr), en: str(x.en) })) : [],
      },
      dialogue: { title: str(d!.title), lines },
      exercises: exercises as LessonOut['exercises'],
      checkpoint: checkpoint as LessonOut['checkpoint'],
    },
  };
}

export interface ExamItem { level: number; passage: string; q: string; options: string[]; answer: number; why: string }

export function checkExamItems(j: unknown, min: number): Checked<ExamItem[]> {
  const e: string[] = [];
  if (!isObj(j)) return { ok: false, errors: ['The reply is not a JSON object'] };
  const levels: number[] = [];
  const passages: string[] = [];
  const items = mcqList(j.items, 'items', min, e, (o, p) => {
    const lv = num(o.level);
    if (!(lv >= 1 && lv <= 12)) e.push(`${p}: "level" must be an NCLC number`);
    if (!str(o.passage)) e.push(`${p} has no "passage"`);
    levels.push(lv);
    passages.push(str(o.passage));
  });
  if (e.length) return { ok: false, errors: e };
  return { ok: true, value: items.map((it, i) => ({ ...it!, level: Math.round(levels[i]), passage: passages[i] })) };
}

export interface GradeOut {
  nclc: number;
  criteria: Record<string, number>;
  summary: string;
  strengths: string[];
  corrections: { original: string; fix: string; rule: string }[];
  nextStep: string;
  bnTip: string;
  model: string;
  phrases: string[];
}

export function checkGrade(j: unknown, criteria: string[]): Checked<GradeOut> {
  const e: string[] = [];
  if (!isObj(j)) return { ok: false, errors: ['The reply is not a JSON object'] };
  const nclc = num(j.nclc);
  if (!(nclc >= 0 && nclc <= 12)) e.push('"nclc" must be a number from 1 to 10');
  const c = isObj(j.criteria) ? j.criteria : {};
  const crit: Record<string, number> = {};
  for (const k of criteria) {
    const v = num(c[k]);
    if (!(v >= 0 && v <= 5)) e.push(`"criteria.${k}" must be a number 0-5`);
    crit[k] = v;
  }
  if (!str(j.summary)) e.push('"summary" is missing');
  if (e.length) return { ok: false, errors: e };
  const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
  return {
    ok: true,
    value: {
      nclc: Math.round(nclc * 10) / 10,
      criteria: crit,
      summary: str(j.summary),
      strengths: list(j.strengths),
      corrections: Array.isArray(j.corrections)
        ? j.corrections.filter(isObj).map((x) => ({ original: str(x.original), fix: str(x.fix), rule: str(x.rule) })).filter((x) => x.fix)
        : [],
      nextStep: str(j.nextStep),
      bnTip: str(j.bnTip),
      model: str(j.model),
      phrases: list(j.phrases),
    },
  };
}

/** Parse + validate in one step, turning parse failures into the same error list shape. */
export function importReply<T>(raw: string, check: (j: unknown) => Checked<T>): Checked<T> {
  if (!raw.trim()) return { ok: false, errors: ['Nothing pasted yet'] };
  try {
    return check(extractJson(raw));
  } catch (err) {
    return { ok: false, errors: [(err as Error).message] };
  }
}
