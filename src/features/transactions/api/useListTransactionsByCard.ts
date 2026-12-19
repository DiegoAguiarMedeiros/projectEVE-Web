import { useQuery } from "@tanstack/react-query";
import { listTransactionsByCard } from "src/features/transactions/api/TransactionsService";
import { ITable } from "src/shared/hooks/useTable";

export function useListTransactionsByCard(
  cardId: string,
  year: number,
  month: number,
  table: ITable,
  type?: string
) {
  return useQuery({
    queryKey: [
      "transactions",
      "by-card",
      cardId,
      table.page,
      table.rowsPerPage,
      table.orderBy,
      table.order,
      year,
      month,
      type,
    ],
    queryFn: () =>
      listTransactionsByCard(cardId, year, month, {
        page: table.page ?? 0,
        pageSize: table.rowsPerPage ?? 10,
        orderBy: table.orderBy ?? "date",
        order: table.order ?? "desc",
        type,
      }).then((res) => res.data),
    enabled: !!cardId,
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (previousData) => previousData,
  });
}
