// NCLC conversion tables, from IRCC's language test equivalency charts
// (canada.ca, read 15 Nov 2026). Re-check before booking a test: IRCC updates these.

export type Skill = 'reading' | 'writing' | 'listening' | 'speaking';
export const SKILLS: Skill[] = ['listening', 'reading', 'writing', 'speaking'];
export const SKILL_FR: Record<Skill, string> = {
  listening: 'Compréhension orale',
  reading: 'Compréhension écrite',
  writing: 'Expression écrite',
  speaking: 'Expression orale',
};

type Row = Record<Skill, [number, number]>;
type Table = Record<number, Row>;

/** TEF Canada, tests taken after 10 Dec 2023 — the "Score / 699" on the results sheet. */
export const TEF_699: Table = {
  10: { reading: [546, 699], writing: [558, 699], listening: [546, 699], speaking: [556, 699] },
  9: { reading: [503, 545], writing: [512, 557], listening: [503, 545], speaking: [518, 555] },
  8: { reading: [462, 502], writing: [472, 511], listening: [462, 502], speaking: [494, 517] },
  7: { reading: [434, 461], writing: [428, 471], listening: [434, 461], speaking: [456, 493] },
  6: { reading: [393, 433], writing: [379, 427], listening: [393, 433], speaking: [422, 455] },
  5: { reading: [352, 392], writing: [330, 378], listening: [352, 392], speaking: [387, 421] },
  4: { reading: [306, 351], writing: [268, 329], listening: [306, 351], speaking: [328, 386] },
};

/** TEF Canada "Équivalence ancien score" — the column Express Entry profiles must use. */
export const TEF_ANCIEN: Table = {
  10: { reading: [263, 300], writing: [393, 450], listening: [316, 360], speaking: [393, 450] },
  9: { reading: [248, 262], writing: [371, 392], listening: [298, 315], speaking: [371, 392] },
  8: { reading: [233, 247], writing: [349, 370], listening: [280, 297], speaking: [349, 370] },
  7: { reading: [207, 232], writing: [310, 348], listening: [249, 279], speaking: [310, 348] },
  6: { reading: [181, 206], writing: [271, 309], listening: [217, 248], speaking: [271, 309] },
  5: { reading: [151, 180], writing: [226, 270], listening: [181, 216], speaking: [226, 270] },
  4: { reading: [121, 150], writing: [181, 225], listening: [145, 180], speaking: [181, 225] },
};

/** TCF Canada: reading/listening out of 699, writing/speaking out of 20. */
export const TCF: Table = {
  10: { reading: [549, 699], writing: [16, 20], listening: [549, 699], speaking: [16, 20] },
  9: { reading: [524, 548], writing: [14, 15], listening: [523, 548], speaking: [14, 15] },
  8: { reading: [499, 523], writing: [12, 13], listening: [503, 522], speaking: [12, 13] },
  7: { reading: [453, 498], writing: [10, 11], listening: [458, 502], speaking: [10, 11] },
  6: { reading: [406, 452], writing: [7, 9], listening: [398, 457], speaking: [7, 9] },
  5: { reading: [375, 405], writing: [6, 6], listening: [369, 397], speaking: [6, 6] },
  4: { reading: [342, 374], writing: [4, 5], listening: [331, 368], speaking: [4, 5] },
};

export type Exam = 'TEF' | 'TCF';

/** Score band on the real test that corresponds to an NCLC level. */
export function scoreBand(exam: Exam, skill: Skill, nclc: number): string {
  const lvl = Math.max(4, Math.min(10, Math.floor(nclc)));
  if (nclc < 4) return exam === 'TEF' ? `below ${TEF_699[4][skill][0]}` : `below ${TCF[4][skill][0]}`;
  const [lo, hi] = (exam === 'TEF' ? TEF_699 : TCF)[lvl][skill];
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}

/** Real test score -> NCLC level (0 when below NCLC 4). */
export function scoreToNclc(table: Table, skill: Skill, score: number): number {
  for (let l = 10; l >= 4; l--) if (score >= table[l][skill][0]) return l;
  return 0;
}

// ---------- Ability estimation for multiple-choice practice sets ----------

export interface ItemResult {
  level: number; // NCLC difficulty the item was written at (3..10)
  correct: boolean;
}

/**
 * Maximum-likelihood ability estimate on the NCLC scale. Each item is modelled
 * with a logistic curve centred on its level, with a 25% floor for guessing on
 * 4-option questions. Returns a value between 2 and 11.
 */
export function estimateNclc(items: ItemResult[]): number {
  if (!items.length) return 0;
  const p = (theta: number, level: number) => 0.25 + 0.75 / (1 + Math.exp(-1.3 * (theta - level)));
  let best = 2;
  let bestLL = -Infinity;
  for (let t = 2; t <= 11.001; t += 0.1) {
    // weak prior centred on the middle of the scale keeps tiny sets from hitting the rails
    let ll = -((t - 6) ** 2) / 50;
    for (const it of items) {
      const q = p(t, it.level);
      ll += Math.log(it.correct ? q : 1 - q);
    }
    if (ll > bestLL) {
      bestLL = ll;
      best = t;
    }
  }
  return Math.round(best * 10) / 10;
}

export interface Attempt {
  skill: Skill;
  nclc: number;
  created_at: string;
}

/** Recency-weighted level per skill (latest attempt counts most). null = no data yet. */
export function skillLevels(attempts: Attempt[]): Record<Skill, number | null> {
  const out = { reading: null, writing: null, listening: null, speaking: null } as Record<Skill, number | null>;
  for (const skill of SKILLS) {
    const rows = attempts
      .filter((a) => a.skill === skill)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 6);
    if (!rows.length) continue;
    let w = 1, sum = 0, tot = 0;
    for (const r of rows) {
      sum += r.nclc * w;
      tot += w;
      w *= 0.65;
    }
    out[skill] = Math.round((sum / tot) * 10) / 10;
  }
  return out;
}

/** 0..100 — how close the weakest skill is to the target. Every skill must reach it. */
export function readiness(levels: Record<Skill, number | null>, target = 7): number {
  const vals = SKILLS.map((s) => levels[s] ?? 0);
  const perSkill = vals.map((v) => Math.min(1, v / target));
  const min = Math.min(...perSkill);
  const avg = perSkill.reduce((a, b) => a + b, 0) / 4;
  return Math.round((0.6 * min + 0.4 * avg) * 100);
}
