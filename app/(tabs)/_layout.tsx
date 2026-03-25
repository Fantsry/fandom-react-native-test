import { Tabs } from 'expo-router';
import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { HapticTab } from '@/components/haptic-tab';
import { WikiColors } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: WikiColors.accent,
        tabBarInactiveTintColor: WikiColors.textMuted,
        tabBarStyle: {
          backgroundColor: WikiColors.bgSecondary,
          borderTopColor: WikiColors.border,
        },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Wiki',
          tabBarIcon: ({ color }) => <MaterialIcons size={28} name="menu-book" color={color} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Manage',
          tabBarIcon: ({ color }) => <MaterialIcons size={28} name="edit" color={color} />,
        }}
      />
    </Tabs>
  );
}
