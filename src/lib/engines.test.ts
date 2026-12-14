import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frenchCrs } from './crs.ts';
import { estimateNclc, readiness, scoreBand, scoreToNclc, skillLevels, TCF, TEF_ANCIEN, TEF_699 } from './nclc.ts';
import { checkpointOutcome, computePace } from './pace.ts';
import { cardMode, NEW_CARD, schedule } from './srs.ts';

test('CRS: NCLC 7 French + CLB 9 English, single = 12 + 50', () => {
  const r = frenchCrs({ french: [7, 7, 7, 7], english: [9, 9, 9, 9], hasSpouse: false });
  assert.deepEqual([r.secondLanguage, r.bonus, r.total, r.categoryEligible], [12, 50, 62, true]);
  assert.equal(r.firstLanguage, 124);
});
test('CRS: one French skill at 6 loses the bonus', () => {
  const r = frenchCrs({ french: [7, 7, 6, 7], english: [9, 9, 9, 9], hasSpouse: false });
  assert.deepEqual([r.secondLanguage, r.bonus, r.categoryEligible], [10, 0, false]);
});
test('CRS: weak English gives 25, spouse caps second language at 22', () => {
  assert.equal(frenchCrs({ french: [7, 7, 7, 7], english: [4, 5, 5, 5], hasSpouse: false }).bonus, 25);
  assert.equal(frenchCrs({ french: [9, 9, 9, 9], english: [9, 9, 9, 9], hasSpouse: true }).secondLanguage, 22);
  assert.equal(frenchCrs({ french: [9, 9, 9, 9], english: [9, 9, 9, 9], hasSpouse: false }).secondLanguage, 24);
});
test('NCLC tables: level 7 thresholds', () => {
  assert.equal(scoreToNclc(TCF, 'listening', 458), 7);
  assert.equal(scoreToNclc(TCF, 'listening', 457), 6);
  assert.equal(scoreToNclc(TCF, 'writing', 10), 7);
  assert.equal(scoreToNclc(TEF_ANCIEN, 'reading', 207), 7);
  assert.equal(scoreToNclc(TEF_699, 'speaking', 455), 6);
  assert.equal(scoreBand('TCF', 'reading', 7.4), '453–498');
});
test('ability estimate rises with harder correct answers', () => {
  const mk = (cut: number) => [3, 4, 5, 6, 7, 8, 9, 10].flatMap((l) => [0, 1].map(() => ({ level: l, correct: l <= cut })));
  const lo = estimateNclc(mk(4)), mid = estimateNclc(mk(7)), hi = estimateNclc(mk(10));
  assert.ok(lo < mid && mid < hi, `${lo} ${mid} ${hi}`);
  assert.ok(mid > 6 && mid < 9, `${mid}`);
});
test('readiness is held back by the weakest skill', () => {
  const lv = skillLevels([
    { skill: 'reading', nclc: 8, created_at: '2026-01-02' },
    { skill: 'listening', nclc: 7, created_at: '2026-01-02' },
    { skill: 'writing', nclc: 7, created_at: '2026-01-02' },
    { skill: 'speaking', nclc: 3.5, created_at: '2026-01-02' },
  ]);
  assert.equal(lv.reading, 8);
  assert.ok(readiness(lv) < 80);
  assert.equal(readiness({ reading: 7, listening: 7, writing: 7, speaking: 7 }), 100);
});
test('SRS: intervals grow, lapses reset, mature cards flip to production', () => {
  let s = { ...NEW_CARD };
  const a = schedule(s, 2); assert.equal(a.interval_days, 1);
  const b = schedule(a, 2); assert.equal(b.interval_days, 3);
  const c = schedule(b, 2); assert.ok(c.interval_days >= 7);
  assert.equal(cardMode(a), 'recognition'); assert.equal(cardMode(b), 'production');
  const d = schedule(c, 0); assert.deepEqual([d.reps, d.interval_days, d.lapses], [0, 0, 1]);
  assert.ok(d.ease < c.ease);
});
test('pace: faster learners finish early, slower ones later', () => {
  const start = new Date('2026-01-01'), target = new Date('2027-01-01'), now = new Date('2026-04-02');
  assert.equal(computePace(start, target, 20, now).status, 'ahead');
  assert.equal(computePace(start, target, 13, now).status, 'on-track');
  assert.equal(computePace(start, target, 6, now).status, 'behind');
  assert.equal(checkpointOutcome(0.85, false), 'complete');
  assert.equal(checkpointOutcome(0.85, true), 'retry');
  assert.equal(checkpointOutcome(0.4, false), 'reinforce');
});

// ---------- Claude bridge: parsing and checking pasted replies ----------
import { checkExamItems, checkGrade, checkLesson, extractJson, importReply } from './validate.ts';
import { examItemsPrompt, fixRequest, gradeWritingPrompt, lessonPrompt, roleplayPrompt } from './prompts.ts';

const mcq = (q: string) => ({ q, options: ['a', 'b', 'c', 'd'], answer: 2, why: 'because' });
const goodLesson = {
  objectives: ['Dire bonjour'], bridge: 'x',
  vocab: Array.from({ length: 8 }, (_, i) => ({ fr: `mot${i}`, en: `word${i}`, bn: 'শব্দ', ipa: '/mo/', bnPhon: 'মো', emoji: '🙂', exFr: 'Un mot.', exEn: 'A word.' })),
  grammar: { title: 'être', explanation: 'je suis…', bnNote: 'বাংলা', examples: [{ fr: 'Je suis', en: 'I am' }] },
  dialogue: { title: 'Café', lines: [{ who: 'A', fr: 'Bonjour', en: 'Hello' }, { who: 'B', fr: 'Salut', en: 'Hi' }] },
  exercises: Array.from({ length: 6 }, (_, i) => mcq(`ex ${i}`)),
  checkpoint: Array.from({ length: 10 }, (_, i) => mcq(`cp ${i}`)),
};

test('bridge: pulls JSON out of a full Claude reply with chatter and a code fence', () => {
  const reply = `Voici ta leçon !\n\n\`\`\`json\n${JSON.stringify(goodLesson, null, 2)}\n\`\`\`\n\nBonne chance 🍁`;
  const r = importReply(reply, checkLesson);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.value.vocab.length, 8);
    assert.equal(r.value.vocab[0].ipa, 'mo'); // slashes stripped
  }
});
test('bridge: cut-off reply gives a helpful error', () => {
  const r = importReply('```json\n{"objectives": ["a"], "vocab": [', checkLesson);
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.errors[0], /cut off|No JSON/);
  assert.throws(() => extractJson('sorry, I cannot'), /No JSON/);
});
test('bridge: bad lesson lists every problem', () => {
  const bad = { ...goodLesson, checkpoint: [{ q: 'x', options: ['a', 'b'], answer: 7 }], vocab: [] };
  const r = checkLesson(bad);
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.some((e) => e.includes('vocab')));
    assert.ok(r.errors.some((e) => e.includes('checkpoint[1]') && e.includes('4')));
    assert.ok(r.errors.some((e) => e.includes('0-3')));
    assert.match(fixRequest(r.errors), /corrected JSON/);
  }
});
test('bridge: exam items and grades', () => {
  const items = { items: Array.from({ length: 8 }, (_, i) => ({ level: 3 + i, passage: 'Texte', question: 'Quoi ?', options: ['a', 'b', 'c', 'd'], answer: '1', why: 'w' })) };
  const r = checkExamItems(items, 6);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual([r.value[0].answer, r.value[7].level, r.value[0].q], [1, 10, 'Quoi ?']);
  assert.equal(checkExamItems({ items: items.items.slice(0, 3) }, 6).ok, false);
  const g = checkGrade({ nclc: 6.4, criteria: { task: 4, coherence: 3, vocabulary: 3, grammar: 2.5 }, summary: 's', strengths: ['x'], corrections: [] }, ['task', 'coherence', 'vocabulary', 'grammar']);
  assert.ok(g.ok);
  if (g.ok) assert.deepEqual([g.value.nclc, g.value.bnTip, g.value.phrases.length], [6.4, '', 0]);
  const bad = checkGrade({ nclc: 'high', criteria: { task: 9 } }, ['task', 'interaction']);
  assert.equal(bad.ok, false);
});
test('prompts are self-contained and ask for JSON only', () => {
  const unit = { n: 5, phase: 1, title: 'T', theme: 'th', grammar: 'g', canDo: 'c', vocab: 'v' };
  for (const p of [
    lessonPrompt(unit, 3.3, 'weak point'),
    examItemsPrompt('TCF', 'listening', 8, [3, 4, 5, 6, 7, 7, 8, 9]),
    gradeWritingPrompt({ exam: 'TEF', label: 'A', instructions: 'i', prompt: 'p', minWords: 80, wordCount: 90, minutes: 25, minutesUsed: 20, text: 'Mon texte' }),
  ]) {
    assert.match(p, /```json/);
    assert.match(p, /Bangla/);
  }
  assert.match(lessonPrompt(unit, 3.3, 'weak point'), /weak point/);
  const rp = roleplayPrompt({ title: 'Café', exam: 'TEF', level: 'NCLC 2', minutes: 4, setup: 's', goal: 'g', aiRole: 'barista', opening: 'Bonjour !' });
  assert.match(rp, /FIN/);
  assert.match(rp, /« Bonjour ! »/);
});
