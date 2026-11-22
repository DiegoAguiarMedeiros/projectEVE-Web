import { useMutation } from "@tanstack/react-query";
import { resetPassword } from "src/features/auth/api/AuthService";

export function useResetPassword(onSuccess?: () => void) {
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      if (onSuccess) onSuccess();
    },
  });
}
