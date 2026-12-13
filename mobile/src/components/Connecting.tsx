import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { C } from '@/theme';

import { Img, T } from './ui';

export function Connecting({ photo, name, label }: { photo: any; name: string; label: string }) {
  const p = useSharedValue(1);
  useEffect(() => { p.value = withRepeat(withTiming(1.35, { duration: 1100 }), -1, false); }, [p]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: p.value }], opacity: 1.6 - p.value }));
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: C.primarySoft }, ring]} />
        <Img source={photo} style={{ width: 104, height: 104, borderRadius: 52 }} />
      </View>
      <T v="h3" center>{name}</T>
      <T v="small" center>{label}</T>
    </View>
  );
}
