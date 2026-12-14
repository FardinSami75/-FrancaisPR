import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { expectedNclc } from '@/data/curriculum';
import { EXAM_INFO } from '@/data/exams';
import { useApp } from '@/lib/app';
import { frenchCrs } from '@/lib/crs';
import { readiness, scoreBand, SKILL_FR, SKILLS, skillLevels, type Skill } from '@/lib/nclc';
import { computePace, TOTAL_UNITS } from '@/lib/pace';
import { supabase } from '@/lib/supabase';
import { Bar, Btn, C, Card, Pill, Row, Screen, T } from '@/ui';

const EN_LABEL = ['Listening', 'Reading', 'Writing', 'Speaking'];

export default function ProgressTab() {
  const { profile, attempts, unitsDone, updateProfile, reload, cardCount } = useApp();
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  if (!profile) return <Screen><T v="body">Loading…</T></Screen>;

  const exam = profile.exam;
  const levels = skillLevels(attempts);
  const ready = readiness(levels);
  const tested = SKILLS.filter((s) => levels[s] !== null).length;
  const french = SKILLS.map((s) => levels[s] ?? 0);
  const now = frenchCrs({ french, english: profile.english_clb, hasSpouse: profile.has_spouse });
  const at7 = frenchCrs({ french: [7, 7, 7, 7], english: profile.english_clb, hasSpouse: profile.has_spouse });
  const at9 = frenchCrs({ french: [9, 9, 9, 9], english: profile.english_clb, hasSpouse: profile.has_spouse });
  const pace = computePace(new Date(profile.start_date), new Date(profile.target_date), unitsDone);
  const expected = expectedNclc(unitsDone);
  const count = (s: Skill) => attempts.filter((a) => a.skill === s).length;

  const setClb = (i: number, d: number) => {
    const next = [...profile.english_clb];
    next[i] = Math.max(0, Math.min(10, next[i] + d));
    updateProfile({ english_clb: next });
  };

  return (
    <Screen>
      <Card tone={C.ink}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <T v="label" color="#9FB0C5">Readiness for NCLC 7</T>
            <T v="h1" color="#fff" style={{ fontSize: 44 }}>{tested ? `${ready}%` : '—'}</T>
          </View>
          <Pill text={now.categoryEligible ? 'NCLC 7 reached in all four' : `${tested}/4 skills measured`} tone={now.categoryEligible ? C.green : '#2A3F5C'} color="#fff" />
        </Row>
        <Bar value={tested ? ready : 0} max={100} color={C.red} />
        <T v="small" color="#C9D3E0">IRCC looks at each skill separately and does not average them, so your weakest skill decides. Updates after every practice set, essay and roleplay.</T>
      </Card>

      <Card>
        <T v="label">Your four skills · {EXAM_INFO[exam].name}</T>
        {SKILLS.map((s) => {
          const l = levels[s];
          return (
            <View key={s} style={{ gap: 5, paddingVertical: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="h3">{SKILL_FR[s]}</T>
                <T v="h3" color={l === null ? C.muted : l >= 7 ? C.green : C.ink}>{l === null ? 'not tested' : `NCLC ${l.toFixed(1)}`}</T>
              </Row>
              <Bar value={l ?? 0} max={10} color={l !== null && l >= 7 ? C.green : C.gold} mark={7} />
              <T v="small">
                {l === null ? 'Do one practice task to get an estimate.' : `≈ ${l < 4 ? 'below NCLC 4' : scoreBand(exam, s, l)} on the real test`} · NCLC 7 = {scoreBand(exam, s, 7)}{exam === 'TCF' && (s === 'writing' || s === 'speaking') ? ' / 20' : ''} · {count(s)} attempt{count(s) === 1 ? '' : 's'}
              </T>
            </View>
          );
        })}
        <T v="small">The line marks NCLC 7. Levels are practice estimates weighted toward your latest attempts, not official results.{exam === 'TEF' ? ' TEF scores shown are on the /699 scale; your Express Entry profile uses the “Équivalence ancien score” column of the results sheet.' : ''}</T>
      </Card>

      <Card>
        <T v="label">CRS points from French</T>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <T v="h1" style={{ fontSize: 40 }} color={now.total ? C.green : C.ink}>+{now.total}</T>
            <T v="small">at your current estimated levels</T>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <T v="h2" color={C.red}>+{at7.total}</T>
            <T v="small">at NCLC 7 in all four</T>
          </View>
        </Row>
        <View style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between' }}><T v="body">Second official language</T><T v="h3">{now.secondLanguage} → {at7.secondLanguage}</T></Row>
          <Row style={{ justifyContent: 'space-between' }}><T v="body">Additional French points</T><T v="h3">{now.bonus} → {at7.bonus}</T></Row>
          <Row style={{ justifyContent: 'space-between' }}><T v="body">French-language category draws</T><T v="h3">{now.categoryEligible ? 'eligible' : 'at NCLC 7'}</T></Row>
          <Row style={{ justifyContent: 'space-between' }}><T v="small">If you reach NCLC 9 in all four</T><T v="small" color={C.ink}>+{at9.total}</T></Row>
        </View>

        <T v="label" style={{ marginTop: 8 }}>Your English (CLB), used for the bonus</T>
        <Row style={{ flexWrap: 'wrap' }} gap={10}>
          {EN_LABEL.map((lab, i) => (
            <View key={lab} style={{ alignItems: 'center', width: '22%' }}>
              <T v="small">{lab}</T>
              <Row gap={4}>
                <Pressable onPress={() => setClb(i, -1)} hitSlop={8}><T v="h2" color={C.muted}>−</T></Pressable>
                <T v="h2">{profile.english_clb[i]}</T>
                <Pressable onPress={() => setClb(i, 1)} hitSlop={8}><T v="h2" color={C.muted}>+</T></Pressable>
              </Row>
            </View>
          ))}
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="body">Applying with a spouse or partner</T>
          <Switch value={profile.has_spouse} onValueChange={(v) => updateProfile({ has_spouse: v })} trackColor={{ true: C.green }} />
        </Row>
        <T v="small">Assumes English is your first official language (core English points now: {now.firstLanguage}). Covers language points only, from IRCC's CRS criteria as read on 15 Nov 2026. Rules change; confirm on canada.ca before you rely on a number.</T>
      </Card>

      <Card>
        <T v="label">Pace</T>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="h2">{unitsDone} / {TOTAL_UNITS} units</T>
          <Pill text={pace.status === 'starting' ? 'Just starting' : pace.status === 'ahead' ? `${pace.weeksAheadOrBehind} wk ahead` : pace.status === 'behind' ? `${Math.abs(pace.weeksAheadOrBehind)} wk behind` : 'On track'}
            tone={pace.status === 'behind' ? C.redSoft : C.greenSoft} color={pace.status === 'behind' ? C.red : C.green} />
        </Row>
        <Bar value={unitsDone} max={TOTAL_UNITS} />
        <T v="small">
          {pace.projectedFinish ? `At ${pace.unitsPerWeek} units a week you finish around ${pace.projectedFinish.toLocaleDateString()}. ` : ''}
          Target: {pace.targetDate.toLocaleDateString()} ({pace.neededPerWeek} units a week from today). The curriculum expects about NCLC {expected} at this point. {cardCount} cards in your deck.
        </T>
        <Row>
          <Btn small kind="ghost" title="Target −1 month" onPress={() => { const d = new Date(profile.target_date); d.setMonth(d.getMonth() - 1); updateProfile({ target_date: d.toISOString().slice(0, 10) }); }} />
          <Btn small kind="ghost" title="Target +1 month" onPress={() => { const d = new Date(profile.target_date); d.setMonth(d.getMonth() + 1); updateProfile({ target_date: d.toISOString().slice(0, 10) }); }} />
        </Row>
      </Card>

      <Btn kind="ghost" title="Sign out" onPress={() => supabase.auth.signOut()} />
    </Screen>
  );
}
