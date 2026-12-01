import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ergonomics,
  PastelRadii,
  PastelSpacing,
  getAccentToken,
} from '../../theme/theme';
import { useAppTheme } from '../../theme/useAppTheme';
import type { EnrichedGoal } from '../../hooks/useGoals';
import { formatCurrencyAmount } from '../../utils/currency';

export interface GoalCardProps {
  item: EnrichedGoal;
  onContribute?: (goalId: string) => void;
  onDelete?: (goalId: string) => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({
  item,
  onContribute,
  onDelete,
}) => {
  const { theme } = useAppTheme();
  const { goal, plan } = item;
  const accent = getAccentToken(theme, goal.color);

  const statusText = plan.isCompleted
    ? 'Completada · 100%'
    : plan.isOverdue
      ? `Vencida · ${plan.progressPercent}%`
      : `${plan.daysRemaining} días · ${plan.progressPercent}%`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <View style={[styles.iconBadge, { backgroundColor: accent.bg }]}>
            <Ionicons
              name={plan.isCompleted ? 'checkmark' : 'flag-outline'}
              size={17}
              color={accent.text}
            />
          </View>
          <View style={styles.titleTexts}>
            <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
              {goal.title}
            </Text>
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>
              {statusText}
            </Text>
          </View>
        </View>

        {onDelete && (
          <Pressable
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onDelete(goal.id);
            }}
            hitSlop={Ergonomics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={`Eliminar meta ${goal.title}`}
            style={styles.deleteBtn}
          >
            <Ionicons name="trash-outline" size={17} color={theme.textTertiary} />
          </Pressable>
        )}
      </View>

      {/* Hairline Pastel Progress Bar */}
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`Progreso de ${goal.title}`}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(plan.progressPercent),
        }}
        style={[styles.progressTrack, { backgroundColor: theme.progress.track }]}
      >
        <LinearGradient
          colors={[theme.progress.gradientStart, theme.progress.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.progressFill,
            { width: `${Math.max(4, Math.min(100, plan.progressPercent))}%` },
          ]}
        />
      </View>

      <View style={styles.amountsRow}>
        <Text style={[styles.savedText, { color: theme.textPrimary }]}>
          {formatCurrencyAmount(goal.current_amount, goal.currency)}
        </Text>
        <Text style={[styles.targetText, { color: theme.textSecondary }]}>
          de {formatCurrencyAmount(goal.target_amount, goal.currency)}
        </Text>
      </View>

      {!plan.isCompleted && (
        <View style={[styles.footerRow, { borderTopColor: theme.divider }]}>
          <Text style={[styles.paceText, { color: theme.textSecondary }]}>
            {formatCurrencyAmount(plan.requiredWeekly, goal.currency)}/sem ·{' '}
            {formatCurrencyAmount(plan.requiredMonthly, goal.currency)}/mes
          </Text>

          {onContribute && (
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onContribute(goal.id);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Aportar a ${goal.title}`}
              style={({ pressed }) => [
                styles.contributeBtn,
                {
                  backgroundColor: theme.accents.mint.bg,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Text style={[styles.contributeText, { color: theme.accents.mint.text }]}>
                + Aportar
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    padding: PastelSpacing.lg,
    marginHorizontal: PastelSpacing.lg,
    marginVertical: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTexts: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  statusText: {
    fontSize: 12,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    minWidth: Ergonomics.minTouchSize,
    minHeight: Ergonomics.minTouchSize,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 6,
    borderRadius: PastelRadii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: PastelRadii.pill,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 10,
  },
  savedText: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  targetText: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  paceText: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    flex: 1,
  },
  contributeBtn: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contributeText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
