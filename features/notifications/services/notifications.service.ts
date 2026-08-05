/**
 * Notifications — queue/email/push ready for later.
 */

export type NotificationKind =
  | "streak_reminder"
  | "continue_lesson"
  | "achievement"
  | "premium";

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

const queue: AppNotification[] = [];

export function enqueueNotification(
  input: Omit<AppNotification, "id" | "read" | "createdAt">
) {
  const item: AppNotification = {
    ...input,
    id: `ntf_${Date.now()}`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  queue.unshift(item);
  return item;
}

export function listNotifications(userId: string) {
  return queue.filter((n) => n.userId === userId).slice(0, 20);
}
