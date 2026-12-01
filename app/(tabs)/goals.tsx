import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { GoalCard } from '../../src/components/goals/GoalCard';
import { useGoals } from '../../src/hooks/useGoals';
import { useAmeliaStore } from '../../src/store/useAmeliaStore';
import {
  Ergonomics,
  PastelRadii,
  PastelSpacing,
  PastelTypography,
} from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';
import { formatCurrencyAmount } from '../../src/utils/currency';

export default function GoalsScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const { enrichedGoals, totalSavedInBase, contributeToGoal, deleteGoal } =
    useGoals();

  const handleQuickContribute = (goalId: string) => {
    const target = enrichedGoals.find((g) => g.goal.id === goalId);
    if (!target) return;

    const suggested = Math.max(target.plan.requiredWeekly, 10);
    Alert.alert(
      'Aporte rápido',
      `¿Deseas sumar ${formatCurrencyAmount(suggested, target.goal.currency)} a "${target.goal.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            await contributeToGoal(goalId, suggested);
            void Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          },
        },
      ]
    );
  };

  const handleDeleteGoal = (goalId: string) => {
    Alert.alert('Eliminar meta', '¿Deseas eliminar esta meta de ahorro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await deleteGoal(goalId);
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.headerSummary, { borderBottomColor: theme.divider }]}>
          <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>
            Ahorro acumulado en metas
          </Text>
          <Text
            style={[
              PastelTypography.displayBalance,
              styles.bannerAmount,
              { color: theme.textPrimary },
            ]}
          >
            {formatCurrencyAmount(totalSavedInBase, baseCurrency)}
          </Text>
        </View>

        {enrichedGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: theme.accents.lilac.bg },
              ]}
            >
              <Ionicons
                name="flag-outline"
                size={26}
                color={theme.accents.lilac.text}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              Sin metas activas
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Define un objetivo y fecha límite. Amelia calcula tu ritmo semanal
              sin ruido visual.
            </Text>
            <Pressable
              onPress={() => router.push('/modal-goal')}
              style={({ pressed }) => [
                styles.emptyButton,
                {
                  backgroundColor: theme.ctaPrimary.bg,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.emptyButtonText,
                  { color: theme.ctaPrimary.text },
                ]}
              >
                Crear primera meta
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.listGap}>
            {enrichedGoals.map((item) => (
              <GoalCard
                key={item.goal.id}
                item={item}
                onContribute={handleQuickContribute}
                onDelete={handleDeleteGoal}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/modal-goal');
        }}
        accessibilityRole="button"
        accessibilityLabel="Nueva meta de ahorro"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.ctaPrimary.bg,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons name="add" size={26} color={theme.ctaPrimary.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 104 },
  headerSummary: {
    paddingHorizontal: PastelSpacing.lg,
    paddingTop: PastelSpacing.md,
    paddingBottom: PastelSpacing.xl,
    borderBottomWidth: 1,
  },
  eyebrow: { fontSize: 13, fontWeight: '500' },
  bannerAmount: { marginTop: 6, fontVariant: ['tabular-nums'] },
  listGap: { paddingTop: PastelSpacing.md },
  emptyState: {
    paddingHorizontal: PastelSpacing.xxl,
    paddingTop: 56,
    alignItems: 'center',
    gap: 10,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  emptyButton: {
    minHeight: Ergonomics.minTouchSize,
    paddingHorizontal: 22,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  emptyButtonText: { fontSize: 14, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: PastelSpacing.lg,
    bottom: PastelSpacing.lg,
    width: Ergonomics.minTouchSize + 8,
    height: Ergonomics.minTouchSize + 8,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
