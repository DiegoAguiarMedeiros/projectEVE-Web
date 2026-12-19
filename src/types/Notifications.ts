export type NotificationType =
  | "group_invite"
  | "group_invite_accepted"
  | "group_invite_rejected"
  | "item_shared"
  | "group_transfer_received"
  | "bill_split_received"
  | "bill_split_paid";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, any> | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsListResponse {
  items: AppNotification[];
  unreadCount: number;
  total: number;
}
