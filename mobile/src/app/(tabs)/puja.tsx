import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Gift, HandsPraying, UsersThree, VideoCamera } from '@/components/icons';
import { Badge, Button, Chip, Img, PressScale, T, compact, inr } from '@/components/ui';
import { PUJAS, pujaWhen, type Puja } from '@/lib/data';
import { C, F, R } from '@/theme';

const DEITIES = ['All', 'Shiva', 'Devi', 'Hanuman', 'Lakshmi', 'Shani', 'Ganesha', 'Krishna', 'Navagraha', 'Mangal', 'Ganga'];

export default function PujaTab() {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<'puja' | 'chadhava'>('puja');
  const [deity, setDeity] = useState('All');
  const list = useMemo(() => PUJAS.filter((p) => p.kind === kind && (deity === 'All' || p.deity === deity)), [kind, deity]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 100, gap: 16 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <View style={{ gap: 12 }}>
              <View>
                <T v="h2">Puja & Chadhava</T>
                <T v="small">Performed in your name at India’s holiest temples</T>
              </View>
              <View style={styles.seg}>
                {(['puja', 'chadhava'] as const).map((k) => (
                  <PressScale key={k} onPress={() => { setKind(k); setDeity('All'); }} style={{ flex: 1 }} scaleTo={0.97}>
                    <View style={[styles.segItem, kind === k && styles.segOn]}>
                      <T v="label" color={kind === k ? C.ink : C.muted}>{k === 'puja' ? 'Temple Pujas' : 'Chadhava (Offerings)'}</T>
                    </View>
                  </PressScale>
                ))}
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              {DEITIES.filter((d) => d === 'All' || PUJAS.some((p) => p.kind === kind && p.deity === d)).map((d) => <Chip key={d} label={d} active={deity === d} onPress={() => setDeity(d)} />)}
            </ScrollView>
            <View style={styles.how}>
              {[[HandsPraying, 'Choose a puja'], [UsersThree, 'Add name & gotra'], [VideoCamera, 'Video in 48 hrs'], [Gift, 'Prasad at home']].map(([I, l]: any, i) => (
                <View key={l} style={{ flex: 1, alignItems: 'center', gap: 5 }}>
                  <I size={22} color={C.primary} weight="duotone" />
                  <T v="caption" center color={C.inkSoft} style={{ fontSize: 10.5 }}>{i + 1}. {l}</T>
                </View>
              ))}
            </View>
          </View>
        }
        renderItem={({ item, index }) => <PujaCard p={item} index={index} />}
      />
    </View>
  );
}

function PujaCard({ p, index }: { p: Puja; index: number }) {
  const w = pujaWhen(p);
  return (
    <Animated.View entering={index < 5 ? FadeInDown.delay(index * 60).duration(380) : undefined}>
      <PressScale onPress={() => router.push(`/puja/${p.id}`)} scaleTo={0.985}>
        <View style={styles.card}>
          <View>
            <Img source={p.img} style={{ width: '100%', aspectRatio: 16 / 8.5 }} />
            <View style={styles.date}><T v="caption" color={C.ink} style={{ fontFamily: F.sansSemi }}>{p.weekday < 0 ? 'Daily' : w.label}</T></View>
            {p.tag ? <Badge label={p.tag} tone="primary" style={{ position: 'absolute', right: 10, top: 10 }} /> : null}
          </View>
          <View style={{ padding: 14, gap: 4 }}>
            <T v="h3">{p.title}</T>
            <T v="small" color={C.inkSoft}>{p.temple}, {p.city}</T>
            <T v="caption" color={C.primaryDeep}>{p.benefit}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <T v="caption" numberOfLines={2}>{compact(p.booked)} devotees booked · {w.tithi}</T>
                <T v="title" color={C.ink}>From {inr(p.price)}</T>
              </View>
              <Button small title={p.kind === 'puja' ? 'Book puja' : 'Offer now'} onPress={() => router.push(`/puja/${p.id}`)} style={{ flexShrink: 0 }} />
            </View>
          </View>
        </View>
      </PressScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', padding: 4, height: 48, borderRadius: 24, backgroundColor: C.surfaceAlt, overflow: 'hidden' },
  // Every option always has a background and border (only colours change): on Android, adding a background
  // to a rounded view after a tap drew it with square corners.
  segItem: { alignItems: 'center', justifyContent: 'center', height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.surfaceAlt, backgroundColor: C.surfaceAlt },
  segOn: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  how: { flexDirection: 'row', gap: 6, padding: 12, borderRadius: R.lg, backgroundColor: C.primarySoft },
  card: { borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  date: { position: 'absolute', left: 10, top: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.94)' },
});
