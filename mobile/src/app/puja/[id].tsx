import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Field, Input } from '@/components/BirthForm';
import { CalendarDots, CheckCircle, FileText, Gift, HandsPraying, MapPin, QrCode, UsersThree, VideoCamera, Wallet } from '@/components/icons';
import { BackButton, Badge, Button, Card, Img, T, compact, haptic, StatusBarBackdrop, inr } from '@/components/ui';
import { EXPERTS, PUJAS, PUJA_PACKAGES, pujaById, pujaWhen } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';
import { useBackStep } from '@/lib/back';

export default function PujaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = pujaById(id) ?? PUJAS[0];
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const profile = useApp((s) => s.profile);
  const wallet = useApp((s) => s.wallet);
  const [pkg, setPkg] = useState<(typeof PUJA_PACKAGES)[number]['id']>('single');
  const [step, setStep] = useState<'info' | 'form' | 'done'>('info');
  const [names, setNames] = useState(profile?.name ?? '');
  const [gotra, setGotra] = useState('');
  const [wish, setWish] = useState('');
  const [pay, setPay] = useState<'upi' | 'wallet'>('upi');
  const [orderId, setOrderId] = useState('');
  const w = pujaWhen(p);
  const pk = PUJA_PACKAGES.find((x) => x.id === pkg)!;
  const price = p.kind === 'puja' ? Math.round((p.price * pk.mult) / 10) * 10 + 1 : p.price;
  const pandit = EXPERTS[(p.id.length * 3) % 6];
  const gets = p.kind === 'puja'
    ? [[VideoCamera, 'Full puja video on WhatsApp & in app within 48 hours'], [HandsPraying, 'Sankalp with your name and gotra by temple pandits'], [Gift, 'Aashirwad box with prasad delivered home'], [FileText, 'Digital puja certificate']]
    : [[VideoCamera, 'Video of your offering within 24–48 hours'], [HandsPraying, 'Offered in your name at the temple'], [FileText, 'Photo proof & receipt']];

  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const toStep = (next: 'info' | 'form') => {
    setStep(next);
    setTimeout(() => scroller.current?.scrollTo({ y: next === 'form' ? width * 0.62 : 0, animated: true }), 60);
  };
  useBackStep(step === 'form', () => toStep('info'));

  if (step === 'done') {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, padding: 24, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 16, gap: 14 }}>
        <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center' }}><CheckCircle size={88} color={C.success} weight="fill" /></Animated.View>
        <T v="h1" center>{p.kind === 'puja' ? 'Puja booked' : 'Offering booked'}</T>
        <T v="body" center>{p.title}{'\n'}{p.weekday < 0 ? 'Tomorrow' : w.label} · {p.temple}</T>
        <Card style={{ gap: 8, marginTop: 8 }}>
          <T v="label">Booking #{orderId}</T>
          <T v="small">Sankalp for: {names}{gotra ? ` · ${gotra} gotra` : ''}</T>
          <T v="small">You’ll get a reminder before it starts and the video right here in Orders.</T>
        </Card>
        <T v="caption" center>Preview build: no real payment was taken.</T>
        <View style={{ flex: 1 }} />
        <Button title="View my bookings" kind="ghost" onPress={() => router.replace('/orders')} />
        <Button title="Done" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView ref={scroller} contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View>
          <Img source={p.img} style={{ width, height: width * 0.62 }} />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}><BackButton light onPress={step === 'form' ? () => toStep('info') : undefined} /></View>
        </View>
        <View style={{ padding: 20, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Badge label={p.kind === 'puja' ? 'Temple puja' : 'Chadhava'} tone="primary" />
            {p.tag ? <Badge label={p.tag} tone="gold" /> : null}
          </View>
          <T v="h2" style={{ fontSize: 22, lineHeight: 28 }}>{p.title}</T>
          <View style={{ gap: 6 }}>
            <View style={styles.meta}><MapPin size={16} color={C.muted} /><T v="small" color={C.inkSoft}>{p.temple}, {p.city}</T></View>
            <View style={styles.meta}><CalendarDots size={16} color={C.muted} /><T v="small" color={C.inkSoft}>{p.weekday < 0 ? 'Every day · next: tomorrow evening' : `${w.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · ${w.tithi}`}</T></View>
            <View style={styles.meta}><UsersThree size={16} color={C.muted} /><T v="small" color={C.inkSoft}>{p.booked.toLocaleString('en-IN')} devotees have booked</T></View>
          </View>

          {step === 'info' ? (
            <>
              <Card style={{ gap: 6, backgroundColor: C.primarySoft, borderColor: C.primaryLine, marginTop: 4 }}>
                <T v="title" color={C.primaryDeep}>{p.benefit}</T>
                <T v="body">{p.about}</T>
              </Card>
              <T v="h3" style={{ marginTop: 8 }}>What you get</T>
              <Card style={{ gap: 12 }}>
                {gets.map(([I, l]: any) => (
                  <View key={l} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <I size={22} color={C.success} weight="duotone" />
                    <T v="body" style={{ flex: 1, color: C.ink }}>{l}</T>
                  </View>
                ))}
              </Card>
              {p.kind === 'puja' ? (
                <>
                  <T v="h3" style={{ marginTop: 8 }}>Choose a package</T>
                  <View style={{ gap: 10 }}>
                    {PUJA_PACKAGES.map((x) => {
                      const on = x.id === pkg;
                      const amt = Math.round((p.price * x.mult) / 10) * 10 + 1;
                      return (
                        <Pressable key={x.id} onPress={() => { haptic(); setPkg(x.id); }} style={[styles.pkg, on && { borderColor: C.primary, backgroundColor: C.primarySoft }]}>
                          <View style={[styles.radio, on && { borderColor: C.primary }]}>{on ? <View style={styles.radioDot} /> : null}</View>
                          <View style={{ flex: 1 }}>
                            <T v="label">{x.label}</T>
                            <T v="caption">Sankalp for {x.people} {x.people === 1 ? 'person' : 'people'}</T>
                          </View>
                          <T v="title">{inr(amt)}</T>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}
              <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 8 }}>
                <Img source={pandit.photo} style={{ width: 44, height: 44, borderRadius: 22 }} />
                <View style={{ flex: 1 }}>
                  <T v="label">Questions before booking?</T>
                  <T v="caption">Ask {pandit.name} which puja suits your chart</T>
                </View>
                <Button tiny kind="outline" title="Chat" onPress={() => router.push(`/consult/${pandit.id}`)} />
              </Card>
            </>
          ) : (
            <Animated.View entering={FadeInDown.duration(300)} style={{ gap: 16, marginTop: 6 }}>
              <Field label={`Name${pk.people > 1 ? 's' : ''} for the sankalp`}>
                <Input value={names} onChangeText={setNames} placeholder={pk.people > 1 ? 'e.g. Rahul Sharma, Priya Sharma' : 'Full name'} autoCapitalize="words" />
              </Field>
              <Field label="Gotra">
                <Input value={gotra} onChangeText={setGotra} placeholder="e.g. Kashyap, Bharadwaj" autoCapitalize="words" />
              </Field>
              <T v="caption" style={{ marginTop: -8 }}>Don’t know your gotra? Leave it blank; pandits will use Kashyap gotra, as is traditional.</T>
              <Field label="Your wish (optional, kept private)">
                <Input value={wish} onChangeText={setWish} placeholder="e.g. Good health for my mother" multiline style={{ minHeight: 70, textAlignVertical: 'top', paddingTop: 12 }} />
              </Field>
              <Card style={{ gap: 10 }}>
                <T v="title">Pay with</T>
                {([['upi', QrCode, 'UPI / Card', 'GPay, PhonePe, cards'], ['wallet', Wallet, `SkyVeda wallet · ${inr(wallet)}`, wallet >= price ? 'Instant' : 'Not enough balance']] as const).map(([k, I, t, s]) => (
                  <Pressable key={k} onPress={() => setPay(k)} style={[styles.pkg, pay === k && { borderColor: C.primary, backgroundColor: C.primarySoft }]}>
                    <I size={21} color={C.ink} weight="duotone" />
                    <View style={{ flex: 1 }}><T v="label">{t}</T><T v="caption">{s}</T></View>
                    <View style={[styles.radio, pay === k && { borderColor: C.primary }]}>{pay === k ? <View style={styles.radioDot} /> : null}</View>
                  </Pressable>
                ))}
              </Card>
            </Animated.View>
          )}
        </View>
      </ScrollView>
      <View style={[styles.cta, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <T v="caption">{p.kind === 'puja' ? pk.label : 'Offering'}</T>
          <T v="h2">{inr(price)}</T>
        </View>
        <Button
          style={{ flex: 1.6 }}
          title={step === 'info' ? 'Continue' : `Pay ${inr(price)}`}
          disabled={step === 'form' && (!names.trim() || (pay === 'wallet' && wallet < price))}
          onPress={() => {
            if (step === 'info') { haptic(); return toStep('form'); }
            if (pay === 'wallet' && !useApp.getState().spend(price, p.title)) return;
            const o = useApp.getState().placeOrder({ kind: 'puja', items: [{ id: p.id, qty: 1 }], total: price, title: p.title, status: 'scheduled', payment: pay, meta: { names, gotra, date: w.label, temple: p.temple, pkg: pk.label } });
            setOrderId(o.id);
            haptic('success');
            setStep('done');
          }}
        />
      </View>
      <StatusBarBackdrop />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pkg: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.md, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
});
