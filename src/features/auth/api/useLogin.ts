import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "src/features/auth/api/AuthService";
import { IncomeStore } from "src/store/useIncomeStore";

export function useLogin(onSuccess?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      queryClient.clear();
      IncomeStore.getState().setIncome(0);
      localStorage.removeItem("lastSlideIndex");
      if (onSuccess) onSuccess();
    },
  });
}