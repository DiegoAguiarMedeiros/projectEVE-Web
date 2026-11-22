import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "src/features/auth/api/AuthService";
import { IncomeStore } from "src/store/useIncomeStore";

export function useLogout(onSuccess?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
      IncomeStore.getState().setIncome(0);
      localStorage.removeItem("lastSlideIndex");
      if (onSuccess) onSuccess();
    },
  });
}