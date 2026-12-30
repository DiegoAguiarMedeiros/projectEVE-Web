import { api } from "src/api/client";
import { generateUuid } from "src/utils/uuid";
import {
  PaymentMethod,
  TransactionEntry,
  TransactionsPost,
  Transactions,
  TransactionsStatus,
  TransactionsUpdateStatus,
} from "src/types/Transactions";
import { GetAllParams } from "src/types/types";
import { Pagination } from "src/types/Pagination";

export const createTransactions = (data: TransactionsPost & { id?: string }) =>
  api.post<Transactions>("/transactions", {
    ...data,
    id: data.id ?? generateUuid(),
    ...(Array.isArray(data.entries)
      ? {
          entries: data.entries.map((entry) => ({
            ...entry,
            id: entry.id ?? generateUuid(),
          })),
        }
      : {}),
  });

export const listTransactions = (params?: GetAllParams) =>
  api.get<Pagination<Transactions>>("/transactions", { params });

export const listTransactionsByEnvelope = (envelopeId: string, year: number, month: number, params?: GetAllParams) =>
  api.get<Pagination<Transactions>>(`/transactions/envelope/${year}/${month}/${envelopeId}`, { params });

export const listTransactionsByCard = (cardId: string, year: number, month: number, params?: GetAllParams) =>
  api.get<Pagination<Transactions>>(`/transactions/card/${year}/${month}/${cardId}`, { params });

export type CardsMonthlySummary = Record<string, { total: number; count: number }>;

export const getCardsMonthlySummary = (year: number, month: number) =>
  api.get<CardsMonthlySummary>(`/transactions/cards-summary/${year}/${month}`);

export const getTransactions = (id: string) =>
  api.get<Transactions>(`/transactions/${id}`);

export const updateTransactions = (data: Transactions) =>
  api.put<Transactions>(`/transactions/${data.id}`, data);

export const updateStatusTransactions = (data: TransactionsUpdateStatus) =>
  api.patch<Transactions>(`/transactions/${data.id}/change-status`, { status: data.status });

export const deleteTransactions = (id: string) =>
  api.delete<void>(`/transactions/${id}`);

export const deleteAllTransactionsByEnvelope = ({ envelopeId, year, month }: { envelopeId: string; year: number; month: number }) =>
  api.delete<void>(`/transactions/envelope/${year}/${month}/${envelopeId}`);


export const getUpcomingPendingPayments = (params?: GetAllParams) =>
  api.get<Pagination<Transactions>>(`/transactions/upcoming-pending`, { params });

export const addTransactionEntry = (data: {
  id?: string;
  transactionId: string;
  amount: number | string;
  date: string;
  note?: string;
  status?: TransactionsStatus;
  paymentMethod?: PaymentMethod;
  creditCardId?: string;
}) =>
  api.post<TransactionEntry>(`/transactions/${data.transactionId}/entries`, {
    id: data.id ?? generateUuid(),
    amount: Number(data.amount),
    date: data.date,
    note: data.note,
    status: data.status,
    paymentMethod: data.paymentMethod,
    creditCardId: data.creditCardId,
  });

export const updateTransactionEntry = (data: {
  transactionId: string;
  entryId: string;
  amount?: number | string;
  date?: string;
  note?: string;
  status?: TransactionsStatus;
  paymentMethod?: PaymentMethod;
  creditCardId?: string | null;
}) =>
  api.put<void>(`/transactions/${data.transactionId}/entries/${data.entryId}`, {
    amount: data.amount !== undefined ? Number(data.amount) : undefined,
    date: data.date,
    note: data.note,
    status: data.status,
    paymentMethod: data.paymentMethod,
    creditCardId: data.creditCardId,
  });

export const updateTransactionEntryStatus = (data: {
  transactionId: string;
  entryId: string;
  status: TransactionsStatus;
}) =>
  api.patch<void>(`/transactions/${data.transactionId}/entries/${data.entryId}/change-status`, {
    status: data.status,
  });

export const deleteTransactionEntry = (data: {
  transactionId: string;
  entryId: string;
}) =>
  api.delete<void>(`/transactions/${data.transactionId}/entries/${data.entryId}`);
