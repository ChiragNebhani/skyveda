import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { CalendarDots, FileText, Package, Truck } from '@/components/icons';
import { Badge, Button, Card, Header, Img, Screen, T, inr } from '@/components/ui';
import { productById, pujaById } from '@/lib/data';
import { useApp, type Order } from '@/lib/store';
import { C, F, R } from '@/theme';

const STEPS = ['Confirmed', 'Energised', 'Shipped', 'Delivered'];

export default function Orders() {
  const orders = useApp((s) => s.orders);
  return (
    <Screen>
      <Header title="Orders & bookings" subtitle={orders.length ? `${orders.length} total` : undefined} />
      {orders.length === 0 ? (
        <View style={{ alignItems: 'center', gap: 12, marginTop: 50 }}>
          <Package size={60} color={C.faint} weight="light" />
          <T v="h3">No orders yet</T>
          <T v="small" center>Your store orders and puja bookings will appear here.</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button small kind="outline" title="Book a puja" onPress={() => router.replace('/puja')} />
            <Button small title="Visit the store" onPress={() => router.replace('/store')} />
          </View>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {orders.map((o) => <OrderCard key={o.id} o={o} />)}
        </View>
      )}
    </Screen>
  );
}

function OrderCard({ o }: { o: Order }) {
  const puja = o.kind === 'puja' ? pujaById(o.items[0]?.id) : undefined;
  const first = o.kind !== 'puja' ? productById(o.items[0]?.id) : undefined;
  const img = puja?.img ?? first?.img;
  const digital = o.kind !== 'puja' && o.items.every((i) => productById(i.id)?.digital);
  const ageH = (Date.now() - o.at) / 3600000;
  const step = ageH > 96 ? 3 : ageH > 30 ? 2 : ageH > 6 ? 1 : 0;
  return (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        {img ? <Img source={img} style={{ width: 56, height: 56, borderRadius: R.sm }} /> : <View style={[styles.ph]}><Package size={22} color={C.primary} /></View>}
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label" numberOfLines={2}>{o.title}</T>
          <T v="caption">#{o.id} · {new Date(o.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{o.items.length > 1 ? ` · ${o.items.reduce((n, i) => n + i.qty, 0)} items` : ''}</T>
        </View>
        <T v="title">{inr(o.total)}</T>
      </View>
      {o.kind === 'puja' ? (
        <View style={styles.info}>
          <CalendarDots size={18} color={C.primary} weight="duotone" />
          <T v="small" style={{ flex: 1 }} color={C.inkSoft}>{o.meta?.date ?? 'Upcoming'} · {o.meta?.temple ?? puja?.temple}{o.meta?.names ? `\nSankalp: ${o.meta.names}${o.meta.gotra ? ` (${o.meta.gotra})` : ''}` : ''}</T>
          <Badge label="Scheduled" tone="primary" />
        </View>
      ) : digital ? (
        <View style={styles.info}>
          <FileText size={18} color={C.blue} weight="duotone" />
          <T v="small" style={{ flex: 1 }} color={C.inkSoft}>Report is being prepared by our astrologers. Ready within 24 hours.</T>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <View style={[styles.dot, i <= step && { backgroundColor: C.success, borderColor: C.success }]} />
                {i < STEPS.length - 1 ? <View style={[styles.bar, i < step && { backgroundColor: C.success }]} /> : null}
              </React.Fragment>
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {STEPS.map((s, i) => <T key={s} v="caption" style={{ fontSize: 10.5, fontFamily: i === step ? F.sansSemi : F.sans }} color={i <= step ? C.ink : C.muted}>{s}</T>)}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Truck size={15} color={C.muted} />
            <T v="caption">{o.payment === 'cod' ? 'Cash on delivery' : 'Paid'} · Tracking shared on SMS once shipped</T>
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  ph: { width: 56, height: 56, borderRadius: R.sm, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: R.sm, backgroundColor: C.surfaceAlt },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.line, backgroundColor: C.surface },
  bar: { flex: 1, height: 2, backgroundColor: C.line },
});
