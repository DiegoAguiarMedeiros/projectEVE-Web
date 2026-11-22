import { useQuery } from "@tanstack/react-query";
import { getDebtSummary } from "src/features/debts/api/DebtsService";

export function useDebtSummary(month: number, year: number) {
  return useQuery({
    queryKey: ["debts", "summary", month, year],
    queryFn: () => getDebtSummary(month, year).then((res) => res.data),
    staleTime: 5000,
    gcTime: 60000,
  });
}
