import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInRight, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DateInput, Field, Input, PlaceSearch, TimeInput } from '@/components/BirthForm';
import { LogoMark } from '@/components/Logo';
import { ArrowRight, ChatCircleDots, SealCheck, ShieldCheck } from '@/components/icons';
import { Stars } from '@/components/Stars';
import { Button, Chip, T, haptic } from '@/components/ui';
import { computeChart, nakName, signName } from '@/lib/astro/engine';
import type { PlaceResult } from '@/lib/geo';
import { toProfile } from '@/lib/profile';
import { useApp, type Profile } from '@/lib/store';
import { C, GRADIENTS } from '@/theme';

const STEPS = ['intro', 'name', 'date', 'time', 'place', 'calc'] as const;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Profile['gender']>('male');
  const [date, setDate] = useState({ d: '', m: '', y: '' });
  const [time, setTime] = useState({ h: '', min: '', pm: false });
  const [unknown, setUnknown] = useState(false);
  const [place, setPlace] = useState<PlaceResult>();
  const [error, setError] = useState('');
  const setProfile = useApp((s) => s.setProfile);

  const next = () => {
    setError('');
    const s = STEPS[step];
    if (s === 'name' && !name.trim()) return setError('Please enter your name');
    if (s === 'date' || s === 'time' || s === 'place') {
      const r = toProfile({ name: name || 'x', gender, date, time: s === 'date' ? { h: '12', min: '00', pm: true } : time, unknown: s === 'date' ? true : unknown, place: s === 'place' ? place : POP });
      if (typeof r === 'string') return setError(r);
      if (s === 'place') {
        setProfile(r);
        haptic('success');
      }
    }
    haptic();
    setStep((x) => x + 1);
  };

  if (STEPS[step] === 'intro') return <Intro onStart={() => setStep(1)} />;
  if (STEPS[step] === 'calc') return <Calculating />;

  const titles: Record<string, [string, string]> = {
    name: ['What should we call you?', 'Your reading is personal. Let’s start with your name.'],
    date: ['When were you born?', 'Your date of birth sets the position of every planet.'],
    time: ['What time were you born?', 'Birth time decides your ascendant and houses. Check your birth certificate if you can.'],
    place: ['Where were you born?', 'We use the exact coordinates to calculate your chart.'],
  };
  const [title, sub] = titles[STEPS[step]];

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: insets.bottom + 24, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 28 }}>
          {[1, 2, 3, 4].map((i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? C.primary : C.line }} />)}
        </View>
        <Animated.View key={step} entering={FadeInRight.duration(350)} style={{ gap: 28, flex: 1 }}>
          <View style={{ gap: 8 }}>
            <T v="h1">{title}</T>
            <T v="body">{sub}</T>
          </View>
          {STEPS[step] === 'name' && (
            <View style={{ gap: 20 }}>
              <Field label="Full name"><Input value={name} onChangeText={setName} placeholder="e.g. Priya Sharma" autoFocus autoCapitalize="words" returnKeyType="next" onSubmitEditing={next} /></Field>
              <Field label="Gender">
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['male', 'female', 'other'] as const).map((g) => <Chip key={g} label={g[0].toUpperCase() + g.slice(1)} active={gender === g} onPress={() => setGender(g)} />)}
                </View>
              </Field>
            </View>
          )}
          {STEPS[step] === 'date' && <DateInput value={date} onChange={setDate} />}
          {STEPS[step] === 'time' && <TimeInput value={time} onChange={setTime} unknown={unknown} setUnknown={setUnknown} />}
          {STEPS[step] === 'place' && <PlaceSearch value={place} onPick={setPlace} />}
          {error ? <Animated.View entering={FadeIn}><T v="small" color={C.danger}>{error}</T></Animated.View> : null}
        </Animated.View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
          <Button title="Back" kind="ghost" onPress={() => { setError(''); setStep((x) => x - 1); }} style={{ width: 110 }} />
          <Button title={STEPS[step] === 'place' ? 'Reveal my chart' : 'Continue'} onPress={next} style={{ flex: 1 }} iconRight={<ArrowRight size={18} color={C.white} weight="bold" />} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const POP: PlaceResult = { name: 'x', region: '', lat: 28.6, lon: 77.2, tz: 'Asia/Kolkata' };

function Intro({ onStart }: { onStart: () => void }) {
  const insets = useSafeAreaInsets();
  const float = useSharedValue(0);
  useEffect(() => { float.value = withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), -1, true); }, [float]);
  const fl = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * float.value }] }));
  const feats = [
    { Icon: ChatCircleDots, t: 'Veda, your AI astrologer', s: 'Reads your real birth chart. Answers in seconds, 24×7.' },
    { Icon: SealCheck, t: 'Verified experts, honest prices', s: 'Accuracy-rated astrologers. No hidden charges.' },
    { Icon: ShieldCheck, t: 'The No-Fear Promise', s: 'Guidance that calms, never scares or pressures.' },
  ];
  return (
    <LinearGradient colors={GRADIENTS.night} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stars count={80} />
      <View style={{ flex: 1, paddingTop: insets.top + 40, paddingHorizontal: 28, paddingBottom: insets.bottom + 24, justifyContent: 'space-between' }}>
        <View style={{ alignItems: 'center', gap: 22 }}>
          <Animated.View style={fl} entering={FadeIn.duration(900)}>
            <View style={styles.glow}><LogoMark size={104} /></View>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(250).duration(700)} style={{ alignItems: 'center', gap: 10 }}>
            <T v="display" color={C.white} center style={{ fontSize: 40, lineHeight: 46 }}>
              Sky<T v="display" color={C.gold} style={{ fontSize: 40, lineHeight: 46 }}>Veda</T>
            </T>
            <T v="body" color="rgba(255,255,255,0.72)" center style={{ fontSize: 17 }}>Ancient wisdom. Instant clarity.</T>
          </Animated.View>
        </View>
        <View style={{ gap: 18 }}>
          {feats.map(({ Icon, t, s }, i) => (
            <Animated.View key={t} entering={FadeInDown.delay(550 + i * 140).duration(600)} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <View style={styles.featIcon}><Icon size={21} color={C.gold} weight="duotone" /></View>
              <View style={{ flex: 1 }}>
                <T v="title" color={C.white}>{t}</T>
                <T v="small" color="rgba(255,255,255,0.6)">{s}</T>
              </View>
            </Animated.View>
          ))}
        </View>
        <Animated.View entering={FadeInDown.delay(1000).duration(600)} style={{ gap: 14 }}>
          <Button title="Get my free reading" kind="gold" onPress={onStart} icon={<ChatCircleDots size={19} color={C.white} weight="fill" />} />
          <T v="caption" color="rgba(255,255,255,0.45)" center>Free kundli · No sign-up needed · Takes 30 seconds</T>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

function Calculating() {
  const insets = useSafeAreaInsets();
  const profile = useApp((s) => s.profile)!;
  const finish = useApp((s) => s.finishOnboarding);
  const spin = useSharedValue(0);
  const [phase, setPhase] = useState(0);
  const chart = React.useMemo(() => computeChart({ date: profile.date, time: profile.time, place: profile.place }), [profile]);
  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1, false);
    const t1 = setTimeout(() => setPhase(1), 900);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(() => setPhase(3), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [spin]);
  const rot = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const lines = ['Locating planets at your moment of birth…', 'Calculating your ascendant and houses…', 'Reading your nakshatra and dasha…'];
  return (
    <LinearGradient colors={GRADIENTS.night} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stars count={70} seed={3} />
      <View style={{ flex: 1, paddingTop: insets.top + 60, paddingHorizontal: 28, paddingBottom: insets.bottom + 24, alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ alignItems: 'center', gap: 34 }}>
          <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[styles.orbit, rot]}><View style={styles.planet} /></Animated.View>
            <Animated.View style={[styles.orbit, { width: 140, height: 140, borderRadius: 70 }, rot]}><View style={[styles.planet, { backgroundColor: '#9C7BF0' }]} /></Animated.View>
            <LogoMark size={74} />
          </View>
          <View style={{ gap: 12, alignItems: 'center', minHeight: 90 }}>
            {phase < 3 ? (
              <Animated.View key={phase} entering={FadeInDown.duration(400)} exiting={FadeOut.duration(200)}>
                <T v="h3" color={C.white} center>{lines[phase]}</T>
              </Animated.View>
            ) : (
              <Animated.View entering={FadeInDown.duration(500)} style={{ alignItems: 'center', gap: 8 }}>
                <T v="overline" color={C.gold}>Namaste, {profile.name.split(' ')[0]}</T>
                <T v="h1" color={C.white} center>Your chart is ready</T>
              </Animated.View>
            )}
          </View>
        </View>
        {phase >= 3 ? (
          <Animated.View entering={FadeInDown.duration(500)} style={{ width: '100%', gap: 16 }}>
            <View style={styles.summary}>
              {[['Ascendant', signName(chart.ascendant.sign)], ['Moon sign', signName(chart.moonSign)], ['Nakshatra', nakName(chart.nakshatra)]].map(([k, v]) => (
                <View key={k} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <T v="overline" color="rgba(255,255,255,0.5)">{k}</T>
                  <T v="title" color={C.white} center>{v}</T>
                </View>
              ))}
            </View>
            <Button title="Enter SkyVeda" kind="gold" onPress={() => { haptic('success'); finish(); router.replace('/'); }} iconRight={<ArrowRight size={18} color={C.white} weight="bold" />} />
          </Animated.View>
        ) : <View />}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  glow: { borderRadius: 80, padding: 6, backgroundColor: 'rgba(233,162,59,0.08)', borderWidth: 1, borderColor: 'rgba(233,162,59,0.25)' },
  featIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  orbit: { position: 'absolute', width: 196, height: 196, borderRadius: 98, borderWidth: 1, borderColor: 'rgba(233,162,59,0.3)', alignItems: 'center' },
  planet: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.gold, marginTop: -5 },
  summary: { flexDirection: 'row', padding: 18, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
});

