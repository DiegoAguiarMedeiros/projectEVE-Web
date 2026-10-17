import { DashboardContent } from "src/layouts/dashboard";
import { DebtsPageDisplay } from "src/sections/debts/DebtsPageDisplay";
import { ITable } from "src/sections/shared/useTable";
import { Debts } from "src/types/Debts";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { DebtSummary } from "src/api/services/debts/DebtsService";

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
