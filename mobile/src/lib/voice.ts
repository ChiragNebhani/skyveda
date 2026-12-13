import * as Speech from 'expo-speech';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { streamChat, type Turn } from './ai';

export type CallState = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'muted' | 'idle';
export type CallLang = 'en-IN' | 'hi-IN';

export const VOICE_RULES = `
THIS IS A LIVE VOICE CALL. Your reply is spoken aloud by text-to-speech:
- Speak in 2 to 4 short, natural sentences. No markdown, no bullet points, no emojis, no headings.
- Sound like a warm person on the phone. Ask one short follow-up question when it helps.
- If the caller speaks Hindi in Devanagari, reply in Hindi (Devanagari). If they use Hinglish, reply in simple Hinglish (Roman script). Otherwise reply in Indian English.
- Write numbers and dates the way you would say them aloud.`;

const clean = (s: string) => s.replace(/\*\*|__|[*_#`>]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/\s+/g, ' ').trim();
const SENTENCE_END = /[.!?।]["')\]]?(\s|$)/;

/** Half-duplex voice conversation: on-device speech recognition → streaming Gemini → sentence-by-sentence TTS. */
export function useVoiceCall({ system, gender, greeting }: { system: string; gender: 'm' | 'f'; greeting: () => string }) {
  const [state, setState] = useState<CallState>('connecting');
  const [heard, setHeard] = useState('');
  const [said, setSaid] = useState('');
  const [lang, setLangState] = useState<CallLang>('en-IN');
  const [micOk, setMicOk] = useState(true);
  const stateRef = useRef<CallState>('connecting');
  const langRef = useRef<CallLang>('en-IN');
  const turns = useRef<Turn[]>([]);
  const queue = useRef<string[]>([]);
  const speaking = useRef(false);
  const streamDone = useRef(true);
  const muted = useRef(false);
  const alive = useRef(false);
  const finalText = useRef('');
  const emptyEnds = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const voices = useRef<{ en?: string; hi?: string }>({});
  const sysRef = useRef(system);
  sysRef.current = system;

  const set = (s: CallState) => { stateRef.current = s; setState(s); };

  useEffect(() => {
    Speech.getAvailableVoicesAsync().then((vs) => {
      // Google TTS on Android: x-ena/x-enc & x-hia/x-hic are female, x-end/x-ene & x-hid/x-hie are male.
      const want = gender === 'f' ? ['a', 'c'] : ['d', 'e'];
      const pick = (lng: string, code: string) => {
        const ofLang = vs.filter((v) => v.language?.toLowerCase().replace('_', '-').startsWith(lng));
        const byGender = ofLang.find((v) => want.some((w) => v.identifier.toLowerCase().includes(`-x-${code}${w}-`)) && !/network/i.test(v.identifier));
        return (byGender ?? ofLang.find((v) => !/network/i.test(v.identifier)) ?? ofLang[0])?.identifier;
      };
      voices.current = { en: pick('en-in', 'en'), hi: pick('hi-in', 'hi') };
    }).catch(() => {});
  }, [gender]);

  const listen = useCallback(() => {
    if (!alive.current || muted.current || speaking.current) return;
    finalText.current = '';
    setHeard('');
    if (!micOk) { set('idle'); return; }
    set('listening');
    try {
      ExpoSpeechRecognitionModule.start({
        lang: langRef.current, interimResults: true, continuous: false, addsPunctuation: true, maxAlternatives: 1,
        androidIntentOptions: { EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 1400, EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: 1400 },
      });
    } catch { setMicOk(false); set('idle'); }
  }, [micOk]);
  const listenRef = useRef(listen);
  listenRef.current = listen;

  const speakNext = useCallback(() => {
    if (!alive.current) return;
    const s = queue.current.shift();
    if (!s) {
      speaking.current = false;
      if (streamDone.current) listenRef.current();
      else set('thinking');
      return;
    }
    speaking.current = true;
    set('speaking');
    setSaid(s);
    const hi = /[ऀ-ॿ]/.test(s);
    Speech.speak(s, {
      language: hi ? 'hi-IN' : 'en-IN', voice: hi ? voices.current.hi : voices.current.en,
      rate: Platform.OS === 'ios' ? 0.52 : 1.0, pitch: gender === 'f' ? 1.04 : 0.9,
      onDone: () => speakNextRef.current(), onError: () => speakNextRef.current(),
      onStopped: () => { speaking.current = false; },
    });
  }, [gender]);
  const speakNextRef = useRef(speakNext);
  speakNextRef.current = speakNext;

  const enqueue = (raw: string) => {
    const s = clean(raw);
    if (!s) return;
    queue.current.push(s);
    if (!speaking.current) speakNextRef.current();
  };

  const ask = useCallback(async (text: string) => {
    if (!alive.current || !text.trim()) return;
    try { ExpoSpeechRecognitionModule.abort(); } catch {}
    set('thinking');
    setHeard(text);
    setSaid('');
    turns.current.push({ role: 'user', text });
    let full = '', buf = '';
    streamDone.current = false;
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      await streamChat(sysRef.current, turns.current.slice(-14), (piece) => {
        if (!alive.current || ctrl.signal.aborted) return;
        full += piece; buf += piece;
        let m: RegExpExecArray | null;
        while ((m = SENTENCE_END.exec(buf))) {
          const cut = m.index + m[0].length;
          enqueue(buf.slice(0, cut));
          buf = buf.slice(cut);
        }
      }, ctrl.signal);
      if (buf.trim() && !ctrl.signal.aborted) enqueue(buf);
    } catch {
      if (!full && !ctrl.signal.aborted) enqueue(langRef.current === 'hi-IN' ? 'माफ़ कीजिए, आवाज़ साफ़ नहीं आई। क्या आप दोबारा बोलेंगे?' : 'Sorry, the line was not clear. Could you say that again?');
    }
    turns.current.push({ role: 'model', text: clean(full) || '…' });
    if (ctrl.signal.aborted) return; // interrupted: talk() has already started listening
    streamDone.current = true;
    if (!speaking.current && queue.current.length === 0) listenRef.current();
  }, []);

  useSpeechRecognitionEvent('result', (ev) => {
    const t = ev.results?.[0]?.transcript ?? '';
    if (stateRef.current !== 'listening') return;
    setHeard(t);
    if (ev.isFinal) finalText.current = t;
  });
  useSpeechRecognitionEvent('end', () => {
    if (!alive.current || stateRef.current !== 'listening') return;
    const t = finalText.current.trim();
    if (t) { emptyEnds.current = 0; ask(t); return; }
    emptyEnds.current += 1;
    if (emptyEnds.current >= 4) { set('idle'); return; } // stop looping when nobody talks; tap mic to resume
    setTimeout(() => listenRef.current(), 250);
  });
  useSpeechRecognitionEvent('error', (ev) => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture' || ev.error === 'language-not-supported') {
      setMicOk(false);
      set('idle');
    }
  });

  const start = useCallback(async () => {
    alive.current = true;
    try {
      const avail = ExpoSpeechRecognitionModule.isRecognitionAvailable();
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!avail || !perm.granted) setMicOk(false);
    } catch { setMicOk(false); }
    const g = greeting();
    turns.current = [{ role: 'user', text: '(call connected)' }, { role: 'model', text: g }];
    streamDone.current = true;
    enqueue(g);
  }, [greeting]); // eslint-disable-line react-hooks/exhaustive-deps

  const end = useCallback(() => {
    alive.current = false;
    queue.current = [];
    abort.current?.abort();
    try { ExpoSpeechRecognitionModule.abort(); } catch {}
    Speech.stop().catch(() => {});
  }, []);

  useEffect(() => end, [end]);

  const toggleMute = useCallback(() => {
    muted.current = !muted.current;
    if (muted.current) {
      try { ExpoSpeechRecognitionModule.abort(); } catch {}
      if (!speaking.current) set('muted');
    } else if (!speaking.current && streamDone.current) listenRef.current();
    return muted.current;
  }, []);

  /** Cut the speaker off and listen (or simply start listening when idle). */
  const talk = useCallback(() => {
    abort.current?.abort();
    streamDone.current = true;
    queue.current = [];
    if (speaking.current) { Speech.stop().catch(() => {}); speaking.current = false; }
    emptyEnds.current = 0;
    muted.current = false;
    setTimeout(() => listenRef.current(), 120);
  }, []);

  const setLang = useCallback((l: CallLang) => {
    langRef.current = l;
    setLangState(l);
    if (stateRef.current === 'listening') { try { ExpoSpeechRecognitionModule.abort(); } catch {} setTimeout(() => listenRef.current(), 200); }
  }, []);

  return { state, heard, said, lang, setLang, micOk, start, end, toggleMute, talk, ask };
}
