import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { C, R } from '@/theme';
import type { Product } from '@/lib/data';
import { useApp } from '@/lib/store';

import { Check, Plus } from './icons';
import { Badge, Img, PressScale, Price, Rating, T, haptic } from './ui';

export function ProductCard({ p, w }: { p: Product; w: number }) {
  const inCart = useApp((s) => s.cart.find((c) => c.id === p.id)?.qty ?? 0);
  const add = useApp((s) => s.addToCart);
  return (
    <PressScale onPress={() => router.push(`/product/${p.id}`)} scaleTo={0.98} style={{ width: w }}>
      <View style={styles.card}>
        <View>
          <Img source={p.img} style={{ width: '100%', aspectRatio: 1 }} />
          {p.tag ? <Badge label={p.tag} tone={p.tag === 'Bestseller' ? 'primary' : p.tag === 'Trending' ? 'pink' : 'muted'} style={{ position: 'absolute', top: 8, left: 8 }} /> : null}
        </View>
        <View style={{ padding: 10, gap: 4 }}>
          <T v="label" numberOfLines={2} style={{ minHeight: 36 }}>{p.name}</T>
          <Rating value={p.rating} count={p.reviews} size={11.5} />
          <Price now={p.price} was={p.mrp} size={15} off={w >= 176} />
          <PressScale onPress={() => { haptic('success'); add(p.id); }} scaleTo={0.94}>
            <View style={[styles.add, inCart ? { backgroundColor: C.successSoft, borderColor: '#BFE6D2' } : null]}>
              {inCart ? <Check size={15} color={C.success} weight="bold" /> : <Plus size={15} color={C.primary} weight="bold" />}
              <T v="label" color={inCart ? C.success : C.primary} style={{ fontSize: 12.5 }}>{inCart ? `In cart · ${inCart}` : 'Add to cart'}</T>
            </View>
          </PressScale>
        </View>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, height: 34, borderRadius: R.pill, borderWidth: 1, borderColor: C.primaryLine, marginTop: 4 },
});
