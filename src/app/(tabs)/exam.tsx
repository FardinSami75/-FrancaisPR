import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { EXAM_INFO, ROLEPLAYS, WRITING_TASKS } from '@/data/exams';
import { useApp } from '@/lib/app';
import type { Exam } from '@/lib/nclc';
import { Btn, C, Card, Pill, Row, Screen, T } from '@/ui';

export default function ExamTab() {
  const router = useRouter();
  const { profile, updateProfile } = useApp();
  const exam: Exam = profile?.exam ?? 'TEF';
  const info = EXAM_INFO[exam];

  return (
    <Screen>
      <Row>
        {(['TEF', 'TCF'] as Exam[]).map((e) => (
          <Pressable key={e} onPress={() => updateProfile({ exam: e })}
            style={{ flex: 1, padding: 12, borderRadius: 12, alignItems: 'center', backgroundColor: exam === e ? C.ink : '#fff', borderWidth: 1, borderColor: exam === e ? C.ink : C.line }}>
            <T v="h3" color={exam === e ? '#fff' : C.ink}>{EXAM_INFO[e].name}</T>
          </Pressable>
        ))}
      </Row>
      <T v="small">{info.note} Both tests count equally for IRCC. Levels shown here are estimates from practice, not official scores.</T>

      <T v="label">Comprehension</T>
      {info.sections.filter((s) => s.skill === 'listening' || s.skill === 'reading').map((s) => (
        <Card key={s.skill}>
          <T v="h2">{s.skill === 'listening' ? '🎧' : '📖'} {s.name}</T>
          <T v="small">Real test: {s.format}, {s.minutes} min.</T>
          <Row>
            <View style={{ flex: 1 }}><Btn small title="Quick set · 8" onPress={() => router.push(`/exam/mcq?skill=${s.skill}&count=8`)} /></View>
            <View style={{ flex: 1 }}><Btn small kind="ghost" title="Full-range set · 16" onPress={() => router.push(`/exam/mcq?skill=${s.skill}&count=16`)} /></View>
          </Row>
        </Card>
      ))}

      <T v="label">✍️ Expression écrite</T>
      {WRITING_TASKS.filter((t) => t.exam === exam).map((t) => (
        <Card key={t.id} onPress={() => router.push(`/exam/writing?task=${t.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="h3">{t.label}</T>
            <Pill text={`${t.minutes} min · ${t.minWords}${t.maxWords ? `–${t.maxWords}` : '+'} words`} />
          </Row>
          <T v="small">{t.instructions}</T>
        </Card>
      ))}

      <T v="label">🎙️ Expression orale · {exam} tasks</T>
      {ROLEPLAYS.filter((r) => r.exam === exam).map((r) => (
        <Card key={r.id} onPress={() => router.push(`/roleplay/${r.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}><T v="h3">{r.title}</T></View>
            <Pill text={`${r.minutes} min`} />
          </Row>
          <T v="small">{r.goal}</T>
        </Card>
      ))}

      <T v="label">💬 Everyday roleplays</T>
      {ROLEPLAYS.filter((r) => r.exam === 'Daily').map((r) => (
        <Card key={r.id} onPress={() => router.push(`/roleplay/${r.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}><T v="h3">{r.title}</T></View>
            <Pill text={r.level} tone={C.goldSoft} />
          </Row>
          <T v="small">{r.goal}</T>
        </Card>
      ))}
    </Screen>
  );
}
