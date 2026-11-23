import { useEffect, useState } from "react";
import { Box, Button, useMediaQuery, useTheme } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import Badges from "src/shared/ui/atoms/badge/badge";
import { Envelopes } from "src/types/Envelopes";
import SkeletonLoading from "src/shared/ui/atoms/skeleton/SkeletonLoading";
import { EnvelopeCard } from "src/features/envelopes/components/molecules/EnvelopeCard";
import { EnvelopeForm } from "src/features/envelopes/components/organisms/EnvelopeForm";
import { useDeleteEnvelope } from "src/features/envelopes/api/useDeleteEnvelopes";
import { useTranslation } from "react-i18next";



type EnvelopesProps = {
    readonly envelopes: Envelopes[]
}

export function EnvelopesTable({ envelopes }: EnvelopesProps) {

    const { t } = useTranslation();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));


    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [envelopeActive, setEnvelopeActive] = useState<Envelopes | null>(null);
    const [envelopeAllocation, setEnvelopeAllocation] = useState(0);
    const deleteMutation = useDeleteEnvelope();


    const handleActiveEnvelope = (envelope: Envelopes) => {
        setEnvelopeActive(envelope);
        handleOpen();
    };

    const handleCreateEnvelope = () => {
        setEnvelopeActive(null);
        handleOpen();
    };

    const handleDeleteEnvelope = (envelope: Envelopes) => {
        deleteMutation.mutate(envelope.id);
    };

    useEffect(() => {
        if (envelopes) {
            const totalAllocation = Number.parseFloat(envelopes.reduce((acc, item) => acc + item.percentage, 0).toFixed(2));
            setEnvelopeAllocation(totalAllocation);
        }
    }, [envelopes]);



    return (
        <Box sx={{
            width: "100%",
            flex: 1,
            minHeight: 0,
            overflow: "auto",
            ...(isMobile
                ? {
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.divider}`,
                }
                : {
                    borderTopRightRadius: 0,
                    borderTopLeftRadius: 0,
                    borderBottomRightRadius: Number(theme.shape.borderRadius) * 2,
                    borderBottomLeftRadius: Number(theme.shape.borderRadius) * 2,
                    backgroundColor: theme.palette.background.paper,
                }),
        }}>
            <Box sx={{ display: "flex", alignItems: "center", p: isMobile ? 2 : 4, justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleCreateEnvelope}
                >
                    {t('common.add')}
                </Button>
                <EnvelopeForm data={envelopeActive} buttonLabel={t('common.add')} open={open} handleOpen={handleOpen} handleClose={handleClose} allEnvelopes={envelopes} />
                <Badges envelopeAllocation={envelopeAllocation} />
            </Box>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: isMobile ? 1.5 : 3,
                width: '100%',
                padding: isMobile ? 1.5 : 3,
                paddingTop: 0
            }}>
                {!envelopes ? (
                    <Box sx={{ gridColumn: "1 / -1" }}>
                        <SkeletonLoading count={1} height={200} />
                    </Box>
                ) : envelopes.map((item) => (
                    <EnvelopeCard
                        key={item.id}
                        envelope={item}
                        handleActiveEnvelope={handleActiveEnvelope}
                        onDelete={handleDeleteEnvelope}
                    />
                ))}
            </Box>
        </Box>
    );

}