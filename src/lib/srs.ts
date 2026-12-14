// Spaced repetition scheduler (SM-2 family) with a dual-coding twist:
// young cards are shown as recognition (French sound + spelling -> meaning),
// mature cards flip to production (picture + meaning -> say/recall the French).

export type Grade = 0 | 1 | 2 | 3; // again, hard, good, easy

export interface SrsState {
  ease: number; // 1.3 .. 3.0
  interval_days: number;
  reps: number;
  lapses: number;
}

export const NEW_CARD: SrsState = { ease: 2.5, interval_days: 0, reps: 0, lapses: 0 };

const DAY = 86_400_000;

export function schedule(s: SrsState, grade: Grade, now = new Date()): SrsState & { due_at: string } {
  let { ease, interval_days, reps, lapses } = s;

  if (grade === 0) {
    lapses += 1;
    reps = 0;
    ease = Math.max(1.3, ease - 0.2);
    interval_days = 0; // relearn in 10 minutes
    return { ease, interval_days, reps, lapses, due_at: new Date(now.getTime() + 10 * 60_000).toISOString() };
  }

  if (grade === 1) ease = Math.max(1.3, ease - 0.15);
  if (grade === 3) ease = Math.min(3.0, ease + 0.15);

  if (reps === 0) interval_days = grade === 3 ? 4 : 1;
  else if (reps === 1) interval_days = grade === 1 ? 2 : grade === 3 ? 7 : 3;
  else {
    const mult = grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease;
    interval_days = Math.max(interval_days + 1, Math.round(interval_days * mult));
  }
  reps += 1;
  return { ease, interval_days, reps, lapses, due_at: new Date(now.getTime() + interval_days * DAY).toISOString() };
}

/** Which side of the dual code to test. */
export function cardMode(s: Pick<SrsState, 'interval_days'>): 'recognition' | 'production' {
  return s.interval_days >= 3 ? 'production' : 'recognition';
}

/** Human label for the next interval a grade would give. */
export function previewInterval(s: SrsState, grade: Grade): string {
  const n = schedule(s, grade);
  if (grade === 0) return '10 min';
  return n.interval_days >= 30 ? `${Math.round(n.interval_days / 30)} mo` : `${n.interval_days} d`;
}
