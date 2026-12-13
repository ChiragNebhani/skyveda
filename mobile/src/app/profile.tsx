import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';

import {
  BookOpenText, CaretRight, ChatCircleDots, ClockCounterClockwise, CrownSimple, Globe, Headset, Heart, Package, PencilSimple, Phone, Scroll, ShieldCheck, SignOut, UsersThree, Wallet,
} from '@/components/icons';
import { Logo, LogoMark } from '@/components/Logo';
import { Avatar, Badge, Card, Divider, Img, PressScale, Screen, T, inr } from '@/components/ui';
import { nakName, signName } from '@/lib/astro/engine';
import { expertById } from '@/lib/data';
import { useApp } from '@/lib/store';
import { resetSync } from '@/lib/sync';
import { useChart } from '@/lib/veda';
import { C, R } from '@/theme';

export default function Profile() {
  const { profile, chart } = useChart();
  const wallet = useApp((s) => s.wallet);
  const orders = useApp((s) => s.orders);
  const journal = useApp((s) => s.journal);
  const sessions = useApp((s) => s.sessions);
  const kundlis = useApp((s) => s.kundlis);
  const reset = useApp((s) => s.reset);

  const items: [any, string, string, () => void][] = [
    [Wallet, 'Wallet & recharge', inr(wallet), () => router.push('/wallet')],
    [Package, 'Orders & puja bookings', orders.length ? `${orders.length}` : '', () => router.push('/orders')],
    [BookOpenText, 'Prediction journal', journal.length ? `${journal.length} saved` : '', () => router.push('/journal')],
    [Scroll, 'Family kundlis', kundlis.length ? `${kundlis.length + 1} people` : 'Add family', () => router.push('/kundli')],
    [Heart, 'Kundli matching', '', () => router.push('/match')],
    [UsersThree, 'Following', `${useApp.getState().follows.length}`, () => router.push('/astrologers')],
  ];
  const settings: [any, string, string, () => void][] = [
    [Globe, 'Language', 'English · हिंदी', () => {}],
    [ShieldCheck, 'Privacy & data', 'Private by default', () => router.push('/support')],
    [Headset, 'Help & support', '24×7', () => router.push('/support')],
  ];

  const logout = () => {
    const go = () => { reset(); resetSync(); router.replace('/onboarding'); };
    if (Platform.OS === 'web') return go();
    Alert.alert('Sign out & start over?', 'This clears your details from this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Start over', style: 'destructive', onPress: go }]);
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <PressScale onPress={() => router.back()} scaleTo={0.9}><View style={styles.back}><CaretRight size={18} color={C.ink} weight="bold" style={{ transform: [{ rotate: '180deg' }] }} /></View></PressScale>
        <T v="h2" style={{ flex: 1 }}>My account</T>
      </View>
      <Card style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Avatar name={profile?.name ?? 'You'} size={60} index={4} />
          <View style={{ flex: 1 }}>
            <T v="h3">{profile?.name}</T>
            <T v="small">{profile ? `${new Date(profile.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ${profile.timeUnknown ? 'time unknown' : profile.time} · ${profile.place.name}` : ''}</T>
          </View>
          <PressScale onPress={() => router.push('/edit-profile')}>
            <View style={styles.edit}><PencilSimple size={17} color={C.ink} /></View>
          </PressScale>
        </View>
        {chart ? (
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Badge label={`${signName(chart.ascendant.sign)} rising`} tone="violet" />
            <Badge label={`${signName(chart.moonSign)} Moon`} tone="primary" />
            <Badge label={nakName(chart.nakshatra)} tone="muted" />
          </View>
        ) : null}
      </Card>

      <View style={styles.plus}>
        <View style={styles.plusIc}><CrownSimple size={22} color={C.goldDeep} weight="fill" /></View>
        <View style={{ flex: 1 }}>
          <T v="title">SkyVeda Plus</T>
          <T v="small">Unlimited Veda, monthly reports, 10% off every session · ₹199/month</T>
        </View>
        <Badge label="Soon" tone="gold" />
      </View>

      {sessions.length ? (
        <View style={{ marginTop: 18, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ClockCounterClockwise size={18} color={C.inkSoft} />
            <T v="h3">Recent consultations</T>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {sessions.slice(0, 10).map((s) => {
              const e = s.who === 'veda' ? undefined : expertById(s.who);
              const name = s.who === 'veda' ? 'Veda AI' : e?.name ?? 'Astrologer';
              const mins = Math.max(1, Math.round(s.secs / 60));
              return (
                <PressScale key={s.id} onPress={() => router.push(s.who === 'veda' ? (s.mode === 'call' ? '/call/veda' : '/veda') : `/astrologer/${s.who}`)} scaleTo={0.97}>
                  <View style={styles.sess}>
                    {s.who === 'veda' ? <LogoMark size={40} /> : <Img source={e?.photo} style={{ width: 40, height: 40, borderRadius: 20 }} />}
                    <View style={{ gap: 2 }}>
                      <T v="label" numberOfLines={1} style={{ maxWidth: 130 }}>{name}</T>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        {s.mode === 'call' ? <Phone size={12} color={C.muted} weight="fill" /> : <ChatCircleDots size={12} color={C.muted} weight="fill" />}
                        <T v="caption">{mins} min · {s.amount ? inr(s.amount) : 'Free'}</T>
                      </View>
                    </View>
                  </View>
                </PressScale>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <Card padded={false} style={{ marginTop: 18 }}>
        {items.map(([Icon, l, r, on], i) => (
          <View key={l}>
            <Row Icon={Icon} label={l} right={r} onPress={on} />
            {i < items.length - 1 ? <Divider style={{ marginLeft: 58 }} /> : null}
          </View>
        ))}
      </Card>
      <Card padded={false} style={{ marginTop: 14 }}>
        {settings.map(([Icon, l, r, on], i) => (
          <View key={l}>
            <Row Icon={Icon} label={l} right={r} onPress={on} />
            {i < settings.length - 1 ? <Divider style={{ marginLeft: 58 }} /> : null}
          </View>
        ))}
      </Card>
      <Card padded={false} style={{ marginTop: 14 }}>
        <Row Icon={SignOut} label="Sign out & start over" right="" onPress={logout} danger />
      </Card>
      <View style={{ alignItems: 'center', marginTop: 28, gap: 6 }}>
        <Logo size={28} tagline />
        <T v="caption">Version 1.1.1 (preview) · Made in India for the world</T>
      </View>
    </Screen>
  );
}

function Row({ Icon, label, right, onPress, danger }: { Icon: any; label: string; right: string; onPress: () => void; danger?: boolean }) {
  return (
    <PressScale onPress={onPress} scaleTo={0.98}>
      <View style={styles.row}>
        <View style={[styles.ic, danger && { backgroundColor: C.dangerSoft }]}><Icon size={19} color={danger ? C.danger : C.primary} weight="duotone" /></View>
        <T v="bodyMed" style={{ flex: 1 }} color={danger ? C.danger : C.ink}>{label}</T>
        {right ? <T v="small">{right}</T> : null}
        {!danger ? <CaretRight size={16} color={C.faint} weight="bold" /> : null}
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  edit: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  plus: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, padding: 14, borderRadius: R.lg, backgroundColor: C.goldSoft, borderWidth: 1, borderColor: '#F6E2B8' },
  plusIc: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  sess: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, paddingRight: 16, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  ic: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
