import { Redirect, Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import { useApp } from '@/lib/app';
import { C, Loading } from '@/ui';

const icon = (glyph: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{glyph}</Text>
);

export default function TabsLayout() {
  const { session, loading } = useApp();
  if (loading) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: C.paper }}><Loading /></View>;
  if (!session) return <Redirect href="/sign-in" />;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.ink },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: C.red,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.line },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', headerTitle: 'FrançaisPR', tabBarIcon: icon('🍁') }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', headerTitle: 'Curriculum', tabBarIcon: icon('📘') }} />
      <Tabs.Screen name="sounds" options={{ title: 'Sounds', headerTitle: 'Phonetics Lab', tabBarIcon: icon('🗣️') }} />
      <Tabs.Screen name="exam" options={{ title: 'Exam', headerTitle: 'Exam Simulator', tabBarIcon: icon('📝') }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', headerTitle: 'NCLC Readiness', tabBarIcon: icon('📊') }} />
    </Tabs>
  );
}
