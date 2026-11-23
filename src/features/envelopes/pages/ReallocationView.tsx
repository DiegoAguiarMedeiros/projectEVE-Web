import { Envelopes } from "src/types/Envelopes";
import { Reallocation } from "src/features/envelopes/components/organisms/Reallocation";

// ----------------------------------------------------------------------

type ReallocationViewProps = {
    envelopes: Envelopes[];
    envelopeSelected: number | null;
    initialEnvelopeId?: string | null;
};

export function ReallocationView({ envelopes, envelopeSelected, initialEnvelopeId }: ReallocationViewProps) {

    return (
        <Reallocation envelopes={envelopes} envelopeSelected={envelopeSelected} initialEnvelopeId={initialEnvelopeId} />
    );
}
