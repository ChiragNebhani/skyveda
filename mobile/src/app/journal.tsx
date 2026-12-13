import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BookOpenText, Check, X } from '@/components/icons';
import { Badge, Button, Card, Header, Screen, T, haptic } from '@/components/ui';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

export default function Journal() {
  const journal = useApp((s) => s.journal);
  const mark = useApp((s) => s.markPrediction);
  const rated = journal.filter((j) => j.status !== 'pending');
  const trueCount = rated.filter((j) => j.status === 'true').length;
  return (
    <Screen>
      <Header title="Prediction Journal" subtitle="Your record of what the stars said" />
      <Card style={{ flexDirection: 'row', gap: 12, backgroundColor: C.violetSoft, borderColor: '#DCD8FB' }}>
        <View style={{ flex: 1 }}>
          <T v="overline" color={C.violet}>Saved</T>
          <T v="h1">{journal.length}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="overline" color={C.violet}>Came true</T>
          <T v="h1">{rated.length ? `${Math.round((trueCount / rated.length) * 100)}%` : '—'}</T>
        </View>
      </Card>
      <T v="small" style={{ marginVertical: 14 }}>Mark predictions when the time comes. Your ratings build each astrologer’s public accuracy score — keeping everyone honest.</T>
      {journal.length === 0 ? (
        <View style={{ alignItems: 'center', gap: 12, marginTop: 30 }}>
          <BookOpenText size={56} color={C.faint} weight="light" />
          <T v="h3">Nothing saved yet</T>
          <T v="body" center>Tap “Save prediction” under any Veda answer, or log one after a session.</T>
          <Button small title="Ask Veda" onPress={() => router.push('/veda')} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {journal.map((j, i) => (
            <Animated.View key={j.id} entering={FadeInDown.delay(i * 50)}>
              <Card style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={j.source} tone="violet" />
                  <T v="caption">{new Date(j.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</T>
                </View>
                <T v="body" color={C.ink} numberOfLines={5}>{j.text}</T>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  {j.status === 'pending' ? <T v="caption" style={{ flex: 1 }}>Did it come true?</T> : <View style={{ flex: 1 }}><Badge label={j.status === 'true' ? 'Came true' : 'Didn’t happen'} tone={j.status === 'true' ? 'success' : 'danger'} /></View>}
                  <Pressable onPress={() => { haptic('success'); mark(j.id, 'true'); }} style={[styles.btn, j.status === 'true' && { backgroundColor: C.success, borderColor: C.success }]}><Check size={16} color={j.status === 'true' ? C.white : C.success} weight="bold" /></Pressable>
                  <Pressable onPress={() => { haptic(); mark(j.id, 'false'); }} style={[styles.btn, j.status === 'false' && { backgroundColor: C.danger, borderColor: C.danger }]}><X size={16} color={j.status === 'false' ? C.white : C.danger} weight="bold" /></Pressable>
                </View>
              </Card>
            </Animated.View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  btn: { width: 38, height: 38, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
