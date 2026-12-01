import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { FinancialGoal } from '../types/amelia';
import { calculateGoalPlan, formatCurrencyAmount } from './currency';

const GOAL_CHANNEL_ID = 'amelia-goals';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(GOAL_CHANNEL_ID, {
      name: 'Metas de Ahorro Amelia',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 120],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedules a gentle weekly behavioral nudge for a savings goal.
 * Stored 100% locally on the device — zero push servers involved.
 */
export async function scheduleGoalNudge(
  goal: FinancialGoal
): Promise<string | null> {
  try {
    const allowed = await ensureNotificationPermissions();
    if (!allowed) return null;

    await cancelGoalNudges(goal.id);

    const plan = calculateGoalPlan(goal);
    if (plan.isCompleted) return null;

    const weeklyLabel = formatCurrencyAmount(plan.requiredWeekly, goal.currency);

    const identifier = await Notifications.scheduleNotificationAsync({
      identifier: `goal_nudge_${goal.id}`,
      content: {
        title: `Tu meta "${goal.title}" te espera`,
        body: `Con un aporte sugerido de ${weeklyLabel} esta semana mantienes tu ritmo (${plan.progressPercent}% alcanzado).`,
        data: { goalId: goal.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 2, // Monday morning gentle check-in
        hour: 9,
        minute: 30,
        channelId: Platform.OS === 'android' ? GOAL_CHANNEL_ID : undefined,
      },
    });

    return identifier;
  } catch {
    return null;
  }
}

export async function cancelGoalNudges(goalId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(`goal_nudge_${goalId}`);
  } catch {
    // Ignore if no reminder exists for this goal
  }
}
