import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowRight, ChatCircleDots, Gift, MagnifyingGlass, Phone, Translate, Wallet } from '@/components/icons';
import { Badge, Button, Chip, Img, PressScale, Price, Rating, T, Verified, compact, inr } from '@/components/ui';
import { EXPERTS, EXPERT_FILTERS, rate, type Expert } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, F, R, FS } from '@/theme';

const SORTS = ['Popular', 'Rating', 'Price: low to high', 'Experience'] as const;

export default function Experts() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'chat' | 'call'>(params.mode === 'call' ? 'call' : 'chat');
  const [filter, setFilter] = useState<(typeof EXPERT_FILTERS)[number]>('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState(0);
  const wallet = useApp((s) => s.wallet);
  const usedFree = useApp((s) => s.usedFreeChat);

  React.useEffect(() => { if (params.mode === 'call' || params.mode === 'chat') setMode(params.mode); }, [params.mode]);

  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let l = EXPERTS.filter((e) => (filter === 'All' || e.skills.some((s) => s.toLowerCase().includes(filter.toLowerCase()))) &&
      (!ql || e.name.toLowerCase().includes(ql) || e.skills.join(' ').toLowerCase().includes(ql) || e.languages.join(' ').toLowerCase().includes(ql)));
    const by = SORTS[sort];
    l = [...l].sort((a, b) => {
      if (by === 'Rating') return b.rating - a.rating || b.reviews - a.reviews;
      if (by === 'Price: low to high') return rate(a, mode).now - rate(b, mode).now;
      if (by === 'Experience') return b.exp - a.exp;
      return Number(b.online) - Number(a.online) || b.orders - a.orders;
    });
    return l;
  }, [filter, q, sort, mode]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 100, gap: 12 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 12 }}>
            <View style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <T v="h2">Talk to an expert</T>
                  <T v="small">{EXPERTS.filter((e) => e.online).length * 47} astrologers online · avg. reply in 30s</T>
                </View>
                <PressScale onPress={() => router.push('/wallet')} scaleTo={0.94}>
                  <View style={styles.wallet}><Wallet size={17} color={C.primary} weight="fill" /><T v="label">{inr(wallet)}</T></View>
                </PressScale>
              </View>

              <View style={styles.seg}>
                {(['chat', 'call'] as const).map((m) => (
                  <PressScale key={m} onPress={() => setMode(m)} style={{ flex: 1 }} scaleTo={0.97}>
                    <View style={[styles.segItem, mode === m && styles.segOn]}>
                      {m === 'chat' ? <ChatCircleDots size={18} color={mode === m ? C.primary : C.muted} weight={mode === m ? 'fill' : 'regular'} /> : <Phone size={18} color={mode === m ? C.primary : C.muted} weight={mode === m ? 'fill' : 'regular'} />}
                      <T v="label" color={mode === m ? C.ink : C.muted}>{m === 'chat' ? 'Chat' : 'Call'}</T>
                    </View>
                  </PressScale>
                ))}
              </View>

              <View style={styles.search}>
                <MagnifyingGlass size={18} color={C.muted} />
                <TextInput maxFontSizeMultiplier={FS} value={q} onChangeText={setQ} placeholder="Search by name, skill or language" placeholderTextColor={C.faint} style={styles.input} />
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              {EXPERT_FILTERS.map((f) => <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
            </ScrollView>
            {!usedFree ? (
              <View style={styles.free}>
                <Gift size={22} color={C.primary} weight="duotone" />
                <View style={{ flex: 1 }}>
                  <T v="title">Your first 5 minutes are free</T>
                  <T v="small">With any astrologer marked “Free 5 min”. No card needed.</T>
                </View>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T v="caption">{list.length} {list.length === 1 ? 'expert' : 'experts'}</T>
              <PressScale onPress={() => setSort((s) => (s + 1) % SORTS.length)} scaleTo={0.95}>
                <T v="label" color={C.primary}>Sort: {SORTS[sort]}</T>
              </PressScale>
            </View>
          </View>
        }
        renderItem={({ item, index }) => <ExpertRow e={item} mode={mode} index={index} free={!usedFree && !!item.discount} />}
        ListEmptyComponent={<T v="body" center style={{ marginTop: 40 }}>No experts match. Try another filter.</T>}
      />
    </View>
  );
}

function ExpertRow({ e, mode, index, free }: { e: Expert; mode: 'chat' | 'call'; index: number; free: boolean }) {
  const r = rate(e, mode);
  const go = () => router.push(mode === 'chat' ? `/consult/${e.id}` : `/call/${e.id}`);
  const status = !e.online ? 'offline' : e.busyMin ? 'busy' : 'online';
  return (
    <Animated.View entering={index < 8 ? FadeInDown.delay(index * 40).duration(350) : undefined}>
      <PressScale onPress={() => router.push(`/astrologer/${e.id}`)} scaleTo={0.985}>
        <View style={styles.row}>
          <View>
            <Img source={e.photo} style={styles.photo} />
            <View style={[styles.status, { backgroundColor: status === 'online' ? '#22B573' : status === 'busy' ? C.gold : C.faint }]} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <T v="title" numberOfLines={1} style={{ flexShrink: 1 }}>{e.name}</T>
              <Verified size={15} />
            </View>
            <T v="caption" numberOfLines={1} color={C.inkSoft}>{e.skills.join(', ')}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Translate size={13} color={C.muted} />
              <T v="caption" numberOfLines={1} style={{ flexShrink: 1 }}>{e.languages.join(', ')}</T>
            </View>
            <T v="caption">Exp: {e.exp} years · {compact(e.orders)} orders</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4, marginTop: 2 }}>
              <Rating value={e.rating} count={e.reviews} />
              {e.badge ? <Badge label={e.badge} tone={e.badge === 'Celebrity' ? 'violet' : e.badge === 'Rising Star' ? 'blue' : 'primary'} /> : null}
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
            {free ? <Badge label="Free 5 min" tone="success" /> : <Price now={r.now} was={r.was} size={14} unit="/min" />}
            {free ? <Price now={r.now} was={r.was} size={12.5} unit="/min" /> : null}
            <Button
              tiny
              kind={status === 'offline' ? 'ghost' : 'outline'}
              title={status === 'offline' ? 'Notify me' : status === 'busy' ? `Wait ${e.busyMin}m` : mode === 'chat' ? 'Chat' : 'Call'}
              icon={status === 'online' ? (mode === 'chat' ? <ChatCircleDots size={15} color={C.primary} weight="fill" /> : <Phone size={15} color={C.primary} weight="fill" />) : undefined}
              onPress={status === 'offline' ? () => router.push(`/astrologer/${e.id}`) : go}
              style={{ minWidth: 92 }}
            />
          </View>
        </View>
      </PressScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 38, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  seg: { flexDirection: 'row', padding: 4, height: 48, borderRadius: 24, backgroundColor: C.surfaceAlt, overflow: 'hidden' },
  // Every option always has a background and border (only colours change): on Android, adding a background
  // to a rounded view after a tap drew it with square corners.
  segItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.surfaceAlt, backgroundColor: C.surfaceAlt },
  segOn: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  input: { flex: 1, fontFamily: F.sans, fontSize: 14.5, color: C.ink, paddingVertical: 0 },
  free: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.lg, backgroundColor: C.primarySoft, borderWidth: 1, borderColor: C.primaryLine },
  row: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  photo: { width: 74, height: 74, borderRadius: 18 },
  status: { position: 'absolute', right: -2, bottom: -2, width: 14, height: 14, borderRadius: 7, borderWidth: 2.5, borderColor: C.white },
});
