import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ChatThread } from '@/components/ChatThread';
import { BookmarkSimple, CaretLeft, ChatCircleDots, NotePencil, Phone, User } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { PressScale, T, haptic } from '@/components/ui';
import { aiReady } from '@/lib/ai';
import { nakName, signName } from '@/lib/astro/engine';
import { useApp } from '@/lib/store';
import { SUGGESTIONS, useChart, vedaSystem } from '@/lib/veda';
import { C, R } from '@/theme';

export default function Veda() {
  const { profile, chart } = useChart();
  const messages = useApp((s) => s.veda);
  const setMessages = useApp((s) => s.setVeda);
  const freeLeft = useApp((s) => s.freeVedaLeft);
  const addPrediction = useApp((s) => s.addPrediction);
  const params = useLocalSearchParams<{ q?: string }>();
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const system = React.useMemo(() => vedaSystem(profile, chart), [profile, chart]);

  const header = (
    <View style={styles.header}>
      <Pressable hitSlop={12} onPress={() => router.navigate('/')} style={styles.iconBtn}><CaretLeft size={22} color={C.ink} weight="bold" /></Pressable>
      <LogoMark size={36} />
      <View style={{ flex: 1 }}>
        <T v="title">Veda</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: aiReady() ? C.success : C.danger }} />
          <T v="caption" numberOfLines={1} style={{ flexShrink: 1 }}>{aiReady() ? 'AI astrologer · reads your chart' : 'AI key not set'}</T>
        </View>
      </View>
      <Pressable hitSlop={8} onPress={() => router.push('/call/veda')} style={styles.callBtn}><Phone size={17} color={C.white} weight="fill" /><T v="label" color={C.white}>Call</T></Pressable>
      {messages.length ? (
        <Pressable hitSlop={12} onPress={() => { haptic(); setMessages([]); }} style={styles.iconBtn}><NotePencil size={21} color={C.ink} /></Pressable>
      ) : null}
    </View>
  );

  const empty = (send: (t: string) => void) => (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 22 }} keyboardShouldPersistTaps="handled">
      <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 10 }}>
        <T v="display">Namaste{profile ? `, ${profile.name.split(' ')[0]}` : ''}.</T>
        <T v="body" style={{ fontSize: 17, lineHeight: 25 }}>I’ve read your birth chart. Ask me about career, love, marriage, money or timing — I’ll answer from your planets, not a generic horoscope.</T>
      </Animated.View>
      {chart ? (
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.chartRow}>
          {[['Lagna', signName(chart.ascendant.sign)], ['Moon', signName(chart.moonSign)], ['Nakshatra', nakName(chart.nakshatra)], ['Dasha', `${chart.current.maha.lord}–${chart.current.antar.lord}`]].map(([k, v]) => (
            <View key={k} style={styles.chartChip}>
              <T v="overline" style={{ fontSize: 9 }}>{k}</T>
              <T v="label" style={{ fontSize: 13 }} numberOfLines={1}>{v}</T>
            </View>
          ))}
        </Animated.View>
      ) : null}
      <View style={{ gap: 10 }}>
        <T v="overline">Try asking</T>
        {SUGGESTIONS.map((s, i) => (
          <Animated.View key={s} entering={FadeInDown.delay(180 + i * 60).duration(450)}>
            <PressScale onPress={() => send(s)} scaleTo={0.98}>
              <View style={styles.sugg}>
                <ChatCircleDots size={19} color={C.violet} weight="duotone" />
                <T v="bodyMed" style={{ flex: 1 }}>{s}</T>
              </View>
            </PressScale>
          </Animated.View>
        ))}
      </View>
      <T v="caption" center>{freeLeft} free questions left today · Hindi, English & Hinglish</T>
    </ScrollView>
  );

  return (
    <ChatThread
      system={system}
      messages={messages}
      setMessages={setMessages}
      header={header}
      empty={empty}
      initialPrompt={params.q}
      placeholder="Ask Veda about your chart…"
      avatar={<LogoMark size={28} />}
      onSend={() => { useApp.setState((s) => ({ freeVedaLeft: Math.max(0, s.freeVedaLeft - 1) })); return true; }}
      replyFooter={(m) => m.text.startsWith('⚠️') ? null : (
        <View style={styles.footer}>
          <Pressable hitSlop={8} style={styles.action} onPress={() => { if (saved[m.id]) return; haptic('success'); addPrediction(m.text.replace(/\*\*/g, '').slice(0, 220), 'Veda (AI)'); setSaved((x) => ({ ...x, [m.id]: true })); }}>
            <BookmarkSimple size={15} color={saved[m.id] ? C.primary : C.muted} weight={saved[m.id] ? 'fill' : 'regular'} />
            <T v="caption" color={saved[m.id] ? C.primary : C.muted}>{saved[m.id] ? 'Saved to journal' : 'Save prediction'}</T>
          </Pressable>
          <Pressable hitSlop={8} style={styles.action} onPress={() => router.push('/astrologers')}>
            <User size={15} color={C.muted} />
            <T v="caption">Ask a human expert</T>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: C.violet },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  chartRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chartChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, minWidth: '47%', flexGrow: 1 },
  sugg: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  footer: { flexDirection: 'row', gap: 16, marginTop: 10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
