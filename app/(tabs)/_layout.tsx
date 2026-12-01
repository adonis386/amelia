import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FontFamily } from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';

export default function TabsLayout() {
  const { theme } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.canvas },
        headerTintColor: theme.textPrimary,
        headerTitleStyle: { fontFamily: FontFamily.bold, fontSize: 17 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: theme.canvas,
          borderTopColor: theme.divider,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: theme.onPrimary,
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarLabelStyle: {
          fontFamily: FontFamily.medium,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          headerTitle: 'Amelia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="wallet-outline"
              size={size}
              color={typeof color === 'string' ? color : theme.textTertiary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="business"
        options={{
          title: 'Negocio',
          headerTitle: 'Emprendimiento · POS',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="storefront-outline"
              size={size}
              color={typeof color === 'string' ? color : theme.textTertiary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Metas',
          headerTitle: 'Metas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="flag-outline"
              size={size}
              color={typeof color === 'string' ? color : theme.textTertiary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Actividad',
          headerTitle: 'Actividad',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="receipt-outline"
              size={size}
              color={typeof color === 'string' ? color : theme.textTertiary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          headerTitle: 'Privacidad',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="shield-checkmark-outline"
              size={size}
              color={typeof color === 'string' ? color : theme.textTertiary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
