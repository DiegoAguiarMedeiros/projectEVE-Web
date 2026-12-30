import { api } from "src/api/client";
import { generateUuid } from "src/utils/uuid";
import {
  DebtsPost,
  Debts,
} from "src/types/Debts";
import { GetAllParams } from "src/types/types";
import { Pagination } from "src/types/Pagination";

export const createDebts = (data: DebtsPost & { id?: string }) =>
  api.post<Debts>("/debts", { ...data, id: data.id ?? generateUuid() });

export const listDebts = (params?: GetAllParams) =>
  api.get<Pagination<Debts>>("/debts", { params });

export type DebtSummary = {
  totalDebt: number;
  totalPaid: number;
  totalRemaining: number;
};

export const getDebtSummary = (month: number, year: number) =>
  api.get<DebtSummary>("/debts/summary", { params: { month, year } });

export const getDebts = (id: string) =>
  api.get<Debts>(`/debts/${id}`);

export const updateDebts = (data: Debts) =>
  api.patch<Debts>(`/debts/${data.id}`, data);

export const deleteDebts = (id: string) =>
  api.delete<void>(`/debts/${id}`);

export const deleteAllDebts = (ids: string[]) =>
  api.delete<void>(`/debts/delete-all`, { data: { ids } });
