import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { COGNATES, PATTERNS } from '@/data/cognates';
import { useApp } from '@/lib/app';
import { cardMode, previewInterval, schedule, type Grade, type SrsState } from '@/lib/srs';
import { supabase } from '@/lib/supabase';
import { say } from '@/lib/tts';
import { Bar, Btn, C, Card, Loading, Notice, Row, Screen, T } from '@/ui';

interface DbCard extends SrsState {
  id: string; front: string; en: string; bn: string; ipa: string; bn_phon: string; emoji: string;
  ex_fr: string | null; ex_en: string | null; tag: string | null;
}

const GRADES: { g: Grade; label: string; color: string }[] = [
  { g: 0, label: 'Again', color: C.red },
  { g: 1, label: 'Hard', color: C.gold },
  { g: 2, label: 'Good', color: C.green },
  { g: 3, label: 'Easy', color: C.ink },
];

export default function Review() {
  const { session, currentUnit, addCards, reload, cardCount } = useApp();
  const uid = session?.user.id;
  const [queue, setQueue] = useState<DbCard[] | null>(null);
  const [total, setTotal] = useState(0);
  const [shown, setShown] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!uid) return;
    const { data, error } = await supabase.from('fpr_cards').select('*').eq('user_id', uid)
      .lte('due_at', new Date().toISOString()).order('due_at').limit(30);
    if (error) setMsg(error.message);
    setQueue((data ?? []) as DbCard[]);
    setTotal(data?.length ?? 0);
    setShown(false);
  }, [uid]);

  useEffect(() => { load(); }, [load]);

  const card = queue?.[0];
  const mode = card ? cardMode(card) : 'recognition';

  useEffect(() => {
    if (card && mode === 'recognition') say(card.front);
  }, [card?.id, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const reveal = () => {
    setShown(true);
    if (card && mode === 'production') say(card.front);
  };

  const grade = async (g: Grade) => {
    if (!card || !queue) return;
    const next = schedule(card, g);
    const rest = queue.slice(1);
    // a failed card comes back at the end of this session
    setQueue(g === 0 ? [...rest, { ...card, ...next }] : rest);
    setShown(false);
    await supabase.from('fpr_cards').update({ ...next, last_reviewed: new Date().toISOString() }).eq('id', card.id);
    if (!rest.length && g !== 0) reload();
  };

  const available = PATTERNS.filter((p) => p.unit <= Math.max(currentUnit, 1));
  const addPack = async (unit: number) => {
    const n = await addCards(COGNATES.filter((c) => c.unit === unit)).catch((e) => { setMsg((e as Error).message); return 0; });
    setMsg(n ? `Added ${n} cards.` : 'That pack is already in your deck.');
    load();
  };

  if (!queue) return <Screen><Loading /></Screen>;

  if (!card) {
    return (
      <Screen>
        <Card tone={C.greenSoft}>
          <T v="h2">{cardCount ? 'Nothing due right now 🎉' : 'Your deck is empty'}</T>
          <T v="small" color={C.ink}>{cardCount ? `${cardCount} cards in your deck. New reviews appear as cards come due.` : 'Add a cognate pack below to start.'}</T>
        </Card>
        {msg ? <Notice tone="info" text={msg} /> : null}
        <T v="label">Cognate packs unlocked so far</T>
        {available.map((p) => (
          <Card key={p.id}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <T v="h3">{p.title}</T>
                <T v="small">{p.rule}</T>
              </View>
              <Btn small kind="ghost" title="Add" onPress={() => addPack(p.unit)} />
            </Row>
          </Card>
        ))}
        <T v="small">More packs unlock as you move through units 1–11. Lesson vocabulary is added automatically when you pass a unit.</T>
      </Screen>
    );
  }

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="label">{queue.length} left</T>
        <T v="label">{mode === 'recognition' ? 'Hear + read → meaning' : 'Picture + meaning → say it in French'}</T>
      </Row>
      <Bar value={total - queue.length} max={Math.max(total, 1)} color={C.ink} />

      <Pressable onPress={shown ? () => say(card.front) : reveal}>
        <Card style={{ minHeight: 320, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {mode === 'recognition' ? (
            <>
              <T v="h1" style={{ fontSize: 34, textAlign: 'center' }}>{card.front}</T>
              <T v="small">🔊 tap to replay once revealed</T>
            </>
          ) : (
            <>
              <T v="h1" style={{ fontSize: 64 }}>{card.emoji}</T>
              <T v="h2" style={{ textAlign: 'center' }}>{card.en}</T>
              <T v="bn" style={{ textAlign: 'center' }}>{card.bn}</T>
            </>
          )}
          {shown ? (
            <View style={{ alignItems: 'center', gap: 6, marginTop: 8, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12, alignSelf: 'stretch' }}>
              {mode === 'recognition' ? (
                <>
                  <T v="h1" style={{ fontSize: 56 }}>{card.emoji}</T>
                  <T v="h2" style={{ textAlign: 'center' }}>{card.en}</T>
                  <T v="bn" style={{ textAlign: 'center' }}>{card.bn}</T>
                </>
              ) : <T v="h1" style={{ fontSize: 34, textAlign: 'center' }}>{card.front}</T>}
              <T v="body" color={C.muted}>/{card.ipa}/</T>
              <T v="bn" color={C.red}>{card.bn_phon}</T>
              {card.ex_fr ? <T v="small" style={{ textAlign: 'center' }}>{card.ex_fr}{'\n'}{card.ex_en}</T> : null}
              {card.tag ? <T v="label">{card.tag}</T> : null}
            </View>
          ) : <T v="small" style={{ marginTop: 12 }}>{mode === 'production' ? 'Say it out loud, then tap' : 'Tap to reveal'}</T>}
        </Card>
      </Pressable>

      {shown ? (
        <Row>
          {GRADES.map(({ g, label, color }) => (
            <Pressable key={g} onPress={() => grade(g)} style={{ flex: 1, backgroundColor: color, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}>
              <T v="h3" color="#fff">{label}</T>
              <T v="small" color="#fff">{previewInterval(card, g)}</T>
            </Pressable>
          ))}
        </Row>
      ) : <Btn title="Show answer" onPress={reveal} />}
    </Screen>
  );
}
