import { Image } from 'react-native';
import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { NemoCharacterState } from '@/types';

/**
 * Official Nemo Character Assets (extracted losslessly from supplied PNGs).
 * Do NOT replace with generated mascots or alter aspect ratio.
 *
 * - nemo-main.png:      Waving pose (idle, speaking, happy, concerned)
 * - nemo-secondary.png: Holding golden coin jar (thinking, celebrating)
 */
const NEMO_MAIN = require('../../../assets/nemo/nemo-main.png');
const NEMO_SECONDARY = require('../../../assets/nemo/nemo-secondary.png');

export interface NemoCharacterProps {
  state?: NemoCharacterState;
  size?: number;
  /** Optional soft circular backdrop halo for contrast on dark or busy surfaces. */
  showBackdrop?: boolean;
  /** Custom backdrop color (defaults to state-matched soft tint). */
  backdropColor?: string;
  /** Shows a subtle animated ring pulse for thinking/speaking/celebrating. */
  showPulseRing?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const STATE_IMAGE: Record<NemoCharacterState, number> = {
  idle: NEMO_MAIN,
  happy: NEMO_MAIN,
  speaking: NEMO_MAIN,
  concerned: NEMO_MAIN,
  thinking: NEMO_SECONDARY,
  celebrating: NEMO_SECONDARY,
};

const STATE_LABEL: Record<NemoCharacterState, string> = {
  idle: 'Nemo AI waiting calmly',
  happy: 'Nemo AI waving happily',
  speaking: 'Nemo AI speaking with you',
  concerned: 'Nemo AI flagging an alert',
  thinking: 'Nemo AI analyzing your finances',
  celebrating: 'Nemo AI celebrating with your savings jar',
};

export function NemoCharacter({
  state = 'idle',
  size = 112,
  showBackdrop = false,
  backdropColor,
  showPulseRing = false,
  style,
  accessibilityLabel,
}: NemoCharacterProps) {
  const { colors } = useTheme();

  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const rotateDeg = useSharedValue(0);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    // Reset smoothly before applying state-specific motion language.
    translateY.value = withTiming(0, { duration: 220 });
    scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    rotateDeg.value = withTiming(0, { duration: 220 });
    ringOpacity.value = withTiming(0, { duration: 200 });
    ringScale.value = withTiming(1, { duration: 200 });

    switch (state) {
      case 'idle':
        translateY.value = withRepeat(
          withSequence(
            withTiming(-5, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        break;

      case 'happy':
        translateY.value = withRepeat(
          withSequence(
            withTiming(-7, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          true
        );
        rotateDeg.value = withRepeat(
          withSequence(
            withTiming(-2.5, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
            withTiming(2.5, { duration: 1300, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        break;

      case 'thinking':
        translateY.value = withRepeat(
          withSequence(
            withTiming(-3, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
            withTiming(2, { duration: 1700, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        rotateDeg.value = withRepeat(
          withSequence(
            withTiming(-3.5, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
            withTiming(2, { duration: 1800, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        ringOpacity.value = withRepeat(
          withSequence(
            withTiming(0.55, { duration: 1100, easing: Easing.out(Easing.quad) }),
            withTiming(0.12, { duration: 1100, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        ringScale.value = withRepeat(
          withSequence(
            withTiming(1.12, { duration: 1100, easing: Easing.out(Easing.quad) }),
            withTiming(0.98, { duration: 1100, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        break;

      case 'speaking':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.045, { duration: 480, easing: Easing.inOut(Easing.quad) }),
            withTiming(0.985, { duration: 480, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          true
        );
        translateY.value = withRepeat(
          withSequence(
            withTiming(-4, { duration: 480, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 480, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          true
        );
        ringOpacity.value = withRepeat(
          withSequence(
            withTiming(0.65, { duration: 750, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 750, easing: Easing.in(Easing.quad) })
          ),
          -1,
          false
        );
        ringScale.value = withRepeat(
          withSequence(
            withTiming(1.0, { duration: 0 }),
            withTiming(1.24, { duration: 1500, easing: Easing.out(Easing.cubic) })
          ),
          -1,
          false
        );
        break;

      case 'concerned':
        rotateDeg.value = withTiming(-4, { duration: 350, easing: Easing.out(Easing.quad) });
        translateY.value = withRepeat(
          withSequence(
            withTiming(2, { duration: 1900, easing: Easing.inOut(Easing.sin) }),
            withTiming(-2, { duration: 1900, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        break;

      case 'celebrating':
        translateY.value = withRepeat(
          withSequence(
            withTiming(-11, { duration: 460, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 460, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        scale.value = withRepeat(
          withSequence(
            withTiming(1.07, { duration: 460, easing: Easing.out(Easing.quad) }),
            withTiming(0.97, { duration: 460, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        rotateDeg.value = withRepeat(
          withSequence(
            withTiming(-4, { duration: 460, easing: Easing.inOut(Easing.sin) }),
            withTiming(4, { duration: 460, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        ringOpacity.value = withRepeat(
          withSequence(
            withTiming(0.55, { duration: 600, easing: Easing.out(Easing.quad) }),
            withTiming(0.08, { duration: 600, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        ringScale.value = withRepeat(
          withSequence(
            withTiming(1.18, { duration: 600, easing: Easing.out(Easing.quad) }),
            withTiming(0.98, { duration: 600, easing: Easing.in(Easing.quad) })
          ),
          -1,
          true
        );
        break;
    }
  }, [state, translateY, scale, rotateDeg, ringScale, ringOpacity]);

  const characterStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotateDeg.value}deg` },
    ],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const defaultBackdrop: Record<NemoCharacterState, string> = {
    idle: colors.primarySoft,
    happy: colors.mintSoft,
    speaking: colors.primarySoft,
    thinking: colors.lavenderSoft,
    concerned: colors.warningBg,
    celebrating: colors.mintSoft,
  };

  const ringColor: Record<NemoCharacterState, string> = {
    idle: colors.primaryLight,
    happy: colors.mint,
    speaking: colors.primary,
    thinking: colors.lavenderLight,
    concerned: colors.warning,
    celebrating: colors.mint,
  };

  const containerSize = showBackdrop ? size * 1.18 : size;
  const shouldRenderRing =
    showPulseRing || state === 'speaking' || state === 'thinking' || state === 'celebrating';

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? STATE_LABEL[state]}
      style={[
        styles.wrapper,
        {
          width: containerSize,
          height: containerSize,
        },
        style,
      ]}
    >
      {shouldRenderRing ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            {
              width: containerSize * 0.96,
              height: containerSize * 0.96,
              borderRadius: (containerSize * 0.96) / 2,
              borderColor: ringColor[state],
            },
            ringStyle,
          ]}
        />
      ) : null}

      {showBackdrop ? (
        <View
          pointerEvents="none"
          style={[
            styles.backdrop,
            {
              width: containerSize,
              height: containerSize,
              borderRadius: containerSize / 2,
              backgroundColor: backdropColor ?? defaultBackdrop[state],
            },
          ]}
        />
      ) : null}

      <Animated.View
        key={state === 'thinking' || state === 'celebrating' ? 'secondary' : 'main'}
        entering={FadeIn.duration(260)}
        exiting={FadeOut.duration(180)}
        style={[
          {
            width: size,
            height: size,
          },
          characterStyle,
        ]}
      >
        <Image
          source={STATE_IMAGE[state]}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
  },
  pulseRing: {
    position: 'absolute',
    borderWidth: 2,
  },
});
