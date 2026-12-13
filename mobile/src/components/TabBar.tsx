import type { BottomTabBarProps } from 'expo-router/tabs';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { C, F, FS } from '@/theme';

import { FlowerLotus, House, ShoppingBag, UsersThree, type IconType } from './icons';
import { LogoMark } from './Logo';
import { haptic } from './ui';

const TABS: Record<string, { label: string; Icon?: IconType }> = {
  index: { label: 'Home', Icon: House },
  astrologers: { label: 'Experts', Icon: UsersThree },
  veda: { label: 'Veda AI' },
  puja: { label: 'Puja', Icon: FlowerLotus },
  store: { label: 'Shop', Icon: ShoppingBag },
};

/** Docked, light tab bar. Veda (AI) sits in the centre with the brand mark. */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const routes = state.routes.filter((r) => TABS[r.name]);
  if (state.routes[state.index]?.name === 'veda') return null; // full-screen chat
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8), height: 62 + Math.max(insets.bottom, 8) }]}>
      {routes.map((r) => {
        const focused = state.routes[state.index]?.key === r.key;
        const { label, Icon } = TABS[r.name];
        const onPress = () => { haptic(r.name === 'veda' ? 'medium' : 'light'); navigateToTab(r.key); };
        return (
          <Pressable key={r.key} onPress={onPress} style={styles.item} accessibilityRole="tab" accessibilityState={{ selected: focused }}>
            {Icon ? (
              <Icon size={25} color={focused ? C.primary : C.muted} weight={focused ? 'fill' : 'regular'} />
            ) : (
              <View style={styles.veda}><LogoMark size={30} /></View>
            )}
            <Text maxFontSizeMultiplier={FS} style={[styles.label, { color: focused ? C.primary : C.muted, fontFamily: focused ? F.sansSemi : F.sansMed }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', backgroundColor: C.surface, paddingTop: 7,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E3DED6',
    ...Platform.select({ ios: { shadowColor: '#1B1A26', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: -2 } }, android: { elevation: 12 }, default: { boxShadow: '0 -2px 14px rgba(27,26,38,0.06)' } }),
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', gap: 3 },
  veda: { width: 30, height: 25, alignItems: 'center', justifyContent: 'center', marginTop: -2 },
  label: { fontSize: 11 },
});
