import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { ArrowDownLeft, ArrowUpRight, CheckCircle, ShieldCheck, Wallet } from '@/components/icons';
import { Badge, Button, Card, Divider, Header, PressScale, Screen, T, haptic, inr } from '@/components/ui';
import { RECHARGE_PACKS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, F, GRADIENTS, R } from '@/theme';

export default function WalletScreen() {
  const wallet = useApp((s) => s.wallet);
  const txns = useApp((s) => s.txns);
  const addMoney = useApp((s) => s.addMoney);
  const [sel, setSel] = useState(2);
  const [done, setDone] = useState<number | null>(null);
  const pack = RECHARGE_PACKS[sel];
  return (
    <Screen>
      <Header title="Wallet" />
      <LinearGradient colors={GRADIENTS.saffron} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={{ position: 'absolute', right: -20, top: -20, opacity: 0.16 }}><Wallet size={150} color={C.white} weight="fill" /></View>
        <T v="overline" color="rgba(255,255,255,0.8)">Available balance</T>
        <Animated.View key={wallet} entering={FadeIn}><T v="display" color={C.white}>{inr(wallet)}</T></Animated.View>
        <T v="small" color="rgba(255,255,255,0.9)">Use for chats, calls, pujas and the store</T>
      </LinearGradient>

      <T v="h3" style={{ marginTop: 22, marginBottom: 12 }}>Add money</T>
      <View style={styles.grid}>
        {RECHARGE_PACKS.map((p, i) => (
          <PressScale key={p.amount} onPress={() => setSel(i)} style={{ width: '31%' }} scaleTo={0.94}>
            <View style={[styles.pack, sel === i && { borderColor: C.primary, backgroundColor: C.primarySoft }]}>
              {p.popular ? <View style={styles.pop}><T v="caption" color={C.white} style={{ fontSize: 9, lineHeight: 12, fontFamily: F.sansBold }}>POPULAR</T></View> : null}
              <T v="title">{inr(p.amount)}</T>
              {p.bonus ? <T v="caption" color={C.success}>+{inr(p.bonus)} extra</T> : <T v="caption"> </T>}
            </View>
          </PressScale>
        ))}
      </View>
      <Card style={{ marginTop: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="body">Recharge</T><T v="bodyMed">{inr(pack.amount)}</T></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="body">Bonus credit</T><T v="bodyMed" color={C.success}>+ {inr(pack.bonus)}</T></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="body">GST (18%)</T><T v="bodyMed">{inr(pack.amount * 0.18)}</T></View>
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="title">You pay</T><T v="title">{inr(pack.amount * 1.18)}</T></View>
      </Card>
      {done !== null ? (
        <Animated.View entering={ZoomIn} style={styles.done}>
          <CheckCircle size={20} color={C.success} weight="fill" />
          <T v="label" color={C.success}>{inr(done)} added to your wallet (preview — no real payment)</T>
        </Animated.View>
      ) : null}
      <Button title={`Pay ${inr(pack.amount * 1.18)}`} style={{ marginTop: 14 }} onPress={() => { haptic('success'); addMoney(pack.amount + pack.bonus, `Recharge ${inr(pack.amount)}${pack.bonus ? ` + ${inr(pack.bonus)} bonus` : ''}`); setDone(pack.amount + pack.bonus); }} />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
        <ShieldCheck size={15} color={C.muted} /><T v="caption">UPI · cards · netbanking via secure gateway at launch</T>
      </View>

      <T v="h3" style={{ marginTop: 26, marginBottom: 12 }}>Transactions</T>
      <Card padded={false}>
        {txns.slice(0, 20).map((t, i) => (
          <View key={t.id}>
            <View style={styles.tx}>
              <View style={[styles.txIc, { backgroundColor: t.amount > 0 ? C.successSoft : C.surfaceAlt }]}>
                {t.amount > 0 ? <ArrowDownLeft size={16} color={C.success} weight="bold" /> : <ArrowUpRight size={16} color={C.inkSoft} weight="bold" />}
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" numberOfLines={1}>{t.label}</T>
                <T v="caption">{new Date(t.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</T>
              </View>
              <T v="title" color={t.amount > 0 ? C.success : C.ink}>{t.amount > 0 ? '+' : '−'}{inr(Math.abs(t.amount))}</T>
            </View>
            {i < Math.min(txns.length, 20) - 1 ? <Divider style={{ marginLeft: 62 }} /> : null}
          </View>
        ))}
      </Card>
      <View style={{ alignItems: 'center', marginTop: 10 }}><Badge label="No auto-deductions, ever" tone="success" /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.xl, padding: 22, gap: 6, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  pack: { alignItems: 'center', gap: 2, paddingVertical: 16, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface },
  pop: { position: 'absolute', top: -8, backgroundColor: C.primary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: R.md, backgroundColor: C.successSoft, marginTop: 14 },
  tx: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  txIc: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
