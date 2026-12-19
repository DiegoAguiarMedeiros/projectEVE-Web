import { api } from "src/api/client";
import { NotificationsListResponse } from "src/types/Notifications";

export const listNotifications = (page = 0, pageSize = 30) =>
  api.get<NotificationsListResponse>("/notifications", {
    params: { page, pageSize },
  });

export const markNotificationAsRead = (id: string) =>
  api.patch<void>(`/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  api.patch<{ updated: number }>("/notifications/read-all");

export const deleteNotification = (id: string) =>
  api.delete<void>(`/notifications/${id}`);
