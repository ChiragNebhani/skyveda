import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowUp, Info, Microphone, MicrophoneSlash, Phone, PhoneDisconnect, ShieldCheck, Star, Timer, Translate, Wallet,
} from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { BackButton, Button, Card, Divider, Img, PressScale, Row, T, Verified, haptic, inr } from '@/components/ui';
import { nakName, signName } from '@/lib/astro/engine';
import { expertById, rate } from '@/lib/data';
import { useApp } from '@/lib/store';
import { consultSystem, useChart, vedaSystem } from '@/lib/veda';
import { VOICE_RULES, useVoiceCall, type CallState } from '@/lib/voice';
import { C, F, GRADIENTS, R, FS } from '@/theme';
import { useBackStep } from '@/lib/back';

const VEDA_RATE = 5;

export default function Call() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isVeda = id === 'veda';
  const e = isVeda ? undefined : expertById(id);
  const insets = useSafeAreaInsets();
  const { profile, chart } = useChart();
  const wallet = useApp((s) => s.wallet);
  const freeSecs = useApp((s) => s.freeCallSecs);
  const logSession = useApp((s) => s.logSession);
  const price = isVeda ? VEDA_RATE : e ? rate(e, 'call').now : 20;
  const name = isVeda ? 'Veda' : e?.name ?? 'Astrologer';
  const short = isVeda ? 'Veda' : name.replace(/^(Pt\.|Dr\.|Acharya|Swami) /, '').split(' ')[0];
  const first = profile?.name.split(' ')[0] ?? '';
  const [phase, setPhase] = useState<'intro' | 'ringing' | 'live' | 'ended'>('intro');
  const [secs, setSecs] = useState(0);
  const [spent, setSpent] = useState(0);
  const [mutedUi, setMutedUi] = useState(false);
  const [rating, setRating] = useState(0);
  const [typed, setTyped] = useState('');
  const freeAtStart = useRef(isVeda ? freeSecs : 0);

  const system = useMemo(() => {
    const base = isVeda ? vedaSystem(profile, chart) : consultSystem(name, e?.skills.join(', ') ?? 'Vedic', profile, chart);
    return base + '\n' + VOICE_RULES;
  }, [isVeda, profile, chart, name, e]);

  const greeting = useCallback(() => {
    const chartBit = chart ? ` I have your chart open: ${signName(chart.moonSign)} Moon, ${nakName(chart.nakshatra)} nakshatra.` : '';
    return isVeda
      ? `Namaste ${first}! This is Veda, your SkyVeda astrologer.${chartBit} What would you like to know today?`
      : `Namaste ${first} ji, ${short} here.${chartBit} Please tell me, what is on your mind?`;
  }, [isVeda, first, short, chart]);

  const call = useVoiceCall({ system, gender: isVeda ? 'f' : e?.gender ?? 'm', greeting });

  // Ringing → live
  useEffect(() => {
    if (phase !== 'ringing') return;
    haptic('medium');
    const t = setTimeout(() => { haptic('success'); setPhase('live'); call.start(); }, 2800);
    return () => clearTimeout(t);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Per-minute billing (Veda: free seconds first)
  const secsRef = useRef(0), spentRef = useRef(0), phaseRef = useRef(phase);
  phaseRef.current = phase;
  useEffect(() => {
    if (phase !== 'live') return;
    const t = setInterval(() => {
      const n = ++secsRef.current;
      setSecs(n);
      if (isVeda && n <= freeAtStart.current) useApp.setState((st) => ({ freeCallSecs: Math.max(0, st.freeCallSecs - 1) }));
      const paid = n - freeAtStart.current;
      if (paid > 0 && paid % 60 === 1) {
        if (useApp.getState().spend(price, isVeda ? 'Veda AI call' : `Call with ${name}`)) { spentRef.current += price; setSpent(spentRef.current); }
        else finish();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  function finish() {
    call.end();
    if (phaseRef.current === 'live') logSession({ who: isVeda ? 'veda' : e?.id ?? '', mode: 'call', secs: secsRef.current, amount: spentRef.current });
    phaseRef.current = 'ended';
    setPhase('ended');
  }

  // Android back during ringing or a live call hangs up properly.
  useBackStep(phase === 'ringing' || phase === 'live', finish);

  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const freeLeft = Math.max(0, freeAtStart.current - secs);
  const grad = isVeda ? GRADIENTS.veda : GRADIENTS.warm;
  const accent = isVeda ? C.violet : C.primary;
  const avatar = (size: number) => isVeda ? <LogoMark size={size} /> : <Img source={e?.photo} style={{ width: size, height: size, borderRadius: size / 2 }} />;

  if (phase === 'intro') {
    const canPay = (isVeda && freeSecs > 0) || wallet >= price;
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <BackButton />
          <T v="h3" style={{ flex: 1 }}>{isVeda ? 'Call Veda AI' : 'Start call'}</T>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: 'center', gap: 8 }}>
          {avatar(104)}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <T v="h2">{name}</T>
            {isVeda ? null : <Verified size={18} />}
          </View>
          <T v="small" center>{isVeda ? 'AI astrologer · knows your full birth chart · Hindi & English' : e?.skills.join(' · ')}</T>
        </Animated.View>
        <Card style={{ marginTop: 24, gap: 12 }}>
          {isVeda && freeSecs > 0 ? <Row label="Free minutes left" value={`${Math.ceil(freeSecs / 60)} min`} /> : null}
          <Row label="Call rate" value={`${inr(price)}/min`} />
          <Row label="Wallet balance" value={inr(wallet)} />
          <Divider />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <ShieldCheck size={18} color={C.success} weight="duotone" />
            <T v="small" style={{ flex: 1 }}>Speak naturally after the beep. Tap the mic to interrupt anytime. Billing stops the moment you hang up.</T>
          </View>
        </Card>
        {!isVeda ? (
          <View style={styles.demo}>
            <Info size={16} color={C.violet} />
            <T v="caption" color={C.inkSoft} style={{ flex: 1 }}>Preview build: the expert’s voice is AI-simulated until experts are onboarded.</T>
          </View>
        ) : null}
        </ScrollView>
        <View style={{ gap: 10, paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
          {!canPay ? <Button kind="soft" title="Recharge wallet" icon={<Wallet size={18} color={C.primaryDeep} weight="fill" />} onPress={() => router.push('/wallet')} /> : null}
          <Button kind={isVeda ? 'violet' : 'success'} title={isVeda && freeSecs > 0 ? 'Start free call' : `Call now · ${inr(price)}/min`} disabled={!canPay}
            icon={<Phone size={19} color={C.white} weight="fill" />} onPress={() => setPhase('ringing')} />
        </View>
      </View>
    );
  }

  if (phase === 'ended') {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 40, paddingHorizontal: 20, paddingBottom: insets.bottom + 16 }}>
        <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: 'center', gap: 8 }}>
          {avatar(84)}
          <T v="h2" center style={{ marginTop: 8 }}>Call ended</T>
          <T v="body" center>{mm} with {name} · {spent ? `${inr(spent)} charged` : 'free'}</T>
        </Animated.View>
        <Card style={{ marginTop: 24, gap: 14 }}>
          <T v="title" center>Rate your call</T>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Pressable key={i} onPress={() => { haptic(); setRating(i); }} hitSlop={6}>
                <Star size={36} color={C.gold} weight={i <= rating ? 'fill' : 'regular'} />
              </Pressable>
            ))}
          </View>
          {rating > 0 && rating <= 2 && spent > 0 ? <T v="small" center color={C.success}>Sorry about that. {inr(spent)} will be refunded to your wallet.</T> : null}
        </Card>
        <View style={{ flex: 1 }} />
        <View style={{ gap: 10 }}>
          {isVeda ? <Button kind="ghost" title="Continue in chat" onPress={() => router.replace('/veda')} /> : <Button kind="ghost" title="Book a follow-up chat" onPress={() => router.replace(`/consult/${e?.id}`)} />}
          <Button title="Done" onPress={() => {
            if (rating > 0 && rating <= 2 && spent > 0) useApp.getState().addMoney(spent, 'Satisfaction refund');
            router.back();
          }} />
        </View>
      </View>
    );
  }

  const ringing = phase === 'ringing';
  const status = ringing ? 'Calling…' : statusText(call.state, short, call.micOk);

  return (
    <LinearGradient colors={grad} style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 22 }}>
      <View style={styles.topPill}>
        <Timer size={15} color={accent} weight="fill" />
        <T v="label">{ringing ? '00:00' : mm}</T>
        <T v="caption">·</T>
        <T v="caption" color={C.ink}>{freeLeft > 0 ? `Free · ${Math.ceil(freeLeft / 60)} min left` : `${inr(price)}/min · ${inr(spent)} spent`}</T>
      </View>

      <View style={{ alignItems: 'center', marginTop: 40, gap: 10 }}>
        <Pulse state={ringing ? 'connecting' : call.state} color={accent}>{avatar(132)}</Pulse>
        <T v="h2" center style={{ marginTop: 22 }}>{name}</T>
        <T v="small" color={C.inkSoft} center>{status}</T>
      </View>

      <View style={{ flex: 1, justifyContent: 'center' }}>
        {!ringing ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.captions}>
            {call.heard ? <T v="small" numberOfLines={2}><T v="label" color={C.muted}>You  </T>{call.heard}</T> : null}
            {call.said ? <T v="body" numberOfLines={4} style={{ color: C.ink, fontSize: 15, lineHeight: 21 }}><T v="label" color={accent}>{short}  </T>{call.said}</T> : <T v="caption" center>Captions appear here</T>}
          </Animated.View>
        ) : null}
        {!ringing && !call.micOk ? (
          <View style={styles.typeRow}>
            <TextInput maxFontSizeMultiplier={FS} value={typed} onChangeText={setTyped} placeholder="Mic unavailable, type your question" placeholderTextColor={C.faint} style={styles.typeInput} onSubmitEditing={() => { call.ask(typed); setTyped(''); }} />
            <PressScale onPress={() => { call.ask(typed); setTyped(''); }} scaleTo={0.9}>
              <View style={[styles.send, { backgroundColor: typed.trim() ? accent : C.line }]}><ArrowUp size={18} color={C.white} weight="bold" /></View>
            </PressScale>
          </View>
        ) : null}
      </View>

      <View style={styles.controls}>
        <Ctrl label={mutedUi ? 'Unmute' : 'Mute'} onPress={() => setMutedUi(call.toggleMute())} active={mutedUi}
          icon={mutedUi ? <MicrophoneSlash size={24} color={C.white} weight="fill" /> : <MicrophoneSlash size={24} color={C.ink} />} />
        <Ctrl label={call.state === 'speaking' ? 'Interrupt' : 'Talk'} onPress={() => { setMutedUi(false); call.talk(); }}
          icon={<Microphone size={26} color={accent} weight="fill" />} big />
        <Ctrl label={call.lang === 'en-IN' ? 'English' : 'हिंदी'} onPress={() => call.setLang(call.lang === 'en-IN' ? 'hi-IN' : 'en-IN')}
          icon={<Translate size={24} color={C.ink} />} />
      </View>
      <PressScale onPress={finish} scaleTo={0.92} style={{ alignSelf: 'center', marginTop: 22 }}>
        <View style={styles.hang}><PhoneDisconnect size={30} color={C.white} weight="fill" /></View>
      </PressScale>
    </LinearGradient>
  );
}

function statusText(s: CallState, who: string, micOk: boolean) {
  switch (s) {
    case 'listening': return 'Listening… speak now';
    case 'thinking': return `${who} is thinking…`;
    case 'speaking': return `${who} is speaking · tap Talk to interrupt`;
    case 'muted': return 'You are muted';
    case 'idle': return micOk ? 'Tap Talk to ask your question' : 'Type your question below';
    default: return 'Connecting…';
  }
}

function Ctrl({ icon, label, onPress, active, big }: { icon: React.ReactNode; label: string; onPress: () => void; active?: boolean; big?: boolean }) {
  return (
    <PressScale onPress={onPress} scaleTo={0.9} style={{ alignItems: 'center', gap: 6 }}>
      <View style={[styles.ctrl, big && { width: 74, height: 74, borderRadius: 37 }, active && { backgroundColor: C.ink, borderColor: C.ink }]}>{icon}</View>
      <T v="caption" color={C.inkSoft}>{label}</T>
    </PressScale>
  );
}

function Pulse({ state, color, children }: { state: CallState; color: string; children: React.ReactNode }) {
  const a = useSharedValue(1), b = useSharedValue(1);
  useEffect(() => {
    const fast = state === 'speaking' ? 700 : state === 'listening' ? 1100 : 1600;
    a.value = withRepeat(withSequence(withTiming(1.22, { duration: fast }), withTiming(1, { duration: fast })), -1);
    b.value = withRepeat(withSequence(withTiming(1.42, { duration: fast * 1.3 }), withTiming(1, { duration: fast * 1.3 })), -1);
  }, [state, a, b]);
  const ra = useAnimatedStyle(() => ({ transform: [{ scale: a.value }] }));
  const rb = useAnimatedStyle(() => ({ transform: [{ scale: b.value }] }));
  const ring = state === 'listening' ? '#22B573' : color;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: ring, opacity: 0.08 }, rb]} />
      <Animated.View style={[{ position: 'absolute', width: 146, height: 146, borderRadius: 73, borderWidth: 2, borderColor: ring, opacity: 0.35 }, ra]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { flexDirection: 'row', gap: 8, padding: 10, borderRadius: R.sm, backgroundColor: C.violetSoft, marginTop: 12, alignItems: 'center' },
  topPill: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 34, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.85)' },
  captions: { padding: 16, borderRadius: R.lg, backgroundColor: 'rgba(255,255,255,0.86)', gap: 8, minHeight: 92, justifyContent: 'center' },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingLeft: 16, paddingRight: 6, height: 52, borderRadius: R.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  typeInput: { flex: 1, fontFamily: F.sans, fontSize: 15, color: C.ink },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' },
  ctrl: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  hang: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center' },
});
