import { UpcomingEvent } from "../types/event";
import { Contact } from "@/types/contact";

// Следующее наступление события (ежегодное)
export function getNextOccurrence(isoDate: string): Date {
  const date = new Date(isoDate);
  const now = new Date();

  // Берём месяц и день в локальном времени, не UTC
  const next = new Date(
    now.getFullYear(),
    date.getMonth(), // ← getMonth(), не getUTCMonth()
    date.getDate(), // ← getDate(), не getUTCDate()
  );

  if (next < now) {
    next.setFullYear(now.getFullYear() + 1);
  }
  return next;
}

export function getDaysUntil(isoDate: string): number {
  const next = getNextOccurrence(isoDate);
  const now = new Date();
  // Сбрасываем время для честного сравнения
  now.setHours(0, 0, 0, 0);
  next.setHours(0, 0, 0, 0);
  return Math.round((next.getTime() - now.getTime()) / 86_400_000);
}

export function getTurnsAge(isoDate: string): number | undefined {
  const birth = new Date(isoDate);
  const next = getNextOccurrence(isoDate);
  return next.getFullYear() - birth.getFullYear();
}

// Формат: "14 марта" / "сегодня" / "завтра"
export function formatEventDate(daysUntil: number, isoDate: string): string {
  if (daysUntil === 0) return "сегодня 🎉";
  if (daysUntil === 1) return "завтра";

  const date = new Date(isoDate);
  const next = getNextOccurrence(isoDate);
  return next.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

// Собрать все upcoming events из всех контактов, отсортировать
export function buildUpcomingEvents(contacts: Contact[]): UpcomingEvent[] {
  const events: UpcomingEvent[] = [];

  for (const contact of contacts) {
    for (const event of contact.events) {
      const daysUntil = getDaysUntil(event.date);
      events.push({
        contactId: contact.id,
        contactName: contact.name,
        avatarColor: contact.avatarColor,
        event,
        daysUntil,
        turnsAge:
          event.yearKnown && event.kind === "birthday"
            ? getTurnsAge(event.date)
            : undefined,
        isToday: daysUntil === 0,
      });
    }
  }

  return events.sort((a, b) => a.daysUntil - b.daysUntil);
}
