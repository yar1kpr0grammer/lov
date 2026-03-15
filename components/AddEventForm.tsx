import React, { useState } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { useContactsStore } from "@/store/contactsStore";
import { EventKind } from "@/types/event";
import { ReminderOffset, REMINDER_OPTIONS } from "@/constants/reminderOptions";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { KIND_LABELS } from "@/constants/eventLabels";
import { formStyles } from "@/styles/formStyles";

export function AddEventForm({
  contactId,
  onDone,
}: {
  contactId: string;
  onDone: () => void;
}) {
  const { addEvent } = useContactsStore();
  const [kind, setKind] = useState<EventKind>("birthday");
  const [date, setDate] = useState<Date | null>(null);
  const [yearKnown, setYearKnown] = useState(true);
  const [reminders, setReminders] = useState<ReminderOffset[]>([0, 1]);
  const [pickerVisible, setPickerVisible] = useState(false);

  const toggleReminder = (v: ReminderOffset) => {
    setReminders((prev) =>
      prev.includes(v) ? prev.filter((r) => r !== v) : [...prev, v],
    );
  };

  const handleSave = async () => {
    if (!date) return Alert.alert("Выберите дату");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await addEvent(contactId, {
      kind,
      label: {
        birthday: "День рождения",
        anniversary: "Годовщина",
        custom: "Событие",
      }[kind],
      date: date.toISOString(),
      yearKnown,
      reminders,
    });
    onDone();
  };

  return (
    <View style={formStyles.container}>
      {/* Тип */}
      <View style={formStyles.chips}>
        {(["birthday", "anniversary", "custom"] as EventKind[]).map((k) => (
          <Pressable
            key={k}
            style={[formStyles.chip, kind === k && formStyles.chipActive]}
            onPress={() => {
              Haptics.selectionAsync();
              setKind(k);
            }}
          >
            <Text
              style={[
                formStyles.chipText,
                kind === k && formStyles.chipTextActive,
              ]}
            >
              {KIND_LABELS[k]}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Дата */}
      <Pressable
        style={formStyles.datePicker}
        onPress={() => setPickerVisible(true)}
      >
        <Text style={date ? formStyles.dateText : formStyles.datePlaceholder}>
          {date
            ? date.toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "long",
                ...(yearKnown && { year: "numeric" }),
              })
            : "Выбрать дату"}
        </Text>
      </Pressable>

      <Pressable
        style={formStyles.checkRow}
        onPress={() => {
          Haptics.selectionAsync();
          setYearKnown(!yearKnown);
        }}
      >
        <View
          style={[formStyles.checkbox, yearKnown && formStyles.checkboxChecked]}
        >
          {yearKnown && <Text style={formStyles.checkmark}>✓</Text>}
        </View>
        <Text style={formStyles.checkLabel}>Год известен</Text>
      </Pressable>

      {/* Напоминания */}
      <View style={formStyles.chips}>
        {REMINDER_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[
              formStyles.chip,
              reminders.includes(opt.value) && formStyles.chipActive,
            ]}
            onPress={() => toggleReminder(opt.value)}
          >
            <Text
              style={[
                formStyles.chipText,
                reminders.includes(opt.value) && formStyles.chipTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Кнопки */}
      <View style={formStyles.actions}>
        <Pressable style={formStyles.cancelBtn} onPress={onDone}>
          <Text style={formStyles.cancelText}>Отмена</Text>
        </Pressable>
        <Pressable style={formStyles.saveBtn} onPress={handleSave}>
          <Text style={formStyles.saveText}>Добавить</Text>
        </Pressable>
      </View>

      <DateTimePickerModal
        isVisible={pickerVisible}
        mode="date"
        onConfirm={(d) => {
          setDate(d);
          setPickerVisible(false);
        }}
        onCancel={() => setPickerVisible(false)}
        maximumDate={new Date()}
        locale="ru_RU"
      />
    </View>
  );
}
