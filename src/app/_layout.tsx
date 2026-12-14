import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppProvider } from '@/lib/app';
import { initAudio } from '@/lib/tts';
import { C } from '@/ui';

export default function RootLayout() {
  useEffect(() => { initAudio(); }, []);
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.ink },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitle: 'Back',
          contentStyle: { backgroundColor: C.paper },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="review" options={{ title: 'Review' }} />
        <Stack.Screen name="unit/[n]" options={{ title: 'Unit' }} />
        <Stack.Screen name="sound/[id]" options={{ title: 'Sound' }} />
        <Stack.Screen name="exam/mcq" options={{ title: 'Practice set' }} />
        <Stack.Screen name="exam/writing" options={{ title: 'Expression écrite' }} />
        <Stack.Screen name="roleplay/[id]" options={{ title: 'Expression orale' }} />
      </Stack>
    </AppProvider>
  );
}
