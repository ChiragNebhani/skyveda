import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { C, F, FS } from '@/theme';

/** SkyVeda mark: crescent cradling a four-point star inside an orbit ring. */
export function LogoMark({ size = 40, bg = true }: { size?: number; bg?: boolean }) {
  // Gradient ids must be unique per instance or the web build resolves them to a hidden copy.
  const u = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const gBg = `lg-bg-${u}`, gGold = `lg-gold-${u}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#2B2370" />
          <Stop offset="1" stopColor="#0E0B26" />
        </LinearGradient>
        <LinearGradient id={gGold} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7CF7A" />
          <Stop offset="1" stopColor="#E09530" />
        </LinearGradient>
      </Defs>
      {bg ? <Circle cx="50" cy="50" r="50" fill={`url(#${gBg})`} /> : null}
      <Circle cx="50" cy="50" r="36" stroke={`url(#${gGold})`} strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
      {/* crescent */}
      <Path d="M27 52 A23 23 0 0 0 73 52 A31 31 0 0 1 27 52 Z" fill={`url(#${gGold})`} />
      {/* four-point star */}
      <Path d="M50 22 C51.6 33 54 35.6 64 37.5 C54 39.4 51.6 42 50 53 C48.4 42 46 39.4 36 37.5 C46 35.6 48.4 33 50 22 Z" fill={`url(#${gGold})`} />
      <Circle cx="72" cy="28" r="2.2" fill="#F7CF7A" />
      <Circle cx="26" cy="36" r="1.4" fill="#F7CF7A" opacity={0.8} />
    </Svg>
  );
}

export function Logo({ size = 36, light, tagline }: { size?: number; light?: boolean; tagline?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} />
      <View>
        <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.serif, fontSize: size * 0.62, color: light ? C.white : C.ink, letterSpacing: -0.4 }}>
          Sky<Text maxFontSizeMultiplier={FS} style={{ color: C.gold }}>Veda</Text>
        </Text>
        {tagline ? (
          <Text maxFontSizeMultiplier={FS} style={{ fontFamily: F.sansMed, fontSize: 11, color: light ? 'rgba(255,255,255,0.6)' : C.muted, marginTop: -2 }}>
            Ancient wisdom. Instant clarity.
          </Text>
        ) : null}
      </View>
    </View>
  );
}
