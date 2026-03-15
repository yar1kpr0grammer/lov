// src/hooks/useUpcoming.ts
import { useMemo } from "react";
import { useContactsStore } from "../store/contactsStore";
import { buildUpcomingEvents } from "../utils/dateUtils";

export function useUpcoming(limitDays = 90) {
  // Явно достаём contacts — Zustand будет ре-рендерить при изменении
  const contacts = useContactsStore((state) => state.contacts);

  return useMemo(() => {
    const all = buildUpcomingEvents(contacts);
    return {
      today: all.filter((e) => e.isToday),
      upcoming: all.filter((e) => !e.isToday && e.daysUntil <= limitDays),
      later: all.filter((e) => e.daysUntil > limitDays),
    };
  }, [contacts, limitDays]);
}
