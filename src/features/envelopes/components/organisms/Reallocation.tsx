import { CardProps, Box, Button, Card, Stack, Typography, IconButton } from "@mui/material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useTransferBalance } from "src/features/envelopes/api/useTransferBalance";
import { DashboardContent } from "src/layouts/dashboard";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { RealEnvelopesCard } from "src/features/envelopes/components/molecules/RealEnvelopeCard";
import { Envelopes } from "src/types/Envelopes";
import { usePaths } from "src/hooks/usePaths";

type ReallocationProps = {
    envelopes: Envelopes[];
    envelopeSelected: number | null;
    initialEnvelopeId?: string | null;
};

export function Reallocation({ envelopes, envelopeSelected, initialEnvelopeId }: ReallocationProps) {
    const { t } = useTranslation();
    const paths = usePaths();
    const navigate = useNavigate();

    const { month, year } = SelectedMonthYearStore();
    const transferMutation = useTransferBalance();

    // Only envelopes with balance > 0 can be selected as source
    const sourceEnvelopes = envelopes.filter((e) => Number(e.amount ?? 0) > 0);

    // Initialize source index based on initialEnvelopeId or prop, defaulting to 0
    const [sourceIndex, setSourceIndex] = useState(() => {
        if (initialEnvelopeId) {
            const idx = sourceEnvelopes.findIndex((e) => e.id === initialEnvelopeId);
            if (idx >= 0) return idx;
        }
        if (envelopeSelected != null && sourceEnvelopes[envelopeSelected]) {
            return envelopeSelected;
        }
        return 0;
    });

    const [destinationIndex, setDestinationIndex] = useState(0);
    const [amount, setAmount] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    const safeSourceIndex =
        sourceEnvelopes.length > 0
            ? Math.min(Math.max(0, sourceIndex), sourceEnvelopes.length - 1)
            : 0;
    const sourceEnvelope = sourceEnvelopes[safeSourceIndex];

    // Destination can be ANY envelope (including empty ones), except the selected source
    const destinationEnvelopes = envelopes.filter(
        (e) => e.id !== sourceEnvelope?.id
    );

    // Update destination index if out of bounds (e.g. when list shrinks)
    useEffect(() => {
        if (destinationIndex >= destinationEnvelopes.length && destinationEnvelopes.length > 0) {
            setDestinationIndex(0);
        } else if (destinationEnvelopes.length === 0) {
            setDestinationIndex(0);
        }
    }, [destinationEnvelopes.length, destinationIndex]);

    const destinationEnvelope = destinationEnvelopes[destinationIndex];

    const handleTransferSubmit = () => {
        if (!sourceEnvelope) {
            setError("Selecione um envelope de origem");
            return;
        }
        if (!destinationEnvelope) {
            setError(t("envelope.validation.select_target"));
            return;
        }

        const numAmount = Number(amount);
        if (!amount || numAmount <= 0) {
            setError("O valor deve ser maior que zero");
            return;
        }

        if (sourceEnvelope && numAmount > (sourceEnvelope.amount || 0)) {
            setError(t("envelope.validation.insufficient_funds"));
            return;
        }

        transferMutation.mutate(
            {
                fromEnvelopeId: sourceEnvelope.id,
                toEnvelopeId: destinationEnvelope.id,
                amount: numAmount,
                year,
                month,
            },
            {
                onSuccess: () => {
                    navigate(paths.envelopes);
                },
            }
        );
    };

    const isTransferValid =
        sourceEnvelope &&
        destinationEnvelope &&
        Number(amount) > 0 &&
        (!sourceEnvelope || Number(amount) <= (sourceEnvelope.amount || 0));

    // Carousel Handlers
    const handlePrevSource = () => {
        if (sourceEnvelopes.length <= 1) return;
        setSourceIndex((prev) => {
            const current = Math.min(Math.max(0, prev), sourceEnvelopes.length - 1);
            return current === 0 ? sourceEnvelopes.length - 1 : current - 1;
        });
    };

    const handleNextSource = () => {
        if (sourceEnvelopes.length <= 1) return;
        setSourceIndex((prev) => {
            const current = Math.min(Math.max(0, prev), sourceEnvelopes.length - 1);
            return current === sourceEnvelopes.length - 1 ? 0 : current + 1;
        });
    };

    const handlePrevDest = () => {
        if (destinationEnvelopes.length === 0) return;
        setDestinationIndex((prev) => (prev === 0 ? destinationEnvelopes.length - 1 : prev - 1));
    };

    const handleNextDest = () => {
        if (destinationEnvelopes.length === 0) return;
        setDestinationIndex((prev) => (prev === destinationEnvelopes.length - 1 ? 0 : prev + 1));
    };

    return (
        <DashboardContent>

            <Box sx={{
                flexGrow: 1,
                display: 'flex',
                pb: 1
            }}>
                <Card sx={{
                    p: { xs: 3, md: 5 },
                    width: 1,
                    height: 1, // Make card full height
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center', // Center content vertically
                    gap: 3
                }}>
                    <Stack spacing={4} sx={{ width: "100%", alignItems: "center", maxWidth: 800 }}> {/* Limit content width inside full card */}
                        {/* Transfer Cards Layout */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 2,
                                width: "100%",
                                flexDirection: { xs: "column", sm: "row" },
                            }}
                        >
                            {/* Source Envelope Selector */}
                            <Box sx={{ flex: 1, width: "100%", maxWidth: 350 }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ mb: 1, display: "block", textAlign: "center" }}
                                >
                                    {t("envelope.transfer.from")}
                                </Typography>

                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                    <IconButton onClick={handlePrevSource} disabled={sourceEnvelopes.length <= 1}>
                                        <Iconify icon="eva:arrow-ios-back-fill" />
                                    </IconButton>

                                    {sourceEnvelope ? (
                                        <Box sx={{
                                            width: 350, // Fixed width
                                            display: 'flex',
                                            justifyContent: 'center'
                                        }}>
                                            <RealEnvelopesCard envelope={sourceEnvelope} activeCard={false} />
                                        </Box>
                                    ) : (
                                        <Box sx={{ height: 140, width: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed grey', borderRadius: 2 }}>
                                            <Typography variant="body2" color="text.secondary">Sem envelopes</Typography>
                                        </Box>
                                    )}

                                    <IconButton onClick={handleNextSource} disabled={sourceEnvelopes.length <= 1}>
                                        <Iconify icon="eva:arrow-ios-forward-fill" />
                                    </IconButton>
                                </Box>
                            </Box>

                            {/* Arrow Icon */}
                            <Iconify
                                icon="solar:arrow-right-username-bold-duotone"
                                width={32}
                                sx={{
                                    color: "text.disabled",
                                    transform: { xs: "rotate(90deg)", sm: "none" },
                                }}
                            />

                            {/* Destination Envelope Selector */}
                            <Box sx={{ flex: 1, width: "100%", maxWidth: 350 }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ mb: 1, display: "block", textAlign: "center" }}
                                >
                                    {t("envelope.transfer.to")}
                                </Typography>

                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                    <IconButton onClick={handlePrevDest} disabled={destinationEnvelopes.length === 0}>
                                        <Iconify icon="eva:arrow-ios-back-fill" />
                                    </IconButton>

                                    {destinationEnvelope ? (
                                        <Box sx={{
                                            width: 350, // Fixed width
                                            display: 'flex',
                                            justifyContent: 'center'
                                        }}>
                                            <RealEnvelopesCard envelope={destinationEnvelope} activeCard={false} />
                                        </Box>
                                    ) : (
                                        <Box sx={{ height: 140, width: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed grey', borderRadius: 2 }}>
                                            <Typography variant="body2" color="text.secondary">Selecione o envelope</Typography>
                                        </Box>
                                    )}

                                    <IconButton onClick={handleNextDest} disabled={destinationEnvelopes.length === 0}>
                                        <Iconify icon="eva:arrow-ios-forward-fill" />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>

                        <CurrencyInput
                            fullWidth
                            label={t("envelope.transfer.amount_label")}
                            value={amount}
                            onChange={(rawValue) => {
                                setAmount(rawValue);
                                setError(null);
                            }}
                            error={
                                !!error ||
                                !!(sourceEnvelope &&
                                    Number(amount) > (sourceEnvelope.amount || 0))
                            }
                            helperText={
                                error ||
                                (sourceEnvelope &&
                                    Number(amount) > (sourceEnvelope.amount || 0)
                                    ? t("envelope.validation.insufficient_funds")
                                    : "")
                            }
                            sx={{ maxWidth: 400 }}
                        />

                        <Stack direction="row" spacing={2} sx={{ width: '100%', maxWidth: 400 }}>
                            <Button
                                fullWidth
                                size="large"
                                color="inherit"
                                variant="outlined"
                                onClick={() => navigate(paths.envelopes)}
                            >
                                {t("common.back")}
                            </Button>

                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                onClick={handleTransferSubmit}
                                loading={transferMutation.isPending}
                                disabled={!isTransferValid}
                            >
                                {t("common.transfer")}
                            </Button>
                        </Stack>
                    </Stack>
                </Card>
            </Box>
        </DashboardContent>
    );
}