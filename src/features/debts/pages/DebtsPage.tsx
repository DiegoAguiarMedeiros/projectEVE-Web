import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { CONFIG } from "src/config-global";
import { useListDebts } from "src/features/debts/api/useListDebts";
import { useDebtSummary } from "src/features/debts/api/useDebtSummary";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { DebtsView } from "src/features/debts/pages";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";

export default function Page() {
    const table = useTable();
    const { month, year } = SelectedMonthYearStore();

    const { data: debts, isLoading: debtsIsLoading } = useListDebts(table);
    const { data: debtSummary } = useDebtSummary(month, year);
    const { data: envelopes, isLoading: envelopesIsLoading } = useListEnvelopesWithAmount(year, month);

    if (debtsIsLoading && envelopesIsLoading) {
        return (
            <>
                <title>{`Debts - ${CONFIG.appName}`}</title>
                <ConfigSkeleton />
            </>
        );
    }

    return (
        <>
            <title>{`Debts - ${CONFIG.appName}`}</title>
            <DebtsView debts={debts} debtSummary={debtSummary} envelopes={envelopes || []} table={table} />
        </>
    );
}
