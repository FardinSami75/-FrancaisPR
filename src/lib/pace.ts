// Adaptive pacing: the plan is 52 units, not 52 calendar weeks.
// Units close on mastery, so the finish date moves with how fast you learn.

export const TOTAL_UNITS = 52;
export const PASS_MARK = 0.8; // checkpoint score needed to close a unit
export const SKIP_MARK = 0.9; // test-out score needed to skip a unit's lesson

export interface Pace {
  unitsDone: number;
  daysElapsed: number;
  unitsPerWeek: number;
  projectedFinish: Date | null;
  targetDate: Date;
  weeksAheadOrBehind: number; // positive = ahead of the one-year target
  status: 'ahead' | 'on-track' | 'behind' | 'starting';
  neededPerWeek: number; // units/week needed from today to hit the target
}

const DAY = 86_400_000;

export function computePace(startDate: Date, targetDate: Date, unitsDone: number, now = new Date()): Pace {
  const daysElapsed = Math.max(1, Math.round((now.getTime() - startDate.getTime()) / DAY));
  const remaining = TOTAL_UNITS - unitsDone;
  const weeksLeft = Math.max(0.5, (targetDate.getTime() - now.getTime()) / (7 * DAY));
  const neededPerWeek = Math.round((remaining / weeksLeft) * 10) / 10;

  if (unitsDone === 0 || daysElapsed < 4) {
    return {
      unitsDone, daysElapsed, unitsPerWeek: 0, projectedFinish: null, targetDate,
      weeksAheadOrBehind: 0, status: 'starting', neededPerWeek,
    };
  }
  const unitsPerWeek = unitsDone / (daysElapsed / 7);
  const weeksToFinish = remaining / unitsPerWeek;
  const projectedFinish = new Date(now.getTime() + weeksToFinish * 7 * DAY);
  const diffWeeks = Math.round(((targetDate.getTime() - projectedFinish.getTime()) / (7 * DAY)) * 10) / 10;
  const status = diffWeeks > 1.5 ? 'ahead' : diffWeeks < -1.5 ? 'behind' : 'on-track';
  return {
    unitsDone, daysElapsed, unitsPerWeek: Math.round(unitsPerWeek * 10) / 10,
    projectedFinish, targetDate, weeksAheadOrBehind: diffWeeks, status, neededPerWeek,
  };
}

/** What happens after a checkpoint attempt. */
export function checkpointOutcome(score: number, testOut: boolean): 'complete' | 'retry' | 'reinforce' {
  if (score >= (testOut ? SKIP_MARK : PASS_MARK)) return 'complete';
  return score < 0.6 ? 'reinforce' : 'retry';
}
