import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MagnifyingGlass, SealCheck, ShoppingBag, Tag, Truck } from '@/components/icons';
import { ProductCard } from '@/components/ProductCard';
import { Img, PressScale, T } from '@/components/ui';
import { CATEGORIES, PRODUCTS, type CatId } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, F, R, FS } from '@/theme';

export default function Store() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ cat?: string }>();
  const [cat, setCat] = useState<CatId | 'all'>((params.cat as CatId) ?? 'all');
  const [q, setQ] = useState('');
  const cartCount = useApp((s) => s.cart.reduce((n, c) => n + c.qty, 0));
  useEffect(() => { if (params.cat) setCat(params.cat as CatId); }, [params.cat]);
  const colW = (width - 20 * 2 - 12) / 2;

  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return PRODUCTS.filter((p) => (cat === 'all' || p.cat === cat) && (!ql || `${p.name} ${p.benefit} ${p.planet ?? ''}`.toLowerCase().includes(ql)));
  }, [cat, q]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <FlatList
        data={list}
        key={cat}
        numColumns={2}
        keyExtractor={(p) => p.id}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 20 }}
        contentContainerStyle={{ gap: 12, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 14, paddingTop: 8 }}>
            <View style={{ paddingHorizontal: 20, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <T v="h2">SkyVeda Store</T>
                  <T v="small">Authentic, energised, delivered across India & 40 countries</T>
                </View>
                <PressScale onPress={() => router.push('/cart')} scaleTo={0.9}>
                  <View style={styles.iconBtn}>
                    <ShoppingBag size={21} color={C.ink} />
                    {cartCount ? <View style={styles.dotBadge}><T v="caption" color={C.white} style={{ fontSize: 10, lineHeight: 13, fontFamily: F.sansBold }}>{cartCount}</T></View> : null}
                  </View>
                </PressScale>
              </View>
              <View style={styles.search}>
                <MagnifyingGlass size={18} color={C.muted} />
                <TextInput maxFontSizeMultiplier={FS} value={q} onChangeText={setQ} placeholder="Search rudraksha, pyrite, Shani…" placeholderTextColor={C.faint} style={styles.input} />
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {[{ id: 'all' as const, label: 'All', img: PRODUCTS[0].img }, ...CATEGORIES].map((c) => {
                const on = cat === c.id;
                return (
                <PressScale key={c.id} onPress={() => setCat(c.id)} scaleTo={0.93} style={{ alignItems: 'center', gap: 6, width: 72 }}>
                  <View style={[styles.catRing, on && { borderColor: C.primary }]}>
                    {c.id === 'all' ? <View style={[styles.catImg, { backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }]}><T v="label" color={C.primary}>All</T></View> : <Img source={c.img} style={styles.catImg} />}
                  </View>
                  <T v="caption" color={on ? C.primary : C.ink} numberOfLines={1} style={[{ fontSize: 11.5 }, on ? { fontFamily: F.sansSemi } : null]}>{c.label}</T>
                </PressScale>
                );
              })}
            </ScrollView>
            <View style={styles.trust}>
              {[[SealCheck, 'Lab certified'], [Truck, 'Free over ₹499'], [Tag, 'SKY10 · 10% off']].map(([I, l]: any) => (
                <View key={l} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, flex: 1 }}>
                  <I size={15} color={C.success} weight="fill" />
                  <T v="caption" color={C.inkSoft} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 11, flexShrink: 1 }}>{l}</T>
                </View>
              ))}
            </View>
            <T v="caption" style={{ paddingHorizontal: 20 }}>{list.length} {list.length === 1 ? 'product' : 'products'}</T>
          </View>
        }
        renderItem={({ item }) => <ProductCard p={item} w={colW} />}
        ListEmptyComponent={<T v="body" center style={{ marginTop: 40 }}>Nothing found. Try another search.</T>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  dotBadge: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  input: { flex: 1, fontFamily: F.sans, fontSize: 14.5, color: C.ink, paddingVertical: 0 },
  catRing: { padding: 2, borderRadius: 34, borderWidth: 2, borderColor: 'transparent' },
  catImg: { width: 58, height: 58, borderRadius: 29 },
  trust: { flexDirection: 'row', gap: 4, marginHorizontal: 20, paddingHorizontal: 8, paddingVertical: 10, borderRadius: R.md, backgroundColor: C.successSoft },
});
