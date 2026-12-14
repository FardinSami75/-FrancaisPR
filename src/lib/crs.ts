// Language-related CRS points, from IRCC's CRS criteria (canada.ca, read 15 Nov 2026).
// Covers what French changes when English is your first official language.
// Not a full CRS calculator: age, education and work experience are not modelled.

export interface CrsInput {
  french: number[]; // NCLC per ability, 4 values
  english: number[]; // CLB per ability, 4 values
  hasSpouse: boolean;
}

export interface CrsResult {
  secondLanguage: number;
  bonus: number;
  total: number;
  categoryEligible: boolean; // French-language proficiency category draws
  firstLanguage: number; // English core points, for context
}

const secondPts = (l: number) => (l >= 9 ? 6 : l >= 7 ? 3 : l >= 5 ? 1 : 0);

const firstPts = (l: number, spouse: boolean) => {
  if (l >= 10) return spouse ? 32 : 34;
  if (l >= 9) return spouse ? 29 : 31;
  if (l >= 8) return spouse ? 22 : 23;
  if (l >= 7) return spouse ? 16 : 17;
  if (l >= 6) return spouse ? 8 : 9;
  if (l >= 4) return 6;
  return 0;
};

export function frenchCrs({ french, english, hasSpouse }: CrsInput): CrsResult {
  const fr = french.map(Math.floor);
  const en = english.map(Math.floor);
  const secondLanguage = Math.min(hasSpouse ? 22 : 24, fr.reduce((a, l) => a + secondPts(l), 0));
  const allFr7 = fr.every((l) => l >= 7);
  const allEn5 = en.every((l) => l >= 5);
  const bonus = allFr7 ? (allEn5 ? 50 : 25) : 0;
  return {
    secondLanguage,
    bonus,
    total: secondLanguage + bonus,
    categoryEligible: allFr7,
    firstLanguage: en.reduce((a, l) => a + firstPts(l, hasSpouse), 0),
  };
}
