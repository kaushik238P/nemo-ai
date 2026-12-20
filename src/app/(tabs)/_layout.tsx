import { Tabs } from 'expo-router';
import React from 'react';
import { NemoTabBar } from '@/components';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <NemoTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
      <Tabs.Screen name="nemo" options={{ title: 'Nemo AI' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
