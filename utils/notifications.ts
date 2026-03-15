import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Contact } from "../types/contact";
import { getNextOccurrence } from "./dateUtils";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, // legacy, оставляем для совместимости
    shouldShowBanner: true, // баннер поверх экрана (iOS 14+)
    shouldShowList: true, // в центре уведомлений (iOS 14+)
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  if (!Device.isDevice) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleRemindersForContact(
  contact: Contact,
): Promise<void> {
  // Отменяем старые уведомления для этого контакта
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const toCancel = scheduled.filter(
    (n) => n.content.data?.contactId === contact.id,
  );
  await Promise.all(
    toCancel.map((n) =>
      Notifications.cancelScheduledNotificationAsync(n.identifier),
    ),
  );

  // Планируем новые
  for (const event of contact.events) {
    for (const offset of event.reminders) {
      const nextOccurrence = getNextOccurrence(event.date);
      const triggerDate = new Date(nextOccurrence);
      triggerDate.setDate(triggerDate.getDate() - offset);
      triggerDate.setHours(9, 0, 0, 0); // 9:00 утра

      if (triggerDate > new Date()) {
        const body =
          offset === 0
            ? `Сегодня ${event.label} у ${contact.name}! 🎉`
            : `${event.label} у ${contact.name} через ${offset} ${pluralDays(offset)}`;

        await Notifications.scheduleNotificationAsync({
          content: {
            title: "📅 Birthday Tracker",
            body,
            data: { contactId: contact.id, eventId: event.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
          },
        });
      }
    }
  }
}

function pluralDays(n: number): string {
  if (n === 1) return "день";
  if (n < 5) return "дня";
  return "дней";
}
