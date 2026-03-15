import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useContactsStore } from "@/store/contactsStore";
import { ContactEvent } from "@/types/event";
import { getDaysUntil, getNextOccurrence } from "@/utils/dateUtils";
import { formStyles } from "@/styles/formStyles";
import { AddEventForm } from "@/components/AddEventForm";

// ─── Строка одного события ────────────────────────────────────────────────────
function EventRow({
  event,
  contactId,
}: {
  event: ContactEvent;
  contactId: string;
}) {
  const { deleteEvent } = useContactsStore();
  const days = getDaysUntil(event.date);
  const dateStr = getNextOccurrence(event.date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    ...(event.yearKnown && { year: "numeric" }),
  });

  const badgeColor =
    days === 0
      ? "#FF6B35"
      : days <= 7
        ? "#FFE66D"
        : days <= 30
          ? "#4ECDC4"
          : "#E8E8E8";

  const badgeTextColor = days === 0 ? "#fff" : days <= 7 ? "#333" : "#666";

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Удалить событие?", event.label, [
      { text: "Отмена", style: "cancel" },
      {
        text: "Удалить",
        style: "destructive",
        onPress: () => deleteEvent(contactId, event.id),
      },
    ]);
  };

  return (
    <View style={eventStyles.row}>
      <View style={eventStyles.left}>
        <Text style={eventStyles.label}>{event.label}</Text>
        <Text style={eventStyles.date}>{dateStr}</Text>
        <Text style={eventStyles.reminders}>
          🔔{" "}
          {event.reminders.length > 0
            ? event.reminders
                .sort((a, b) => a - b)
                .map((r) => (r === 0 ? "в день" : `за ${r}д`))
                .join(", ")
            : "без напоминаний"}
        </Text>
      </View>

      <View style={eventStyles.right}>
        <View style={[eventStyles.badge, { backgroundColor: badgeColor }]}>
          <Text style={[eventStyles.badgeText, { color: badgeTextColor }]}>
            {days === 0 ? "🎉" : `${days}д`}
          </Text>
        </View>
        <Pressable onPress={handleDelete} style={eventStyles.deleteBtn}>
          <Text style={eventStyles.deleteIcon}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ─── Форма добавления события ─────────────────────────────────────────────────

// ─── Главный экран ────────────────────────────────────────────────────────────
export default function ContactDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { contacts, updateContact, deleteContact } = useContactsStore();
  const contact = contacts.find((c) => c.id === id);

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(contact?.name ?? "");
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(contact?.notes ?? "");
  const [addingEvent, setAddingEvent] = useState(false);

  if (!contact) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Контакт не найден</Text>
      </View>
    );
  }

  const handleDeleteContact = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert("Удалить контакт?", contact.name, [
      { text: "Отмена", style: "cancel" },
      {
        text: "Удалить",
        style: "destructive",
        onPress: async () => {
          await deleteContact(contact.id);
          router.back();
        },
      },
    ]);
  };

  const handleSaveName = async () => {
    if (nameValue.trim()) {
      await updateContact(contact.id, { name: nameValue.trim() });
    }
    setEditingName(false);
  };

  const handleSaveNotes = async () => {
    await updateContact(contact.id, { notes: notesValue });
    setEditingNotes(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Аватар + имя */}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: contact.avatarColor }]}>
          <Text style={styles.avatarText}>{contact.name[0].toUpperCase()}</Text>
        </View>

        {editingName ? (
          <View style={styles.nameEditRow}>
            <TextInput
              style={styles.nameInput}
              value={nameValue}
              onChangeText={setNameValue}
              autoFocus
              onSubmitEditing={handleSaveName}
            />
            <Pressable style={styles.nameEditBtn} onPress={handleSaveName}>
              <Text style={styles.nameEditBtnText}>✓</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setEditingName(true);
            }}
          >
            <Text style={styles.name}>{contact.name}</Text>
            <Text style={styles.nameHint}>нажмите чтобы изменить</Text>
          </Pressable>
        )}
      </View>

      {/* Заметки */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ЗАМЕТКИ</Text>
        {editingNotes ? (
          <View>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={notesValue}
              onChangeText={setNotesValue}
              multiline
              autoFocus
              placeholder="Подсказки для подарков..."
              placeholderTextColor="#bbb"
            />
            <View style={formStyles.actions}>
              <Pressable
                style={formStyles.cancelBtn}
                onPress={() => setEditingNotes(false)}
              >
                <Text style={formStyles.cancelText}>Отмена</Text>
              </Pressable>
              <Pressable style={formStyles.saveBtn} onPress={handleSaveNotes}>
                <Text style={formStyles.saveText}>Сохранить</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={styles.notesBox}
            onPress={() => {
              Haptics.selectionAsync();
              setEditingNotes(true);
            }}
          >
            <Text
              style={contact.notes ? styles.notesText : styles.notesPlaceholder}
            >
              {contact.notes || "Добавить заметку..."}
            </Text>
          </Pressable>
        )}
      </View>

      {/* События */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>СОБЫТИЯ</Text>

        {contact.events.length === 0 && !addingEvent && (
          <Text style={styles.noEvents}>Нет событий</Text>
        )}

        {contact.events.map((event) => (
          <EventRow key={event.id} event={event} contactId={contact.id} />
        ))}

        {addingEvent ? (
          <AddEventForm
            contactId={contact.id}
            onDone={() => setAddingEvent(false)}
          />
        ) : (
          <Pressable
            style={styles.addEventBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setAddingEvent(true);
            }}
          >
            <Text style={styles.addEventText}>+ Добавить событие</Text>
          </Pressable>
        )}
      </View>

      {/* Удалить контакт */}
      <Pressable style={styles.deleteBtn} onPress={handleDeleteContact}>
        <Text style={styles.deleteBtnText}>Удалить контакт</Text>
      </Pressable>
    </ScrollView>
  );
}

// ─── Стили ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8F8F8" },
  content: { padding: 20, paddingBottom: 60 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 16, color: "#888" },

  header: { alignItems: "center", marginBottom: 32 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 36 },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1a1a1a",
    textAlign: "center",
  },
  nameHint: { fontSize: 12, color: "#bbb", textAlign: "center", marginTop: 2 },
  nameEditRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  nameInput: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1a1a1a",
    borderBottomWidth: 2,
    borderColor: "#1a1a1a",
    minWidth: 160,
    paddingVertical: 4,
  },
  nameEditBtn: {
    backgroundColor: "#1a1a1a",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  nameEditBtnText: { color: "#fff", fontSize: 18 },

  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#aaa",
    letterSpacing: 1,
    marginBottom: 12,
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#eee",
  },
  textarea: { minHeight: 80, textAlignVertical: "top" },

  notesBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },
  notesText: { fontSize: 15, color: "#333", lineHeight: 22 },
  notesPlaceholder: { fontSize: 15, color: "#bbb" },

  noEvents: { fontSize: 14, color: "#bbb", marginBottom: 12 },
  addEventBtn: {
    borderWidth: 1.5,
    borderColor: "#ddd",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  addEventText: { fontSize: 15, color: "#888", fontWeight: "500" },

  deleteBtn: {
    marginTop: 16,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    backgroundColor: "#FFF0F0",
    borderWidth: 1,
    borderColor: "#FFD0D0",
  },
  deleteBtnText: { color: "#E53935", fontWeight: "600", fontSize: 15 },
});

const eventStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  left: { flex: 1 },
  label: { fontSize: 15, fontWeight: "600", color: "#1a1a1a" },
  date: { fontSize: 13, color: "#666", marginTop: 3 },
  reminders: { fontSize: 12, color: "#aaa", marginTop: 4 },
  right: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: {
    minWidth: 44,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  badgeText: { fontWeight: "700", fontSize: 12 },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteIcon: { color: "#E53935", fontSize: 12, fontWeight: "700" },
});
