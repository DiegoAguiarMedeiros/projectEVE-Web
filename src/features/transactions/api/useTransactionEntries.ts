import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import {
  addTransactionEntry,
  deleteTransactionEntry,
  updateTransactionEntry,
  updateTransactionEntryStatus,
} from "src/features/transactions/api/TransactionsService";

function invalidateTransactionQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["transactions"] });
  queryClient.invalidateQueries({ queryKey: ["envelopes"] });
  queryClient.invalidateQueries({ queryKey: ["envelopes", "with-amount"] });
  queryClient.invalidateQueries({ queryKey: ["upcoming-pending"] });
  queryClient.invalidateQueries({ queryKey: ["debts"] });
  queryClient.invalidateQueries({ queryKey: ["goals-cumulative"] });
  queryClient.invalidateQueries({ queryKey: ["graph-analytics-current-envelopes"] });
  queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-month-overview"] });
  queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-by-year"] });
}

export function useAddTransactionEntry() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addTransactionEntry,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.transactions.created"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      invalidateTransactionQueries(queryClient);
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "errors.unexpected";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}

export function useUpdateTransactionEntry() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTransactionEntry,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.transactions.updated"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      invalidateTransactionQueries(queryClient);
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "errors.unexpected";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}

export function useUpdateTransactionEntryStatus() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTransactionEntryStatus,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.transactions.updated"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      invalidateTransactionQueries(queryClient);
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "errors.unexpected";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}

export function useDeleteTransactionEntry() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTransactionEntry,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.transactions.deleted"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      invalidateTransactionQueries(queryClient);
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "errors.unexpected";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}
