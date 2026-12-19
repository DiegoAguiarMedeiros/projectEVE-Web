import { CreditCards } from "./CreditCards";
import { Debts } from "./Debts";
import { Envelopes } from "./Envelopes";
import { FixedExpenses } from "./FixedExpenses";
import { Goals } from "./Goals";
import {
  AnalyticsCurrentEnvelopes,
  AnalyticsEnvelopesByYear,
  AnalyticsEnvelopesMonthOverview,
} from "./Graph";
import { ProcessedIncomes } from "./ProcessedIncomes";
import { Transactions } from "./Transactions";

export type GroupMemberRole = "owner" | "member";
export type GroupMemberStatus = "pending" | "accepted" | "rejected";
export type SharedResourceType =
  | "budget"
  | "envelope"
  | "credit_card"
  | "transaction"
  | "fixed_expense"
  | "debt"
  | "goal"
  | "income";

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  name: string;
  email: string;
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

export interface GroupShare {
  id: string;
  groupId: string;
  groupName?: string;
  ownerUserId: string;
  ownerName?: string;
  ownerEmail?: string;
  targetUserId: string | null;
  targetUserName?: string | null;
  targetUserEmail?: string | null;
  shareWithAll: boolean;
  resourceType: SharedResourceType;
  resourceId: string;
  resourceLabel?: string;
  includeTransactions?: boolean;
  createdAt: string;
}

export interface SharedEnvelopeData extends Envelopes {
  transactions: Transactions[];
  totalIn?: number;
  totalOut?: number;
  includeTransactions?: boolean;
}

export interface SharedTransactionData extends Transactions {
  envelopeName?: string;
  envelopeColor?: string;
}

export interface SharedFixedExpenseData extends FixedExpenses {
  envelopeName?: string;
  envelopeColor?: string;
}

export interface SharedGoalData extends Goals {
  savedAmount?: number;
  cumulativeTotal?: number;
}

export interface SharedBudgetData {
  monthOverview: AnalyticsEnvelopesMonthOverview[];
  envelopesByYear: AnalyticsEnvelopesByYear;
  currentEnvelopes: AnalyticsCurrentEnvelopes;
  upcomingPending: Transactions[];
  envelopes: Envelopes[];
}

export interface SharedIncomeData {
  items: ProcessedIncomes[];
  total: number;
  envelopes: Envelopes[];
}

export interface SharedAllEnvelopesData {
  all: true;
  envelopes: SharedEnvelopeData[];
}

export interface SharedAllDebtsData {
  all: true;
  debts: Debts[];
}

export interface SharedAllGoalsData {
  all: true;
  goals: Goals[];
  cumulativeTotal: number;
}

export interface SharedCreditCardData extends CreditCards {
  monthlyTotal: number;
  transactionCount: number;
  includeTransactions: boolean;
  transactions: Transactions[];
  envelopes?: Envelopes[];
}

export interface SharedAllCreditCardsData {
  all: true;
  cards: SharedCreditCardData[];
  envelopes: Envelopes[];
}

export interface HydratedGroupShare extends GroupShare {
  data:
    | SharedBudgetData
    | SharedIncomeData
    | SharedAllEnvelopesData
    | SharedAllCreditCardsData
    | SharedCreditCardData
    | SharedAllDebtsData
    | SharedAllGoalsData
    | SharedEnvelopeData
    | SharedTransactionData
    | SharedFixedExpenseData
    | Debts
    | SharedGoalData;
}

export interface GroupSharesResponse {
  sharedWithMe: HydratedGroupShare[];
  myShares: GroupShare[];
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

export interface ShareItemPayload {
  groupId: string;
  resourceType: SharedResourceType;
  resourceId: string;
  shareWithAll?: boolean;
  targetUserIds?: string[] | null;
  includeTransactions?: boolean;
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
