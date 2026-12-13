import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ChatCircleDots, FileText, Plus, Trash } from '@/components/icons';
import { KundliChart } from '@/components/KundliChart';
import { PersonForm } from '@/components/PersonForm';
import { Avatar, Badge, Button, Card, Chip, Divider, Header, PressScale, Screen, Stat, T, haptic } from '@/components/ui';
import { PLANETS, SIGNS } from '@/lib/astro/constants';
import { antardashas, computeChart, fmtDeg, nakName, signName } from '@/lib/astro/engine';
import { useApp } from '@/lib/store';
import { useChart } from '@/lib/veda';
import { C, R } from '@/theme';
import { useBackStep } from '@/lib/back';

const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Kundli() {
  const { profile: me, chart: myChart } = useChart();
  const chartSize = Math.min(310, useWindowDimensions().width - 76);
  const kundlis = useApp((s) => s.kundlis);
  const saveKundli = useApp((s) => s.saveKundli);
  const removeKundli = useApp((s) => s.removeKundli);
  const [sel, setSel] = useState<string>('me');
  const [adding, setAdding] = useState(false);
  useBackStep(adding, () => setAdding(false));
  const [tab, setTab] = useState<'chart' | 'planets' | 'dasha'>('chart');
  const other = kundlis.find((k) => k.id === sel);
  const profile = other ?? me;
  const chart = useMemo(() => (other ? computeChart({ date: other.date, time: other.time, place: other.place }) : myChart), [other, myChart]);

  if (adding) {
    return (
      <Screen>
        <Header title="New kundli" subtitle="For family & friends · saved on this phone" onBack={() => setAdding(false)} />
        <PersonForm relation cta="Generate kundli" onDone={(p, relation) => { const k = saveKundli({ ...p, relation }); haptic('success'); setSel(k.id); setAdding(false); }} />
      </Screen>
    );
  }
  if (!profile || !chart) return <Screen><Header title="Kundli" /><T v="body">Add your birth details to see your kundli.</T></Screen>;
  const now = new Date();
  const first = profile.name.split(' ')[0];
  const askQ = other
    ? `Please read the birth chart of my ${other.relation.toLowerCase()} ${other.name}: born ${other.date} at ${other.timeUnknown ? 'unknown time' : other.time} in ${other.place.name}. Lagna ${signName(chart.ascendant.sign)}, Moon in ${signName(chart.moonSign)} (${nakName(chart.nakshatra)}), running ${chart.current.maha.lord}–${chart.current.antar.lord} dasha${chart.manglik ? ', Manglik' : ''}. Give personality, career, relationships and the next 2 years.`
    : 'Give me a detailed reading of my birth chart: personality, career, relationships and the next 2 years.';

  return (
    <Screen>
      <Header title="Janam Kundli" subtitle="Free · Vedic sidereal · Lahiri ayanamsa" />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 4 }}>
        {[{ id: 'me', name: me?.name ?? 'You', relation: 'You' }, ...kundlis].map((k, i) => (
          <PressScale key={k.id} onPress={() => { haptic(); setSel(k.id); }} scaleTo={0.92} style={{ alignItems: 'center', gap: 5, width: 62 }}>
            <View style={[styles.ring, sel === k.id && { borderColor: C.primary }]}><Avatar name={k.name} size={50} index={i} /></View>
            <T v="caption" numberOfLines={1} color={sel === k.id ? C.primary : C.ink}>{k.id === 'me' ? 'You' : k.name.split(' ')[0]}</T>
          </PressScale>
        ))}
        <PressScale onPress={() => setAdding(true)} scaleTo={0.92} style={{ alignItems: 'center', gap: 5, width: 62 }}>
          <View style={[styles.ring, { borderStyle: 'dashed', borderColor: C.faint }]}><View style={styles.add}><Plus size={20} color={C.primary} weight="bold" /></View></View>
          <T v="caption">Add</T>
        </PressScale>
      </ScrollView>

      <Animated.View key={sel} entering={FadeInDown.duration(400)} style={{ marginTop: 16 }}>
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <T v="h3">{profile.name}{other ? <T v="small"> · {other.relation}</T> : null}</T>
              <T v="small">{new Date(profile.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}, {profile.timeUnknown ? 'time unknown' : profile.time} · {profile.place.name}</T>
            </View>
            {other ? <Pressable hitSlop={10} onPress={() => { removeKundli(other.id); setSel('me'); }}><Trash size={19} color={C.muted} /></Pressable> : null}
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Stat label="Lagna" value={signName(chart.ascendant.sign)} />
            <Stat label="Rashi (Moon)" value={signName(chart.moonSign)} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Stat label="Nakshatra" value={`${nakName(chart.nakshatra)} · ${chart.pada}`} />
            <Stat label="Sun sign" value={signName(chart.sunSign)} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Badge label={chart.manglik ? 'Manglik' : 'Not Manglik'} tone={chart.manglik ? 'danger' : 'success'} />
            <Badge label={`${chart.current.maha.lord}–${chart.current.antar.lord} dasha`} tone="violet" />
          </View>
        </Card>
      </Animated.View>

      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 16 }}>
        <Chip tone="primary" label="Chart" active={tab === 'chart'} onPress={() => setTab('chart')} />
        <Chip tone="primary" label="Planets" active={tab === 'planets'} onPress={() => setTab('planets')} />
        <Chip tone="primary" label="Dasha" active={tab === 'dasha'} onPress={() => setTab('dasha')} />
      </View>

      {tab === 'chart' && (
        <Animated.View entering={FadeIn.duration(300)} style={{ gap: 14 }}>
          <Card style={{ alignItems: 'center', paddingVertical: 18 }}>
            <T v="overline" style={{ marginBottom: 10 }}>Lagna chart (D1) · North Indian</T>
            <KundliChart chart={chart} size={chartSize} />
            <T v="caption" center style={{ marginTop: 10 }}>Numbers are signs (1 = Aries). ℞ = retrograde. Sidereal, Lahiri ayanamsa.</T>
          </Card>
          <Card style={{ gap: 10 }}>
            <T v="h3">{other ? `${first}’s chart in brief` : 'Your chart in brief'}</T>
            <T v="body">
              With <T v="bodyMed">{signName(chart.ascendant.sign)} rising</T>, ruled by {SIGNS[chart.ascendant.sign].lord}, {other ? `${first} comes across as` : 'you come across as'} {LAGNA_TRAIT[chart.ascendant.sign]}. Your Moon in <T v="bodyMed">{signName(chart.moonSign)}</T> ({nakName(chart.nakshatra)}) shapes the emotional nature: {MOON_TRAIT[chart.moonSign]}.
            </T>
            <Button kind="soft" small title="Ask Veda for a deep reading" icon={<ChatCircleDots size={16} color={C.primaryDeep} weight="fill" />} onPress={() => router.push({ pathname: '/veda', params: { q: askQ } })} />
          </Card>
        </Animated.View>
      )}

      {tab === 'planets' && (
        <Animated.View entering={FadeIn.duration(300)}>
          <Card padded={false}>
            <View style={[styles.tr, { borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 10 }]}>
              <T v="overline" style={{ flex: 1 }}>Planet · house · degree</T>
              <T v="overline">Sign · nakshatra</T>
            </View>
            {chart.planets.map((p, i) => {
              const meta = PLANETS.find((m) => m.key === p.key)!;
              return (
                <View key={p.key} style={[styles.tr, i < chart.planets.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: meta.color }} />
                      <T v="label">{p.key}{p.retro && p.key !== 'Rahu' && p.key !== 'Ketu' ? ' ℞' : ''}</T>
                    </View>
                    <T v="caption" style={{ marginLeft: 15 }}>House {p.house} · {fmtDeg(p.degInSign)}</T>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 2, flexShrink: 1 }}>
                    <T v="label">{signName(p.sign)}</T>
                    <T v="caption" numberOfLines={1}>{nakName(p.nakshatra)} {p.pada}</T>
                  </View>
                </View>
              );
            })}
          </Card>
          <T v="caption" style={{ marginTop: 10 }}>Ascendant: {signName(chart.ascendant.sign)} {fmtDeg(chart.ascendant.degInSign)} · Whole-sign houses</T>
        </Animated.View>
      )}

      {tab === 'dasha' && (
        <Animated.View entering={FadeIn.duration(300)} style={{ gap: 12 }}>
          <Card style={{ gap: 6, backgroundColor: C.violetSoft, borderColor: '#DCD8FB' }}>
            <T v="overline" color={C.violet}>Running now</T>
            <T v="h3">{chart.current.maha.lord} Mahadasha · {chart.current.antar.lord} Antardasha</T>
            <T v="small">{fmt(chart.current.antar.start)} → {fmt(chart.current.antar.end)}</T>
          </Card>
          <Card padded={false}>
            {chart.mahadashas.filter((d) => d.end > new Date(chart.utc)).slice(0, 9).map((d, i, arr) => {
              const active = d.start <= now && d.end > now;
              return (
                <View key={d.lord + i}>
                  <View style={[styles.dasha, active && { backgroundColor: C.primarySoft }]}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PLANETS.find((p) => p.key === d.lord)!.color }} />
                    <T v="label" style={{ flex: 1 }}>{d.lord}</T>
                    <T v="small">{d.start.getFullYear()} – {d.end.getFullYear()}</T>
                    {active ? <Badge label="Now" tone="primary" /> : null}
                  </View>
                  {active ? (
                    <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 6, backgroundColor: C.primarySoft }}>
                      {antardashas(d).map((a) => (
                        <View key={a.lord} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <T v="small" color={a.start <= now && a.end > now ? C.ink : C.muted}>{d.lord}–{a.lord}</T>
                          <T v="small" color={a.start <= now && a.end > now ? C.ink : C.muted}>{fmt(a.end)}</T>
                        </View>
                      ))}
                    </View>
                  ) : null}
                  {i < arr.length - 1 ? <Divider /> : null}
                </View>
              );
            })}
          </Card>
        </Animated.View>
      )}

      <Card onPress={() => router.push('/product/report-kundli')} style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={styles.pdf}><FileText size={22} color={C.primary} weight="duotone" /></View>
        <View style={{ flex: 1 }}>
          <T v="title">Premium kundli report (PDF)</T>
          <T v="small">60+ pages · yogas, doshas, remedies, 10-year forecast</T>
        </View>
        <Badge label="₹299" tone="primary" />
      </Card>
    </Screen>
  );
}

const LAGNA_TRAIT = ['bold, direct and quick to act', 'steady, warm and quietly determined', 'curious, witty and adaptable', 'caring, intuitive and protective', 'confident, generous and natural at leading', 'thoughtful, precise and helpful', 'graceful, fair-minded and diplomatic', 'intense, perceptive and private', 'optimistic, honest and freedom-loving', 'disciplined, practical and ambitious', 'original, idealistic and independent', 'gentle, imaginative and compassionate'];
const MOON_TRAIT = ['you feel fast and recover fast', 'you seek comfort, loyalty and stability', 'you process feelings by talking and thinking', 'you feel deeply and need emotional safety', 'you need appreciation and warmth', 'you find calm in order and usefulness', 'you need harmony and partnership', 'your emotions run deep and loyal', 'you need meaning, space and adventure', 'you are emotionally reserved but dependable', 'you need freedom and like-minded people', 'you are sensitive, intuitive and empathetic'];

const styles = StyleSheet.create({
  ring: { padding: 2, borderRadius: 30, borderWidth: 2, borderColor: 'transparent' },
  add: { width: 50, height: 50, borderRadius: 25, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  pdf: { width: 46, height: 46, borderRadius: 14, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  tr: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  td: { flex: 1 },
  dasha: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
});
