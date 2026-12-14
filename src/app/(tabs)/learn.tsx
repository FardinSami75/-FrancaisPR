import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { PHASES, UNITS } from '@/data/curriculum';
import { useApp } from '@/lib/app';
import { C, Card, Pill, Row, Screen, T } from '@/ui';

export default function Learn() {
  const router = useRouter();
  const { progress, currentUnit } = useApp();
  const status = new Map(progress.map((p) => [p.unit, p]));

  return (
    <Screen>
      <T v="small">52 units. A unit closes when you score 80% on its checkpoint, so you move as fast as you learn. Score 90% on a test-out to skip a lesson you already know.</T>
      {PHASES.map((ph) => (
        <View key={ph.id} style={{ gap: 8 }}>
          <Card tone={C.ink}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label" color="#9FB0C5">{ph.months}</T>
              <T v="label" color="#9FB0C5">{ph.nclc}</T>
            </Row>
            <T v="h2" color="#fff">{ph.title}</T>
            <T v="small" color="#C9D3E0">{ph.method}</T>
          </Card>
          {UNITS.filter((u) => u.phase === ph.id).map((u) => {
            const p = status.get(u.n);
            const done = p && p.status !== 'started';
            const open = u.n <= currentUnit;
            return (
              <Card key={u.n} onPress={open ? () => router.push(`/unit/${u.n}`) : undefined} style={{ opacity: open ? 1 : 0.55, paddingVertical: 12 }}>
                <Row gap={12}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? C.green : u.n === currentUnit ? C.red : C.line }}>
                    <T v="h3" color={done || u.n === currentUnit ? '#fff' : C.muted}>{done ? '✓' : open ? String(u.n) : '🔒'}</T>
                  </View>
                  <View style={{ flex: 1 }}>
                    <T v="h3">{u.n}. {u.title}</T>
                    <T v="small">{u.grammar}</T>
                  </View>
                  {p?.best_score != null ? <Pill text={`${Math.round(p.best_score * 100)}%`} tone={done ? C.greenSoft : C.goldSoft} /> : null}
                </Row>
              </Card>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
