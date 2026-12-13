import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { ChatCircleDots, Heart, Plus } from '@/components/icons';
import { PersonForm } from '@/components/PersonForm';
import { Avatar, Badge, Button, Card, Header, PressScale, Screen, T, haptic } from '@/components/ui';
import { computeChart, nakName, signName } from '@/lib/astro/engine';
import { matchKundli } from '@/lib/astro/match';
import { useApp, type Profile } from '@/lib/store';
import { useChart } from '@/lib/veda';
import { C, R } from '@/theme';
import { useBackStep } from '@/lib/back';

export default function Match() {
  const { profile, chart } = useChart();
  const kundlis = useApp((s) => s.kundlis);
  const saveKundli = useApp((s) => s.saveKundli);
  const [result, setResult] = useState<{ partner: ReturnType<typeof computeChart>; partnerName: string } | null>(null);
  const [newOne, setNewOne] = useState(kundlis.length === 0);
  useBackStep(!!result, () => setResult(null));
  const meMale = profile?.gender !== 'female';

  const res = useMemo(() => {
    if (!result || !chart) return null;
    const me = { moonSign: chart.moonSign, nakshatra: chart.nakshatra };
    const them = { moonSign: result.partner.moonSign, nakshatra: result.partner.nakshatra };
    return matchKundli(meMale ? me : them, meMale ? them : me);
  }, [result, chart, meMale]);

  const run = (p: Profile) => {
    haptic('success');
    setResult({ partner: computeChart({ date: p.date, time: p.time, place: p.place }), partnerName: p.name });
  };

  if (res && result && chart) {
    const pct = res.total / 36;
    return (
      <Screen>
        <Header title="Compatibility" subtitle="Ashtakoota Guna Milan" />
        <Animated.View entering={ZoomIn.duration(500)}>
          <Card style={{ paddingVertical: 22, backgroundColor: C.pinkSoft, borderColor: '#F6D3E3' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <T v="title">{profile?.name.split(' ')[0]}</T>
              <Heart size={18} color={C.pink} weight="fill" />
              <T v="title">{result.partnerName.split(' ')[0]}</T>
            </View>
            <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 16 }}>
              <Svg width={150} height={150}>
                <Circle cx={75} cy={75} r={64} stroke="rgba(194,71,126,0.14)" strokeWidth={10} fill="none" />
                <Circle cx={75} cy={75} r={64} stroke={pct >= 0.5 ? C.pink : C.danger} strokeWidth={10} fill="none" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 64}`} strokeDashoffset={2 * Math.PI * 64 * (1 - pct)} transform="rotate(-90 75 75)" />
              </Svg>
              <View style={{ position: 'absolute', alignItems: 'center' }}>
                <T v="display">{res.total}</T>
                <T v="caption">of 36 gunas</T>
              </View>
            </View>
            <T v="h3" center>{res.verdict}</T>
            <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 10 }}>
              {res.nadiDosha ? <Badge label="Nadi dosha" tone="danger" /> : <Badge label="No Nadi dosha" tone="success" />}
              {res.bhakootDosha ? <Badge label="Bhakoot dosha" tone="danger" /> : null}
              {chart.manglik !== result.partner.manglik ? <Badge label="Manglik mismatch" tone="danger" /> : null}
            </View>
          </Card>
        </Animated.View>
        <View style={{ gap: 10, marginTop: 16 }}>
          {res.kootas.map((k, i) => (
            <Animated.View key={k.name} entering={FadeInDown.delay(i * 60)}>
              <Card style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <T v="title">{k.name}</T>
                  <T v="title" color={k.got === 0 ? C.danger : k.got === k.max ? C.success : C.ink}>{k.got}/{k.max}</T>
                </View>
                <View style={styles.bar}><View style={[styles.fill, { width: `${(k.got / k.max) * 100}%`, backgroundColor: k.got === 0 ? C.danger : C.pink }]} /></View>
                <T v="small">{k.meaning}</T>
              </Card>
            </Animated.View>
          ))}
        </View>
        <Card style={{ marginTop: 14, gap: 6 }}>
          <T v="small">You: {signName(chart.moonSign)} Moon, {nakName(chart.nakshatra)}{chart.manglik ? ' · Manglik' : ''}</T>
          <T v="small">{result.partnerName}: {signName(result.partner.moonSign)} Moon, {nakName(result.partner.nakshatra)}{result.partner.manglik ? ' · Manglik' : ''}</T>
        </Card>
        <View style={{ gap: 10, marginTop: 16 }}>
          <Button title="Ask Veda about this match" icon={<ChatCircleDots size={18} color={C.white} weight="fill" />} onPress={() => router.push({ pathname: '/veda', params: { q: `My partner ${result.partnerName} has Moon in ${signName(result.partner.moonSign)} (${nakName(result.partner.nakshatra)} nakshatra)${result.partner.manglik ? ', and is Manglik' : ''}. Our guna milan score is ${res.total}/36 (${res.kootas.map((k) => `${k.name} ${k.got}/${k.max}`).join(', ')}). What does this mean for our marriage, and what should we keep in mind?` } })} />
          <Button kind="outline" title="Talk to a matchmaking expert" onPress={() => router.push('/astrologers?mode=chat')} />
          <Button kind="ghost" title="Match another person" onPress={() => setResult(null)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Kundli Matching" subtitle="Ashtakoota 36-guna milan · free" />
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 18 }}>
        <Avatar name={profile?.name ?? 'You'} size={44} index={0} />
        <View style={{ flex: 1 }}>
          <T v="title">{profile?.name} (you)</T>
          <T v="small">{chart ? `${signName(chart.moonSign)} Moon · ${nakName(chart.nakshatra)}${chart.manglik ? ' · Manglik' : ''}` : ''}</T>
        </View>
        <Heart size={22} color={C.pink} weight="fill" />
      </Card>
      {kundlis.length ? (
        <View style={{ gap: 10, marginBottom: 18 }}>
          <T v="overline">Match with a saved kundli</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {kundlis.map((k, i) => (
              <PressScale key={k.id} onPress={() => run(k)} scaleTo={0.95}>
                <View style={styles.saved}>
                  <Avatar name={k.name} size={34} index={i + 1} />
                  <View><T v="label">{k.name.split(' ')[0]}</T><T v="caption">{k.relation}</T></View>
                </View>
              </PressScale>
            ))}
            <PressScale onPress={() => setNewOne(true)} scaleTo={0.95}>
              <View style={[styles.saved, { borderStyle: 'dashed' }]}><Plus size={18} color={C.primary} weight="bold" /><T v="label" color={C.primary}>New person</T></View>
            </PressScale>
          </ScrollView>
        </View>
      ) : null}
      {newOne ? (
        <PersonForm title="Partner’s birth details" cta="Check compatibility" defaultGender={meMale ? 'female' : 'male'}
          onDone={(p) => { saveKundli({ ...p, relation: 'Partner' }); run(p); }} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  saved: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 8, paddingRight: 16, height: 54, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.surfaceAlt, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
});
