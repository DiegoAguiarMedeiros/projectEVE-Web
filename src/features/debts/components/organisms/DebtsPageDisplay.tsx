import { useMediaQuery, useTheme } from "@mui/material";
import { DebtPageTable } from "src/features/debts/components/organisms/DebtPageTable";
import { DebtPageList } from "src/features/debts/components/organisms/DebtPageList";
import { Debts } from "src/types/Debts";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { ITable } from "src/shared/hooks/useTable";
import { DebtSummary } from "src/features/debts/api/DebtsService";

type DebtsPageDisplayProps = {
    debts: Pagination<Debts> | undefined;
    debtSummary: DebtSummary | undefined;
    envelopes: Envelopes[];
    table: ITable;
    readOnly?: boolean;
};

export function DebtsPageDisplay({ debts, debtSummary, envelopes, table, readOnly = false }: DebtsPageDisplayProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    if (isMobile) {
        return <DebtPageList debts={debts} debtSummary={debtSummary} table={table} envelopes={envelopes} readOnly={readOnly} />;
    }

    return <DebtPageTable debts={debts} debtSummary={debtSummary} envelopes={envelopes} table={table} readOnly={readOnly} />;
}
