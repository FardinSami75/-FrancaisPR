import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { getUnit, phaseOf } from '@/data/curriculum';
import { SOUNDS } from '@/data/phonetics';
import { useApp } from '@/lib/app';
import { readiness, SKILL_FR, SKILLS, skillLevels } from '@/lib/nclc';
import { computePace, TOTAL_UNITS } from '@/lib/pace';
import { Bar, Btn, C, Card, Notice, Pill, Row, Screen, T } from '@/ui';

export default function Today() {
  const router = useRouter();
  const { profile, dueCount, cardCount, currentUnit, unitsDone, attempts, dbError, reload } = useApp();
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const unit = getUnit(currentUnit);
  const phase = phaseOf(currentUnit);
  const levels = skillLevels(attempts);
  const ready = readiness(levels);
  const pace = profile ? computePace(new Date(profile.start_date), new Date(profile.target_date), unitsDone) : null;
  const tested = SKILLS.filter((s) => levels[s] !== null);
  const weakest = tested.length ? tested.reduce((a, b) => (levels[a]! <= levels[b]! ? a : b)) : null;
  const untested = SKILLS.find((s) => levels[s] === null);
  const newSounds = SOUNDS.filter((s) => s.fit === 'new');
  const sound = newSounds[Math.floor(Date.now() / 86_400_000) % newSounds.length];

  const paceLine = !pace ? '' : pace.status === 'starting'
    ? `Target pace: ${pace.neededPerWeek} unit a week to finish by ${pace.targetDate.toLocaleDateString()}.`
    : pace.status === 'ahead' ? `You are ${pace.weeksAheadOrBehind} weeks ahead. At ${pace.unitsPerWeek} units a week you finish around ${pace.projectedFinish!.toLocaleDateString()}.`
    : pace.status === 'behind' ? `You are ${Math.abs(pace.weeksAheadOrBehind)} weeks behind target. ${pace.neededPerWeek} units a week from now gets you back on track.`
    : `On track at ${pace.unitsPerWeek} units a week. Projected finish: ${pace.projectedFinish!.toLocaleDateString()}.`;

  return (
    <Screen>
      <View>
        <T v="h1">Bonjour{profile?.display_name ? `, ${profile.display_name}` : ''} 👋</T>
        <T v="small">আজকের পরিকল্পনা · Today's plan</T>
      </View>
      {dbError ? <Notice tone="error" text={`Database not ready: ${dbError}. Apply supabase/migrations/0001_francaispr.sql to the project (see README).`} /> : null}

      <Card tone={C.ink}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="label" color="#9FB0C5">NCLC 7 readiness</T>
          <T v="h2" color="#fff">{tested.length ? `${ready}%` : '—'}</T>
        </Row>
        <Bar value={tested.length ? ready : 0} max={100} color={C.red} />
        <T v="small" color="#C9D3E0">{tested.length ? paceLine : `Take a practice set in the Exam tab to get your first estimate. ${paceLine}`}</T>
      </Card>

      <T v="label">1 · Review</T>
      <Card onPress={() => router.push('/review')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <T v="h3">{dueCount > 0 ? `${dueCount} cards due` : cardCount ? 'All caught up' : 'Start your deck'}</T>
            <T v="small">{cardCount ? `${cardCount} cards in your deck · picture + sound + Bangla` : 'Add the first cognate pack: 8 words you already know from English.'}</T>
          </View>
          <T v="h1">🃏</T>
        </Row>
      </Card>

      <T v="label">2 · Learn</T>
      <Card onPress={() => router.push(`/unit/${currentUnit}`)}>
        <Pill text={`${phase.months} · ${phase.title}`} />
        <T v="h2">Unit {currentUnit}: {unit.title}</T>
        <T v="small">{unit.theme}</T>
        <T v="small">Goal: {unit.canDo}</T>
        <Bar value={unitsDone} max={TOTAL_UNITS} />
        <T v="small">{unitsDone} of {TOTAL_UNITS} units complete</T>
      </Card>

      <T v="label">3 · Sound of the day</T>
      <Card onPress={() => router.push(`/sound/${sound.id}`)}>
        <Row gap={14}>
          <T v="h1" style={{ fontSize: 34 }}>{sound.ipa}</T>
          <View style={{ flex: 1 }}>
            <T v="h3">{sound.spellings}</T>
            <T v="bn">{sound.bn}</T>
          </View>
        </Row>
      </Card>

      <T v="label">4 · Exam practice</T>
      <Card>
        <T v="h3">{untested ? `Get a first level for ${SKILL_FR[untested]}` : `Weakest skill: ${SKILL_FR[weakest!]} (NCLC ${levels[weakest!]})`}</T>
        <T v="small">Your usable level is your weakest skill, so that is where practice pays most.</T>
        <Btn small kind="ghost" title="Open the simulator" onPress={() => router.push('/exam')} />
      </Card>
    </Screen>
  );
}
