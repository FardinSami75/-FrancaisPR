import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { useApp } from '@/lib/app';
import { supabase } from '@/lib/supabase';
import { Btn, C, Notice, T } from '@/ui';

export default function SignIn() {
  const { session } = useApp();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (session) return <Redirect href="/" />;

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    const res = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() }, ...(Platform.OS === 'web' && typeof window !== 'undefined' ? { emailRedirectTo: window.location.href.replace(/sign-in.*$/, '') } : {}) } });
    setBusy(false);
    if (res.error) setMsg(res.error.message);
    else if (mode === 'up' && !res.data.session) setMsg('Check your email to confirm your account, then sign in.');
  };

  const input = { backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 16, color: C.ink } as const;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.ink, justifyContent: 'center', padding: 24 }}>
      <View style={{ gap: 12, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
        <Image source={require('@/assets/images/icon.png')} style={{ width: 84, height: 84, borderRadius: 20, marginBottom: 4 }} />
        <T v="h1" color="#fff" style={{ fontSize: 36 }}>Français<T v="h1" color={C.red} style={{ fontSize: 36 }}>PR</T></T>
        <T v="body" color="#C9D3E0">ফরাসি শিখুন, NCLC 7 অর্জন করুন।{'\n'}From zero to NCLC 7 for Canadian PR.</T>
        <View style={{ height: 8 }} />
        {mode === 'up' ? <TextInput style={input} placeholder="First name" placeholderTextColor={C.muted} value={name} onChangeText={setName} /> : null}
        <TextInput style={input} placeholder="Email" placeholderTextColor={C.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={input} placeholder="Password" placeholderTextColor={C.muted} secureTextEntry value={password} onChangeText={setPassword} />
        {msg ? <Notice text={msg} /> : null}
        <Btn kind="accent" title={mode === 'in' ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} disabled={!email || password.length < 6} />
        <Btn kind="quiet" fg="#C9D3E0" title={mode === 'in' ? 'New here? Create an account' : 'Have an account? Sign in'} onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null); }} />
        <T v="small" color="#9FB0C5" style={{ textAlign: 'center' }}>Uses the same login as your other apps on this Supabase project.</T>
      </View>
    </KeyboardAvoidingView>
  );
}
