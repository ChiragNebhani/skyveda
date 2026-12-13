import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, KeyboardAvoidingView } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatThread } from '@/components/ChatThread';
import { Connecting } from '@/components/Connecting';
import { Gift, Info, ShieldCheck, Star, Timer, Wallet } from '@/components/icons';
import { Avatar, Button, Card, Chip, Divider, Header, Img, Row, T, Verified, haptic, inr } from '@/components/ui';
import { nakName, signName } from '@/lib/astro/engine';
import { EXPERTS, expertById, rate } from '@/lib/data';
import { uid, useApp, type ChatMsg } from '@/lib/store';
import { consultSystem, useChart } from '@/lib/veda';
import { C, F, R, FS } from '@/theme';
import { useBackStep } from '@/lib/back';

// Stable empty list: a fresh [] inside the selector would re-render forever.
const NO_MESSAGES: ChatMsg[] = [];
const TOPICS = ['Career', 'Marriage', 'Love', 'Money', 'Health', 'Family', 'Education', 'Other'];
const FREE_SECS = 300;

export default function Consult() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const e = expertById(id) ?? EXPERTS[0];
  const price = rate(e, 'chat').now;
  const insets = useSafeAreaInsets();
  const { profile, chart } = useChart();
  const wallet = useApp((s) => s.wallet);
  const usedFree = useApp((s) => s.usedFreeChat);
  const messages = useApp((s) => s.consults[e.id]) ?? NO_MESSAGES;
  const setConsult = useApp((s) => s.setConsult);
  const addPrediction = useApp((s) => s.addPrediction);
  const logSession = useApp((s) => s.logSession);
  const [phase, setPhase] = useState<'intro' | 'connecting' | 'live' | 'ended'>('intro');
  const [topic, setTopic] = useState('Career');
  const [free, setFree] = useState(false);
  const [secs, setSecs] = useState(0);
  const [spent, setSpent] = useState(0);
  const [rating, setRating] = useState(0);
  const [pred, setPred] = useState('');
  const [lowBalance, setLowBalance] = useState(false);
  const system = useMemo(() => consultSystem(e.name, e.skills.join(', '), profile, chart), [e, profile, chart]);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const first = profile?.name.split(' ')[0] ?? '';

  useEffect(() => {
    if (phase !== 'connecting') return;
    const t = setTimeout(() => {
      haptic('success');
      if (!messages.length) {
        const hello = `Namaste ${first} ji. I have your birth details in front of me${chart ? ` — ${signName(chart.moonSign)} Moon, ${nakName(chart.nakshatra)} nakshatra, running ${chart.current.maha.lord} mahadasha` : ''}. You wanted guidance on **${topic.toLowerCase()}**. Please tell me what is on your mind.`;
        setConsult(e.id, [{ id: uid(), role: 'model', text: hello, at: Date.now() }]);
      }
      setPhase('live');
    }, 2600);
    return () => clearTimeout(t);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'live') return;
    tick.current = setInterval(() => {
      setSecs((s) => {
        const n = s + 1;
        const billable = free ? n > FREE_SECS : true;
        if (billable && (free ? (n - FREE_SECS) % 60 === 1 : n % 60 === 1)) {
          const ok = useApp.getState().spend(price, `Chat with ${e.name}`);
          if (ok) setSpent((x) => x + price);
          else { setLowBalance(true); setPhase('ended'); }
        }
        return n;
      });
    }, 1000);
    return () => { if (tick.current) clearInterval(tick.current); };
  }, [phase, price, e.name, free]);

  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const freeLeft = free ? Math.max(0, FREE_SECS - secs) : 0;

  const start = () => {
    haptic('success');
    const useFree = !usedFree;
    setFree(useFree);
    if (useFree) useApp.setState({ usedFreeChat: true });
    setPhase('connecting');
  };

  const end = () => {
    if (tick.current) clearInterval(tick.current);
    logSession({ who: e.id, mode: 'chat', secs, amount: spent });
    setPhase('ended');
  };
  // Android back during a live chat ends it properly (logs the session, shows rating) instead of leaving mid-session.
  useBackStep(phase === 'live', end);

  if (phase === 'intro') {
    const minNeed = price * 5;
    const canStart = !usedFree || wallet >= price;
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <Header title="Start chat" subtitle="Billed per minute · end anytime" />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Img source={e.photo} style={{ width: 72, height: 72, borderRadius: 20 }} />
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><T v="h3">{e.name}</T><Verified /></View>
            <T v="small">{e.skills.join(' · ')}</T>
            <T v="caption" color={C.success}>{e.busyMin ? `Will join in ~${e.busyMin} min` : 'Online · replies in ~30 sec'}</T>
          </View>
        </Animated.View>

        <T v="overline" style={{ marginTop: 22, marginBottom: 10 }}>What do you need guidance on?</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TOPICS.map((t) => <Chip key={t} label={t} active={topic === t} tone="primary" onPress={() => setTopic(t)} />)}
        </View>

        <Card style={{ marginTop: 18, gap: 12 }}>
          {!usedFree ? (
            <View style={styles.free}>
              <Gift size={18} color={C.success} weight="fill" />
              <T v="label" color={C.success} style={{ flex: 1 }}>First 5 minutes free on your first chat</T>
            </View>
          ) : null}
          <Row label="Chat rate" value={`${inr(price)}/min`} />
          <Row label="Wallet balance" value={inr(wallet)} />
          <Row label="Talk time available" value={`${Math.floor(wallet / price) + (usedFree ? 0 : 5)} min`} />
          <Divider />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <ShieldCheck size={18} color={C.success} weight="duotone" />
            <T v="small" style={{ flex: 1 }}>Your birth details ({profile ? `${new Date(profile.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, ${profile.timeUnknown ? 'time unknown' : profile.time}, ${profile.place.name}` : 'not added'}) are shared privately with the expert. Not satisfied? Rate the session and get a refund.</T>
          </View>
        </Card>
        <View style={styles.demo}>
          <Info size={16} color={C.violet} />
          <T v="caption" color={C.inkSoft} style={{ flex: 1 }}>Preview build: expert replies are AI-simulated until experts are onboarded.</T>
        </View>
        </ScrollView>
        <View style={{ gap: 10, paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
          {!canStart || (usedFree && wallet < minNeed) ? (
            <>
              <T v="small" center color={C.goldDeep}>Recommended balance for 5 minutes: {inr(minNeed)}</T>
              <Button kind="soft" title="Recharge wallet" icon={<Wallet size={18} color={C.primaryDeep} weight="fill" />} onPress={() => router.push('/wallet')} />
            </>
          ) : null}
          <Button title={!usedFree ? 'Start free chat' : `Start chat · ${inr(price)}/min`} disabled={!canStart} onPress={start} />
        </View>
      </View>
    );
  }

  if (phase === 'connecting') return <Connecting photo={e.photo} name={e.name} label="Waiting for the expert to accept…" />;

  if (phase === 'ended') {
    return (
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, paddingTop: insets.top + 24, paddingHorizontal: 20, paddingBottom: insets.bottom + 16 }}>
        <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: 'center', gap: 8 }}>
          <Avatar name={e.name} photo={e.photo} size={76} />
          <T v="h2" center>Session ended</T>
          <T v="body" center>{mm} with {e.name} · {spent ? `${inr(spent)} charged` : 'free session'}</T>
          {lowBalance ? <T v="small" color={C.goldDeep} center>Your wallet ran out. Recharge to continue next time.</T> : null}
        </Animated.View>
        <Card style={{ marginTop: 22, gap: 14 }}>
          <T v="title" center>How was your session?</T>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Pressable key={i} onPress={() => { haptic(); setRating(i); }} hitSlop={6}>
                <Star size={36} color={C.gold} weight={i <= rating ? 'fill' : 'regular'} />
              </Pressable>
            ))}
          </View>
          {rating > 0 && rating <= 2 && spent > 0 ? (
            <Animated.View entering={FadeIn}><T v="small" center color={C.success}>Sorry it didn’t help. {inr(spent)} will be refunded to your wallet under our Satisfaction Refund.</T></Animated.View>
          ) : null}
        </Card>
        <Card style={{ marginTop: 12, gap: 10 }}>
          <T v="title">Save a prediction to your Journal</T>
          <T v="small">Note what was predicted. Later, mark if it came true. This builds the expert’s public accuracy score.</T>
          <TextInput maxFontSizeMultiplier={FS} value={pred} onChangeText={setPred} placeholder="e.g. New job offer between March and May" placeholderTextColor={C.faint} style={styles.input} multiline />
        </Card>
        <View style={{ flex: 1 }} />
        <Button title="Done" onPress={() => {
          if (pred.trim()) addPrediction(pred.trim(), e.name);
          if (rating > 0 && rating <= 2 && spent > 0) useApp.getState().addMoney(spent, 'Satisfaction refund');
          haptic('success');
          router.back();
        }} />
      </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <ChatThread
      system={system}
      messages={messages}
      setMessages={(m) => setConsult(e.id, m)}
      avatar={<Avatar name={e.name} photo={e.photo} size={28} />}
      placeholder={`Message ${e.name.replace(/^(Pt\.|Dr\.|Acharya|Swami) /, '').split(' ')[0]}…`}
      header={
        <View style={{ gap: 10, paddingBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar name={e.name} photo={e.photo} size={40} online />
            <View style={{ flex: 1 }}>
              <T v="title" numberOfLines={1}>{e.name}</T>
              <T v="caption" color={C.success}>Online · in session</T>
            </View>
            <Pressable onPress={end} style={styles.end} hitSlop={6}>
              <T v="label" color={C.danger}>End</T>
            </Pressable>
          </View>
          <View style={styles.meter}>
            <Timer size={15} color={C.primary} weight="fill" />
            <T v="label" style={{ fontFamily: F.sansSemi }}>{mm}</T>
            {freeLeft > 0 ? <T v="caption" color={C.success}>· free for {Math.ceil(freeLeft / 60)} more min</T> : <T v="caption" color={C.ink}>· {inr(spent)} spent</T>}
            <View style={{ flex: 1 }} />
            <T v="caption">{inr(price)}/min · bal {inr(wallet)}</T>
          </View>
        </View>
      }
      empty={() => null}
    />
  );
}

const styles = StyleSheet.create({
  free: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: R.sm, backgroundColor: C.successSoft },
  demo: { flexDirection: 'row', gap: 8, padding: 10, borderRadius: R.sm, backgroundColor: C.violetSoft, marginTop: 12, alignItems: 'center' },
  meter: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.sm, backgroundColor: C.primarySoft },
  end: { paddingHorizontal: 14, height: 34, borderRadius: R.pill, borderWidth: 1.2, borderColor: C.danger, justifyContent: 'center' },
  input: { minHeight: 70, borderRadius: R.sm, borderWidth: 1, borderColor: C.line, padding: 12, fontFamily: F.sans, fontSize: 15, color: C.ink, textAlignVertical: 'top' },
});
