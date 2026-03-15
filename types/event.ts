import type { ReminderOffset } from "./reminder";

// Тип события — день рождения или круглая дата
export type EventKind = "birthday" | "anniversary" | "custom";

export interface ContactEvent {
  id: string;
  kind: EventKind;
  label: string; // "День рождения", "Годовщина", кастомное
  date: string; // ISO string, год может быть "unknown"
  yearKnown: boolean; // если false — показываем только M/D
  reminders: ReminderOffset[];
}

// Для домашнего экрана — вычисленные ближайшие события
export interface UpcomingEvent {
  contactId: string;
  contactName: string;
  avatarColor: string;
  event: ContactEvent;
  daysUntil: number;
  turnsAge?: number; // если yearKnown && kind === 'birthday'
  isToday: boolean;
}
