import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ClaudeBridge } from '@/bridge';
import { ROLEPLAYS } from '@/data/exams';
import { useApp } from '@/lib/app';
import { roleplayPrompt } from '@/lib/prompts';
import { checkGrade, type GradeOut } from '@/lib/validate';
import { Bar, Btn, C, Card, Notice, Pill, Row, Screen, T } from '@/ui';

const CRITERIA = ['task', 'interaction', 'vocabulary', 'grammar'];

export default function RoleplayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rp = ROLEPLAYS.find((r) => r.id === id) ?? ROLEPLAYS[0];
  const router = useRouter();
  const { saveAttempt } = useApp();
  const [grade, setGrade] = useState<GradeOut | null>(null);

  const onGrade = async (g: GradeOut) => {
    setGrade(g);
    await saveAttempt('speaking', rp.exam, rp.title, g.nclc, { criteria: g.criteria });
  };

  if (grade) {
    return (
      <Screen>
        <Stack.Screen options={{ title: rp.title }} />
        <Card tone={grade.nclc >= 7 ? C.greenSoft : C.goldSoft} style={{ alignItems: 'center' }}>
          <T v="label">Estimated level</T>
          <T v="h1" style={{ fontSize: 48 }}>NCLC {grade.nclc.toFixed(1)}</T>
          <T v="small" color={C.ink} style={{ textAlign: 'center' }}>{grade.summary}</T>
        </Card>
        <Notice text="Marked from the text of the conversation. Pronunciation, rhythm and hesitation are not assessed; practise those in the Sounds tab." />
        <Card>
          <T v="label">Criteria (0–5)</T>
          {Object.entries(grade.criteria).map(([k, v]) => (
            <View key={k} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}><T v="body" style={{ textTransform: 'capitalize' }}>{k}</T><T v="h3">{v}</T></Row>
              <Bar value={v} max={5} color={v >= 3.5 ? C.green : C.gold} />
            </View>
          ))}
        </Card>
        {grade.nextStep ? <Card tone={C.blueSoft}><T v="label">Do this next</T><T v="body">{grade.nextStep}</T></Card> : null}
        {grade.phrases.length ? (
          <Card>
            <T v="label">Phrases to steal</T>
            {grade.phrases.map((p, i) => <T key={i} v="body" style={{ paddingVertical: 2 }}>• {p}</T>)}
          </Card>
        ) : null}
        {grade.corrections.length ? (
          <Card>
            <T v="label">Corrections</T>
            {grade.corrections.map((c, i) => (
              <View key={i} style={{ paddingVertical: 6, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                <T v="body" color={C.red} style={{ textDecorationLine: 'line-through' }}>{c.original}</T>
                <T v="fr" color={C.green}>{c.fix}</T>
                <T v="small">{c.rule}</T>
              </View>
            ))}
          </Card>
        ) : null}
        <Btn title="Done" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: rp.title }} />
      <Card tone={C.blueSoft}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pill text={`${rp.exam === 'Daily' ? 'Everyday' : `${rp.exam} Canada`} · ${rp.level}`} tone="#fff" />
          <T v="label">about {rp.minutes} min</T>
        </Row>
        <T v="small" color={C.ink}>{rp.setup}</T>
        <T v="h3">Your goal: {rp.goal}</T>
      </Card>
      <ClaudeBridge
        what="your marks"
        prompt={roleplayPrompt(rp)}
        check={(j) => checkGrade(j, CRITERIA)}
        onImport={onGrade}
        chatSteps={'Paste the prompt into a new Claude chat and send it. Claude starts the scene in French.\n\nFor real speaking practice, switch to voice mode and talk. Otherwise type your answers. Corrections appear after Claude\'s lines marked ✎.\n\nWhen you are finished, send "FIN" as a typed message. Claude replies with your marks as a code block: copy that whole reply.'}
      />
    </Screen>
  );
}
