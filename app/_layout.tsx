import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useAmeliaStore } from '../src/store/useAmeliaStore';
import { FontFamily } from '../src/theme/theme';
import { useAppTheme } from '../src/theme/useAppTheme';

export default function RootLayout() {
  const { theme, isDark } = useAppTheme();
  const bootstrap = useAmeliaStore((s) => s.bootstrap);
  const isHydrated = useAmeliaStore((s) => s.isHydrated);
  const error = useAmeliaStore((s) => s.error);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if ((!isHydrated && !error) || !fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loaderContainer, { backgroundColor: theme.canvas }]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loaderText, { color: theme.textSecondary }]}>
            Cargando Amelia...
          </Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.canvas },
          headerTintColor: theme.textPrimary,
          headerTitleStyle: { fontFamily: FontFamily.semiBold, fontSize: 16 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal-transaction"
          options={{
            presentation: 'modal',
            title: 'Registrar Movimiento',
          }}
        />
        <Stack.Screen
          name="modal-goal"
          options={{
            presentation: 'modal',
            title: 'Nueva Meta',
          }}
        />
        <Stack.Screen
          name="modal-exchange"
          options={{
            presentation: 'modal',
            title: 'Tasas de Cambio',
          }}
        />
        <Stack.Screen
          name="modal-business-item"
          options={{
            presentation: 'modal',
            title: 'Producto o Servicio',
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  loaderText: {
    fontSize: 13,
  },
});
