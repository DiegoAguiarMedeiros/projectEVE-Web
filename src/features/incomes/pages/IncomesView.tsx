import { useEffect } from "react";
import { DashboardContent } from "src/layouts/dashboard";
import { IncomesDisplay } from "src/features/incomes/components/organisms/ProcessedIncomesDisplay";
import { ITable } from "src/shared/hooks/useTable";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { ProcessedIncomes } from "src/types/ProcessedIncomes";

// ----------------------------------------------------------------------

type IncomesViewProps = {
  envelopes: Envelopes[]
  processedIncomes: Pagination<ProcessedIncomes> | undefined
  totalProcessedIncomes: number | undefined
  table: ITable
}

export function IncomesView({
  envelopes,
  processedIncomes,
  totalProcessedIncomes,
  table
}: IncomesViewProps) {
  return (
    <DashboardContent>
      <IncomesDisplay
        envelopes={envelopes}
        processedIncomes={processedIncomes}
        totalProcessedIncomes={totalProcessedIncomes}
        table={table}
      />
    </DashboardContent>
  );
}
