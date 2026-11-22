import { useMediaQuery } from "@mui/material";

import { GoalsTable } from "src/features/goals/components/organisms/GoalsSettingTable";
import { GoalList } from "src/features/goals/components/organisms/GoalSettingList";
import { Pagination } from "src/types/Pagination";
import { Goals } from "src/types/Goals";
import { Envelopes } from "src/types/Envelopes";
import { ITable } from "src/shared/hooks/useTable";

type GoalsDisplayProps = {
    goals: Pagination<Goals> | undefined;
    table: ITable;
    envelope?: Envelopes;
};

export function GoalsDisplay({
    goals,
    table,
    envelope,
}: GoalsDisplayProps) {
    const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

    if (isMobile) {
        return (
            <GoalList
                goals={goals}
                table={table}
                envelope={envelope}
            />
        );
    }

    return (
        <GoalsTable
            goals={goals}
            envelope={envelope}
            table={table}
        />
    );
}

export { GoalsDisplay as GoalsSettingDisplay };
