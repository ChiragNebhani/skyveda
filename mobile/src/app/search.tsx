import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MagnifyingGlass, X } from '@/components/icons';
import { BackButton, Chip, Img, PressScale, Rating, T, inr } from '@/components/ui';
import { EXPERTS, PRODUCTS, PUJAS, rate } from '@/lib/data';
import { C, F, R, FS } from '@/theme';

const TRENDING = ['Marriage', 'Career', 'Rudraksha', 'Shani', 'Tarot', 'Pyrite', 'Mahakal', 'Love'];

export default function Search() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const ql = q.trim().toLowerCase();
  const res = useMemo(() => {
    if (ql.length < 2) return null;
    const has = (s: string) => s.toLowerCase().includes(ql);
    return {
      experts: EXPERTS.filter((e) => has(`${e.name} ${e.skills.join(' ')} ${e.languages.join(' ')} ${e.city}`)).slice(0, 8),
      products: PRODUCTS.filter((p) => has(`${p.name} ${p.benefit} ${p.cat} ${p.planet ?? ''}`)).slice(0, 8),
      pujas: PUJAS.filter((p) => has(`${p.title} ${p.deity} ${p.temple} ${p.city} ${p.benefit}`)).slice(0, 6),
    };
  }, [ql]);
  const empty = res && !res.experts.length && !res.products.length && !res.pujas.length;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 }}>
        <BackButton />
        <View style={styles.box}>
          <MagnifyingGlass size={18} color={C.muted} />
          <TextInput maxFontSizeMultiplier={FS} autoFocus value={q} onChangeText={setQ} placeholder="Astrologers, products, pujas…" placeholderTextColor={C.faint} style={styles.input} returnKeyType="search" />
          {q ? <PressScale onPress={() => setQ('')} scaleTo={0.9}><X size={16} color={C.muted} weight="bold" /></PressScale> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 18 }} keyboardShouldPersistTaps="handled">
        {!res ? (
          <View style={{ gap: 12 }}>
            <T v="overline">Trending searches</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TRENDING.map((t) => <Chip key={t} label={t} onPress={() => setQ(t)} />)}
            </View>
          </View>
        ) : empty ? (
          <T v="body" center style={{ marginTop: 30 }}>No results for “{q}”. Try “love”, “career” or “rudraksha”.</T>
        ) : (
          <>
            {res.experts.length ? (
              <Section title="Astrologers">
                {res.experts.map((e) => (
                  <ResultRow key={e.id} img={e.photo} round title={e.name} sub={`${e.skills.slice(0, 2).join(', ')} · ${inr(rate(e, 'chat').now)}/min`} right={<Rating value={e.rating} />} onPress={() => router.push(`/astrologer/${e.id}`)} />
                ))}
              </Section>
            ) : null}
            {res.pujas.length ? (
              <Section title="Pujas & chadhava">
                {res.pujas.map((p) => (
                  <ResultRow key={p.id} img={p.img} title={p.title} sub={`${p.temple} · from ${inr(p.price)}`} onPress={() => router.push(`/puja/${p.id}`)} />
                ))}
              </Section>
            ) : null}
            {res.products.length ? (
              <Section title="Store">
                {res.products.map((p) => (
                  <ResultRow key={p.id} img={p.img} title={p.name} sub={`${inr(p.price)} · ${p.benefit}`} onPress={() => router.push(`/product/${p.id}`)} />
                ))}
              </Section>
            ) : null}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={{ gap: 10 }}><T v="overline">{title}</T><View style={{ gap: 8 }}>{children}</View></View>;
}

function ResultRow({ img, title, sub, right, onPress, round }: { img: any; title: string; sub: string; right?: React.ReactNode; onPress: () => void; round?: boolean }) {
  return (
    <PressScale onPress={onPress} scaleTo={0.98}>
      <View style={styles.row}>
        <Img source={img} style={{ width: 48, height: 48, borderRadius: round ? 24 : R.sm }} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label" numberOfLines={1}>{title}</T>
          <T v="caption" numberOfLines={1}>{sub}</T>
        </View>
        {right}
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  input: { flex: 1, fontFamily: F.sans, fontSize: 15, color: C.ink, paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
});
