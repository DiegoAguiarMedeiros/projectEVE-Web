import { useMediaQuery } from "@mui/material";

import { DebtTable } from "src/features/debts/components/organisms/DebtSettingTable";
import { DebtList } from "src/features/debts/components/organisms/DebtSettingList";
import { Pagination } from "src/types/Pagination";
import { Envelopes } from "src/types/Envelopes";
import { Debts } from "src/types/Debts";
import { ITable } from "src/shared/hooks/useTable";

type DebtsDisplayProps = {
    debts: Pagination<Debts> | undefined;
    table: ITable;
    envelopes: Envelopes[];
};

export function DebtsDisplay({
    debts,
    table,
    envelopes,
}: DebtsDisplayProps) {
    const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

    if (isMobile) {
        return (
            <DebtList
                debts={debts}
                table={table}
                envelopes={envelopes}
            />
        );
    }

    return (
        <DebtTable
            debts={debts}
            envelopes={envelopes}
            table={table}
        />
    );
}

export { DebtsDisplay as DebtsSettingDisplay };
