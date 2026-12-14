import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { say, stopSpeaking } from '@/lib/tts';
import { Bar, Btn, C, Card, Row, T } from '@/ui';

export interface QuizItem {
  q: string;
  options: string[];
  answer: number;
  why: string;
  passage?: string;
  level?: number;
}

/** One-question-at-a-time quiz. With `listen`, the passage is spoken instead of shown. */
export function Quiz({ items, listen, onDone }: { items: QuizItem[]; listen?: boolean; onDone: (correct: boolean[]) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [plays, setPlays] = useState(0);
  const item = items[i];

  useEffect(() => {
    setPlays(0);
    if (listen && item?.passage) {
      say(item.passage);
      setPlays(1);
    }
    return () => { stopSpeaking(); };
  }, [i, listen, item?.passage]);

  if (!item) return null;
  const answered = picked !== null;

  const next = () => {
    const r = [...results, picked === item.answer];
    setResults(r);
    setPicked(null);
    if (i + 1 >= items.length) onDone(r);
    else setI(i + 1);
  };

  return (
    <View style={{ gap: 12 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="label">Question {i + 1} of {items.length}</T>
        {item.level ? <T v="label">NCLC {item.level}</T> : null}
      </Row>
      <Bar value={i} max={items.length} color={C.ink} />
      {item.passage && !listen ? (
        <Card tone="#FFFDF8"><T v="body" style={{ lineHeight: 24 }}>{item.passage}</T></Card>
      ) : null}
      {item.passage && listen ? (
        <Card tone={C.blueSoft}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="h3">🎧 Écoutez</T>
            <Btn small kind="ghost" title={plays >= 2 && !answered ? 'No replays left' : 'Play again'} disabled={plays >= 2 && !answered}
              onPress={() => { say(item.passage!); setPlays(plays + 1); }} />
          </Row>
          {answered ? <T v="body" style={{ marginTop: 6 }}>{item.passage}</T> : <T v="small">The transcript appears after you answer. Two plays maximum.</T>}
        </Card>
      ) : null}
      <T v="fr">{item.q}</T>
      {item.options.map((o, k) => {
        const right = answered && k === item.answer;
        const wrong = answered && k === picked && k !== item.answer;
        return (
          <Pressable key={k} disabled={answered} onPress={() => { stopSpeaking(); setPicked(k); }}
            style={{
              padding: 14, borderRadius: 12, borderWidth: 1.5,
              borderColor: right ? C.green : wrong ? C.red : C.line,
              backgroundColor: right ? C.greenSoft : wrong ? C.redSoft : C.card,
            }}>
            <T v="body">{String.fromCharCode(65 + k)}.  {o}</T>
          </Pressable>
        );
      })}
      {answered ? (
        <>
          <Card tone={picked === item.answer ? C.greenSoft : C.goldSoft}>
            <T v="h3">{picked === item.answer ? 'Correct' : 'Not quite'}</T>
            <T v="small" color={C.ink}>{item.why}</T>
          </Card>
          <Btn title={i + 1 >= items.length ? 'See result' : 'Next'} onPress={next} />
        </>
      ) : null}
    </View>
  );
}
