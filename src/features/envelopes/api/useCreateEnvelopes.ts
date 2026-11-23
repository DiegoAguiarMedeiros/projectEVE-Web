import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { createEnvelopes } from "src/features/envelopes/api/EnvelopesService";

export function useCreateEnvelopes(onSuccess?: () => void) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEnvelopes,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.envelopes.created"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      queryClient.invalidateQueries({ queryKey: ["envelopes"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "notifications.envelopes.error_create";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}