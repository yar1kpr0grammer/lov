export type ReminderOffset = 0 | 1 | 3 | 7 | 14 | 30; // дней до события

export const REMINDER_OPTIONS: { label: string; value: ReminderOffset }[] = [
  { label: "В день", value: 0 },
  { label: "За 1 день", value: 1 },
  { label: "За 3 дня", value: 3 },
  { label: "За неделю", value: 7 },
  { label: "За 2 недели", value: 14 },
  { label: "За месяц", value: 30 },
];
