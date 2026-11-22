import { useQuery } from "@tanstack/react-query";
import { listCreditCards } from "src/features/settings/api/CreditCardsService";
import { ITable } from "src/shared/hooks/useTable";

export function useListCreditCards(table: ITable) {
  return useQuery({
    queryKey: ["credit-cards", table.page, table.rowsPerPage, table.orderBy, table.order],
    queryFn: () => listCreditCards({
      page: table.page ?? 1,
      pageSize: table.rowsPerPage ?? 10,
      orderBy: table.orderBy ?? "createdAt",
      order: table.order ?? "desc",
    }).then(res => res.data),
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (previousData) => previousData,
  });
}
