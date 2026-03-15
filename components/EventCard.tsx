// src/components/EventCard.tsx
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { UpcomingEvent } from "../types/event";
import { CountdownBadge } from "./CountdownBadge";
import { formatEventDate } from "../utils/dateUtils";
import { useRouter, Href } from "expo-router";
import * as Haptics from "expo-haptics";

interface Props {
  event: UpcomingEvent;
}

export function EventCard({ event }: Props) {
  const router = useRouter();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/contact/${event.contactId}` as Href);
  };

  const subtitle = event.turnsAge
    ? `${event.event.label} • исполняется ${event.turnsAge}`
    : event.event.label;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={handlePress}
    >
      {/* Аватар */}
      <View style={[styles.avatar, { backgroundColor: event.avatarColor }]}>
        <Text style={styles.avatarText}>
          {event.contactName[0].toUpperCase()}
        </Text>
      </View>

      {/* Инфо */}
      <View style={styles.info}>
        <Text style={styles.name}>{event.contactName}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Text style={styles.date}>
          {formatEventDate(event.daysUntil, event.event.date)}
        </Text>
      </View>

      {/* Каунтдаун */}
      <CountdownBadge daysUntil={event.daysUntil} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderColor: "#121212",
    borderWidth: 1,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 18 },
  info: { flex: 1 },
  name: { fontWeight: "600", color: "white", fontSize: 16 },
  subtitle: { fontSize: 13, color: "white", marginTop: 2 },
  date: { fontSize: 13, color: "white", marginTop: 4 },
});
