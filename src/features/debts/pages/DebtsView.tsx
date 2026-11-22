import { DashboardContent } from "src/layouts/dashboard";
import { DebtsPageDisplay } from "src/features/debts/components/organisms/DebtsPageDisplay";
import { ITable } from "src/shared/hooks/useTable";
import { Debts } from "src/types/Debts";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { DebtSummary } from "src/features/debts/api/DebtsService";

type DebtsViewProps = {
    debts: Pagination<Debts> | undefined;
    debtSummary: DebtSummary | undefined;
    envelopes: Envelopes[];
    table: ITable;
};

export function DebtsView({ debts, debtSummary, envelopes, table }: DebtsViewProps) {
    return (
        <DashboardContent>
            <DebtsPageDisplay debts={debts} debtSummary={debtSummary} envelopes={envelopes} table={table} />
        </DashboardContent>
    );
}
