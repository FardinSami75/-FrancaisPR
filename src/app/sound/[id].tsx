import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { FIT_LABEL, SOUNDS } from '@/data/phonetics';
import { useApp } from '@/lib/app';
import { supabase } from '@/lib/supabase';
import { say } from '@/lib/tts';
import { Btn, C, Card, Pill, Row, Screen, T } from '@/ui';

const ROUNDS = 8;

export default function SoundDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = SOUNDS.find((x) => x.id === id)!;
  const { session } = useApp();
  const [round, setRound] = useState(0); // 0 = not started
  const [target, setTarget] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);

  const play = (t: number) => say(s.pair![t]);
  const start = () => {
    const t = Math.random() < 0.5 ? 0 : 1;
    setRound(1); setRight(0); setPicked(null); setTarget(t); play(t);
  };
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === target) setRight((r) => r + 1);
  };
  const next = async () => {
    if (round >= ROUNDS) {
      setRound(ROUNDS + 1);
      if (session) {
        await supabase.from('fpr_sound_progress').upsert({ user_id: session.user.id, sound_id: s.id, correct: right, total: ROUNDS, updated_at: new Date().toISOString() });
      }
      return;
    }
    const t = Math.random() < 0.5 ? 0 : 1;
    setRound(round + 1); setPicked(null); setTarget(t); play(t);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: s.spellings.split(',')[0] }} />
      <Card style={{ alignItems: 'center' }}>
        <T v="h1" style={{ fontSize: 56 }}>{s.ipa}</T>
        <T v="h3" style={{ textAlign: 'center' }}>Spelled: {s.spellings}</T>
        <Pill text={FIT_LABEL[s.fit]} tone={s.fit === 'same' ? C.greenSoft : s.fit === 'close' ? C.goldSoft : C.redSoft} />
      </Card>

      <Card tone={C.goldSoft}>
        <T v="label">বাংলা</T>
        <T v="h2">{s.bn}</T>
        <T v="bn">{s.bnTip}</T>
      </Card>
      <Card>
        <T v="label">English reference</T>
        <T v="body">{s.en}</T>
      </Card>

      <Card>
        <T v="label">Listen and repeat</T>
        {s.examples.map(([fr, ipa, bn, en]) => (
          <Row key={fr} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line }} gap={10}>
            <View style={{ flex: 1 }}>
              <T v="fr">{fr}</T>
              <T v="small">/{ipa}/ · <T v="small" color={C.red}>{bn}</T> · {en}</T>
            </View>
            <Btn small kind="ghost" title="🔊" onPress={() => say(fr)} />
            <Btn small kind="ghost" title="🐢" onPress={() => say(fr, { slow: true })} />
          </Row>
        ))}
        <T v="small">Say each word right after the voice, three times. Record yourself with your phone's voice memo and compare.</T>
      </Card>

      {s.pair ? (
        <Card tone={C.blueSoft}>
          <T v="label">Ear training · minimal pair</T>
          <T v="body">{s.pair[2]}</T>
          {round === 0 ? <Btn title={`Start (${ROUNDS} rounds)`} onPress={start} /> : null}
          {round > 0 && round <= ROUNDS ? (
            <>
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="h3">Round {round} of {ROUNDS}: which word did you hear?</T>
                <Btn small kind="ghost" title="🔊" onPress={() => play(target)} />
              </Row>
              <Row>
                {[0, 1].map((k) => {
                  const show = picked !== null;
                  const ok = show && k === target;
                  const bad = show && k === picked && k !== target;
                  return (
                    <Pressable key={k} onPress={() => pick(k)}
                      style={{ flex: 1, padding: 18, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: ok ? C.green : bad ? C.red : C.line, backgroundColor: ok ? C.greenSoft : bad ? C.redSoft : '#fff' }}>
                      <T v="h2">{s.pair![k] as string}</T>
                    </Pressable>
                  );
                })}
              </Row>
              {picked !== null ? <Btn title={round >= ROUNDS ? 'Finish' : 'Next'} onPress={next} /> : null}
            </>
          ) : null}
          {round > ROUNDS ? (
            <>
              <T v="h2">{right} / {ROUNDS}</T>
              <T v="small" color={C.ink}>{right >= 7 ? 'Your ear has this contrast.' : 'Keep at it: play both words slowly, then try again.'}</T>
              <Row>
                <Btn small kind="ghost" title={`🔊 ${s.pair[0]}`} onPress={() => say(s.pair![0], { slow: true })} />
                <Btn small kind="ghost" title={`🔊 ${s.pair[1]}`} onPress={() => say(s.pair![1], { slow: true })} />
                <Btn small title="Again" onPress={start} />
              </Row>
            </>
          ) : null}
        </Card>
      ) : null}
    </Screen>
  );
}
