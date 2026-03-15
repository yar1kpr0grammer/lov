// src/components/CountdownBadge.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

interface Props {
  daysUntil: number;
  size?: "sm" | "md" | "lg";
}

function getBadgeStyle(days: number) {
  if (days === 0) return { bg: "#FF6B35", text: "#fff", label: "🎉" };
  if (days <= 3) return { bg: "#FFE66D", text: "#333", label: `${days}д` };
  if (days <= 14) return { bg: "#4ECDC4", text: "#fff", label: `${days}д` };
  return { bg: "#E8E8E8", text: "#666", label: `${days}д` };
}

export function CountdownBadge({ daysUntil, size = "md" }: Props) {
  const { bg, text, label } = getBadgeStyle(daysUntil);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[styles.badge, styles[size], { backgroundColor: bg }, animStyle]}
    >
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 999, alignItems: "center", justifyContent: "center" },
  sm: { width: 36, height: 36 },
  md: { width: 48, height: 48 },
  lg: { width: 64, height: 64 },
  label: { fontWeight: "700", fontSize: 13 },
});
