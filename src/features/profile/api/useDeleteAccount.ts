
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAccount } from "src/features/profile/api/UserService";
import { IncomeStore } from "src/store/useIncomeStore";

export function useDeleteAccount(onSuccess?: () => void) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteAccount,
        onSuccess: () => {
            queryClient.clear();
            IncomeStore.getState().setIncome(0);
            localStorage.removeItem("lastSlideIndex");
            if (onSuccess) onSuccess();
        },
    });
}
