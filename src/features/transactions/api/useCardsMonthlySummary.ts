import { useQuery } from "@tanstack/react-query";
import { getCardsMonthlySummary } from "src/features/transactions/api/TransactionsService";

export function useCardsMonthlySummary(year: number, month: number) {
  return useQuery({
    queryKey: ["transactions", "cards-summary", year, month],
    queryFn: () => getCardsMonthlySummary(year, month).then((res) => res.data),
    staleTime: 5000,
    gcTime: 60000,
  });
}
