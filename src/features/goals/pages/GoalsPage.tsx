import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { CONFIG } from "src/config-global";
import { useListGoals } from "src/features/goals/api/useListGoals";
import { useHasGoals } from "src/features/goals/api/useHasGoals";
import { GoalsView } from "src/features/goals/pages";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";

export default function Page() {
    const table = useTable();
    const { month, year } = SelectedMonthYearStore();

    const { data: goals, isLoading: goalsIsLoading } = useListGoals(table);
    const { goalsEnvelope, isLoading: envelopesIsLoading } = useHasGoals(year, month);

    if (goalsIsLoading || envelopesIsLoading) {
        return (
            <>
                <title>{`Goals - ${CONFIG.appName}`}</title>
                <ConfigSkeleton />
            </>
        );
    }

    const defaultEnvelope = goalsEnvelope
        ? { ...goalsEnvelope, color: goalsEnvelope.color || "#4ECDC4" }
        : { id: "", name: "goals", color: "#4ECDC4", percentage: 0, amount: 0 };

    return (
        <>
            <title>{`Goals - ${CONFIG.appName}`}</title>
            <GoalsView goals={goals} goalsEnvelope={defaultEnvelope} table={table} />
        </>
    );
}
