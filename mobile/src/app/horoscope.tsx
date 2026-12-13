import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Briefcase, ChatCircleDots, Clock, Hash, Heart, Heartbeat, Palette } from '@/components/icons';
import { Button, Card, Header, PressScale, Screen, T } from '@/components/ui';
import { SIGNS } from '@/lib/astro/constants';
import { useDailyHoroscope } from '@/lib/horoscope';
import { useChart } from '@/lib/veda';
import { C, R } from '@/theme';

export default function Horoscope() {
  const { chart } = useChart();
  const [sel, setSel] = useState(chart?.moonSign ?? 0);
  useEffect(() => { if (chart) setSel(chart.moonSign); }, [chart]);
  const { data, loading } = useDailyHoroscope();
  // Bring the selected sign into view (the user's own sign is often far along the strip).
  const strip = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const tileX = useRef<number[]>([]);
  useEffect(() => {
    const t = setTimeout(() => { const x = tileX.current[sel]; if (x != null) strip.current?.scrollTo({ x: Math.max(0, x - 60), animated: true }); }, 150);
    return () => clearTimeout(t);
  }, [sel]);
  const s = SIGNS[sel];
  const h = data?.[s.name];
  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: 20 }}><Header title="Daily Horoscope" subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} /></View>
      <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 6, paddingTop: 8 }}>
        {SIGNS.map((x, i) => (
          <PressScale key={x.name} onPress={() => setSel(i)} scaleTo={0.92} onLayout={(e) => { tileX.current[i] = e.nativeEvent.layout.x; }}>
            <View style={[styles.sign, sel === i && { backgroundColor: C.primary, borderColor: C.primary }]}>
              <T v="label" color={sel === i ? C.white : C.ink}>{x.name}</T>
              <T v="caption" color={sel === i ? 'rgba(255,255,255,0.85)' : C.muted}>{x.hindi}</T>
              {chart?.moonSign === i ? <View style={[styles.you, sel === i && { backgroundColor: C.white }]}><T v="caption" color={C.primaryDeep} style={{ fontSize: 8, lineHeight: 11 }}>YOUR SIGN</T></View> : null}
            </View>
          </PressScale>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 12 }}>
        {loading || !h ? (
          <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 40 }}>
            <ActivityIndicator color={C.primary} />
            <T v="small">Veda is reading today’s sky…</T>
          </Card>
        ) : (
          <Animated.View key={sel} entering={FadeIn.duration(350)} style={{ gap: 12 }}>
            <Card style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <T v="h2">{s.name} <T v="h3" color={C.muted}>· {s.hindi}</T></T>
                  <T v="small">Mood: {h.mood}</T>
                </View>
                <View style={styles.score}><T v="h3" color={C.primaryDeep}>{h.score}</T><T v="caption" style={{ fontSize: 9, lineHeight: 11 }}>/100</T></View>
              </View>
              <T v="body" style={{ fontSize: 16, lineHeight: 24, color: C.ink }}>{h.overview}</T>
            </Card>
            {[[Heart, 'Love', h.love, C.pink], [Briefcase, 'Career', h.career, C.violet], [Heartbeat, 'Health', h.health, C.success]].map(([Icon, l, txt, col]: any, i) => (
              <Animated.View key={l} entering={FadeInDown.delay(i * 70)}>
                <Card style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={[styles.ic, { backgroundColor: col + '18' }]}><Icon size={20} color={col} weight="duotone" /></View>
                  <View style={{ flex: 1, gap: 2 }}><T v="title">{l}</T><T v="body">{txt}</T></View>
                </Card>
              </Animated.View>
            ))}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[[Palette, 'Colour', h.lucky.color], [Hash, 'Number', String(h.lucky.number)], [Clock, 'Time', h.lucky.time]].map(([Icon, l, v]: any) => (
                <Card key={l} style={{ flex: 1, gap: 4, padding: 12 }}>
                  <Icon size={18} color={C.primary} weight="duotone" />
                  <T v="caption">Lucky {l.toLowerCase()}</T>
                  <T v="label" numberOfLines={2}>{v}</T>
                </Card>
              ))}
            </View>
            <Button title={`Ask Veda about my ${s.name} day`} icon={<ChatCircleDots size={18} color={C.white} weight="fill" />} onPress={() => router.push({ pathname: '/veda', params: { q: 'How does today look for me personally, based on my chart and today\'s transits? Anything I should do or avoid?' } })} />
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sign: { width: 96, height: 72, borderRadius: R.lg, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  you: { position: 'absolute', top: -7, alignSelf: 'center', backgroundColor: C.primarySoft, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  score: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  ic: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
