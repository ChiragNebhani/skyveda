import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import {
  CalendarDots, CaretRight, ChatCircleDots, HandHeart, Phone, Quotes, Scroll, ShieldCheck, ShoppingBag, Sun, Wallet, Waveform, type IconType,
} from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { Avatar, Badge, Button, Card, IconTile, Img, PressScale, Price, Rating, SearchField, SectionHeader, StatusBarBackdrop, T, compact, inr } from '@/components/ui';
import { computePanchang, signName } from '@/lib/astro/engine';
import {
  ACTIVITY_CITIES, ACTIVITY_NAMES, CATEGORIES, EXPERTS, PRODUCTS, PUJAS, REVIEWS, SCENE, expertById, nextPujaDate, rate,
} from '@/lib/data';
import { useDailyHoroscope } from '@/lib/horoscope';
import { useApp } from '@/lib/store';
import { useChart } from '@/lib/veda';
import { C, F, GRADIENTS, R, shadow } from '@/theme';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const fmtDay = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

export default function Home() {
  const { profile, chart } = useChart();
  const wallet = useApp((s) => s.wallet);
  const cartCount = useApp((s) => s.cart.reduce((n, c) => n + c.qty, 0));
  const { data: horo } = useDailyHoroscope();
  const pc = useMemo(() => computePanchang(new Date(), profile?.place.lat ?? 28.61, profile?.place.lon ?? 77.21), [profile]);
  const sign = chart ? signName(chart.moonSign) : 'Aries';
  const today = horo?.[sign];
  const online = useMemo(() => EXPERTS.filter((e) => e.online).sort((a, b) => b.orders - a.orders), []);

  const services: { label: string; Icon?: IconType; bg: string; fg: string; to: () => void }[] = [
    { label: 'Chat with\nAstrologer', Icon: ChatCircleDots, bg: C.primarySoft, fg: C.primary, to: () => router.push({ pathname: '/astrologers', params: { mode: 'chat' } }) },
    { label: 'Call\nAstrologer', Icon: Phone, bg: C.successSoft, fg: C.success, to: () => router.push({ pathname: '/astrologers', params: { mode: 'call' } }) },
    { label: 'Ask Veda\nAI Chat', bg: C.violetSoft, fg: C.violet, to: () => router.push('/veda') },
    { label: 'Talk to\nVeda AI', Icon: Waveform, bg: C.violetSoft, fg: C.violet, to: () => router.push('/call/veda') },
    { label: 'Free\nKundli', Icon: Scroll, bg: C.goldSoft, fg: C.goldDeep, to: () => router.push('/kundli') },
    { label: 'Kundli\nMatching', Icon: HandHeart, bg: C.pinkSoft, fg: C.pink, to: () => router.push('/match') },
    { label: 'Daily\nHoroscope', Icon: Sun, bg: C.blueSoft, fg: C.blue, to: () => router.push('/horoscope') },
    { label: 'Today’s\nPanchang', Icon: CalendarDots, bg: C.tealSoft, fg: C.teal, to: () => router.push('/panchang') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenScroll>
        {/* Top bar */}
        <View style={styles.top}>
          <PressScale onPress={() => router.push('/profile')} scaleTo={0.92}>
            <Avatar name={profile?.name ?? 'You'} size={42} index={0} />
          </PressScale>
          <View style={{ flex: 1 }}>
            <T v="caption" numberOfLines={1}>{greet()} · Namaste</T>
            <T v="h3" numberOfLines={1}>{profile?.name.split(' ')[0] ?? 'friend'}</T>
          </View>
          <PressScale onPress={() => router.push('/wallet')} scaleTo={0.94}>
            <View style={styles.wallet}>
              <Wallet size={17} color={C.primary} weight="fill" />
              <T v="label">{inr(wallet)}</T>
            </View>
          </PressScale>
          <PressScale onPress={() => router.push('/cart')} scaleTo={0.9}>
            <View style={styles.iconBtn}>
              <ShoppingBag size={21} color={C.ink} />
              {cartCount ? <View style={styles.dotBadge}><T v="caption" color={C.white} style={{ fontSize: 10, lineHeight: 13, fontFamily: F.sansBold }}>{cartCount}</T></View> : null}
            </View>
          </PressScale>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <SearchField placeholder="Search astrologers, pujas, bracelets…" onPress={() => router.push('/search')} />
        </View>

        <Banners />

        {/* Services */}
        <View style={styles.grid}>
          {services.map((s, i) => (
            <Animated.View key={s.label} entering={FadeInDown.delay(40 * i).duration(400)} style={{ width: '25%' }}>
              <PressScale onPress={s.to} scaleTo={0.92} style={{ alignItems: 'center', gap: 7 }}>
                <IconTile bg={s.bg} size={56} radius={18} icon={s.Icon ? <s.Icon size={27} color={s.fg} weight="duotone" /> : <LogoMark size={34} />} />
                <T v="caption" color={C.ink} center style={{ fontSize: 11.5, lineHeight: 14.5 }}>{s.label}</T>
              </PressScale>
            </Animated.View>
          ))}
        </View>

        {/* Live pulse */}
        <LiveTicker />

        {/* Today */}
        <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
          <Card onPress={() => router.push('/horoscope')} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <ScoreRing score={today?.score} />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="overline" color={C.primary}>Your day · {fmtDay(new Date())}</T>
                <T v="h3">{sign} Moon sign</T>
                <T v="small" numberOfLines={1}>{pc.paksha} {pc.tithi} · Moon in {pc.nakshatra}</T>
              </View>
              <CaretRight size={18} color={C.muted} />
            </View>
            <T v="body" numberOfLines={3} style={{ fontSize: 14.5, lineHeight: 21 }}>{today?.overview ?? 'Reading today’s planetary movements for your chart…'}</T>
            {today ? (
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Badge tone="primary" label={`Lucky colour · ${today.lucky.color}`} />
                <Badge tone="blue" label={`Number · ${today.lucky.number}`} />
                <Badge tone="success" label={`Good time · ${today.lucky.time}`} />
              </View>
            ) : null}
          </Card>
          {chart ? (
            <PressScale onPress={() => router.push('/kundli')} scaleTo={0.985}>
              <View style={styles.dasha}>
                <T v="small" color={C.inkSoft} style={{ flex: 1 }}>
                  Running <T v="label">{chart.current.maha.lord}–{chart.current.antar.lord} dasha</T> until {chart.current.antar.end.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </T>
                <T v="label" color={C.primary}>Kundli</T>
              </View>
            </PressScale>
          ) : null}
        </View>

        {/* Experts */}
        <View style={{ marginTop: 26 }}>
          <SectionHeader title="Astrologers online now" subtitle={`${online.length * 47} verified experts available`} action="View all" onAction={() => router.push('/astrologers')} style={{ paddingHorizontal: 20 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
            {online.slice(0, 10).map((e) => {
              const r = rate(e, 'chat');
              return (
                <Card key={e.id} onPress={() => router.push(`/astrologer/${e.id}`)} style={styles.expert}>
                  <Avatar name={e.name} photo={e.photo} size={70} online={!e.busyMin} />
                  {e.badge ? <Badge label={e.badge} tone={e.badge === 'Celebrity' ? 'violet' : 'primary'} style={{ position: 'absolute', top: 10, left: 10 }} /> : null}
                  <T v="label" center numberOfLines={1} style={{ marginTop: 8 }}>{e.name}</T>
                  <T v="caption" center numberOfLines={1}>{e.skills.slice(0, 2).join(' · ')}</T>
                  <View style={{ marginTop: 4 }}><Rating value={e.rating} count={e.orders} /></View>
                  <View style={{ marginTop: 6 }}><Price now={r.now} was={r.was} size={14} unit="/min" /></View>
                  <Button tiny kind="outline" title={e.busyMin ? `Wait ~${e.busyMin}m` : 'Chat'} style={{ marginTop: 8, alignSelf: 'stretch' }} onPress={() => router.push(`/consult/${e.id}`)} />
                </Card>
              );
            })}
          </ScrollView>
        </View>

        {/* Veda AI */}
        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <LinearGradient colors={GRADIENTS.veda} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.veda}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <LogoMark size={46} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <T v="h3">Veda</T>
                  <Badge label="AI astrologer" tone="violet" />
                </View>
                <T v="small" color={C.inkSoft}>Reads your exact birth chart. Answers in seconds, in Hindi, English or Hinglish.</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Button small kind="violet" title="Chat free" icon={<ChatCircleDots size={17} color={C.white} weight="fill" />} style={{ flex: 1 }} onPress={() => router.push('/veda')} />
              <Button small kind="ghost" title="Call Veda" icon={<Phone size={17} color={C.violet} weight="fill" />} style={{ flex: 1 }} onPress={() => router.push('/call/veda')} />
            </View>
            <T v="caption" center style={{ marginTop: 10 }}>First 5 call minutes free · then {inr(5)}/min</T>
          </LinearGradient>
        </View>

        {/* Pujas */}
        <View style={{ marginTop: 26 }}>
          <SectionHeader title="Book a temple puja" subtitle="Performed in your name · video in 48 hours" action="All pujas" onAction={() => router.push('/puja')} style={{ paddingHorizontal: 20 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
            {PUJAS.filter((p) => p.kind === 'puja').slice(0, 6).map((p) => (
              <PressScale key={p.id} onPress={() => router.push(`/puja/${p.id}`)} scaleTo={0.98}>
                <View style={styles.puja}>
                  <View>
                    <Img source={p.img} style={{ width: 264, height: 140 }} />
                    <View style={styles.dateTag}><T v="caption" color={C.ink} style={{ fontFamily: F.sansSemi }}>{fmtDay(nextPujaDate(p))}</T></View>
                  </View>
                  <View style={{ padding: 12, gap: 3 }}>
                    <T v="title" numberOfLines={1}>{p.title}</T>
                    <T v="caption" numberOfLines={1}>{p.temple}, {p.city}</T>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <T v="label" color={C.primary}>From {inr(p.price)}</T>
                      <T v="caption">{compact(p.booked)} devotees</T>
                    </View>
                  </View>
                </View>
              </PressScale>
            ))}
          </ScrollView>
        </View>

        {/* Shop by category */}
        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <SectionHeader title="Shop energised items" subtitle="Lab-certified · temple energised · free delivery over ₹499" action="Shop" onAction={() => router.push('/store')} />
          <View style={styles.cats}>
            {CATEGORIES.map((c) => (
              <PressScale key={c.id} onPress={() => router.push({ pathname: '/store', params: { cat: c.id } })} scaleTo={0.93} style={{ width: '25%', alignItems: 'center', gap: 6 }}>
                <Img source={c.img} style={styles.catImg} />
                <T v="caption" color={C.ink} center numberOfLines={1}>{c.label}</T>
              </PressScale>
            ))}
          </View>
        </View>

        {/* Bestsellers */}
        <View style={{ marginTop: 22 }}>
          <SectionHeader title="Bestsellers this week" action="See all" onAction={() => router.push('/store')} style={{ paddingHorizontal: 20 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
            {PRODUCTS.filter((p) => p.tag === 'Bestseller' || p.tag === 'Trending').map((p) => (
              <Card key={p.id} padded={false} onPress={() => router.push(`/product/${p.id}`)} style={{ width: 158, overflow: 'hidden' }}>
                <Img source={p.img} style={{ width: 158, height: 150 }} />
                <View style={{ padding: 10, gap: 4 }}>
                  <T v="label" numberOfLines={2} style={{ minHeight: 36 }}>{p.name}</T>
                  <Rating value={p.rating} count={p.reviews} size={11.5} />
                  <Price now={p.price} was={p.mrp} size={14.5} off={false} />
                </View>
              </Card>
            ))}
          </ScrollView>
        </View>

        {/* Stories */}
        <View style={{ marginTop: 26 }}>
          <SectionHeader title="Real stories" subtitle="4.8 average from 2.1 lakh+ reviews" style={{ paddingHorizontal: 20 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
            {REVIEWS.map((r) => {
              const e = expertById(r.expert)!;
              return (
                <Card key={r.name} style={{ width: 272, gap: 10 }} onPress={() => router.push(`/astrologer/${e.id}`)}>
                  <Quotes size={22} color={C.primaryLine} weight="fill" />
                  <T v="body" numberOfLines={4} style={{ fontSize: 14, lineHeight: 20, color: C.ink }}>{r.text}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
                    <Avatar name={e.name} photo={e.photo} size={30} />
                    <View style={{ flex: 1 }}>
                      <T v="label" numberOfLines={1}>{r.name}, {r.city}</T>
                      <T v="caption" numberOfLines={1}>consulted {e.name}</T>
                    </View>
                  </View>
                </Card>
              );
            })}
          </ScrollView>
        </View>

        {/* Trust */}
        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <View style={styles.trust}>
            {[['Verified experts', 'Background & skill checked'], ['100% private', 'Chats are encrypted'], ['Satisfaction refund', 'On your first session']].map(([a, b]) => (
              <View key={a} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={22} color={C.success} weight="duotone" />
                <T v="label" center style={{ fontSize: 12.5 }}>{a}</T>
                <T v="caption" center style={{ fontSize: 10.5 }}>{b}</T>
              </View>
            ))}
          </View>
          <T v="caption" center style={{ marginTop: 18, color: C.faint }}>SkyVeda · Ancient wisdom. Instant clarity.</T>
        </View>
      </ScreenScroll>
    </View>
  );
}

function ScreenScroll({ children }: { children: React.ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + 8, paddingBottom: 120 }}>
        {children}
      </ScrollView>
      <StatusBarBackdrop />
    </>
  );
}

function ScoreRing({ score }: { score?: number }) {
  const r = 24, c = 2 * Math.PI * r, pct = (score ?? 0) / 100;
  return (
    <View style={{ width: 60, height: 60, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={60} height={60}>
        <Circle cx={30} cy={30} r={r} stroke={C.primarySoft} strokeWidth={6} fill="none" />
        <Circle cx={30} cy={30} r={r} stroke={C.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${c}`} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 30 30)" />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <T v="title" style={{ fontSize: 16, lineHeight: 18, fontFamily: F.sansBold }}>{score ?? '–'}</T>
        <T v="caption" style={{ fontSize: 8, lineHeight: 10 }}>SCORE</T>
      </View>
    </View>
  );
}

function LiveTicker() {
  const [i, setI] = useState(0);
  const events = useMemo(() => {
    const out: string[] = [];
    const pujas = PUJAS.slice(0, 8), prods = PRODUCTS.filter((p) => !p.digital).slice(0, 12), ex = EXPERTS.filter((e) => e.online);
    for (let k = 0; k < 18; k++) {
      const n = ACTIVITY_NAMES[(k * 7) % ACTIVITY_NAMES.length], c = ACTIVITY_CITIES[(k * 5) % ACTIVITY_CITIES.length];
      if (k % 3 === 0) out.push(`${n} from ${c} booked ${pujas[k % pujas.length].title}`);
      else if (k % 3 === 1) out.push(`${n} from ${c} is chatting with ${ex[k % ex.length].name}`);
      else out.push(`${n} from ${c} bought ${prods[k % prods.length].name}`);
    }
    return out;
  }, []);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % events.length), 3600); return () => clearInterval(t); }, [events.length]);
  const pulse = useSharedValue(1);
  useEffect(() => { pulse.value = withRepeat(withTiming(0.25, { duration: 900 }), -1, true); }, [pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const mins = new Date().getHours() * 60 + new Date().getMinutes();
  return (
    <View style={styles.ticker}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22B573' }, dot]} />
        <T v="label" style={{ fontSize: 12.5 }}>{(1140 + (mins % 173)).toLocaleString('en-IN')} experts live</T>
        <T v="caption" numberOfLines={1} style={{ flexShrink: 1 }}>· {(8200 + mins * 3).toLocaleString('en-IN')} consultations today</T>
      </View>
      <View style={{ height: 18, marginTop: 4, overflow: 'hidden' }}>
        <Animated.View key={i} entering={FadeInDown.duration(350)} exiting={FadeOut.duration(200)}>
          <T v="caption" numberOfLines={1} color={C.inkSoft}>{events[i]} · just now</T>
        </Animated.View>
      </View>
    </View>
  );
}

type Banner = { key: string; title: string; sub: string; cta: string; img?: any; to: () => void; kind: 'photo' | 'experts' | 'veda' };
const BANNERS: Banner[] = [
  { key: 'free', kind: 'experts', title: 'First chat FREE', sub: 'with India’s top-rated astrologers', cta: 'Chat now', to: () => router.push('/astrologers') },
  { key: 'kashi', kind: 'photo', img: SCENE.rudrabhishek, title: 'Rudrabhishek at Kashi', sub: 'This Monday · in your name · from ₹851', cta: 'Book puja', to: () => router.push('/puja/kashi-rudrabhishek') },
  { key: 'veda', kind: 'veda', title: 'Talk to Veda on call', sub: 'Your AI astrologer · first 5 minutes free', cta: 'Call now', to: () => router.push('/call/veda') },
  { key: 'aarti', kind: 'photo', img: SCENE['kashi-aarti'], title: 'Ganga Aarti Sankalp', sub: 'Daily at Dashashwamedh Ghat · ₹201', cta: 'Offer now', to: () => router.push('/puja/ganga-aarti') },
  { key: 'shop', kind: 'photo', img: require('../../../assets/photos/products/rud-5m-mala.webp'), title: 'Rudraksha & bracelets', sub: 'Lab certified · up to 50% off', cta: 'Shop now', to: () => router.push('/store') },
];

function Banners() {
  const { width } = useWindowDimensions();
  const w = width - 40;
  const ref = useRef<FlatList<Banner>>(null);
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  useEffect(() => {
    const t = setInterval(() => {
      const n = (idxRef.current + 1) % BANNERS.length;
      idxRef.current = n;
      setIdx(n);
      ref.current?.scrollToOffset({ offset: n * (w + 12), animated: true });
    }, 4200);
    return () => clearInterval(t);
  }, [w]);
  return (
    <View style={{ marginTop: 16 }}>
      <FlatList
        ref={ref}
        horizontal
        data={BANNERS}
        keyExtractor={(b) => b.key}
        showsHorizontalScrollIndicator={false}
        snapToInterval={w + 12}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
        onMomentumScrollEnd={(e) => { const n = Math.round(e.nativeEvent.contentOffset.x / (w + 12)); idxRef.current = n; setIdx(n); }}
        renderItem={({ item: b }) => (
          <PressScale onPress={b.to} scaleTo={0.985}>
            <View style={[styles.banner, { width: w }]}>
              {b.kind === 'photo' ? (
                <>
                  <Img source={b.img} style={StyleSheet.absoluteFill} />
                  <LinearGradient colors={['rgba(20,14,8,0.0)', 'rgba(20,14,8,0.55)', 'rgba(20,14,8,0.85)']} start={{ x: 0.9, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
                </>
              ) : b.kind === 'experts' ? (
                <LinearGradient colors={GRADIENTS.warm} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}>
                  <View style={{ position: 'absolute', right: 14, top: 22, flexDirection: 'row' }}>
                    {EXPERTS.slice(0, 3).map((e, k) => (
                      <View key={e.id} style={{ marginLeft: k ? -22 : 0, borderRadius: 40, borderWidth: 3, borderColor: C.white }}>
                        <Img source={e.photo} style={{ width: 64, height: 64, borderRadius: 32 }} />
                      </View>
                    ))}
                  </View>
                </LinearGradient>
              ) : (
                <LinearGradient colors={GRADIENTS.veda} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}>
                  <View style={{ position: 'absolute', right: 18, top: 22 }}><LogoMark size={76} /></View>
                </LinearGradient>
              )}
              <View style={{ flex: 1, justifyContent: 'flex-end', padding: 18, gap: 4 }}>
                <T v="h2" color={b.kind === 'photo' ? C.white : C.ink} style={{ maxWidth: '72%' }}>{b.title}</T>
                <T v="small" color={b.kind === 'photo' ? 'rgba(255,255,255,0.88)' : C.inkSoft} style={{ maxWidth: '78%' }}>{b.sub}</T>
                <View style={[styles.bannerCta, b.kind === 'veda' && { backgroundColor: C.violet }]}>
                  <T v="label" color={C.white} style={{ fontSize: 12.5 }}>{b.cta}</T>
                </View>
              </View>
            </View>
          </PressScale>
        )}
      />
      <View style={styles.dots}>
        {BANNERS.map((b, k) => <View key={b.key} style={[styles.dot, k === idx && { width: 18, backgroundColor: C.primary }]} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 14 },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 38, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  dotBadge: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  banner: { height: 172, borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.surfaceAlt },
  bannerCta: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 14, height: 30, borderRadius: R.pill, backgroundColor: C.primary, justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#DDD7CE' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingHorizontal: 12, marginTop: 18 },
  ticker: { marginHorizontal: 20, marginTop: 20, paddingHorizontal: 14, paddingVertical: 10, borderRadius: R.md, backgroundColor: C.successSoft },
  dasha: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: R.md, backgroundColor: C.surfaceAlt },
  expert: { width: 160, alignItems: 'center', paddingTop: 40, paddingBottom: 12, paddingHorizontal: 10 },
  veda: { borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: '#E2DDFB' },
  puja: { width: 264, borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, ...shadow },
  dateTag: { position: 'absolute', left: 10, top: 10, paddingHorizontal: 9, paddingVertical: 4, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.94)' },
  cats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  catImg: { width: 68, height: 68, borderRadius: 34, borderWidth: 1, borderColor: C.line },
  trust: { flexDirection: 'row', gap: 8, padding: 14, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
});
