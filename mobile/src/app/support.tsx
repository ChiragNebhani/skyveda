import { router } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { CaretDown, ChatCircleDots, Envelope, ShieldCheck } from '@/components/icons';
import { Card, Divider, Header, PressScale, Screen, T } from '@/components/ui';
import { C, R } from '@/theme';

const FAQ: [string, string][] = [
  ['How are astrologers verified?', 'Every expert passes a written test on chart reading, a live mock consultation and an ID check. We publish each expert’s accuracy score, built from predictions users mark as true or false in their Journal.'],
  ['What if I’m not happy with a consultation?', 'Rate the session 1 or 2 stars right after it ends and the amount is refunded to your SkyVeda wallet automatically. No questions asked, once per week.'],
  ['How does billing work?', 'Chats and calls are billed per minute from your wallet, and the rate is always shown before you start. Your first 5 minutes with an expert, and your first 5 minutes calling Veda, are free.'],
  ['Is Veda a real astrologer?', 'Veda is our AI astrologer. It reads your actual birth chart (computed on your phone) and answers using classical Vedic rules. For big life decisions we recommend also speaking to a human expert.'],
  ['When will I get my puja video?', 'Temple pandits perform the sankalp with your name and gotra on the scheduled date. The full video is delivered in the app and on WhatsApp within 48 hours, and prasad ships within 7 days.'],
  ['Are the gemstones and rudraksha genuine?', 'All gemstones come with a government lab certificate, and rudraksha is X-ray tested. If anything turns out not to be genuine, we refund 100%.'],
  ['Is my data private?', 'Your birth details and chats stay private. We never sell personal data and never share it with astrologers beyond what you choose to share in a session.'],
];

export default function Support() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen>
      <Header title="Help & support" subtitle="We usually reply within 5 minutes" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <PressScale onPress={() => router.push('/veda')} style={{ flex: 1 }}>
          <Card style={{ gap: 8 }}>
            <ChatCircleDots size={26} color={C.primary} weight="duotone" />
            <T v="title">Chat with us</T>
            <T v="caption">24×7 · Hindi & English</T>
          </Card>
        </PressScale>
        <PressScale onPress={() => Linking.openURL('mailto:support@example.com?subject=SkyVeda%20help')} style={{ flex: 1 }}>
          <Card style={{ gap: 8 }}>
            <Envelope size={26} color={C.violet} weight="duotone" />
            <T v="title">Email</T>
            <T v="caption">Reply within 4 hours</T>
          </Card>
        </PressScale>
      </View>

      <T v="h3" style={{ marginTop: 22, marginBottom: 12 }}>Frequently asked</T>
      <Card padded={false}>
        {FAQ.map(([q, a], i) => (
          <View key={q}>
            <Pressable onPress={() => setOpen(open === i ? null : i)} style={styles.q}>
              <T v="bodyMed" style={{ flex: 1, color: C.ink }}>{q}</T>
              <CaretDown size={16} color={C.muted} weight="bold" style={{ transform: [{ rotate: open === i ? '180deg' : '0deg' }] }} />
            </Pressable>
            {open === i ? <Animated.View entering={FadeIn.duration(200)} style={{ paddingHorizontal: 16, paddingBottom: 14 }}><T v="body">{a}</T></Animated.View> : null}
            {i < FAQ.length - 1 ? <Divider style={{ marginHorizontal: 16 }} /> : null}
          </View>
        ))}
      </Card>

      <View style={styles.promise}>
        <ShieldCheck size={24} color={C.success} weight="duotone" />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="title">The No-Fear Promise</T>
          <T v="small">Our experts never use fear to sell remedies. If anyone pressures you, report it here and we’ll act within 24 hours.</T>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  q: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  promise: { flexDirection: 'row', gap: 12, marginTop: 16, padding: 16, borderRadius: R.lg, backgroundColor: C.successSoft },
});
