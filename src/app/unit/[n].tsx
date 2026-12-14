import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { cognatesForUnit, patternForUnit, type CardSeed } from '@/data/cognates';
import { expectedNclc, getUnit, phaseOf } from '@/data/curriculum';
import { UNIT_1, type Lesson } from '@/data/lesson';
import { useApp } from '@/lib/app';
import { checkpointOutcome, PASS_MARK, SKIP_MARK } from '@/lib/pace';
import { supabase } from '@/lib/supabase';
import { say } from '@/lib/tts';
import { ClaudeBridge } from '@/bridge';
import { lessonPrompt } from '@/lib/prompts';
import { checkLesson } from '@/lib/validate';
import { Quiz } from '@/quiz';
import { Btn, C, Card, Loading, Notice, Pill, Row, Screen, T } from '@/ui';

type Stage = 'lesson' | 'checkpoint' | 'result';

export default function UnitScreen() {
  const n = Number(useLocalSearchParams<{ n: string }>().n);
  const router = useRouter();
  const { session, progress, reload, addCards, currentUnit } = useApp();
  const uid = session?.user.id;
  const unit = getUnit(n);
  const phase = phaseOf(n);
  const prog = progress.find((p) => p.unit === n);
  const pattern = patternForUnit(n);

  const [lesson, setLesson] = useState<Lesson | null>(n === 1 ? UNIT_1 : null);
  const [busy, setBusy] = useState(n !== 1);
  const [weak, setWeak] = useState<string | undefined>(undefined);
  const [stage, setStage] = useState<Stage>('lesson');
  const [testOut, setTestOut] = useState(false);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [added, setAdded] = useState<number | null>(null);
  const [exIdx, setExIdx] = useState<Record<number, number>>({});

  useEffect(() => {
    if (n === 1 || !uid) return;
    (async () => {
      const { data } = await supabase.from('fpr_lessons').select('content').eq('user_id', uid).eq('unit', n).maybeSingle();
      if (data) setLesson(data.content as Lesson);
      setBusy(false);
    })();
  }, [n, uid]);

  const importLesson = async (content: Lesson) => {
    if (uid) await supabase.from('fpr_lessons').upsert({ user_id: uid, unit: n, content });
    setLesson(content);
    setWeak(undefined);
    setStage('lesson');
    setExIdx({});
  };

  const seeds = (): CardSeed[] => [
    ...cognatesForUnit(n),
    ...(lesson?.vocab ?? []).map((v) => ({
      key: `u${n}:${v.fr}`, front: v.fr, en: v.en, bn: v.bn, ipa: v.ipa, bnPhon: v.bnPhon, emoji: v.emoji,
      exFr: v.exFr, exEn: v.exEn, tag: `Unit ${n}`, unit: n,
    })),
  ];

  const finishCheckpoint = async (res: boolean[]) => {
    if (!uid || !lesson) return;
    const s = res.filter(Boolean).length / res.length;
    const wrong = lesson.checkpoint.filter((_, i) => !res[i]).map((q) => q.q);
    const outcome = checkpointOutcome(s, testOut);
    setScore(s);
    setMissed(wrong);
    setStage('result');
    await supabase.from('fpr_unit_progress').upsert({
      user_id: uid, unit: n,
      status: outcome === 'complete' ? (testOut ? 'skipped' : 'completed') : prog && prog.status !== 'started' ? prog.status : 'started',
      best_score: Math.max(s, prog?.best_score ?? 0),
      attempts: (prog?.attempts ?? 0) + 1,
      weak: outcome === 'complete' ? null : wrong.join(' | ').slice(0, 800),
      completed_at: outcome === 'complete' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    });
    if (outcome === 'complete') await addCards(seeds()).catch(() => 0);
    await reload();
  };

  const header = <Stack.Screen options={{ title: `Unit ${n}` }} />;

  if (busy) return <Screen>{header}<Loading /></Screen>;
  if (!lesson) {
    return (
      <Screen>{header}
        <View style={{ gap: 6 }}>
          <Pill text={`${phase.months} · ${phase.title}`} />
          <T v="h1">{unit.title}</T>
          <T v="small">{unit.theme} · {unit.grammar}</T>
        </View>
        <Notice tone="info" text={weak
          ? 'Get a rewritten lesson that reteaches what you missed. Claude writes it in a free chat; the app checks it and saves it.'
          : 'This lesson is written for you by Claude in a free chat. Do it once and the app saves it for good.'} />
        <ClaudeBridge what="the lesson" prompt={lessonPrompt(unit, expectedNclc(n), weak)} check={checkLesson} onImport={importLesson} />
      </Screen>
    );
  }

  if (stage === 'checkpoint') {
    return (
      <Screen>{header}
        <T v="h2">{testOut ? 'Test-out' : 'Checkpoint'} · {unit.title}</T>
        <T v="small">Pass mark: {Math.round((testOut ? SKIP_MARK : PASS_MARK) * 100)}%</T>
        <Quiz items={lesson.checkpoint} onDone={finishCheckpoint} />
      </Screen>
    );
  }

  if (stage === 'result') {
    const outcome = checkpointOutcome(score, testOut);
    return (
      <Screen>{header}
        <Card tone={outcome === 'complete' ? C.greenSoft : C.goldSoft}>
          <T v="h1">{Math.round(score * 100)}%</T>
          <T v="h3">{outcome === 'complete' ? (testOut ? 'Unit skipped: you already know this.' : 'Unit complete. Bravo !')
            : outcome === 'retry' ? 'Close. Review the points below and try again.'
            : 'This unit needs another pass.'}</T>
          {outcome === 'complete' ? <T v="small" color={C.ink}>This unit's words were added to your review deck.</T> : null}
        </Card>
        {missed.length ? (
          <Card>
            <T v="label">Missed</T>
            {missed.map((m, i) => <T key={i} v="small" color={C.ink}>• {m}</T>)}
          </Card>
        ) : null}
        {outcome === 'complete' ? (
          <Btn title={n < 52 ? `Go to unit ${n + 1}` : 'Back to curriculum'} onPress={() => (n < 52 ? router.replace(`/unit/${n + 1}`) : router.back())} />
        ) : (
          <>
            {outcome === 'reinforce' && n !== 1 ? (
              <Btn kind="accent" title="Reteach this unit a different way" onPress={() => { setStage('lesson'); setTestOut(false); setWeak(missed.join(' | ').slice(0, 800)); setLesson(null); }} />
            ) : null}
            <Btn title="Back to the lesson" onPress={() => { setStage('lesson'); setTestOut(false); }} />
            <Btn kind="ghost" title="Retry the checkpoint" onPress={() => setStage('checkpoint')} />
          </>
        )}
      </Screen>
    );
  }

  return (
    <Screen>{header}
      <View style={{ gap: 6 }}>
        <Pill text={`${phase.months} · ${phase.title}`} />
        <T v="h1">{unit.title}</T>
        <T v="small">{unit.theme}</T>
      </View>

      {n === currentUnit && !prog?.attempts ? (
        <Card tone={C.blueSoft}>
          <T v="h3">Already know this?</T>
          <T v="small" color={C.ink}>Score {Math.round(SKIP_MARK * 100)}% on the checkpoint now and skip straight to the next unit.</T>
          <Btn small kind="ghost" title="Test out" onPress={() => { setTestOut(true); setStage('checkpoint'); }} />
        </Card>
      ) : null}

      <Card>
        <T v="label">You will be able to</T>
        {lesson.objectives.map((o, i) => <T key={i} v="body">• {o}</T>)}
      </Card>

      <Card tone={C.goldSoft}>
        <T v="label">Your head start · বাংলা + English</T>
        <T v="body">{lesson.bridge}</T>
      </Card>

      {pattern ? (
        <Card>
          <T v="label">Cognate pattern</T>
          <T v="h2">{pattern.title}</T>
          <T v="body">{pattern.rule}</T>
          {pattern.sound ? <T v="small">{pattern.sound}</T> : null}
          {cognatesForUnit(n).map((c) => (
            <Pressable key={c.key} onPress={() => say(c.front)}>
              <Row style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.line }} gap={10}>
                <T v="h2">{c.emoji}</T>
                <View style={{ flex: 1 }}>
                  <T v="fr">{c.front}</T>
                  <T v="small">/{c.ipa}/ · {c.bnPhon}</T>
                </View>
                <View style={{ alignItems: 'flex-end', maxWidth: '42%' }}>
                  <T v="small" color={C.ink}>{c.en}</T>
                  <T v="small">{c.bn}</T>
                </View>
              </Row>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <Card>
        <T v="label">Vocabulary · tap to hear</T>
        {lesson.vocab.map((v, i) => (
          <Pressable key={i} onPress={() => say(v.fr)} onLongPress={() => say(v.exFr, { slow: true })}>
            <View style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, gap: 2 }}>
              <Row gap={10}>
                <T v="h2">{v.emoji}</T>
                <View style={{ flex: 1 }}>
                  <T v="fr">{v.fr}</T>
                  <T v="small">/{v.ipa}/ · {v.bnPhon}</T>
                </View>
                <View style={{ alignItems: 'flex-end', maxWidth: '42%' }}>
                  <T v="small" color={C.ink}>{v.en}</T>
                  <T v="small">{v.bn}</T>
                </View>
              </Row>
              <T v="small" style={{ marginLeft: 38 }}>{v.exFr} — {v.exEn}</T>
            </View>
          </Pressable>
        ))}
        <Btn small kind="ghost" title={added === null ? 'Add these words to my review deck' : added ? `Added ${added} cards` : 'Already in your deck'}
          onPress={async () => setAdded(await addCards(seeds()).catch(() => 0))} />
      </Card>

      <Card>
        <T v="label">Grammar</T>
        <T v="h2">{lesson.grammar.title}</T>
        <T v="body">{lesson.grammar.explanation}</T>
        <View style={{ backgroundColor: C.goldSoft, borderRadius: 10, padding: 10 }}>
          <T v="bn">{lesson.grammar.bnNote}</T>
        </View>
        {lesson.grammar.examples.map((e, i) => (
          <Pressable key={i} onPress={() => say(e.fr)} style={{ paddingVertical: 4 }}>
            <T v="fr">🔊 {e.fr}</T>
            <T v="small">{e.en}</T>
          </Pressable>
        ))}
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <T v="label">{phase.id === 3 ? 'Listening passage' : 'Dialogue'}</T>
            <T v="h3">{lesson.dialogue.title}</T>
          </View>
          <Btn small kind="ghost" title="▶ Play all" onPress={() => say(lesson.dialogue.lines.map((l) => l.fr).join(' … '))} />
        </Row>
        {lesson.dialogue.lines.map((l, i) => (
          <Pressable key={i} onPress={() => say(l.fr)} style={{ paddingVertical: 5 }}>
            <T v="label">{l.who}</T>
            <T v="fr">{l.fr}</T>
            <T v="small">{l.en}</T>
          </Pressable>
        ))}
      </Card>

      <T v="label">Practice</T>
      {lesson.exercises.map((ex, i) => {
        const picked = exIdx[i];
        return (
          <Card key={i}>
            <T v="fr">{i + 1}. {ex.q}</T>
            {ex.options.map((o, k) => {
              const show = picked !== undefined;
              const right = show && k === ex.answer;
              const wrong = show && k === picked && k !== ex.answer;
              return (
                <Pressable key={k} disabled={show} onPress={() => setExIdx({ ...exIdx, [i]: k })}
                  style={{ padding: 10, borderRadius: 10, borderWidth: 1.5, borderColor: right ? C.green : wrong ? C.red : C.line, backgroundColor: right ? C.greenSoft : wrong ? C.redSoft : '#fff' }}>
                  <T v="body">{o}</T>
                </Pressable>
              );
            })}
            {picked !== undefined ? <T v="small" color={C.ink}>{ex.why}</T> : null}
          </Card>
        );
      })}

      <Card tone={C.ink}>
        <T v="h2" color="#fff">Checkpoint</T>
        <T v="small" color="#C9D3E0">{lesson.checkpoint.length} questions. {Math.round(PASS_MARK * 100)}% closes the unit and moves you on.{prog?.best_score != null ? ` Best so far: ${Math.round(prog.best_score * 100)}%.` : ''}</T>
        <Btn kind="accent" title="Start checkpoint" onPress={() => { setTestOut(false); setStage('checkpoint'); }} />
      </Card>
    </Screen>
  );
}
