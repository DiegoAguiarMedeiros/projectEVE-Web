import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { updateFixedExpenses } from "src/features/settings/api/FixedExpensesService";

export function useUpdateFixedExpenses() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFixedExpenses,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.fixed_expenses.updated"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      queryClient.invalidateQueries({ queryKey: ["fixed-expenses"] });
    },
  });
}
