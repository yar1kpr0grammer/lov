import React, { useCallback } from "react";
import {
  Text,
  View,
  StyleSheet,
  SectionList,
  ActivityIndicator,
  Animated,
  Pressable,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { useContactsStore } from "@/store/contactsStore";
import { useUpcoming } from "@/hooks/useUpcoming";
import { EventCard } from "@/components/EventCard";
import { useFocusEffect } from "expo-router";
import { UpcomingEvent } from "@/types/event";
import * as Haptics from "expo-haptics";

function SwipeableEventCard({ event }: { event: UpcomingEvent }) {
  const { deleteContact } = useContactsStore();

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.7],
      extrapolate: "clamp",
    });

    const opacity = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    });

    return (
      <Animated.View style={[styles.deleteAction, { opacity }]}>
        <Pressable
          style={styles.deleteActionInner}
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            deleteContact(event.contactId);
          }}
        >
          <Animated.Text
            style={[styles.deleteIcon, { transform: [{ scale }] }]}
          >
            🗑
          </Animated.Text>
          <Animated.Text
            style={[styles.deleteLabel, { transform: [{ scale }] }]}
          >
            Удалить
          </Animated.Text>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <Swipeable
      renderRightActions={renderRightActions}
      overshootRight={false}
      friction={2}
      rightThreshold={40}
      onSwipeableOpen={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }}
    >
      <EventCard event={event} />
    </Swipeable>
  );
}

export default function HomeScreen() {
  const { loadContacts, isLoaded } = useContactsStore();
  const { today, upcoming, later } = useUpcoming(365);

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, []),
  );

  if (!isLoaded) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator size="large" color="#888" />
      </View>
    );
  }

  const sections = [
    ...(today.length > 0 ? [{ title: "🎉 Сегодня", data: today }] : []),
    ...(upcoming.length > 0 ? [{ title: "📅 Ближайшие", data: upcoming }] : []),
    ...(later.length > 0 ? [{ title: "🗓 Позже", data: later }] : []),
  ];

  if (sections.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🎂</Text>
        <Text style={styles.emptyText}>Добавьте первый контакт</Text>
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => `${item.contactId}-${item.event.id}`}
      renderItem={({ item }) => <SwipeableEventCard event={item} />}
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionHeader}>{section.title}</Text>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: 8, paddingBottom: 100 },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "700",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyIcon: { fontSize: 64 },
  emptyText: { fontSize: 18, color: "#888", marginTop: 12 },

  deleteAction: {
    marginVertical: 6,
    marginRight: 16,
    width: 80,
    borderRadius: 16,
    overflow: "hidden",
  },
  deleteActionInner: {
    flex: 1,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  deleteIcon: { fontSize: 20 },
  deleteLabel: { fontSize: 11, color: "#fff", fontWeight: "600" },
});
