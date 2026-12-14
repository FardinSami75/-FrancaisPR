import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { ClaudeBridge } from '@/bridge';
import { WRITING_TASKS } from '@/data/exams';
import { useApp } from '@/lib/app';
import { scoreBand } from '@/lib/nclc';
import { gradeWritingPrompt } from '@/lib/prompts';
import { checkGrade, type GradeOut } from '@/lib/validate';
import { Bar, Btn, C, Card, Pill, Row, Screen, T } from '@/ui';

type Grade = GradeOut;
const CRITERIA = ['task', 'coherence', 'vocabulary', 'grammar'];

const words = (s: string) => (s.trim().match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;

export default function Writing() {
  const { task: taskId } = useLocalSearchParams<{ task: string }>();
  const router = useRouter();
  const { saveAttempt } = useApp();
  const task = WRITING_TASKS.find((t) => t.id === taskId) ?? WRITING_TASKS[0];
  const [pi, setPi] = useState(() => Math.floor(Math.random() * task.prompts.length));
  const [text, setText] = useState('');
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [marking, setMarking] = useState(false);
  const [restored, setRestored] = useState(false);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [showModel, setShowModel] = useState(false);
  const wc = useMemo(() => words(text), [text]);
  const limit = task.minutes * 60;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  // Keep the draft safe while you are away in Claude.
  const draftKey = `fpr-draft:${task.id}`;
  useEffect(() => {
    AsyncStorage.getItem(draftKey).then((raw) => {
      if (raw) {
        try {
          const d = JSON.parse(raw) as { text: string; pi: number; secs: number; marking: boolean };
          setText(d.text); setPi(d.pi); setSecs(d.secs); setMarking(d.marking);
        } catch {}
      }
      setRestored(true);
    }).catch(() => setRestored(true));
  }, [draftKey]);
  useEffect(() => {
    if (!restored) return;
    if (text || marking) AsyncStorage.setItem(draftKey, JSON.stringify({ text, pi, secs, marking })).catch(() => {});
  }, [restored, draftKey, text, pi, secs, marking]);
  const clearDraft = () => AsyncStorage.removeItem(draftKey).catch(() => {});

  const submit = () => { setRunning(false); setMarking(true); };
  const onGrade = async (g: Grade) => {
    setGrade(g);
    setMarking(false);
    clearDraft();
    await saveAttempt('writing', task.exam, task.label, g.nclc, { criteria: g.criteria, words: wc, secs });
  };

  if (marking && !grade) {
    return (
      <Screen>
        <T v="h2">Get it marked</T>
        <T v="small">{wc} words · {Math.floor(secs / 60)} min. Your text is saved on this phone until the marks are imported.</T>
        <ClaudeBridge what="your marks" check={(j) => checkGrade(j, CRITERIA)} onImport={onGrade}
          prompt={gradeWritingPrompt({
            exam: task.exam, label: task.label, instructions: task.instructions, prompt: task.prompts[pi],
            minWords: task.minWords, maxWords: task.maxWords, wordCount: wc, minutes: task.minutes,
            minutesUsed: Math.max(1, Math.round(secs / 60)), text,
          })} />
        <Btn kind="quiet" title="Back to editing" onPress={() => setMarking(false)} />
      </Screen>
    );
  }

  if (grade) {
    return (
      <Screen>
        <Card tone={grade.nclc >= 7 ? C.greenSoft : C.goldSoft} style={{ alignItems: 'center' }}>
          <T v="label">Estimated level</T>
          <T v="h1" style={{ fontSize: 48 }}>NCLC {grade.nclc.toFixed(1)}</T>
          <T v="small" color={C.ink} style={{ textAlign: 'center' }}>{grade.summary}</T>
          <T v="small" style={{ textAlign: 'center' }}>NCLC 7 on the real {task.exam} Canada writing test = {scoreBand(task.exam, 'writing', 7)}{task.exam === 'TCF' ? ' / 20' : ' / 699'}.</T>
        </Card>
        <Card>
          <T v="label">Criteria (0–5)</T>
          {Object.keys(grade.criteria).map((k) => (
            <View key={k} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}><T v="body" style={{ textTransform: 'capitalize' }}>{k}</T><T v="h3">{grade.criteria[k]}</T></Row>
              <Bar value={grade.criteria[k]} max={5} color={grade.criteria[k] >= 3.5 ? C.green : C.gold} />
            </View>
          ))}
        </Card>
        <Card tone={C.blueSoft}><T v="label">Do this next</T><T v="body">{grade.nextStep}</T></Card>
        {grade.bnTip ? <Card tone={C.goldSoft}><T v="label">বাংলা টিপ</T><T v="bn">{grade.bnTip}</T></Card> : null}
        <Card>
          <T v="label">What worked</T>
          {grade.strengths.map((s, i) => <T key={i} v="body">• {s}</T>)}
        </Card>
        <Card>
          <T v="label">Corrections</T>
          {grade.corrections.length ? grade.corrections.map((c, i) => (
            <View key={i} style={{ paddingVertical: 6, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
              <T v="body" color={C.red} style={{ textDecorationLine: 'line-through' }}>{c.original}</T>
              <T v="fr" color={C.green}>{c.fix}</T>
              <T v="small">{c.rule}</T>
            </View>
          )) : <T v="small">No significant errors found.</T>}
        </Card>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="label">Model answer (NCLC 8)</T>
            <Btn small kind="ghost" title={showModel ? 'Hide' : 'Show'} onPress={() => setShowModel(!showModel)} />
          </Row>
          {showModel ? <T v="body" style={{ lineHeight: 24 }}>{grade.model || 'Claude did not include a model answer this time.'}</T> : <T v="small">Try rewriting your text first, then compare.</T>}
        </Card>
        <Btn title="New prompt" onPress={() => { setGrade(null); setText(''); setSecs(0); setShowModel(false); setPi((pi + 1) % task.prompts.length); }} />
        <Btn kind="ghost" title="Done" onPress={() => router.back()} />
      </Screen>
    );
  }

  const left = limit - secs;
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill text={`${task.exam} Canada · ${task.label}`} />
        <T v="h3" color={left < 0 ? C.red : C.ink}>⏱ {left < 0 ? '-' : ''}{Math.floor(Math.abs(left) / 60)}:{String(Math.abs(left) % 60).padStart(2, '0')}</T>
      </Row>
      <T v="small">{task.instructions}</T>
      <Card tone="#FFFDF8"><T v="fr" style={{ fontWeight: '500' }}>{task.prompts[pi]}</T></Card>
      <TextInput
        multiline value={text} onChangeText={(v) => { setText(v); if (!running && v.length) setRunning(true); }}
        placeholder="Écrivez votre texte ici… (the timer starts when you type)" placeholderTextColor={C.muted}
        autoCorrect={false} spellCheck={false} autoCapitalize="sentences" textAlignVertical="top"
        style={{ minHeight: 260, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, fontSize: 16, lineHeight: 24, color: C.ink }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h3" color={wc < task.minWords || (task.maxWords && wc > task.maxWords) ? C.red : C.green}>{wc} words</T>
        <T v="small">Required: {task.minWords}{task.maxWords ? `–${task.maxWords}` : '+'}</T>
      </Row>
      <T v="small">Autocorrect is off, as on the real test. For accents, press and hold a letter, or add the French (Canada) keyboard.</T>
      <Btn kind="accent" title="Done writing · get it marked" onPress={submit} disabled={wc < 20} />
      <Btn kind="quiet" title="Different prompt" onPress={() => setPi((pi + 1) % task.prompts.length)} />
    </Screen>
  );
}
