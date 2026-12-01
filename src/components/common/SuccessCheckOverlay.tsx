import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../../theme/theme';
import { useAppTheme } from '../../theme/useAppTheme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const CIRCLE_RADIUS = 34;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;
const CHECK_LENGTH = 46;

export interface SuccessCheckOverlayProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onAnimationEnd?: () => void;
}

/**
 * Clean animated SVG checkmark feedback overlay for goal creation
 * and key financial milestones. Uses `react-native-svg` + `Animated`.
 */
export const SuccessCheckOverlay: React.FC<SuccessCheckOverlayProps> = ({
  visible,
  title = '¡Meta creada!',
  subtitle,
  onAnimationEnd,
}) => {
  const { theme } = useAppTheme();

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.88)).current;
  const circleProgress = useRef(new Animated.Value(CIRCLE_CIRCUMFERENCE)).current;
  const checkProgress = useRef(new Animated.Value(CHECK_LENGTH)).current;

  useEffect(() => {
    if (!visible) {
      backdropOpacity.setValue(0);
      cardScale.setValue(0.88);
      circleProgress.setValue(CIRCLE_CIRCUMFERENCE);
      checkProgress.setValue(CHECK_LENGTH);
      return;
    }

    const sequence = Animated.sequence([
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.timing(circleProgress, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.timing(checkProgress, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.delay(550),
    ]);

    sequence.start(({ finished }) => {
      if (finished) {
        onAnimationEnd?.();
      }
    });

    return () => {
      sequence.stop();
    };
  }, [
    visible,
    backdropOpacity,
    cardScale,
    circleProgress,
    checkProgress,
    onAnimationEnd,
  ]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View
        style={[
          styles.backdrop,
          {
            backgroundColor:
              theme.mode === 'dark'
                ? 'rgba(11, 14, 17, 0.72)'
                : 'rgba(24, 26, 32, 0.28)',
            opacity: backdropOpacity,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              transform: [{ scale: cardScale }],
            },
          ]}
        >
          <View
            style={[
              styles.svgWrap,
              { backgroundColor: theme.primarySoft },
            ]}
          >
            <Svg width={84} height={84} viewBox="0 0 84 84">
              <AnimatedCircle
                cx={42}
                cy={42}
                r={CIRCLE_RADIUS}
                stroke={theme.primary}
                strokeWidth={4}
                fill="none"
                strokeDasharray={CIRCLE_CIRCUMFERENCE}
                strokeDashoffset={circleProgress}
                strokeLinecap="round"
                rotation={-90}
                origin="42, 42"
              />
              <AnimatedPath
                d="M27 43 L37.5 53.5 L57.5 32.5"
                stroke={theme.tradingUp}
                strokeWidth={4.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={CHECK_LENGTH}
                strokeDashoffset={checkProgress}
              />
            </Svg>
          </View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: theme.textSecondary }]}
              numberOfLines={2}
            >
              {subtitle}
            </Text>
          ) : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: PastelSpacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 280,
    borderRadius: PastelRadii.heroCard,
    borderWidth: 1,
    paddingVertical: PastelSpacing.xl,
    paddingHorizontal: PastelSpacing.lg,
    alignItems: 'center',
    gap: 10,
  },
  svgWrap: {
    width: 92,
    height: 92,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
