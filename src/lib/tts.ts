import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

/**
 * iPhones mute app audio when the silent switch is on. Called once at startup so the
 * French voice plays anyway, like a podcast app. Not needed (and not available) on the web.
 */
export function initAudio() {
  if (Platform.OS !== 'web') setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
}

/**
 * Speak French with a Canadian voice when the device has one (falls back to fr-FR).
 * Kept synchronous: Safari only allows speech that starts directly from a tap.
 */
export function say(text: string, opts: { slow?: boolean; onDone?: () => void } = {}) {
  Speech.stop();
  Speech.speak(text, {
    language: 'fr-CA',
    rate: opts.slow ? 0.6 : 0.92,
    pitch: 1,
    onDone: opts.onDone,
    onStopped: opts.onDone,
    onError: opts.onDone,
  });
}

export const stopSpeaking = () => Speech.stop();
