export type GroupMemberRole = "owner" | "member";
export type GroupMemberStatus = "pending" | "accepted" | "rejected";

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: GroupMemberRole;
  status: GroupMemberStatus;
  invitedById?: string | null;
  invitedByName?: string;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  ownerName?: string;
  memberCount: number;
  members: GroupMember[];
  createdAt: string;
}

export interface GroupInvitation {
  id: string;
  groupId: string;
  groupName: string;
  groupDescription: string | null;
  invitedById?: string | null;
  invitedByName?: string;
  createdAt: string;
}

export interface GroupSplitParticipant {
  id: string;
  participantUserId: string;
  participantName: string;
  participantEmail?: string;
  participantAvatar?: string | null;
  amount: number;
  percentage: number | null;
  status: "pending" | "paid";
  paidAt: string | null;
}

export interface GroupSplitTransaction {
  ownerTransactionId: string;
  groupId: string;
  description: string;
  totalAmount: number;
  date: string;
  referenceYear: number;
  referenceMonth: number;
  envelopeName?: string;
  envelopeColor?: string;
  ownerUserId: string;
  ownerName: string;
  ownerEmail?: string;
  ownerAvatar?: string | null;
  participants: GroupSplitParticipant[];
  createdAt: string;
}

export interface GroupTransfer {
  id: string;
  groupId: string;
  fromUserId: string;
  fromUserName?: string;
  toUserId: string;
  toUserName?: string;
  fromEnvelopeId: string | null;
  fromEnvelopeName?: string;
  transactionId: string | null;
  processedIncomeId: string | null;
  amount: number;
  description: string;
  month: number;
  year: number;
  createdAt: string;
}

export interface CreateGroupPayload {
  name: string;
  description?: string | null;
}

export interface UpdateGroupPayload {
  groupId: string;
  name?: string;
  description?: string | null;
}

export interface TransferGroupFundsPayload {
  groupId: string;
  toUserId: string;
  fromEnvelopeId: string;
  amount: number;
  year: number;
  month: number;
  description?: string;
}
