import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useRouter } from "expo-router";
import { useContactsStore } from "@/store/contactsStore";
import { EventKind } from "@/types/event";
import { ReminderOffset, REMINDER_OPTIONS } from "@/constants/reminderOptions";
import * as Haptics from "expo-haptics";
import { KIND_LABELS } from "@/constants/kindLabels";
import { newContactStyles } from "@/styles/newContactStyles";

export default function NewContactScreen() {
  const router = useRouter();
  const { addContact } = useContactsStore();

  const [name, setName] = useState("");
  const [eventKind, setEventKind] = useState<EventKind>("birthday");
  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [yearKnown, setYearKnown] = useState(true);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [reminders, setReminders] = useState<ReminderOffset[]>([0, 1]);
  const [notes, setNotes] = useState("");

  const toggleReminder = (value: ReminderOffset) => {
    Haptics.selectionAsync();
    setReminders((prev) =>
      prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert("Введите имя");
    if (!eventDate) return Alert.alert("Выберите дату");

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const kindLabels: Record<EventKind, string> = {
      birthday: "День рождения",
      anniversary: "Годовщина",
      custom: "Событие",
    };

    const contactData = {
      name: name.trim(),
      notes,
      events: [
        {
          id: "",
          kind: eventKind,
          label: kindLabels[eventKind],
          date: eventDate.toISOString(),
          yearKnown,
          reminders,
        },
      ],
    };

    try {
      await addContact(contactData);
      router.back();
    } catch (e) {
      Alert.alert("Ошибка при сохранении", String(e));
    }
  };

  return (
    <ScrollView
      style={newContactStyles.screen}
      contentContainerStyle={newContactStyles.content}
    >
      {/* Имя */}
      <View style={newContactStyles.section}>
        <Text style={newContactStyles.label}>Имя</Text>
        <TextInput
          style={newContactStyles.input}
          value={name}
          onChangeText={setName}
          placeholder="Иван Иванов"
          placeholderTextColor="#bbb"
          autoFocus
        />
      </View>

      {/* Тип события */}
      <View style={newContactStyles.section}>
        <Text style={newContactStyles.label}>Тип события</Text>
        <View style={newContactStyles.chips}>
          {(["birthday", "anniversary", "custom"] as EventKind[]).map(
            (kind) => (
              <Pressable
                key={kind}
                style={[
                  newContactStyles.chip,
                  eventKind === kind && newContactStyles.chipActive,
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setEventKind(kind);
                }}
              >
                <Text
                  style={[
                    newContactStyles.chipText,
                    eventKind === kind && newContactStyles.chipTextActive,
                  ]}
                >
                  {KIND_LABELS[kind]}
                </Text>
              </Pressable>
            ),
          )}
        </View>
      </View>

      {/* Дата */}
      <View style={newContactStyles.section}>
        <Text style={newContactStyles.label}>Дата</Text>
        <Pressable
          style={newContactStyles.datePicker}
          onPress={() => setPickerVisible(true)}
        >
          <Text
            style={
              eventDate
                ? newContactStyles.dateText
                : newContactStyles.datePlaceholder
            }
          >
            {eventDate
              ? eventDate.toLocaleDateString("ru-RU", {
                  day: "numeric",
                  month: "long",
                  ...(yearKnown && { year: "numeric" }),
                })
              : "Выбрать дату"}
          </Text>
        </Pressable>

        <Pressable
          style={newContactStyles.checkRow}
          onPress={() => {
            Haptics.selectionAsync();
            setYearKnown(!yearKnown);
          }}
        >
          <View
            style={[
              newContactStyles.checkbox,
              yearKnown && newContactStyles.checkboxChecked,
            ]}
          >
            {yearKnown && <Text style={newContactStyles.checkmark}>✓</Text>}
          </View>
          <Text style={newContactStyles.checkLabel}>Год известен</Text>
        </Pressable>
      </View>

      {/* Напоминания */}
      <View style={newContactStyles.section}>
        <Text style={newContactStyles.label}>Напоминания</Text>
        <View style={newContactStyles.chips}>
          {REMINDER_OPTIONS.map((opt) => (
            <Pressable
              key={opt.value}
              style={[
                newContactStyles.chip,
                reminders.includes(opt.value) && newContactStyles.chipActive,
              ]}
              onPress={() => toggleReminder(opt.value)}
            >
              <Text
                style={[
                  newContactStyles.chipText,
                  reminders.includes(opt.value) &&
                    newContactStyles.chipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Заметки */}
      <View style={newContactStyles.section}>
        <Text style={newContactStyles.label}>Заметки</Text>
        <TextInput
          style={[newContactStyles.input, newContactStyles.textarea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Подсказки для подарков, пожелания..."
          placeholderTextColor="#bbb"
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Сохранить */}
      <Pressable
        style={({ pressed }) => [
          newContactStyles.saveBtn,
          pressed && { opacity: 0.85 },
        ]}
        onPress={handleSave}
      >
        <Text style={newContactStyles.saveBtnText}>Сохранить</Text>
      </Pressable>

      <DateTimePickerModal
        isVisible={pickerVisible}
        mode="date"
        onConfirm={(date) => {
          setEventDate(date);
          setPickerVisible(false);
        }}
        onCancel={() => setPickerVisible(false)}
        locale="ru_RU"
      />
    </ScrollView>
  );
}
