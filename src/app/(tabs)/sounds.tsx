import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { FIT_LABEL, QUEBEC_WORDS, SOUNDS, TYPE_LABEL, type Fit, type SoundType } from '@/data/phonetics';
import { say } from '@/lib/tts';
import { C, Card, Pill, Row, Screen, T } from '@/ui';

const FIT_TONE: Record<Fit, [string, string]> = { same: [C.greenSoft, C.green], close: [C.goldSoft, C.gold], new: [C.redSoft, C.red] };
const TYPES = Object.keys(TYPE_LABEL) as SoundType[];

export default function Sounds() {
  const router = useRouter();
  const [fit, setFit] = useState<Fit | 'all'>('all');
  const counts = { same: 0, close: 0, new: 0 } as Record<Fit, number>;
  SOUNDS.forEach((s) => counts[s.fit]++);

  return (
    <Screen>
      <Card tone={C.goldSoft}>
        <T v="h3">বাংলা আপনার গোপন অস্ত্র</T>
        <T v="small" color={C.ink}>Bangla already contains {counts.same} of these French sounds, including the nasal vowels (চন্দ্রবিন্দু) and dental ত/দ that English speakers struggle with. Spend your time on the {counts.new} marked “New sound”.</T>
      </Card>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['all', 'new', 'close', 'same'] as const).map((f) => (
          <Pressable key={f} onPress={() => setFit(f)}
            style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: fit === f ? C.ink : '#fff', borderWidth: 1, borderColor: fit === f ? C.ink : C.line }}>
            <T v="small" color={fit === f ? '#fff' : C.ink}>{f === 'all' ? 'All' : `${FIT_LABEL[f]} (${counts[f]})`}</T>
          </Pressable>
        ))}
      </Row>
      {TYPES.map((type) => {
        const list = SOUNDS.filter((s) => s.type === type && (fit === 'all' || s.fit === fit));
        if (!list.length) return null;
        return (
          <View key={type} style={{ gap: 8 }}>
            <T v="label">{TYPE_LABEL[type]}</T>
            {list.map((s) => (
              <Card key={s.id} onPress={() => router.push(`/sound/${s.id}`)} style={{ paddingVertical: 12 }}>
                <Row gap={12}>
                  <View style={{ width: 62, alignItems: 'center' }}>
                    <T v="h2" style={{ fontSize: s.ipa.length > 3 ? 16 : 24 }}>{s.ipa}</T>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T v="h3">{s.spellings}</T>
                    <T v="bn">{s.bn}</T>
                  </View>
                  <Pill text={FIT_LABEL[s.fit]} tone={FIT_TONE[s.fit][0]} color={FIT_TONE[s.fit][1]} />
                </Row>
              </Card>
            ))}
          </View>
        );
      })}
      {fit === 'all' ? (
        <View style={{ gap: 8 }}>
          <T v="label">Words you will hear in Canada</T>
          <Card>
            {QUEBEC_WORDS.map(([qc, en, bn, note], i) => (
              <Pressable key={qc} onPress={() => say(qc.replace(/ \/ /g, ', '))} style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                <T v="fr">{qc}</T>
                <T v="small" color={C.ink}>{en} · {bn}</T>
                <T v="small">{note}</T>
              </Pressable>
            ))}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}
