import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { reprocessMonth } from "src/features/incomes/api/ProcessedIncomesService";

export function useReprocessMonth() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ year, month }: { year: number; month: number }) =>
      reprocessMonth({ year, month }),
    onSuccess: () => {
      enqueueSnackbar(t("notifications.processed_incomes.reprocessed_month"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      queryClient.invalidateQueries({ queryKey: ["processed-incomes"] });
      queryClient.invalidateQueries({ queryKey: ["processed-incomes-total"] });
      queryClient.invalidateQueries({ queryKey: ["processed-incomes-month"] });
      queryClient.invalidateQueries({ queryKey: ["envelopes"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["goals-cumulative"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-current-envelopes"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-month-overview"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-by-year"] });
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "notifications.processed_incomes.error_reprocess_month";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}
