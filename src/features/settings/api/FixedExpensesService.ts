import { api } from "src/api/client";
import { generateUuid } from "src/utils/uuid";
import {
  FixedExpensesPost,
  FixedExpenses,
} from "src/types/FixedExpenses";
import { GetAllParams } from "src/types/types";
import { Pagination } from "src/types/Pagination";

export const createFixedExpenses = (data: FixedExpensesPost & { id?: string }) =>
  api.post<FixedExpenses>("/fixed-expenses", { ...data, id: data.id ?? generateUuid() });

export const listFixedExpenses = (params?: GetAllParams) =>
  api.get<Pagination<FixedExpenses>>("/fixed-expenses", { params });

export const getFixedExpenses = (id: string) =>
  api.get<FixedExpenses>(`/fixed-expenses/${id}`);

export const updateFixedExpenses = (data: FixedExpenses) =>
  api.patch<FixedExpenses>(`/fixed-expenses/${data.id}`, data);

export const deleteFixedExpenses = (id: string) =>
  api.delete<void>(`/fixed-expenses/${id}`);

export const deleteAllFixedExpenses = (ids: string[]) =>
  api.delete<void>(`/fixed-expenses/delete-all`, { data: { ids } });
