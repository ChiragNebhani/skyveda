import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { streamChat } from '@/lib/ai';
import { uid, type ChatMsg } from '@/lib/store';
import { C, F, R, FS } from '@/theme';

import { ArrowUp, Stop } from './icons';
import { Markdown } from './Markdown';
import { TypingDots } from './Typing';
import { PressScale, T, haptic } from './ui';

type Props = {
  system: string;
  messages: ChatMsg[];
  setMessages: (m: ChatMsg[]) => void;
  header: React.ReactNode;
  empty: (send: (t: string) => void) => React.ReactNode;
  placeholder?: string;
  avatar: React.ReactNode;
  replyFooter?: (m: ChatMsg) => React.ReactNode;
  onSend?: () => boolean; // return false to block
  bottomSlot?: React.ReactNode;
  initialPrompt?: string;
};

/** Smooth streaming chat (typewriter catch-up) used by Veda and consultations. */
export function ChatThread({ system, messages, setMessages, header, empty, placeholder = 'Ask anything…', avatar, replyFooter, onSend, bottomSlot, initialPrompt }: Props) {
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [live, setLive] = useState<{ id: string; text: string } | null>(null);
  const target = useRef('');
  const shown = useRef('');
  const done = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;
  const sentInitial = useRef(false);

  // Typewriter: reveal buffered text smoothly, faster when far behind.
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      const gap = target.current.length - shown.current.length;
      if (gap > 0) {
        const step = Math.max(2, Math.ceil(gap / 7));
        shown.current = target.current.slice(0, shown.current.length + step);
        setLive((l) => (l ? { ...l, text: shown.current } : l));
      } else if (done.current) {
        clearInterval(t);
        const final: ChatMsg = { id: live.id, role: 'model', text: target.current, at: Date.now() };
        setMessages([...msgsRef.current, final]);
        setLive(null);
        setStreaming(false);
        haptic();
      }
    }, 24);
    return () => clearInterval(t);
  }, [live?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || streaming) return;
    if (onSend && !onSend()) return;
    haptic('medium');
    const user: ChatMsg = { id: uid(), role: 'user', text, at: Date.now() };
    const history = [...msgsRef.current, user];
    setMessages(history);
    setInput('');
    setStreaming(true);
    setWaiting(true);
    target.current = ''; shown.current = ''; done.current = false;
    const id = uid();
    abort.current = new AbortController();
    try {
      await streamChat(system, history.slice(-16).map((m) => ({ role: m.role, text: m.text })), (piece) => {
        if (!target.current) { setWaiting(false); setLive({ id, text: '' }); }
        target.current += piece;
      }, abort.current.signal);
      if (!target.current) throw new Error('Empty reply');
      done.current = true;
    } catch (e: any) {
      setWaiting(false);
      if (target.current) { done.current = true; return; }
      const msg = e?.name === 'AbortError' ? 'Stopped.' : `⚠️ ${e?.message ?? 'Something went wrong. Please try again.'}`;
      setMessages([...history, { id, role: 'model', text: msg, at: Date.now() }]);
      setLive(null);
      setStreaming(false);
    }
  }, [streaming, system, setMessages, onSend]);

  useEffect(() => {
    if (initialPrompt && !sentInitial.current) { sentInitial.current = true; setTimeout(() => send(initialPrompt), 300); }
  }, [initialPrompt, send]);

  const stop = () => { abort.current?.abort(); done.current = true; };

  const data: (ChatMsg & { live?: boolean })[] = [...messages];
  if (live) data.push({ id: live.id, role: 'model', text: live.text, at: Date.now(), live: true });
  const reversed = data.slice().reverse();

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.bg }} keyboardVerticalOffset={0}>
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 16, borderBottomWidth: messages.length ? 1 : 0, borderBottomColor: C.line, backgroundColor: C.bg }}>{header}</View>
      {data.length === 0 && !waiting ? (
        <View style={{ flex: 1 }}>{empty(send)}</View>
      ) : (
        <FlatList
          inverted
          data={reversed}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 18 }}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={waiting ? (
            <Animated.View entering={FadeIn} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              {avatar}
              <TypingDots />
            </Animated.View>
          ) : undefined}
          renderItem={({ item }) => item.role === 'user' ? (
            <Animated.View entering={FadeInUp.duration(250)} style={styles.userWrap}>
              <View style={styles.userBubble}><T v="body" color={C.ink} style={{ fontSize: 15.5, lineHeight: 22 }}>{item.text}</T></View>
            </Animated.View>
          ) : (
            <Animated.View entering={item.live ? FadeIn : undefined} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ paddingTop: 2 }}>{avatar}</View>
              <View style={{ flex: 1 }}>
                <Markdown text={item.text + (item.live ? ' ▍' : '')} />
                {!item.live && replyFooter ? replyFooter(item) : null}
              </View>
            </Animated.View>
          )}
        />
      )}
      {bottomSlot}
      <Animated.View entering={FadeInDown.duration(400)} style={[styles.inputWrap, { paddingBottom: Math.max(insets.bottom, 10) + 4 }]}>
        <View style={styles.inputBox}>
          <TextInput
            maxFontSizeMultiplier={FS}
            value={input}
            onChangeText={setInput}
            placeholder={placeholder}
            placeholderTextColor={C.faint}
            multiline
            style={styles.input}
            onSubmitEditing={Platform.OS === 'web' ? () => send(input) : undefined}
            blurOnSubmit={Platform.OS === 'web'}
          />
          <PressScale onPress={() => (streaming ? stop() : send(input))} scaleTo={0.88} haptics={false}>
            <View style={[styles.send, { backgroundColor: streaming ? C.primaryDeep : input.trim() ? C.primary : C.line }]}>
              {streaming ? <Stop size={15} color={C.white} weight="fill" /> : <ArrowUp size={20} color={input.trim() ? C.white : C.muted} weight="bold" />}
            </View>
          </PressScale>
        </View>
        <T v="caption" center style={{ marginTop: 8, fontSize: 11, color: C.faint }}>Guidance, not guarantees. For health, legal or money decisions consult a professional.</T>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  userWrap: { alignItems: 'flex-end', paddingLeft: 48 },
  userBubble: { backgroundColor: '#FFE7D3', paddingHorizontal: 16, paddingVertical: 11, borderRadius: 22, borderBottomRightRadius: 6 },
  inputWrap: { paddingHorizontal: 14, paddingTop: 8, backgroundColor: C.bg },
  inputBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: C.surface, borderRadius: R.xl, borderWidth: 1, borderColor: C.line, paddingLeft: 18, paddingRight: 6, paddingVertical: 6, minHeight: 56 },
  input: { flex: 1, fontFamily: F.sans, fontSize: 16, color: C.ink, maxHeight: 140, paddingTop: 11, paddingBottom: 11 },
  send: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
