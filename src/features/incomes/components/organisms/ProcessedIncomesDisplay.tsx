import { useMediaQuery } from "@mui/material";

import { IncomeTable } from "src/features/incomes/components/organisms/ProcessedIncomeTable";
import { IncomeList } from "src/features/incomes/components/organisms/ProcessedIncomeList";
import { Pagination } from "src/types/Pagination";
import { Envelopes } from "src/types/Envelopes";
import { ProcessedIncomes } from "src/types/ProcessedIncomes";
import { ITable } from "src/shared/hooks/useTable";

type IncomesDisplayProps = {
    processedIncomes: Pagination<ProcessedIncomes> | undefined;
    totalProcessedIncomes: number | undefined;
    table: ITable;
    envelopes: Envelopes[];
};

export function IncomesDisplay({
    processedIncomes,
    totalProcessedIncomes,
    table,
    envelopes,
}: IncomesDisplayProps) {
    const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

    if (isMobile) {
        return (
            <IncomeList
                processedIncomes={processedIncomes}
                totalProcessedIncomes={totalProcessedIncomes}
                table={table}
                envelopes={envelopes}
            />
        );
    }

    return (
        <IncomeTable
            processedIncomes={processedIncomes}
            totalProcessedIncomes={totalProcessedIncomes}
            table={table}
            envelopes={envelopes}
        />
    );
}

export { IncomesDisplay as ProcessedIncomesDisplay };
