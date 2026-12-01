import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  exportLocalBackupJson,
  exportRawSqliteFile,
  exportTransactionsToCsv,
  pickAndRestoreBackupJson,
} from '../../src/db/backup';
import { useAmeliaStore } from '../../src/store/useAmeliaStore';
import {
  Ergonomics,
  PastelRadii,
  PastelSpacing,
} from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';
import type { ThemePreference } from '../../src/types/amelia';

const THEME_OPTIONS: { key: ThemePreference; label: string }[] = [
  { key: 'system', label: 'Sistema' },
  { key: 'light', label: 'Claro' },
  { key: 'dark', label: 'Oscuro' },
];

export default function SettingsScreen() {
  const { theme } = useAppTheme();
  const themePreference = useAmeliaStore((s) => s.themePreference);
  const setThemePreference = useAmeliaStore((s) => s.setThemePreference);
  const refreshAll = useAmeliaStore((s) => s.refreshAll);
  const [busy, setBusy] = useState(false);

  const runAction = async (fn: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    try {
      await fn();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Listo', successMessage);
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo completar la acción.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.canvas }]}
      contentContainerStyle={styles.content}
    >
      {/* Understated Privacy Notice */}
      <View
        style={[
          styles.pledgeRow,
          { backgroundColor: theme.surfaceSubtle },
        ]}
      >
        <View
          style={[
            styles.pledgeIcon,
            { backgroundColor: theme.accents.mint.bg },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={18}
            color={theme.accents.mint.text}
          />
        </View>
        <View style={styles.pledgeTexts}>
          <Text style={[styles.pledgeTitle, { color: theme.textPrimary }]}>
            Privacidad local absoluta
          </Text>
          <Text style={[styles.pledgeBody, { color: theme.textSecondary }]}>
            100% offline. Ningún dato financiero sale de tu dispositivo.
          </Text>
        </View>
      </View>

      {/* Theme Segmented Selector */}
      <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>
        APARIENCIA
      </Text>
      <View
        style={[
          styles.segmentContainer,
          { backgroundColor: theme.surfaceSubtle },
        ]}
      >
        {THEME_OPTIONS.map((opt) => {
          const selected = themePreference === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setThemePreference(opt.key);
              }}
              style={[
                styles.themeChip,
                selected && {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.themeChipText,
                  {
                    color: selected ? theme.textPrimary : theme.textSecondary,
                    fontWeight: selected ? '600' : '500',
                  },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Backup & Export Flat List */}
      <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>
        RESPALDO Y EXPORTACIÓN
      </Text>
      <View style={[styles.listGroup, { borderTopColor: theme.divider }]}>
        {[
          {
            icon: 'download-outline' as const,
            accent: theme.accents.sky,
            title: 'Respaldo completo (.json)',
            sub: 'Cuentas, movimientos, metas y tasas',
            onPress: () =>
              runAction(
                async () => {
                  await exportLocalBackupJson();
                },
                'Respaldo JSON generado.'
              ),
          },
          {
            icon: 'cloud-upload-outline' as const,
            accent: theme.accents.lilac,
            title: 'Restaurar respaldo (.json)',
            sub: 'Importar desde archivo local',
            onPress: () =>
              runAction(
                async () => {
                  const restored = await pickAndRestoreBackupJson();
                  if (restored) await refreshAll();
                },
                'Datos restaurados localmente.'
              ),
          },
          {
            icon: 'document-text-outline' as const,
            accent: theme.accents.mint,
            title: 'Exportar movimientos (.csv)',
            sub: 'Formato compatible con hojas de cálculo',
            onPress: () =>
              runAction(
                async () => {
                  await exportTransactionsToCsv();
                },
                'Archivo CSV exportado.'
              ),
          },
          {
            icon: 'server-outline' as const,
            accent: theme.accents.butter,
            title: 'Base de datos SQLite (.sqlite)',
            sub: 'Copia física íntegra de amelia.db',
            onPress: () =>
              runAction(
                async () => {
                  await exportRawSqliteFile();
                },
                'Archivo SQLite exportado.'
              ),
          },
        ].map((item) => (
          <Pressable
            key={item.title}
            disabled={busy}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.actionRow,
              {
                borderBottomColor: theme.divider,
                backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
              },
            ]}
          >
            <View
              style={[styles.rowIcon, { backgroundColor: item.accent.bg }]}
            >
              <Ionicons name={item.icon} size={19} color={item.accent.text} />
            </View>
            <View style={styles.actionMeta}>
              <Text style={[styles.actionTitle, { color: theme.textPrimary }]}>
                {item.title}
              </Text>
              <Text style={[styles.actionSub, { color: theme.textSecondary }]}>
                {item.sub}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.textTertiary}
            />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: PastelSpacing.lg, gap: PastelSpacing.md },
  pledgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: PastelRadii.card,
  },
  pledgeIcon: {
    width: 38,
    height: 38,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pledgeTexts: { flex: 1, gap: 2 },
  pledgeTitle: { fontSize: 15, fontWeight: '600' },
  pledgeBody: { fontSize: 13 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 10,
  },
  segmentContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: PastelRadii.button,
    gap: 4,
  },
  themeChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeChipText: { fontSize: 13 },
  listGroup: { borderTopWidth: 1 },
  actionRow: {
    minHeight: Ergonomics.minTouchSize + 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMeta: { flex: 1, gap: 2 },
  actionTitle: { fontSize: 15, fontWeight: '600' },
  actionSub: { fontSize: 12 },
});
