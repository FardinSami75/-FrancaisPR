import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { fixRequest } from '@/lib/prompts';
import { importReply, type Checked } from '@/lib/validate';
import { Btn, C, Card, Notice, Row, T } from '@/ui';

/**
 * The free "Claude bridge": copy a prompt, run it in any Claude chat, paste the reply back.
 * The reply is checked before anything is imported.
 */
export function ClaudeBridge<T>({
  prompt, check, onImport, what, chatSteps,
}: {
  prompt: string;
  check: (j: unknown) => Checked<T>;
  onImport: (value: T) => void | Promise<void>;
  what: string; // e.g. "your lesson"
  chatSteps?: string; // extra instructions for step 2 (roleplays)
}) {
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [reply, setReply] = useState('');
  const [errors, setErrors] = useState<string[] | null>(null);
  const [fixCopied, setFixCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(prompt);
    setCopied(true);
  };
  const paste = async () => setReply(await Clipboard.getStringAsync());
  const doImport = async () => {
    const res = importReply(reply, check);
    if (!res.ok) {
      setErrors(res.errors);
      setFixCopied(false);
      return;
    }
    setErrors(null);
    setBusy(true);
    try {
      await onImport(res.value);
    } finally {
      setBusy(false);
    }
  };

  const input = {
    minHeight: 110, maxHeight: 220, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line,
    padding: 12, fontSize: 13, color: C.ink, fontFamily: 'Courier',
  } as const;

  return (
    <View style={{ gap: 10 }}>
      <Card>
        <T v="label">Step 1 · Copy the prompt</T>
        <Row>
          <View style={{ flex: 1 }}><Btn title={copied ? 'Copied ✓  (copy again)' : 'Copy prompt'} onPress={copy} /></View>
          <Btn kind="ghost" title={showPrompt ? 'Hide' : 'View'} onPress={() => setShowPrompt(!showPrompt)} />
        </Row>
        {showPrompt ? <T v="small" style={{ fontFamily: 'Courier' }}>{prompt}</T> : null}
      </Card>

      <Card>
        <T v="label">Step 2 · Run it in Claude</T>
        <T v="small" color={C.ink}>
          {chatSteps ?? `Paste the prompt into any Claude chat (a new chat on the free plan works) and send it. Wait for Claude to finish writing ${what}.`}
        </T>
        <Btn kind="ghost" title="Open Claude" onPress={() => Linking.openURL('https://claude.ai/new')} />
      </Card>

      <Card>
        <T v="label">Step 3 · Paste Claude's reply here</T>
        <T v="small">Use the copy button under Claude's reply (or under its code block) so you get all of it.</T>
        <TextInput value={reply} onChangeText={(v) => { setReply(v); setErrors(null); }} multiline placeholder='```json { … } ```' placeholderTextColor={C.muted}
          autoCorrect={false} autoCapitalize="none" spellCheck={false} textAlignVertical="top" style={input} />
        <Row>
          <View style={{ flex: 1 }}><Btn kind="ghost" title="Paste from clipboard" onPress={paste} /></View>
          <View style={{ flex: 1 }}><Btn kind="accent" title="Check + import" onPress={doImport} loading={busy} disabled={!reply.trim()} /></View>
        </Row>
        {errors ? (
          <>
            <Notice tone="error" text={`Not imported. ${errors.slice(0, 6).join(' · ')}${errors.length > 6 ? ` · and ${errors.length - 6} more` : ''}`} />
            <Btn small kind="ghost" title={fixCopied ? 'Copied ✓ Paste it into the same Claude chat' : 'Copy a fix request for Claude'}
              onPress={async () => { await Clipboard.setStringAsync(fixRequest(errors)); setFixCopied(true); }} />
          </>
        ) : null}
      </Card>
    </View>
  );
}
