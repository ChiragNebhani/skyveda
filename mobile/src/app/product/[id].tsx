import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowsCounterClockwise, Check, Diamond, FlowerLotus, Lightning, SealCheck, ShoppingBag, Truck } from '@/components/icons';
import { ProductCard } from '@/components/ProductCard';
import { Avatar, BackButton, Badge, Button, Card, Chip, Img, PressScale, Price, Rating, T, haptic, inr, StatusBarBackdrop } from '@/components/ui';
import { PLANETS } from '@/lib/astro/constants';
import { PRODUCTS, PRODUCT_REVIEWS, productById } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = productById(id) ?? PRODUCTS[0];
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const addToCart = useApp((s) => s.addToCart);
  const inCart = useApp((s) => s.cart.find((c) => c.id === p.id)?.qty ?? 0);
  const [size, setSize] = useState('M');
  const planet = PLANETS.find((x) => x.key === p.planet);
  const sized = p.cat === 'bracelet' && !p.name.includes('Pendant') && !p.name.includes('Set');
  const similar = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 6);
  const eta = new Date(Date.now() + 4 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        <View>
          <Img source={p.img} style={{ width, height: width }} />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}><BackButton light /></View>
          <PressScale onPress={() => router.push('/cart')} scaleTo={0.9} style={{ position: 'absolute', top: insets.top + 8, right: 16 }}>
            <View style={styles.cartBtn}><ShoppingBag size={20} color={C.ink} />{inCart ? <View style={styles.dot} /> : null}</View>
          </PressScale>
        </View>

        <Animated.View entering={FadeInDown.duration(400)} style={{ paddingHorizontal: 20, paddingTop: 18, gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {p.tag ? <Badge label={p.tag} tone="primary" /> : null}
            {planet ? <Badge label={`For ${planet.key} · ${planet.hindi}`} tone="violet" /> : null}
            {p.digital ? <Badge label="Delivered by email" tone="blue" /> : null}
          </View>
          <T v="h2" style={{ fontSize: 22, lineHeight: 28 }}>{p.name}</T>
          <Rating value={p.rating} count={p.reviews} size={13} />
          <View style={{ marginTop: 4 }}><Price now={p.price} was={p.mrp} size={24} /></View>
          <T v="caption">Inclusive of all taxes · {Math.max(3, p.reviews % 37)} people bought this in the last hour</T>
        </Animated.View>

        <View style={{ paddingHorizontal: 20, gap: 14, marginTop: 16 }}>
          <Card style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Diamond size={18} color={C.violet} weight="duotone" /><T v="title">{p.benefit}</T></View>
            <T v="body">{p.details}</T>
          </Card>

          {sized ? (
            <View style={{ gap: 10 }}>
              <T v="overline">Wrist size</T>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {['S · 15cm', 'M · 17cm', 'L · 19cm', 'XL · 21cm'].map((s) => <Chip key={s} label={s} tone="primary" active={size === s[0] || size === s.slice(0, 2).trim()} onPress={() => setSize(s.split(' ')[0])} />)}
              </View>
            </View>
          ) : null}

          {p.howTo ? (
            <Card style={{ gap: 6, backgroundColor: C.goldSoft, borderColor: '#F6E2B8' }}>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><FlowerLotus size={18} color={C.goldDeep} weight="duotone" /><T v="title">How to wear</T></View>
              <T v="body">{p.howTo}</T>
            </Card>
          ) : null}

          <View style={styles.feats}>
            {(p.digital
              ? [[Lightning, 'Instant PDF'], [SealCheck, 'Expert reviewed'], [Check, 'Lifetime access']]
              : [[SealCheck, 'Lab certified'], [FlowerLotus, 'Temple energised'], [Truck, `Delivery by ${eta}`], [ArrowsCounterClockwise, '7-day return']]
            ).map(([Icon, l]: any) => (
              <View key={l} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
                <Icon size={22} color={C.success} weight="duotone" />
                <T v="caption" center color={C.inkSoft}>{l}</T>
              </View>
            ))}
          </View>

          <View style={{ gap: 10 }}>
            <T v="h3">Customer reviews</T>
            {PRODUCT_REVIEWS.map((r, i) => (
              <Card key={r.name} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar name={r.name} size={30} index={i + 2} />
                  <View style={{ flex: 1 }}><T v="label">{r.name}</T><T v="caption">{r.city} · Verified buyer</T></View>
                  <Rating value={r.rating} />
                </View>
                <T v="body" style={{ fontSize: 14, lineHeight: 20 }}>{r.text}</T>
              </Card>
            ))}
          </View>

          {similar.length ? (
            <View style={{ gap: 10 }}>
              <T v="h3">You may also like</T>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }} style={{ marginHorizontal: -20 }} contentInset={{ left: 20 }}>
                <View style={{ width: 8 }} />
                {similar.map((s) => <ProductCard key={s.id} p={s} w={160} />)}
                <View style={{ width: 8 }} />
              </ScrollView>
            </View>
          ) : null}
          <T v="caption">Gemstones, crystals and rudraksha are traditional spiritual aids, not a substitute for medical, financial or professional advice.</T>
        </View>
      </ScrollView>

      <View style={[styles.cta, { paddingBottom: insets.bottom + 12 }]}>
        <Button kind="ghost" title={inCart ? `In cart · ${inCart}` : 'Add to cart'} onPress={() => { haptic('success'); addToCart(p.id); }} style={{ flex: 1 }} />
        <Button title={`Buy now · ${inr(p.price)}`} onPress={() => { if (!inCart) addToCart(p.id); router.push('/cart'); }} style={{ flex: 1.3 }} />
      </View>
      <StatusBarBackdrop />
    </View>
  );
}

const styles = StyleSheet.create({
  cartBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 7, right: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: C.primary, borderWidth: 1.5, borderColor: C.white },
  feats: { flexDirection: 'row', padding: 14, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
});
