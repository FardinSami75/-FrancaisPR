import type { ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View,
  type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const C = {
  ink: '#12263F',
  paper: '#F6F2EA',
  card: '#FFFFFF',
  line: '#E4DDCF',
  red: '#C8102E',
  redSoft: '#FBE9EC',
  green: '#23775A',
  greenSoft: '#E4F3EC',
  gold: '#B8862B',
  goldSoft: '#FAF1DC',
  blueSoft: '#E6EEF8',
  muted: '#667085',
};

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'label' | 'fr' | 'bn';
const variants: Record<Variant, TextStyle> = {
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '700', color: C.ink },
  h3: { fontSize: 16, fontWeight: '700', color: C.ink },
  body: { fontSize: 15, lineHeight: 22, color: C.ink },
  small: { fontSize: 13, lineHeight: 18, color: C.muted },
  label: { fontSize: 11, fontWeight: '700', color: C.muted, letterSpacing: 1, textTransform: 'uppercase' },
  fr: { fontSize: 17, lineHeight: 24, fontWeight: '600', color: C.ink },
  bn: { fontSize: 15, lineHeight: 24, color: '#3B4A5E' },
};

export function T({ v = 'body', style, children, color }: { v?: Variant; style?: StyleProp<TextStyle>; children: ReactNode; color?: string }) {
  return <Text style={[variants[v], color ? { color } : null, style]}>{children}</Text>;
}

export function Screen({ children, scroll = true, pad = true }: { children: ReactNode; scroll?: boolean; pad?: boolean }) {
  const inner = <View style={[pad && { padding: 16 }, { gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' }, !scroll && { flex: 1 }]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.paper }} edges={['left', 'right']}>
      {scroll ? <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Card({ children, style, onPress, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: string }) {
  const s = [styles.card, tone ? { backgroundColor: tone, borderColor: tone } : null, style];
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.85 }]}>{children}</Pressable>;
  return <View style={s}>{children}</View>;
}

export function Btn({ title, onPress, kind = 'primary', disabled, loading, small, fg: fgOverride }: {
  title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'accent' | 'quiet'; disabled?: boolean; loading?: boolean; small?: boolean; fg?: string;
}) {
  const bg = kind === 'primary' ? C.ink : kind === 'accent' ? C.red : kind === 'quiet' ? 'transparent' : C.card;
  const fg = fgOverride ?? (kind === 'primary' || kind === 'accent' ? '#fff' : C.ink);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn, small && { paddingVertical: 8, paddingHorizontal: 12 },
        { backgroundColor: bg, borderColor: kind === 'ghost' ? C.line : bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>}
    </Pressable>
  );
}

export function Pill({ text, tone = C.blueSoft, color = C.ink }: { text: string; tone?: string; color?: string }) {
  return (
    <View style={{ backgroundColor: tone, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99, alignSelf: 'flex-start' }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color }}>{text}</Text>
    </View>
  );
}

export function Bar({ value, max = 1, color = C.green, mark }: { value: number; max?: number; color?: string; mark?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <View style={{ height: 10, backgroundColor: C.line, borderRadius: 99 }}>
      <View style={{ width: `${pct}%`, height: 10, backgroundColor: color, borderRadius: 99 }} />
      {mark !== undefined && <View style={{ position: 'absolute', left: `${(mark / max) * 100}%`, top: -3, width: 2, height: 16, backgroundColor: C.ink }} />}
    </View>
  );
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Loading({ text }: { text?: string }) {
  return (
    <View style={{ padding: 32, alignItems: 'center', gap: 12 }}>
      <ActivityIndicator color={C.ink} size="large" />
      {text ? <T v="small" style={{ textAlign: 'center' }}>{text}</T> : null}
    </View>
  );
}

export function Notice({ text, tone = 'warn' }: { text: string; tone?: 'warn' | 'error' | 'info' }) {
  const bg = tone === 'error' ? C.redSoft : tone === 'info' ? C.blueSoft : C.goldSoft;
  return (
    <View style={{ backgroundColor: bg, padding: 12, borderRadius: 12 }}>
      <T v="small" color={C.ink}>{text}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.line, gap: 8 },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
