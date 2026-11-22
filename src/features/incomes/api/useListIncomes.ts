import { useQuery } from "@tanstack/react-query";
import { listIncomes } from "src/features/incomes/api/IncomesService";
import { ITable } from "src/shared/hooks/useTable";

export function useListIncomes(table: ITable) {
  return useQuery({
    queryKey: ["incomes", table.page, table.rowsPerPage, table.orderBy, table.order],
    queryFn: () => listIncomes({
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
