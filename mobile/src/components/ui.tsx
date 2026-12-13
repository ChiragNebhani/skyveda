import * as Haptics from 'expo-haptics';
import { Image, type ImageProps } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle, type PressableProps,
  type StyleProp, type TextStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F, R, shadowSoft, FS } from '@/theme';

import { CaretLeft, MagnifyingGlass, SealCheck, Star } from './icons';

export const haptic = (kind: 'light' | 'medium' | 'success' = 'light') => {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'title' | 'body' | 'bodyMed' | 'small' | 'caption' | 'label' | 'overline';
const variants: Record<Variant, TextStyle> = {
  display: { fontFamily: F.serif, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: C.ink },
  h1: { fontFamily: F.serif, fontSize: 26, lineHeight: 32, letterSpacing: -0.4, color: C.ink },
  h2: { fontFamily: F.sansBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, color: C.ink },
  h3: { fontFamily: F.sansSemi, fontSize: 17, lineHeight: 23, letterSpacing: -0.2, color: C.ink },
  title: { fontFamily: F.sansSemi, fontSize: 15, lineHeight: 21, color: C.ink, letterSpacing: -0.1 },
  body: { fontFamily: F.sans, fontSize: 15, lineHeight: 22, color: C.inkSoft },
  bodyMed: { fontFamily: F.sansMed, fontSize: 15, lineHeight: 22, color: C.ink },
  small: { fontFamily: F.sans, fontSize: 13, lineHeight: 18, color: C.muted },
  caption: { fontFamily: F.sansMed, fontSize: 12, lineHeight: 16, color: C.muted },
  label: { fontFamily: F.sansSemi, fontSize: 13.5, lineHeight: 18, color: C.ink },
  overline: { fontFamily: F.sansSemi, fontSize: 11, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase', color: C.muted },
};

export function T({ v = 'body', color, style, center, ...rest }: TextProps & { v?: Variant; color?: string; center?: boolean }) {
  return <Text maxFontSizeMultiplier={FS} {...rest} style={[variants[v], color ? { color } : null, center ? { textAlign: 'center' } : null, style]} />;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressScale({ style, children, onPress, scaleTo = 0.97, haptics = true, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; haptics?: boolean; children?: React.ReactNode }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={() => { s.value = withSpring(scaleTo, { damping: 18, stiffness: 400 }); }}
      onPressOut={() => { s.value = withSpring(1, { damping: 14, stiffness: 300 }); }}
      onPress={(e) => { if (haptics) haptic(); onPress?.(e); }}
      style={[a, style]}>
      {children}
    </AnimatedPressable>
  );
}

export function Card({ style, children, onPress, padded = true }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; onPress?: () => void; padded?: boolean }) {
  const inner = <View style={[styles.card, padded && { padding: 16 }, style]}>{children}</View>;
  if (!onPress) return inner;
  return <PressScale onPress={onPress} scaleTo={0.985}>{inner}</PressScale>;
}

type BtnKind = 'primary' | 'gold' | 'secondary' | 'ghost' | 'light' | 'soft' | 'success' | 'violet' | 'outline';
const BTN: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
  primary: { bg: C.primary, fg: C.white },
  gold: { bg: C.primary, fg: C.white },
  secondary: { bg: C.surfaceAlt, fg: C.ink },
  ghost: { bg: C.surface, fg: C.ink, border: C.line },
  light: { bg: 'rgba(255,255,255,0.95)', fg: C.ink },
  soft: { bg: C.primarySoft, fg: C.primaryDeep },
  success: { bg: C.success, fg: C.white },
  violet: { bg: C.violet, fg: C.white },
  outline: { bg: C.surface, fg: C.primary, border: C.primary },
};

export function Button({ title, onPress, kind = 'primary', icon, iconRight, loading, disabled, style, small, tiny }: {
  title: string; onPress?: () => void; kind?: BtnKind; icon?: React.ReactNode; iconRight?: React.ReactNode; loading?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean; tiny?: boolean;
}) {
  const k = BTN[kind];
  return (
    <PressScale disabled={disabled || loading} onPress={onPress} style={[{ opacity: disabled ? 0.45 : 1 }, style]}>
      <View style={[styles.btn, small && styles.btnSmall, tiny && styles.btnTiny, { backgroundColor: k.bg }, k.border ? { borderWidth: 1.2, borderColor: k.border } : null]}>
        {loading ? <ActivityIndicator color={k.fg} /> : (
          <>
            {icon}
            <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansSemi, fontSize: tiny ? 12.5 : small ? 13.5 : 15.5, color: k.fg, letterSpacing: -0.1 }} numberOfLines={1}>{title}</Text>
            {iconRight}
          </>
        )}
      </View>
    </PressScale>
  );
}

export function Chip({ label, active, onPress, icon, tone = 'ink' }: { label: string; active?: boolean; onPress?: () => void; icon?: React.ReactNode; tone?: 'ink' | 'primary' }) {
  const activeBg = tone === 'primary' ? C.primarySoft : C.ink;
  const activeFg = tone === 'primary' ? C.primaryDeep : C.white;
  return (
    <PressScale onPress={onPress} scaleTo={0.95}>
      <View style={[styles.chip, active && { backgroundColor: activeBg, borderColor: tone === 'primary' ? C.primaryLine : C.ink }]}>
        {icon}
        <Text maxFontSizeMultiplier={FS} style={{ fontFamily: active ? F.sansSemi : F.sansMed, fontSize: 13, color: active ? activeFg : C.inkSoft }}>{label}</Text>
      </View>
    </PressScale>
  );
}

type Tone = 'gold' | 'violet' | 'success' | 'muted' | 'danger' | 'primary' | 'blue' | 'pink';
const TONES: Record<Tone, [string, string]> = {
  gold: [C.goldSoft, C.goldDeep], violet: [C.violetSoft, C.violet], success: [C.successSoft, C.success], muted: [C.surfaceAlt, C.inkSoft],
  danger: [C.dangerSoft, C.danger], primary: [C.primarySoft, C.primaryDeep], blue: [C.blueSoft, C.blue], pink: [C.pinkSoft, C.pink],
};

export function Badge({ label, tone = 'gold', style }: { label: string; tone?: Tone; style?: StyleProp<ViewStyle> }) {
  const [bg, fg] = TONES[tone];
  return (
    <View style={[{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: R.pill, alignSelf: 'flex-start' }, style]}>
      <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansSemi, fontSize: 11, color: fg, letterSpacing: 0.1 }}>{label}</Text>
    </View>
  );
}

export function SectionHeader({ title, subtitle, action, onAction, style }: { title: string; subtitle?: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 12, gap: 12 }, style]}>
      <View style={{ flex: 1 }}>
        <T v="h3">{title}</T>
        {subtitle ? <T v="small" style={{ marginTop: 1 }}>{subtitle}</T> : null}
      </View>
      {action ? <Pressable onPress={onAction} hitSlop={10}><T v="label" color={C.primary}>{action}</T></Pressable> : null}
    </View>
  );
}

/** Network-free image with a soft placeholder. */
export function Img({ style, ...p }: ImageProps) {
  return <Image contentFit="cover" transition={180} cachePolicy="memory-disk" style={[{ backgroundColor: C.surfaceAlt }, style]} {...p} />;
}

const AV_TINTS: readonly (readonly [string, string])[] = [
  [C.primarySoft, C.primaryDeep], [C.violetSoft, C.violet], [C.successSoft, C.success], [C.pinkSoft, C.pink], [C.blueSoft, C.blue], [C.goldSoft, C.goldDeep],
];

export function Avatar({ name, size = 48, index = 0, ring, photo, online }: { name: string; size?: number; index?: number; ring?: boolean; photo?: ImageProps['source']; online?: boolean }) {
  const initials = name.replace(/^(Acharya|Pt\.|Dr\.|Guru|Swami)\s+/i, '').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  const [bg, fg] = AV_TINTS[index % AV_TINTS.length];
  const inner = photo ? (
    <Img source={photo} style={{ width: size, height: size, borderRadius: size / 2 }} />
  ) : (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }}>
      <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansSemi, color: fg, fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
  return (
    <View>
      <View style={ring ? { padding: 2, borderRadius: size, borderWidth: 2, borderColor: C.success } : null}>{inner}</View>
      {online !== undefined ? <OnlineDot online={online} size={Math.max(10, size * 0.22)} style={{ position: 'absolute', right: ring ? 2 : 0, bottom: ring ? 2 : 0 }} /> : null}
    </View>
  );
}

export function OnlineDot({ online, size = 10, style }: { online: boolean; size?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: online ? '#22B573' : C.faint, borderWidth: 2, borderColor: C.white }, style]} />;
}

export function Rating({ value, count, size = 12 }: { value: number; count?: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Star size={size} color={C.gold} weight="fill" />
      <T v="caption" color={C.ink} style={{ fontSize: size, fontFamily: F.sansSemi }}>{value.toFixed(1)}</T>
      {count !== undefined ? <T v="caption" style={{ fontSize: size - 0.5 }}>({compact(count)})</T> : null}
    </View>
  );
}

export function Verified({ size = 15 }: { size?: number }) {
  return <SealCheck size={size} color={C.blue} weight="fill" />;
}

export function Price({ now, was, size = 15, unit, off = true }: { now: number; was?: number; size?: number; unit?: string; off?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5, flexWrap: 'wrap' }}>
      <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansBold, fontSize: size, color: C.ink }}>{inr(now)}{unit ? <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansMed, fontSize: size - 3, color: C.muted }}>{unit}</Text> : null}</Text>
      {was && was > now ? <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sans, fontSize: size - 3, color: C.muted, textDecorationLine: 'line-through' }}>{inr(was)}</Text> : null}
      {was && was > now && !unit && off ? <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansSemi, fontSize: size - 3, color: C.success }}>{Math.round((1 - now / was) * 100)}% off</Text> : null}
    </View>
  );
}

export function SearchField({ placeholder, onPress, style }: { placeholder: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <PressScale onPress={onPress} scaleTo={0.99} style={style}>
      <View style={styles.search}>
        <MagnifyingGlass size={19} color={C.muted} />
        <T v="body" color={C.muted} style={{ fontSize: 14.5 }} numberOfLines={1}>{placeholder}</T>
      </View>
    </PressScale>
  );
}

export function IconTile({ icon, bg, size = 48, radius = 16 }: { icon: React.ReactNode; bg: string; size?: number; radius?: number }) {
  return <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>;
}

export function Screen({ children, scroll = true, padded = true, style, contentStyle, bottomInset = true, refreshControl }: {
  children: React.ReactNode; scroll?: boolean; padded?: boolean; style?: StyleProp<ViewStyle>; contentStyle?: StyleProp<ViewStyle>; bottomInset?: boolean; refreshControl?: React.ComponentProps<typeof ScrollView>['refreshControl'];
}) {
  const insets = useSafeAreaInsets();
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }, style]}>{children}</View>;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
    <ScrollView
      style={[{ flex: 1, backgroundColor: C.bg }, style]}
      refreshControl={refreshControl}
      contentContainerStyle={[{ paddingTop: insets.top + 8, paddingBottom: bottomInset ? insets.bottom + 92 : insets.bottom + 24 }, padded && { paddingHorizontal: 20 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
    <StatusBarBackdrop />
    </KeyboardAvoidingView>
  );
}

/** Solid strip behind the status bar so scrolled content never runs under the clock and icons. */
export function StatusBarBackdrop({ color = C.bg }: { color?: string }) {
  const { top } = useSafeAreaInsets();
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top, backgroundColor: color }} />;
}

export function BackButton({ onPress, light }: { onPress?: () => void; light?: boolean }) {
  return (
    <PressScale onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} scaleTo={0.9}>
      <View style={[styles.backBtn, light && { backgroundColor: 'rgba(255,255,255,0.92)', borderColor: 'transparent' }]}>
        <CaretLeft size={20} color={C.ink} weight="bold" />
      </View>
    </PressScale>
  );
}

export function Header({ title, subtitle, right, onBack }: { title?: string; subtitle?: string; right?: React.ReactNode; dark?: boolean; onBack?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, minHeight: 44 }}>
      <BackButton onPress={onBack} />
      <View style={{ flex: 1 }}>
        {title ? <T v="h3" numberOfLines={1}>{title}</T> : null}
        {subtitle ? <T v="caption" numberOfLines={1}>{subtitle}</T> : null}
      </View>
      {right}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: StyleSheet.hairlineWidth * 1.5, backgroundColor: C.line }, style]} />;
}

export function Stat({ label, value, light }: { label: string; value: string; light?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <T v="overline" color={light ? 'rgba(255,255,255,0.6)' : C.muted}>{label}</T>
      <T v="title" color={light ? C.white : C.ink} style={{ marginTop: 3 }} numberOfLines={1}>{value}</T>
    </View>
  );
}

export function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <T v={strong ? 'title' : 'body'} color={strong ? C.ink : C.inkSoft}>{label}</T>
      <T v={strong ? 'title' : 'bodyMed'}>{value}</T>
    </View>
  );
}

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const compact = (n: number) => (n >= 100000 ? (n / 100000).toFixed(n >= 1000000 ? 0 : 1).replace(/\.0$/, '') + 'L' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n));

const styles = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, ...shadowSoft },
  btn: { height: 52, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 22 },
  btnSmall: { height: 40, paddingHorizontal: 16, gap: 6 },
  btnTiny: { height: 32, paddingHorizontal: 12, gap: 5 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 36, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 16, borderRadius: R.pill, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
});
