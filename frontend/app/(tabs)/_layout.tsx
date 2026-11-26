
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

// Pill dimensions
const PILL_WIDTH = 80;
const PILL_HEIGHT = 60;

// JaFit colors
const COLORS = {
  primary: "#244733",
  inactive: "#8B978D",
  background: "#FFFFFF",
  border: "#E5EBDD",
};

// Tab icons
const tabIcons: Record<
  string,
  { active: IconName; inactive: IconName }
> = {
  index: {
    active: "home",
    inactive: "home-outline",
  },
  food: {
    active: "restaurant",
    inactive: "restaurant-outline",
  },
  workouts: {
    active: "barbell",
    inactive: "barbell-outline",
  },
  profile: {
    active: "person",
    inactive: "person-outline",
  },
};

// Infer the correct tab bar props from Expo Router
type CustomTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

function CustomTabBar({
  state,
  descriptors,
  navigateToTab,
  insets,
}: CustomTabBarProps) {
  const [barWidth, setBarWidth] = useState(0);

  const tabCount = state.routes.length;
  const tabWidth = tabCount > 0 ? barWidth / tabCount : 0;

  // Calculate where the pill should be
  const pillOffset = (tabWidth - PILL_WIDTH) / 2;

  // Store the animated X position
  const translateX = useSharedValue(0);

  // Move the pill when the active tab changes
  useEffect(() => {
    if (barWidth === 0 || tabCount === 0) return;

    const targetPosition =
      state.index * tabWidth + pillOffset;

    translateX.value = withTiming(targetPosition, {
      duration: 300,
    });
  }, [
    state.index,
    tabWidth,
    pillOffset,
    barWidth,
    tabCount,
    translateX,
  ]);

  // Apply the animated position
  const animatedPillStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: translateX.value,
      },
    ],
  }));

  return (
    <View
      style={[
        styles.tabBar,
        {
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
      onLayout={(event) => {
        const newWidth = event.nativeEvent.layout.width;

        setBarWidth((previousWidth) =>
          previousWidth === newWidth
            ? previousWidth
            : newWidth
        );
      }}
    >
      {/* Sliding green pill */}
      {barWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingPill,
            animatedPillStyle,
          ]}
        />
      )}

      {/* Tab icons and labels */}
      <View style={styles.tabsRow}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key].options;

          const label =
            typeof options.title === "string"
              ? options.title
              : route.name;

          const icons = tabIcons[route.name];

          if (!icons) return null;

          const onPress = () => {
            if (!focused) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{
                selected: focused,
              }}
              accessibilityLabel={label}
              style={styles.tabButton}
            >
              <Ionicons
                name={
                  focused
                    ? icons.active
                    : icons.inactive
                }
                size={23}
                color={
                  focused
                    ? COLORS.background
                    : COLORS.inactive
                }
              />

              <Text
                style={[
                  styles.tabText,
                  focused && styles.activeTabText,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* Home Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />

      {/* Food Tab */}
      <Tabs.Screen
        name="food"
        options={{
          title: "Food",
        }}
      />

      {/* Workouts Tab */}
      <Tabs.Screen
        name="workouts"
        options={{
          title: "Workouts",
        }}
      />

      {/* Profile Tab */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    position: "relative",
  },

  tabsRow: {
    flexDirection: "row",
    height: PILL_HEIGHT,
    zIndex: 1,
  },

  tabButton: {
    flex: 1,
    height: PILL_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  slidingPill: {
    position: "absolute",
    top: 10,
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    zIndex: 0,
  },

  tabText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.inactive,
  },

  activeTabText: {
    color: COLORS.background,
  },
});
