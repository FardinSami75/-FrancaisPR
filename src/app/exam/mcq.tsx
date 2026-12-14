import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ClaudeBridge } from '@/bridge';
import { getUnit } from '@/data/curriculum';
import { EXAM_INFO } from '@/data/exams';
import { useApp } from '@/lib/app';
import { estimateNclc, scoreBand, SKILL_FR, type Skill } from '@/lib/nclc';
import { examItemsPrompt } from '@/lib/prompts';
import { checkExamItems } from '@/lib/validate';
import { Quiz, type QuizItem } from '@/quiz';
import { Btn, C, Card, Notice, Row, Screen, T } from '@/ui';

const LEVELS: Record<number, number[]> = {
  8: [3, 4, 5, 6, 7, 7, 8, 9],
  16: [3, 4, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9, 9, 10],
};

export default function Mcq() {
  const params = useLocalSearchParams<{ skill: Skill; count: string }>();
  const skill = params.skill === 'listening' ? 'listening' : 'reading';
  const count = params.count === '16' ? 16 : 8;
  const router = useRouter();
  const { profile, saveAttempt, currentUnit } = useApp();
  const exam = profile?.exam ?? 'TEF';
  const [items, setItems] = useState<QuizItem[] | null>(null);
  const [result, setResult] = useState<{ nclc: number; right: number; res: boolean[] } | null>(null);
  const [secs, setSecs] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!items || result) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [items, result]);

  const done = async (res: boolean[]) => {
    const nclc = estimateNclc(res.map((correct, i) => ({ correct, level: items![i].level ?? 6 })));
    setResult({ nclc, right: res.filter(Boolean).length, res });
    await saveAttempt(skill, exam, `${items!.length}-item ${skill} set`, nclc, { right: res.filter(Boolean).length, count: items!.length, secs });
  };

  const sec = EXAM_INFO[exam].sections.find((s) => s.skill === skill)!;
  const pacePerItem = Math.round((sec.minutes * 60) / (exam === 'TEF' ? 40 : 39));
  const title = <Stack.Screen options={{ title: SKILL_FR[skill] }} />;

  if (!items) {
    return (
      <Screen>{title}
        <T v="h2">{EXAM_INFO[exam].name} · {count} questions</T>
        <Notice tone="info" text={`Claude writes a fresh set from NCLC 3 to ${LEVELS[count].at(-1)} in a free chat. The timer starts once you import it.${skill === 'listening' ? ' Only open the passages in the app: they are read aloud to you, and reading them in Claude first would spoil the test.' : ''}`} />
        <ClaudeBridge key={round} what="the questions"
          prompt={examItemsPrompt(exam, skill, count, LEVELS[count], getUnit(currentUnit).theme)}
          check={(j) => checkExamItems(j, Math.ceil(count * 0.75))}
          onImport={(list) => { setSecs(0); setItems(list.map((it) => ({ q: it.q, options: it.options, answer: it.answer, why: it.why, passage: it.passage, level: it.level }))); }} />
      </Screen>
    );
  }

  if (result) {
    const reached = result.nclc >= 7;
    const n = items.length;
    return (
      <Screen>{title}
        <Card tone={reached ? C.greenSoft : C.goldSoft} style={{ alignItems: 'center' }}>
          <T v="label">Estimated level</T>
          <T v="h1" style={{ fontSize: 48 }}>NCLC {result.nclc.toFixed(1)}</T>
          <T v="body">{result.right} of {n} correct · {Math.floor(secs / 60)} min {secs % 60} s</T>
          <T v="small" color={C.ink} style={{ textAlign: 'center' }}>
            On the real {EXAM_INFO[exam].name}, NCLC {Math.max(4, Math.min(10, Math.floor(result.nclc)))} in {SKILL_FR[skill].toLowerCase()} is a score of {scoreBand(exam, skill, result.nclc)}. NCLC 7 needs {scoreBand(exam, skill, 7).split('–')[0]}+.
          </T>
        </Card>
        <T v="small">{n <= 8 ? 'A short set gives a rough estimate. Use the 16-item set for a steadier one.' : 'Estimate from a 16-item set; the real test has about 40 items.'} You averaged {Math.round(secs / n)} s per item; the real test allows about {pacePerItem} s.</T>
        <Card>
          <T v="label">By level</T>
          {items.map((it, i) => (
            <Row key={i} style={{ paddingVertical: 3 }}>
              <T v="body">{result.res[i] ? '✅' : '❌'}</T>
              <T v="small" color={C.ink} style={{ flex: 1 }}>NCLC {it.level} · {it.q}</T>
            </Row>
          ))}
        </Card>
        <Btn title="Another set" onPress={() => { setResult(null); setItems(null); setSecs(0); setRound(round + 1); }} />
        <Btn kind="ghost" title="Done" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>{title}
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="label">{EXAM_INFO[exam].name}</T>
        <T v="label">⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</T>
      </Row>
      <View><Quiz items={items} listen={skill === 'listening'} onDone={done} /></View>
    </Screen>
  );
}
