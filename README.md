# FrançaisPR

French for a Bangla + English speaker, from zero to NCLC 7 (TEF Canada / TCF Canada).
React Native (Expo SDK 58, Expo Router, TypeScript) + Supabase + Claude.

## Run it

```bash
npm install
npx expo start        # scan the QR code with Expo Go, or press w for web
```

`.env` already points at the Supabase project (URL + publishable key; both are safe to ship in a client).

## Backend

The database tables (`fpr_*`, one owner per row via RLS) are already set up in the Supabase project.
`supabase/migrations/0001_francaispr.sql` is kept for reference.

## AI without paying: the Claude bridge

There is no API key and no AI bill. Wherever the app needs AI (lessons for units 2–52, exam
question sets, essay marking, speaking roleplays) it shows three steps:

1. **Copy prompt** – the app builds a complete, self-contained prompt.
2. **Open Claude** – paste it into any Claude chat (free plan is fine). For roleplays you talk
   with Claude there (voice mode works) and send `FIN` at the end.
3. **Paste the reply back** – the app checks it (valid JSON, right fields, 4 options per
   question, answers 0–3, scores in range) before importing. If something is wrong it lists the
   problems and gives you a ready-made "please fix this" message to send back to Claude.

Lessons are saved once imported, so each unit only needs the round trip once.

## What is where

| Area | Files |
| --- | --- |
| Trilingual Phonetics Lab (IPA + Bangla script + English) | `src/data/phonetics.ts`, `src/app/(tabs)/sounds.tsx`, `src/app/sound/[id].tsx` |
| Dual-coded spaced repetition (picture + sound + Bangla) | `src/lib/srs.ts`, `src/app/review.tsx`, `src/data/cognates.ts` |
| 52-unit adaptive curriculum | `src/data/curriculum.ts`, `src/lib/pace.ts`, `src/app/unit/[n].tsx` |
| Exam simulator (TEF / TCF) | `src/data/exams.ts`, `src/app/exam/*`, `src/app/roleplay/[id].tsx` |
| NCLC tables and ability estimate | `src/lib/nclc.ts` |
| CRS language points | `src/lib/crs.ts` |
| Claude bridge: prompts, import checks, UI | `src/lib/prompts.ts`, `src/lib/validate.ts`, `src/bridge.tsx` |

`npm test` runs the scoring, CRS, SRS, pacing and import-checker tests. `npm run typecheck` checks types.

## How adaptation works

- A unit closes at 80% on its checkpoint. Under 60% the unit is rewritten around what you missed.
- "Test out" at 90% skips a unit you already know.
- The dashboard projects a finish date from your actual units per week against your target date.

## Known limits

- Speaking is typed or dictated with the phone's French keyboard; marking is from the transcript,
  so pronunciation and fluency are not scored.
- Listening audio is the device's French (Canada) text-to-speech voice, not recorded speakers.
- NCLC levels are estimates from practice, not official scores. Score tables and CRS values were
  read from canada.ca on 15 Nov 2026; check them again before booking a test.
