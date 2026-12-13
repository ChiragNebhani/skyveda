import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, Keyboard } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Input } from '@/components/BirthForm';
import { CheckCircle, CreditCard, Minus, Package, Plus, QrCode, ShoppingBag, Tag, Truck, Wallet } from '@/components/icons';
import { Button, Card, Divider, Header, Img, Screen, T, haptic, inr } from '@/components/ui';
import { productById } from '@/lib/data';
import { useApp, type Order } from '@/lib/store';
import { C, F, R, FS } from '@/theme';
import { useBackStep } from '@/lib/back';

type Pay = 'upi' | 'card' | 'wallet' | 'cod';

export default function Cart() {
  const insets = useSafeAreaInsets();
  const cart = useApp((s) => s.cart);
  const setQty = useApp((s) => s.setQty);
  const clearCart = useApp((s) => s.clearCart);
  const placeOrder = useApp((s) => s.placeOrder);
  const saved = useApp((s) => s.address);
  const setAddress = useApp((s) => s.setAddress);
  const wallet = useApp((s) => s.wallet);
  const spend = useApp((s) => s.spend);
  const [step, setStep] = useState<'cart' | 'address' | 'done'>('cart');
  useBackStep(step === 'address', () => setStep('cart'));
  const [addr, setAddr] = useState(saved ?? { name: useApp.getState().profile?.name ?? '', phone: '', line: '', city: '', pin: '' });
  const [pay, setPay] = useState<Pay>('upi');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);
  const [order, setOrder] = useState<Order>();
  const items = cart.map((c) => ({ ...c, p: productById(c.id)! })).filter((x) => x.p);
  const subtotal = items.reduce((s, i) => s + i.p.price * i.qty, 0);
  const mrp = items.reduce((s, i) => s + i.p.mrp * i.qty, 0);
  const coupon = applied ? Math.round(subtotal * 0.1) : 0;
  const physical = items.some((i) => !i.p.digital);
  const ship = !physical || subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const cod = pay === 'cod' ? 29 : 0;
  const total = subtotal - coupon + ship + cod;

  if (step === 'done' && order) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, padding: 24, paddingTop: insets.top + 60, gap: 14 }}>
        <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center' }}><CheckCircle size={88} color={C.success} weight="fill" /></Animated.View>
        <T v="h1" center>Order confirmed</T>
        <T v="body" center>Order #{order.id} · {inr(order.total)}</T>
        <Card style={{ gap: 12, marginTop: 10 }}>
          {[['Energised at temple', 'Tomorrow, on the auspicious muhurat'], ['Shipped', 'Within 48 hours, with tracking'], ['Delivered', `By ${new Date(Date.now() + 5 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`]].map(([a, b], i) => (
            <View key={a} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={[styles.step, i === 0 && { backgroundColor: C.success }]}><T v="caption" color={i === 0 ? C.white : C.muted} style={{ fontFamily: F.sansBold }}>{i + 1}</T></View>
              <View style={{ flex: 1 }}><T v="label">{a}</T><T v="caption">{b}</T></View>
            </View>
          ))}
        </Card>
        <T v="caption" center>Preview build: no real payment was taken.</T>
        <View style={{ flex: 1 }} />
        <Button title="Track order" kind="ghost" onPress={() => router.replace('/orders')} />
        <Button title="Continue shopping" onPress={() => router.replace('/store')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Screen bottomInset={false} contentStyle={{ paddingBottom: insets.bottom + 130 }}>
        <Header title={step === 'cart' ? 'Your cart' : 'Checkout'} subtitle={items.length ? (() => { const n = items.reduce((a, i) => a + i.qty, 0); return `${n} item${n === 1 ? '' : 's'}`; })() : undefined} onBack={step === 'address' ? () => setStep('cart') : undefined} />
        {items.length === 0 ? (
          <View style={{ alignItems: 'center', gap: 12, marginTop: 60 }}>
            <ShoppingBag size={60} color={C.faint} weight="light" />
            <T v="h3">Your cart is empty</T>
            <T v="small" center>Energised bracelets, rudraksha and puja items, delivered to your door.</T>
            <Button small title="Browse the store" onPress={() => router.replace('/store')} />
          </View>
        ) : step === 'cart' ? (
          <View style={{ gap: 12 }}>
            {items.map(({ p, qty }, i) => (
              <Animated.View key={p.id} entering={FadeInDown.delay(i * 50)}>
                <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12 }}>
                  <Img source={p.img} style={{ width: 76, height: 76, borderRadius: R.sm }} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T v="label" numberOfLines={2}>{p.name}</T>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'baseline' }}>
                      <T v="title">{inr(p.price)}</T>
                      <T v="caption" style={{ textDecorationLine: 'line-through' }}>{inr(p.mrp)}</T>
                    </View>
                  </View>
                  <View style={styles.qty}>
                    <Pressable hitSlop={8} onPress={() => { haptic(); setQty(p.id, qty - 1); }}><Minus size={16} color={C.ink} weight="bold" /></Pressable>
                    <T v="label">{qty}</T>
                    <Pressable hitSlop={8} onPress={() => { haptic(); setQty(p.id, qty + 1); }}><Plus size={16} color={C.ink} weight="bold" /></Pressable>
                  </View>
                </Card>
              </Animated.View>
            ))}
            <View style={styles.coupon}>
              <Tag size={18} color={C.primary} weight="duotone" />
              <TextInput maxFontSizeMultiplier={FS} value={code} onChangeText={(t) => { setCode(t.toUpperCase()); setApplied(false); }} placeholder="Coupon code (try SKY10)" placeholderTextColor={C.faint} autoCapitalize="characters" style={styles.couponInput} />
              <Pressable onPress={() => { haptic(); Keyboard.dismiss(); setApplied(code.trim() === 'SKY10'); }} hitSlop={8}>
                <T v="label" color={applied ? C.success : C.primary}>{applied ? 'Applied' : 'Apply'}</T>
              </Pressable>
            </View>
            {physical && subtotal < 499 ? <T v="caption" color={C.goldDeep}>Add {inr(499 - subtotal)} more for free delivery</T> : null}
            <Summary mrp={mrp} subtotal={subtotal} coupon={coupon} ship={ship} cod={cod} total={total} />
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            {physical ? (
              <Card style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Truck size={19} color={C.primary} weight="duotone" /><T v="title">Delivery address</T></View>
                <Input placeholder="Full name" value={addr.name} onChangeText={(name) => setAddr({ ...addr, name })} />
                <Input placeholder="Mobile number" keyboardType="phone-pad" value={addr.phone} onChangeText={(phone) => setAddr({ ...addr, phone })} />
                <Input placeholder="House no., street, area" value={addr.line} onChangeText={(line) => setAddr({ ...addr, line })} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Input placeholder="City" value={addr.city} onChangeText={(city) => setAddr({ ...addr, city })} style={{ flex: 1.4 }} />
                  <Input placeholder="PIN" keyboardType="number-pad" value={addr.pin} onChangeText={(pin) => setAddr({ ...addr, pin })} style={{ flex: 1 }} />
                </View>
              </Card>
            ) : (
              <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Package size={20} color={C.blue} weight="duotone" />
                <T v="small" style={{ flex: 1 }}>Digital reports are emailed instantly and saved in your Orders.</T>
              </Card>
            )}
            <Card style={{ gap: 10 }}>
              <T v="title">Payment method</T>
              {([
                { k: 'upi', Icon: QrCode, t: 'UPI', s: 'GPay, PhonePe, Paytm, BHIM' },
                { k: 'card', Icon: CreditCard, t: 'Card / Netbanking', s: 'Visa, Mastercard, RuPay · international cards' },
                { k: 'wallet', Icon: Wallet, t: `SkyVeda wallet · ${inr(wallet)}`, s: wallet >= total ? 'Pay instantly from balance' : 'Not enough balance' },
                ...(physical ? [{ k: 'cod', Icon: Package, t: 'Cash on delivery', s: '₹29 handling fee' }] : []),
              ] as { k: Pay; Icon: any; t: string; s: string }[]).map(({ k, Icon, t, s }) => (
                <Pressable key={k} onPress={() => { haptic(); setPay(k); }} style={[styles.pay, pay === k && { borderColor: C.primary, backgroundColor: C.primarySoft }]}>
                  <Icon size={21} color={pay === k ? C.primary : C.ink} weight="duotone" />
                  <View style={{ flex: 1 }}><T v="label">{t}</T><T v="caption">{s}</T></View>
                  <View style={[styles.radio, pay === k && { borderColor: C.primary }]}>{pay === k ? <View style={styles.radioDot} /> : null}</View>
                </Pressable>
              ))}
            </Card>
            <Summary mrp={mrp} subtotal={subtotal} coupon={coupon} ship={ship} cod={cod} total={total} />
          </View>
        )}
      </Screen>
      {items.length ? (
        <View style={[styles.cta, { paddingBottom: insets.bottom + 12 }]}>
          <View style={{ flex: 1 }}>
            <T v="caption">To pay</T>
            <T v="h2">{inr(total)}</T>
          </View>
          <Button
            title={step === 'cart' ? 'Proceed to checkout' : pay === 'cod' ? 'Place order' : `Pay ${inr(total)}`}
            style={{ flex: 1.6 }}
            disabled={step === 'address' && ((physical && (!addr.name || !addr.line || addr.pin.length < 6 || addr.phone.length < 10)) || (pay === 'wallet' && wallet < total))}
            onPress={() => {
              if (step === 'cart') return setStep('address');
              if (pay === 'wallet' && !spend(total, 'Store order')) return;
              if (physical) setAddress(addr);
              const o = placeOrder({ items: cart, total, kind: 'store', title: items.map((i) => i.p.name).join(', '), status: 'confirmed', payment: pay });
              setOrder(o);
              clearCart();
              haptic('success');
              setStep('done');
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

function Summary({ mrp, subtotal, coupon, ship, cod, total }: { mrp: number; subtotal: number; coupon: number; ship: number; cod: number; total: number }) {
  return (
    <Card style={{ gap: 10 }}>
      <Line l="Item total (MRP)" r={inr(mrp)} />
      <Line l="Discount on MRP" r={`− ${inr(mrp - subtotal)}`} green />
      {coupon ? <Line l="Coupon SKY10" r={`− ${inr(coupon)}`} green /> : null}
      <Line l="Delivery" r={ship ? inr(ship) : 'Free'} green={!ship} />
      {cod ? <Line l="COD handling" r={inr(cod)} /> : null}
      <Divider />
      <Line l="To pay" r={inr(total)} bold />
      <T v="caption" color={C.success}>You save {inr(mrp - subtotal + coupon)} on this order</T>
    </Card>
  );
}

function Line({ l, r, green, bold }: { l: string; r: string; green?: boolean; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <T v={bold ? 'title' : 'body'}>{l}</T>
      <T v={bold ? 'title' : 'bodyMed'} color={green ? C.success : undefined}>{r}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  qty: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 12, height: 36, borderRadius: R.pill, borderWidth: 1, borderColor: C.line },
  coupon: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, height: 50, borderRadius: R.md, borderWidth: 1, borderStyle: 'dashed', borderColor: C.primaryLine, backgroundColor: C.surface },
  couponInput: { flex: 1, fontFamily: F.sansMed, fontSize: 14.5, color: C.ink },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: R.md, borderWidth: 1, borderColor: C.line },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary },
  step: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
});
