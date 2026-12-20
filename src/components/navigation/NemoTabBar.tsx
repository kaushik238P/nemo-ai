import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAIN_TABS, TabDefinition } from '@/constants';
import { useTheme } from '@/theme';
import { triggerSelectionHaptic } from '@/utils';
import { AppText } from '@/components/ui';

type TabBarRenderProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TabItemProps {
  tab: TabDefinition;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

function TabItem({ tab, focused, onPress, onLongPress }: TabItemProps) {
  const { colors, components, shadows } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 16, stiffness: 320 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 260 });
  };

  if (tab.isCenter) {
    return (
      <AnimatedPressable
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={tab.label}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          triggerSelectionHaptic();
          onPress();
        }}
        onLongPress={onLongPress}
        style={[styles.centerSlot, animatedStyle]}
      >
        <LinearGradient
          colors={
            focused
              ? [colors.navy, '#18365D']
              : [colors.primary, '#0F766E']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.centerButton,
            {
              width: components.tabBar.centerButtonSize,
              height: components.tabBar.centerButtonSize,
              borderRadius: components.tabBar.centerButtonSize / 2,
              borderColor: colors.background,
            },
            shadows.glowTeal,
          ]}
        >
          <Ionicons
            name={focused ? tab.activeIcon : tab.icon}
            size={24}
            color={colors.textInverse}
          />
        </LinearGradient>
        <AppText
          variant="captionMedium"
          color={focused ? 'navy' : 'primary'}
          style={styles.centerLabel}
          numberOfLines={1}
        >
          {tab.label}
        </AppText>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={tab.label}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => {
        triggerSelectionHaptic();
        onPress();
      }}
      onLongPress={onLongPress}
      style={[styles.tabItem, animatedStyle]}
    >
      <View
        style={[
          styles.iconPill,
          focused ? { backgroundColor: colors.primarySoft } : null,
        ]}
      >
        <Ionicons
          name={focused ? tab.activeIcon : tab.icon}
          size={21}
          color={focused ? colors.primary : colors.textMuted}
        />
      </View>
      <AppText
        variant="captionMedium"
        color={focused ? 'textPrimary' : 'textMuted'}
        style={styles.label}
        numberOfLines={1}
      >
        {tab.label}
      </AppText>
    </AnimatedPressable>
  );
}

/**
 * Floating rounded bottom tab bar with elevated Nemo AI center action.
 */
export function NemoTabBar({ state, emitter, navigateToTab }: TabBarRenderProps) {
  const { colors, components, layout, shadows, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, layout.tabBarBottomOffset);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: bottomOffset,
          paddingHorizontal: spacing.base,
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            height: components.tabBar.height,
            borderRadius: components.tabBar.radius,
            backgroundColor: colors.surface,
            borderColor: components.tabBar.borderColor,
          },
          shadows.lg,
        ]}
      >
        {MAIN_TABS.map((tab) => {
          const routeIndex = state.routes.findIndex((r) => r.name === tab.name);
          if (routeIndex === -1) return null;
          const route = state.routes[routeIndex];
          const focused = state.index === routeIndex;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabItem
              key={tab.name}
              tab={tab}
              focused={focused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 500,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconPill: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
    lineHeight: 13,
  },
  centerSlot: {
    flex: 1.15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
  },
  centerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
  },
  centerLabel: {
    fontSize: 10.5,
    lineHeight: 13,
    marginTop: 2,
  },
});
