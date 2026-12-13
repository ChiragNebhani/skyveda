import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, TextInput, View, Keyboard } from 'react-native';

import { POPULAR, searchPlaces, type PlaceResult } from '@/lib/geo';
import { C, F, R, FS } from '@/theme';

type TIRef = React.ComponentRef<typeof TextInput>;

import { MagnifyingGlass, MapPin } from './icons';
import { Chip, T } from './ui';

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <T v="overline">{label}</T>
      {children}
    </View>
  );
}

export function Input(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput maxFontSizeMultiplier={FS} placeholderTextColor={C.faint} {...props} style={[styles.input, props.style]} />;
}

function Seg({ value, onChange, placeholder, max, width, refEl, onFull }: { value: string; onChange: (s: string) => void; placeholder: string; max: number; width: number; refEl?: React.RefObject<TIRef | null>; onFull?: () => void }) {
  return (
    <TextInput
      maxFontSizeMultiplier={FS}
      ref={refEl}
      value={value}
      onChangeText={(t) => { const d = t.replace(/\D/g, '').slice(0, max); onChange(d); if (d.length === max) onFull?.(); }}
      placeholder={placeholder}
      placeholderTextColor={C.faint}
      keyboardType="number-pad"
      maxLength={max}
      style={[styles.input, { width, textAlign: 'center', fontFamily: F.sansSemi, fontSize: 18 }]}
    />
  );
}

export function DateInput({ value, onChange }: { value: { d: string; m: string; y: string }; onChange: (v: { d: string; m: string; y: string }) => void }) {
  const mRef = useRef<TIRef>(null), yRef = useRef<TIRef>(null);
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <Seg value={value.d} onChange={(d) => onChange({ ...value, d })} placeholder="DD" max={2} width={72} onFull={() => mRef.current?.focus()} />
      <Text maxFontSizeMultiplier={FS} style={styles.sep}>/</Text>
      <Seg refEl={mRef} value={value.m} onChange={(m) => onChange({ ...value, m })} placeholder="MM" max={2} width={72} onFull={() => yRef.current?.focus()} />
      <Text maxFontSizeMultiplier={FS} style={styles.sep}>/</Text>
      <Seg refEl={yRef} value={value.y} onChange={(y) => onChange({ ...value, y })} placeholder="YYYY" max={4} width={100} />
    </View>
  );
}

export function TimeInput({ value, onChange, unknown, setUnknown }: {
  value: { h: string; min: string; pm: boolean }; onChange: (v: { h: string; min: string; pm: boolean }) => void; unknown: boolean; setUnknown: (b: boolean) => void;
}) {
  const minRef = useRef<TIRef>(null);
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', opacity: unknown ? 0.35 : 1 }} pointerEvents={unknown ? 'none' : 'auto'}>
        <Seg value={value.h} onChange={(h) => onChange({ ...value, h })} placeholder="HH" max={2} width={72} onFull={() => minRef.current?.focus()} />
        <Text maxFontSizeMultiplier={FS} style={styles.sep}>:</Text>
        <Seg refEl={minRef} value={value.min} onChange={(min) => onChange({ ...value, min })} placeholder="MM" max={2} width={72} />
        <View style={{ flexDirection: 'row', gap: 6, marginLeft: 6 }}>
          <Chip label="AM" active={!value.pm} onPress={() => onChange({ ...value, pm: false })} />
          <Chip label="PM" active={value.pm} onPress={() => onChange({ ...value, pm: true })} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T v="body">I don't know my birth time</T>
        <Switch value={unknown} onValueChange={setUnknown} trackColor={{ true: C.primary, false: C.line }} thumbColor={C.white} />
      </View>
    </View>
  );
}

export function PlaceSearch({ value, onPick }: { value?: PlaceResult; onPick: (p: PlaceResult) => void }) {
  const [q, setQ] = useState(value?.name ?? '');
  const [res, setRes] = useState<PlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState<PlaceResult | undefined>(value);
  useEffect(() => {
    if (picked && q === picked.name) return;
    const t = setTimeout(async () => {
      if (q.trim().length < 2) { setRes([]); return; }
      setLoading(true);
      try { setRes(await searchPlaces(q)); } catch { setRes([]); }
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q, picked]);
  const list = q.trim().length < 2 ? POPULAR : res;
  return (
    <View style={{ gap: 10 }}>
      <View style={[styles.input, { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 0 }]}>
        <MagnifyingGlass size={18} color={C.muted} />
        <TextInput maxFontSizeMultiplier={FS} value={q} onChangeText={(t) => { setQ(t); setPicked(undefined); }} placeholder="Search city of birth" placeholderTextColor={C.faint}
          style={{ flex: 1, fontFamily: F.sansMed, fontSize: 16, color: C.ink, height: 52 }} />
        {loading ? <ActivityIndicator color={C.primary} /> : null}
      </View>
      {picked ? (
        <View style={[styles.result, { borderColor: C.primaryLine, backgroundColor: C.primarySoft }]}>
          <MapPin size={18} color={C.primary} weight="fill" />
          <View style={{ flex: 1 }}>
            <T v="label">{picked.name}</T>
            <T v="caption">{picked.region} · {picked.lat.toFixed(2)}°, {picked.lon.toFixed(2)}°</T>
          </View>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          {q.trim().length < 2 ? <T v="caption">Popular</T> : null}
          {list.map((p) => (
            <Pressable key={`${p.name}-${p.lat}-${p.lon}`} onPress={() => { Keyboard.dismiss(); setPicked(p); setQ(p.name); onPick(p); }} style={styles.result}>
              <MapPin size={18} color={C.muted} />
              <View style={{ flex: 1 }}>
                <T v="label">{p.name}</T>
                <T v="caption">{p.region}</T>
              </View>
            </Pressable>
          ))}
          {q.trim().length >= 2 && !loading && list.length === 0 ? <T v="small">No places found. Try a nearby bigger city.</T> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { height: 54, borderRadius: R.md, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 16, fontFamily: F.sansMed, fontSize: 16, color: C.ink },
  sep: { fontFamily: F.sans, fontSize: 22, color: C.faint },
  result: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.md, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
});
