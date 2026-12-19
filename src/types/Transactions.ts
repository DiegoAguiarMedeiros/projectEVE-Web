
import { Dayjs } from "dayjs";

export type TransactionStatus = string;

export type TransactionsStatus =
    | "transaction.status.pending"
    | "transaction.status.completed"
    | "transaction.status.overdue"
    | "transaction.status.cancelled";

export const allTransactionsStatus: TransactionsStatus[] = [
    "transaction.status.pending",
    "transaction.status.completed",
    "transaction.status.overdue",
    "transaction.status.cancelled"
]

export type PaymentMethod =
    | "envelope.transaction.payment_method.CreditCard"
    | "envelope.transaction.payment_method.DebitCard"
    | "envelope.transaction.payment_method.Cash"
    | "envelope.transaction.payment_method.BankTransfer"
    | "envelope.transaction.payment_method.DirectDebit"
    | "envelope.transaction.payment_method.Pix"
    | "envelope.transaction.payment_method.Reallocation"
    | "envelope.transaction.payment_method.Ticket";

export const allPaymentMethod: PaymentMethod[] = [
    "envelope.transaction.payment_method.CreditCard",
    "envelope.transaction.payment_method.DebitCard",
    "envelope.transaction.payment_method.Cash",
    "envelope.transaction.payment_method.BankTransfer",
    "envelope.transaction.payment_method.DirectDebit",
    "envelope.transaction.payment_method.Pix",
    "envelope.transaction.payment_method.Reallocation",
    "envelope.transaction.payment_method.Ticket"
]

export type TransactionsType = "Credit" | "Debit";

export const allTransactionsType: TransactionsType[] = ["Credit", "Debit"]

export interface TransactionEntry {
    id?: string;
    transactionId?: string;
    amount: number | string;
    date: string | Dayjs | null;
    note?: string;
    status?: TransactionsStatus;
    paymentMethod?: PaymentMethod;
    creditCardId?: string;
    creditCardName?: string;
    creditCardDueDay?: number | null;
    creditCardClosingDay?: number | null;
}

export interface TransactionSplitInput {
    groupId: string;
    participantUserId: string;
    amount: number;
    percentage?: number;
}

export interface TransactionSplitParticipant {
    id: string;
    participantUserId: string;
    participantName: string;
    amount: number;
    percentage?: number | null;
    status: "pending" | "paid";
    paidAt?: string | null;
}

export interface TransactionSplitInfo {
    role: "owner" | "participant";
    ownerName?: string;
    participants?: TransactionSplitParticipant[];
}

export interface Transactions {
    id: string;
    creditCardId?: string;
    creditCardName?: string;
    creditCardDueDay?: number | null;
    creditCardClosingDay?: number | null;
    envelopeId: string;
    description: string;
    amount: string;
    paymentMethod?: PaymentMethod;
    date: Dayjs | null;
    referenceYear?: number;
    referenceMonth?: number;
    type: TransactionsType;
    status: TransactionsStatus;
    isTranslatable?: boolean;
    entries?: TransactionEntry[];
    splitInfo?: TransactionSplitInfo;
}


export interface TransactionsPost extends Omit<Transactions, "id"> {
    splits?: TransactionSplitInput[];
}
export interface TransactionsUpdateStatus extends Omit<Transactions,
    "creditCardId" |
    "envelopeId" |
    "description" |
    "amount" |
    "paymentMethod" |
    "date" |
    "type" |
    "entries"
> { }

