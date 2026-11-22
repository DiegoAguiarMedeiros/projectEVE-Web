import { useMutation } from "@tanstack/react-query";
import { createEnvelopes } from "src/features/envelopes/api/EnvelopesService";

export function useCreateEnvelopes(onSuccess?: () => void) {
  return useMutation({
    mutationFn: createEnvelopes,
    onSuccess: () => {
      if (onSuccess) onSuccess();
    },
  });
}