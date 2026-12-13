import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

function seeded(n: number) {
  let s = n;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

/** Static star field + a few twinkling stars. */
export function Stars({ count = 60, seed = 7 }: { count?: number; seed?: number }) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => ({ x: r() * 100, y: r() * 100, s: r() * 1.4 + 0.3, o: r() * 0.6 + 0.2 }));
  }, [count, seed]);
  const twinkles = stars.slice(0, 8);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        {stars.map((st, i) => <Circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.s} fill="#FFFFFF" opacity={st.o} />)}
      </Svg>
      {twinkles.map((st, i) => <Twinkle key={i} x={st.x} y={st.y} delay={i * 450} />)}
    </View>
  );
}

function Twinkle({ x, y, delay }: { x: number; y: number; delay: number }) {
  const o = useSharedValue(0.2);
  useEffect(() => {
    o.value = withDelay(delay, withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [delay, o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: 0.6 + o.value * 0.6 }] }));
  return <Animated.View style={[{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 4, height: 4, borderRadius: 2, backgroundColor: '#F7CF7A' }, a]} />;
}
