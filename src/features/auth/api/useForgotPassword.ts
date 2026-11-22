import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "src/features/auth/api/AuthService";

export function useForgotPassword(onSuccess?: () => void) {
  return useMutation({
    mutationFn: forgotPassword,
    onSuccess: () => {
      if (onSuccess) onSuccess();
    },
  });
}
