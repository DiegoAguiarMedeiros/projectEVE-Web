import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { deleteEnvelopes } from "src/features/envelopes/api/EnvelopesService";

export function useDeleteEnvelope(onSuccess?: () => void) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEnvelopes,
    onSuccess: () => {
      enqueueSnackbar(t("notifications.envelopes.deleted"), {
        autoHideDuration: 3000,
        variant: "success",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
      queryClient.invalidateQueries({ queryKey: ["envelopes"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      const key = error?.response?.data?.message ?? "notifications.envelopes.error_delete";
      enqueueSnackbar(t(key), {
        autoHideDuration: 4000,
        variant: "error",
        anchorOrigin: { horizontal: "right", vertical: "bottom" },
      });
    },
  });
}