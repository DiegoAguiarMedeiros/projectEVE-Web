import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { ReallocationView } from "src/features/envelopes/pages";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { CONFIG } from "src/config-global";
import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";

export default function ReallocationPage() {
    const { month, year } = SelectedMonthYearStore();
    const { data: monthlyEnvelopes, isLoading: isLoadingMonthly } = useListEnvelopesWithAmount(year, month);
    const { data: allEnvelopes, isLoading: isLoadingAll } = useListEnvelopes();
    const envelopeSelected = localStorage.getItem("lastSlideIndex");
    if (isLoadingMonthly || isLoadingAll) {
        return (
            <>
                <title> {`Transferência - ${CONFIG.appName}`}</title>
                <ConfigSkeleton />
            </>
        );
    }

    const monthlyList = monthlyEnvelopes || [];
    const monthlyById = new Map(monthlyList.map((e) => [e.id, e]));
    const mergedEnvelopes = (allEnvelopes && allEnvelopes.length > 0 ? allEnvelopes : monthlyList).map((env) => {
        const monthly = monthlyById.get(env.id);
        return {
            ...env,
            amount: monthly?.amount ?? 0,
            used: monthly?.used ?? 0,
        };
    });
    const selectedIndex = envelopeSelected ? parseInt(envelopeSelected, 10) : null;
    const initialEnvelopeId =
        selectedIndex != null && monthlyList[selectedIndex]
            ? monthlyList[selectedIndex].id
            : null;

    return (
        <>
            <title> {`Transferência - ${CONFIG.appName}`}</title>
            <ReallocationView
                envelopes={mergedEnvelopes}
                envelopeSelected={selectedIndex}
                initialEnvelopeId={initialEnvelopeId}
            />
        </>
    );
}
