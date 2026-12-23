import React from 'react';
import { Box, Card, Chip, Typography } from '@mui/material';
import { alpha } from "@mui/material/styles";
import { Envelopes } from 'src/types/Envelopes';
import { useTranslation } from "react-i18next";
import { IncomeStore } from "src/store/useIncomeStore";
import { fCurrency } from "src/utils/format-number";
import EnvelopeAlert from './EnvelopeAlert';

interface EnvelopeCardProps {
    envelope: Envelopes;
    handleActiveEnvelope: (envelope: Envelopes) => void;
}

export const EnvelopeCard: React.FC<EnvelopeCardProps> = ({ envelope, handleActiveEnvelope }) => {
    const { t } = useTranslation();
    const softenedColor = alpha(envelope.color, 0.7);
    const income = IncomeStore((state) => state.income);
    const isFixed = envelope.allocationType === 'fixed' || envelope.name === 'debts';
    const envelopeValue = isFixed
        ? (envelope.fixedAmount ?? (envelope.percentage / 100) * income)
        : (envelope.percentage / 100) * income;
    return (<Card
        key={envelope.id}
        sx={{
            backgroundColor: (theme) => theme.palette.background.neutral,
            borderTop: 4,
            borderColor: softenedColor,
            p: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            cursor: 'pointer',
            position: 'relative',
            '&:hover .actions': {
                opacity: 1
            }
        }}
        onClick={() => handleActiveEnvelope(envelope)}
    >
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>

            <Typography variant="h6" fontWeight="bold">
                {t(envelope.name)}
            </Typography>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                }}
            >
                {isFixed && (
                    <Chip
                        size="small"
                        label={t('settings.envelope.fixed_badge')}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                    />
                )}
                {envelope.minAmount && <EnvelopeAlert minAmount={envelope.minAmount} envelopeValue={envelopeValue} />}
            </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box
                sx={{
                    flex: 1,
                    height: 18,
                    bgcolor: `${envelope.color}20`,
                    borderRadius: 1,
                    overflow: 'hidden',
                    position: 'relative'
                }}
            >
                <Box
                    sx={{
                        height: '100%',
                        width: isFixed ? '100%' : `${envelope.percentage}%`,
                        bgcolor: softenedColor,
                        borderRadius: 1,
                        transition: 'width 0.5s ease-out'
                    }}
                />
                <Typography
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'text.primary',
                        textShadow: '0 0 2px rgba(255,255,255,0.8)',
                        width: '100%',
                        textAlign: 'center'
                    }}
                >
                    {isFixed ? fCurrency(envelopeValue) : `${Number.parseFloat(envelope.percentage.toFixed(2))}%`}
                </Typography>
            </Box>
        </Box>
    </Card>
    );
}