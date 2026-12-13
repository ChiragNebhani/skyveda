import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { CaretLeft, CaretRight, Moon, SunHorizon } from '@/components/icons';
import { Card, Divider, Header, Screen, T } from '@/components/ui';
import { computePanchang, signName } from '@/lib/astro/engine';
import { useChart } from '@/lib/veda';
import { C, GRADIENTS, R } from '@/theme';

const t = (d?: Date) => (d ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '—');

function MoonIcon({ phase, size = 64 }: { phase: number; size?: number }) {
  // phase 0 = new, 0.5 = full
  const r = size / 2 - 2;
  const k = Math.cos(phase * 2 * Math.PI); // 1 new → -1 full
  const waxing = phase < 0.5;
  const rx = Math.abs(k) * r;
  const sweepOuter = waxing ? 1 : 0;
  const sweepInner = k > 0 ? (waxing ? 0 : 1) : waxing ? 1 : 0;
  const c = size / 2;
  const d = `M ${c} ${c - r} A ${r} ${r} 0 0 ${sweepOuter} ${c} ${c + r} A ${rx} ${r} 0 0 ${sweepInner} ${c} ${c - r} Z`;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill="#E6E0F2" stroke="#D6CEE8" strokeWidth={1} />
      <Path d={d} fill="#F4C463" />
    </Svg>
  );
}

export default function Panchang() {
  const { profile } = useChart();
  const [offset, setOffset] = useState(0);
  const date = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(12, 0, 0, 0); if (offset === 0) return new Date(); return d; }, [offset]);
  const lat = profile?.place.lat ?? 28.61, lon = profile?.place.lon ?? 77.21;
  const p = useMemo(() => computePanchang(date, lat, lon), [date, lat, lon]);
  const rows: [string, string][] = [
    ['Tithi', `${p.paksha} ${p.tithi}`], ['Nakshatra', p.nakshatra], ['Yoga', p.yoga], ['Karana', p.karana], ['Vara', `${p.vara} (${p.weekday})`],
    ['Moon sign', signName(p.moonSign)], ['Sun sign', signName(p.sunSign)],
  ];
  return (
    <Screen>
      <Header title="Panchang" subtitle={profile?.place.name ?? 'New Delhi'} />
      <View style={styles.dateRow}>
        <Pressable onPress={() => setOffset((o) => o - 1)} hitSlop={10} style={styles.arrow}><CaretLeft size={18} color={C.ink} weight="bold" /></Pressable>
        <View style={{ alignItems: 'center' }}>
          <T v="title">{date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</T>
          <T v="caption">{offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : offset === -1 ? 'Yesterday' : date.getFullYear()}</T>
        </View>
        <Pressable onPress={() => setOffset((o) => o + 1)} hitSlop={10} style={styles.arrow}><CaretRight size={18} color={C.ink} weight="bold" /></Pressable>
      </View>
      <Animated.View key={offset} entering={FadeIn.duration(300)} style={{ gap: 14 }}>
        <LinearGradient colors={GRADIENTS.warm} style={styles.hero}>
          <MoonIcon phase={p.moonPhase} size={72} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="overline" color={C.primaryDeep}>{p.paksha} paksha</T>
            <T v="h2">{p.tithi}</T>
            <T v="small" color={C.inkSoft}>Moon in {p.nakshatra} · {signName(p.moonSign)}</T>
          </View>
        </LinearGradient>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 6 }}><SunHorizon size={22} color={C.primary} weight="duotone" /><T v="caption">Sunrise</T><T v="title">{t(p.sunrise)}</T></Card>
          <Card style={{ flex: 1, gap: 6 }}><SunHorizon size={22} color={C.violet} weight="duotone" /><T v="caption">Sunset</T><T v="title">{t(p.sunset)}</T></Card>
        </View>
        <Card padded={false}>
          {rows.map(([k, v], i) => (
            <View key={k}>
              <View style={styles.row}><T v="body">{k}</T><T v="bodyMed">{v}</T></View>
              {i < rows.length - 1 ? <Divider style={{ marginHorizontal: 16 }} /> : null}
            </View>
          ))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 4, backgroundColor: C.dangerSoft, borderColor: '#F3D2D2' }}>
            <T v="overline" color={C.danger}>Rahu Kaal</T>
            <T v="title">{t(p.rahuKaal?.start)} – {t(p.rahuKaal?.end)}</T>
            <T v="caption">Avoid new beginnings</T>
          </Card>
          <Card style={{ flex: 1, gap: 4, backgroundColor: C.successSoft, borderColor: '#CBEBD9' }}>
            <T v="overline" color={C.success}>Abhijit Muhurat</T>
            <T v="title">{t(p.abhijit?.start)} – {t(p.abhijit?.end)}</T>
            <T v="caption">Most auspicious window</T>
          </Card>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
          <Moon size={14} color={C.muted} />
          <T v="caption">Calculated for {profile?.place.name ?? 'New Delhi'} · sidereal (Lahiri)</T>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  arrow: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 20, borderRadius: R.xl, overflow: 'hidden', borderWidth: 1, borderColor: C.primaryLine },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
});
