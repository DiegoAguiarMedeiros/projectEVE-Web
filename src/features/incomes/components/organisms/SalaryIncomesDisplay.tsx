import { useMediaQuery } from "@mui/material";

import { IncomeTable } from "src/features/incomes/components/organisms/SalaryIncomeTable";
import { IncomeList } from "src/features/incomes/components/organisms/SalaryIncomeList";
import { Pagination } from "src/types/Pagination";
import { Incomes } from "src/types/Incomes";
import { ITable } from "src/shared/hooks/useTable";

type IncomesDisplayProps = {
    incomes: Pagination<Incomes> | undefined;
    table: ITable;
};

export function IncomesDisplay({
    incomes,
    table,
}: IncomesDisplayProps) {
    const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

    if (isMobile) {
        return (
            <IncomeList
                incomes={incomes}
                table={table}
            />
        );
    }

    return (
        <IncomeTable
            incomes={incomes}
            table={table}
        />
    );
}

export { IncomesDisplay as SalaryIncomesDisplay };
