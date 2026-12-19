import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { CONFIG } from "src/config-global";
import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { useProcessedIncomes } from "src/features/incomes/api/useProcessedIncomes";
import { useTotalProcessedIncomes } from "src/features/incomes/api/useTotalProcessedIncomes";

import { IncomesView } from "src/features/incomes/pages";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";

// ----------------------------------------------------------------------

export default function Page() {

  const table = useTable();

  const { month, year } = SelectedMonthYearStore();
  const { data: envelopesWithAmount, isLoading: envelopesIsLoading } = useListEnvelopesWithAmount(year, month);
  const { data: allEnvelopes } = useListEnvelopes();
  const envelopes = envelopesWithAmount && envelopesWithAmount.length > 0 ? envelopesWithAmount : allEnvelopes;
  const { data: processedIncomes, isLoading: processedIncomesIsLoading } = useProcessedIncomes(year, month, table);
  const { data: totalProcessedIncomes } = useTotalProcessedIncomes(year, month);

  if (envelopesIsLoading || processedIncomesIsLoading) {
    return (
      <>
        <title> {`Configurações - ${CONFIG.appName}`}</title>

        <ConfigSkeleton />
      </>
    );
  }

  return (
    <>
      <title> {`Incomes - ${CONFIG.appName}`}</title>

      <IncomesView
        envelopes={envelopes || []}
        processedIncomes={processedIncomes}
        totalProcessedIncomes={totalProcessedIncomes?.total}
        table={table}
      />
    </>
  );
}
