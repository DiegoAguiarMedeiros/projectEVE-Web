import { useQuery } from "@tanstack/react-query";
import { processedIncomesMonth } from "src/features/incomes/api/ProcessedIncomesService";

export function useProcessedIncomesMonth() {
  return useQuery({
    queryKey: ["processed-incomes-month"],
    queryFn: () => processedIncomesMonth().then(res => res.data),
  });
}
