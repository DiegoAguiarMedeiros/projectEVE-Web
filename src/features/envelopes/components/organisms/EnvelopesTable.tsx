import { useEffect, useState } from "react";
import { Box, Button, Toolbar, useMediaQuery, useTheme } from "@mui/material";
import Badges from "src/shared/ui/atoms/badge/badge";
import AddButton from "src/shared/ui/atoms/addButton/addButton";
import { Envelopes } from "src/types/Envelopes";
import SkeletonLoading from "src/shared/ui/atoms/skeleton/SkeletonLoading";
import { EnvelopeCard } from "src/features/envelopes/components/molecules/EnvelopeCard";
import { EnvelopeForm } from "src/features/envelopes/components/organisms/EnvelopeForm";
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


    const handleActiveEnvelope = (envelope: Envelopes) => {
        setEnvelopeActive(envelope);
        handleOpen();
    };

    const handleCreateEnvelope = () => {
        setEnvelopeActive(null);
        handleOpen();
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
            {isMobile ? (
                <Box sx={{ display: "flex", alignItems: "center", p: 2, justifyContent: "flex-end", gap: 2 }}>
                    <Badges envelopeAllocation={envelopeAllocation} />
                </Box>
            ) : (
                <Toolbar
                    sx={{
                        height: 96,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: (tTheme) => tTheme.spacing(0, 3, 0, 3),
                    }}
                >
                    <Badges envelopeAllocation={envelopeAllocation} />
                    <Button variant="contained" color="primary" onClick={handleCreateEnvelope}>
                        {t('common.add')}
                    </Button>
                </Toolbar>
            )}
            <EnvelopeForm data={envelopeActive} buttonLabel={t('common.add')} open={open} handleOpen={handleOpen} handleClose={handleClose} allEnvelopes={envelopes} />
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
                    />
                ))}
            </Box>
            {isMobile && <AddButton onClick={handleCreateEnvelope} />}
        </Box>
    );

}