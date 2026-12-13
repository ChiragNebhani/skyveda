import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatCircleDots, Heart, Phone, ShieldCheck, Star, Target, Translate } from '@/components/icons';
import { Avatar, BackButton, Badge, Button, Card, Divider, Img, PressScale, Rating, T, Verified, compact, inr } from '@/components/ui';
import { ACTIVITY_CITIES, ACTIVITY_NAMES, EXPERTS, REVIEWS, expertById, rate } from '@/lib/data';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

const GENERIC = [
  'Very patient and explained everything clearly. Remedies were simple.',
  'Accurate about my job change timing. Will consult again.',
  'Felt calm after the session. No unnecessary fear or pressure.',
  'Answered all my questions on marriage with dates. Thank you!',
  'Good reading, a little short on time but very accurate.',
];

export default function ExpertProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const e = expertById(id) ?? EXPERTS[0];
  const insets = useSafeAreaInsets();
  const following = useApp((s) => s.follows.includes(e.id));
  const toggleFollow = useApp((s) => s.toggleFollow);
  const chat = rate(e, 'chat'), call = rate(e, 'call');
  const seed = e.id.length;
  const reviews = [
    ...REVIEWS.filter((r) => r.expert === e.id).map((r) => ({ name: r.name, city: r.city, rating: r.rating, text: r.text, ago: '2 days ago' })),
    ...GENERIC.map((t, i) => ({ name: `${ACTIVITY_NAMES[(seed + i * 3) % ACTIVITY_NAMES.length]} ${'SKMRPV'[(seed + i) % 6]}.`, city: ACTIVITY_CITIES[(seed + i * 2) % ACTIVITY_CITIES.length], rating: i === 4 ? 4 : 5, text: t, ago: `${i + 3} days ago` })),
  ].slice(0, 5);
  const status = !e.online ? 'Offline · usually online 9am–11pm' : e.busyMin ? `In a session · free in ~${e.busyMin} min` : 'Online now';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 110, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
          <BackButton />
          <PressScale onPress={() => toggleFollow(e.id)} scaleTo={0.94}>
            <View style={[styles.follow, following && { backgroundColor: C.primarySoft, borderColor: C.primaryLine }]}>
              <Heart size={16} color={C.primary} weight={following ? 'fill' : 'regular'} />
              <T v="label" color={following ? C.primaryDeep : C.ink}>{following ? 'Following' : 'Follow'}</T>
            </View>
          </PressScale>
        </View>

        <Animated.View entering={FadeInDown.duration(400)} style={{ flexDirection: 'row', gap: 16 }}>
          <View>
            <Img source={e.photo} style={styles.photo} />
            {e.badge ? <Badge label={e.badge} tone={e.badge === 'Celebrity' ? 'violet' : 'primary'} style={{ position: 'absolute', bottom: -8, alignSelf: 'center' }} /> : null}
          </View>
          <View style={{ flex: 1, gap: 4, justifyContent: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <T v="h2" style={{ flexShrink: 1 }}>{e.name}</T>
              <Verified size={18} />
            </View>
            <T v="small" color={C.inkSoft}>{e.skills.join(' · ')}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Translate size={14} color={C.muted} />
              <T v="small">{e.languages.join(', ')}</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: !e.online ? C.faint : e.busyMin ? C.gold : '#22B573' }} />
              <T v="caption" color={C.inkSoft}>{status}</T>
            </View>
          </View>
        </Animated.View>

        <View style={styles.stats}>
          {[
            [compact(e.orders), 'Consultations'],
            [e.rating.toFixed(1), `${compact(e.reviews)} reviews`],
            [`${e.accuracy}%`, 'Accuracy'],
            [`${e.exp} yrs`, 'Experience'],
          ].map(([v, l], i) => (
            <View key={l} style={[{ flex: 1, alignItems: 'center', gap: 2 }, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <T v="title">{v}</T>
              <T v="caption" center style={{ fontSize: 10.5 }}>{l}</T>
            </View>
          ))}
        </View>

        <Card style={{ marginTop: 14, gap: 8 }}>
          <T v="h3">About</T>
          <T v="body">{e.bio} Based in {e.city}. Consults in {e.languages.join(', ')}.</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {e.skills.map((s) => <Badge key={s} label={s} tone="muted" />)}
          </View>
        </Card>

        <View style={styles.accuracy}>
          <Target size={22} color={C.success} weight="duotone" />
          <View style={{ flex: 1 }}>
            <T v="title">{e.accuracy}% predictions came true</T>
            <T v="small">Measured from {compact(Math.round(e.orders * 0.07))} predictions users tracked in their SkyVeda Journal. Only on SkyVeda.</T>
          </View>
        </View>

        <View style={styles.price}>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="caption">Chat</T>
            <T v="title">{inr(chat.now)}/min {chat.was ? <T v="small" style={{ textDecorationLine: 'line-through' }}>{inr(chat.was)}</T> : null}</T>
          </View>
          <Divider style={{ width: 1, height: 34, backgroundColor: C.line }} />
          <View style={{ flex: 1, gap: 2, paddingLeft: 16 }}>
            <T v="caption">Call</T>
            <T v="title">{inr(call.now)}/min {call.was ? <T v="small" style={{ textDecorationLine: 'line-through' }}>{inr(call.was)}</T> : null}</T>
          </View>
          <ShieldCheck size={22} color={C.success} weight="duotone" />
        </View>

        <View style={{ marginTop: 20, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T v="h3">Reviews</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Star size={15} color={C.gold} weight="fill" />
              <T v="label">{e.rating.toFixed(1)}</T>
              <T v="caption">· {e.reviews.toLocaleString('en-IN')}</T>
            </View>
          </View>
          {reviews.map((r) => (
            <Card key={r.name + r.text.slice(0, 8)} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Avatar name={r.name} size={32} index={r.name.length} />
                <View style={{ flex: 1 }}>
                  <T v="label">{r.name}</T>
                  <T v="caption">{r.city} · {r.ago}</T>
                </View>
                <Rating value={r.rating} />
              </View>
              <T v="body" style={{ fontSize: 14, lineHeight: 20 }}>{r.text}</T>
            </Card>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.cta, { paddingBottom: insets.bottom + 12 }]}>
        <Button kind="outline" title={`Chat · ${inr(chat.now)}/min`} icon={<ChatCircleDots size={18} color={C.primary} weight="fill" />} style={{ flex: 1 }} disabled={!e.online} onPress={() => router.push(`/consult/${e.id}`)} />
        <Button kind="success" title={`Call · ${inr(call.now)}/min`} icon={<Phone size={18} color={C.white} weight="fill" />} style={{ flex: 1 }} disabled={!e.online} onPress={() => router.push(`/call/${e.id}`)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  follow: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  photo: { width: 104, height: 104, borderRadius: 24 },
  stats: { flexDirection: 'row', marginTop: 22, paddingVertical: 14, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  accuracy: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 12, padding: 14, borderRadius: R.lg, backgroundColor: C.successSoft },
  price: { flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 14, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
});
