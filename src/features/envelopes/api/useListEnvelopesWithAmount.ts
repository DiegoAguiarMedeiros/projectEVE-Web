import { useQuery } from "@tanstack/react-query";
import { listWithAmount } from "src/features/envelopes/api/EnvelopesService";

export function useListEnvelopesWithAmount(year: number, month: number, enabled = true) {
  return useQuery({
    queryKey: ["envelopes", "with-amount", year, month],
    queryFn: () => listWithAmount(year, month).then(res => res.data),
    enabled,
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (previousData) => previousData,
  });
}
