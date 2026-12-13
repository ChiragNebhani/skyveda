import Tabs from 'expo-router/tabs';
import React from 'react';

import { TabBar } from '@/components/TabBar';
import { C } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg }, animation: 'shift' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="astrologers" />
      <Tabs.Screen name="veda" />
      <Tabs.Screen name="puja" />
      <Tabs.Screen name="store" />
    </Tabs>
  );
}
