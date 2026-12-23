import { Box, Button, InputAdornment, Slider, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { useEffect, useState } from "react";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { EnvelopeAllocationType, Envelopes } from "src/types/Envelopes";
import { useCreateEnvelopes } from "src/features/envelopes/api/useCreateEnvelopes";
import { useDeleteEnvelope } from "src/features/envelopes/api/useDeleteEnvelopes";
import { useUpdateEnvelopes } from "src/features/envelopes/api/useUpdateEnvelopes";
import SaveIcon from '@mui/icons-material/Save';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useTranslation } from "react-i18next";
import { IncomeStore } from "src/store/useIncomeStore";
import { fCurrency } from "src/utils/format-number";
import EnvelopeAlert from "src/features/envelopes/components/molecules/EnvelopeAlert";



type EnvelopeFormProps = {
    readonly buttonIcon?: React.ReactNode;
    readonly buttonLabel: string;
    readonly data?: Envelopes | null;
    readonly open: boolean
    readonly handleOpen: VoidFunction
    readonly handleClose: VoidFunction
    readonly allEnvelopes?: Envelopes[];
}

export function EnvelopeForm({ buttonLabel, buttonIcon, data, open, handleOpen, handleClose, allEnvelopes }: EnvelopeFormProps) {
    const { t } = useTranslation();

    const [name, setName] = useState('');
    const [errorName, setErrorName] = useState<string | null>(null);
    const [color, setColor] = useState('#4ECDC4');
    const [allocationType, setAllocationType] = useState<EnvelopeAllocationType>('percentage');
    const [percentage, setPercentage] = useState(0);
    const [valueInput, setValueInput] = useState('');
    const [fixedAmountInput, setFixedAmountInput] = useState('');

    const isEditing = Boolean(data?.id);
    const isDebts = data?.name === 'debts';
    const isProtected = data?.name === 'debts' || data?.name === 'goals';
    const isFixedMode = !isDebts && allocationType === 'fixed';

    const income = IncomeStore((state) => state.income);

    const usedByOthers = (allEnvelopes ?? [])
        .filter(e => e.id !== data?.id && e.allocationType !== 'fixed')
        .reduce((s, e) => s + e.percentage, 0);
    const maxPercentage = Math.max(0, 100 - usedByOthers);
    const availablePercentage = Number.parseFloat(maxPercentage.toFixed(2));

    const computedValue = isDebts && data?.fixedAmount != null
        ? data.fixedAmount
        : (percentage / 100) * income;
    const maxValue = Number(((maxPercentage / 100) * income).toFixed(2));
    const isValueAboveMax = !isDebts && !isFixedMode && income > 0 && Number(valueInput || 0) > maxValue;
    const parsedFixedAmount = Number.parseFloat(fixedAmountInput || '0');
    const isFixedInvalid = isFixedMode && (Number.isNaN(parsedFixedAmount) || parsedFixedAmount < 0);

    useEffect(() => {
        if (open) {
            if (data) {
                setName(data.name);
                setColor(data.color || '#4ECDC4');
                const nextType: EnvelopeAllocationType = data.allocationType === 'fixed' ? 'fixed' : 'percentage';
                setAllocationType(nextType);
                setPercentage(data.percentage);
                setValueInput(income > 0 ? ((data.percentage / 100) * income).toFixed(2) : '');
                setFixedAmountInput(data.fixedAmount != null ? Number(data.fixedAmount).toFixed(2) : '');
            } else {
                setName('');
                setColor('#1877F2');
                setAllocationType('percentage');
                setPercentage(0);
                setValueInput('');
                setFixedAmountInput('');
            }
            setErrorName(null);
            setError(null);
        }
    }, [data, open, income]);

    const handleSliderChange = (_: Event, value: number | number[]) => {
        const newPercentage = value as number;
        setPercentage(newPercentage);
        if (income > 0) {
            setValueInput(((newPercentage / 100) * income).toFixed(2));
        }
    };

    const handleValueInputChange = (rawValue: string) => {
        setValueInput(rawValue);
        const parsed = Number.parseFloat(rawValue);
        if (!Number.isNaN(parsed) && income > 0) {
            const newPercentage = Math.min(maxPercentage, Math.max(0, (parsed / income) * 100));
            setPercentage(newPercentage);
        }
    };

    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const createMutation = useCreateEnvelopes();
    const updateMutation = useUpdateEnvelopes();
    const deleteMutation = useDeleteEnvelope();

    const handleSubmit = async () => {
        if (isValueAboveMax || isFixedInvalid) return;

        if (!isEditing) {
            const trimmedName = name.trim();
            if (!trimmedName || trimmedName.length < 2) {
                setErrorName(t('settings.envelope.validation.name_required'));
                return;
            }
            setErrorName(null);
        }

        setIsPending(true);
        setError(null);

        const nextPercentage = isFixedMode ? 0 : percentage;
        const nextFixedAmount = isFixedMode ? Math.max(0, Number.parseFloat(fixedAmountInput || '0') || 0) : null;

        try {
            if (isEditing && data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    name: data.name,
                    color,
                    percentage: nextPercentage,
                    allocationType: isDebts ? 'fixed' : allocationType,
                    fixedAmount: isDebts ? (data.fixedAmount ?? null) : nextFixedAmount,
                });
            } else {
                await createMutation.mutateAsync({
                    name: name.trim(),
                    color,
                    percentage: nextPercentage,
                    allocationType,
                    fixedAmount: nextFixedAmount,
                    order: (allEnvelopes?.length ?? 0) + 1,
                });
            }
            handleClose();
        } catch (err: any) {
            setError(err);
        } finally {
            setIsPending(false);
        }
    };

    const handleDelete = async () => {
        if (!data?.id || isProtected) return;
        setIsPending(true);
        try {
            await deleteMutation.mutateAsync(data.id);
            handleClose();
        } catch (err: any) {
            setError(err);
        } finally {
            setIsPending(false);
        }
    };

    return (

        <TransitionsModal
            open={open}
            handleClose={handleClose}
            handleOpen={handleOpen}
            okButton={
                <Box sx={{ display: 'flex', gap: 1 }}>
                    {isEditing && !isProtected && (
                        <Button
                            type="button"
                            variant="outlined"
                            color="error"
                            onClick={handleDelete}
                            disabled={isPending || deleteMutation.isPending}
                            startIcon={<DeleteOutlineIcon sx={{ fontSize: 20 }} />}
                        >
                            {t('common.delete')}
                        </Button>
                    )}
                    <Button
                        type="submit"
                        variant="outlined"
                        color="primary"
                        onClick={handleSubmit}
                        disabled={isPending || isValueAboveMax || isFixedInvalid || (!isDebts && !isFixedMode && Number.parseFloat((percentage + usedByOthers).toFixed(2)) > 100)}
                        startIcon={<SaveIcon sx={{ fontSize: 20 }} />}
                    >
                        {isEditing ? t('settings.envelope.save') : t('common.add')}
                    </Button>
                </Box>
            }>


            <Box
                gap={1.5}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifySelf="center"
                sx={{ width: "100%" }}
            >

                <Typography variant="h3" noWrap>
                    {isEditing && data ? t(data.name) : t('settings.envelope.title')}
                </Typography>

                {error && <p>{error.message}</p>}

                {!isEditing && (
                    <Box sx={{ width: '100%', px: 2 }}>
                        <TextField
                            fullWidth
                            name="name"
                            label={t('settings.envelope.name')}
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (errorName) setErrorName(null);
                            }}
                            error={!!errorName}
                            helperText={errorName ?? ''}
                        />
                    </Box>
                )}

                <Box sx={{ width: '100%', display: 'flex', px: 2, pb: 4, gap: 4 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Typography variant="subtitle2" sx={{ mb: 2 }}>{t('settings.envelope.color')}</Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                style={{
                                    width: '60px',
                                    height: '40px',
                                    border: '2px solid #ccc',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            />
                        </Box>
                    </Box>

                    <Box sx={{ flex: '1 0 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {!isDebts && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Typography variant="subtitle2">{t('settings.envelope.allocation_mode')}</Typography>
                                <ToggleButtonGroup
                                    exclusive
                                    size="small"
                                    fullWidth
                                    value={allocationType}
                                    onChange={(_, val: EnvelopeAllocationType | null) => {
                                        if (val) setAllocationType(val);
                                    }}
                                >
                                    <ToggleButton value="percentage">
                                        {t('settings.envelope.mode_percentage')}
                                    </ToggleButton>
                                    <ToggleButton value="fixed">
                                        {t('settings.envelope.mode_fixed')}
                                    </ToggleButton>
                                </ToggleButtonGroup>
                            </Box>
                        )}

                        {isDebts ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Typography variant="subtitle2">
                                    {t('settings.envelope.fixed_amount_label')}: {fCurrency(computedValue)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {t('settings.envelope.debts_locked_hint')}
                                </Typography>
                            </Box>
                        ) : isFixedMode ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <CurrencyInput
                                    size="small"
                                    value={fixedAmountInput}
                                    onChange={setFixedAmountInput}
                                    label={t('settings.envelope.fixed_amount_label')}
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                data?.minAmount ?
                                                    <InputAdornment position="end">
                                                        <EnvelopeAlert minAmount={data.minAmount} envelopeValue={Number(fixedAmountInput || 0)} />
                                                    </InputAdornment>
                                                    : null
                                            ),
                                        },
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                    {t('settings.envelope.fixed_amount_hint')}
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="subtitle2">{t('settings.envelope.percentage', { count: Number.parseFloat(percentage.toFixed(2)) })}</Typography>
                                    <Typography variant="caption" color="text.secondary">{availablePercentage}% disponível</Typography>
                                </Box>
                                {income > 0 && (
                                    <CurrencyInput
                                        size="small"
                                        value={valueInput}
                                        onChange={handleValueInputChange}
                                        label={t('settings.envelope.value_input')}
                                        error={isValueAboveMax}
                                        helperText={isValueAboveMax ? t('settings.envelope.max_value_exceeded', { value: fCurrency(maxValue) }) : undefined}
                                        slotProps={{
                                            input: {
                                                endAdornment: (
                                                    data?.minAmount ?
                                                        <InputAdornment position="end">
                                                            <EnvelopeAlert minAmount={data.minAmount} envelopeValue={Number(valueInput)} />
                                                        </InputAdornment>
                                                        : null
                                                ),
                                            },
                                        }}
                                    />
                                )}
                                <Slider
                                    value={percentage}
                                    onChange={handleSliderChange}
                                    min={0}
                                    max={maxPercentage}
                                    step={0.01}
                                    marks={[
                                        { value: 0, label: '0%' },
                                        { value: maxPercentage, label: `${availablePercentage}%` }
                                    ]}
                                    valueLabelDisplay="auto"
                                    valueLabelFormat={(v) => `${Number.parseFloat(v.toFixed(2))}%`}
                                    sx={{
                                        '& .MuiSlider-thumb': {
                                            bgcolor: color,
                                        },
                                        '& .MuiSlider-track': {
                                            bgcolor: color,
                                        },
                                        '& .MuiSlider-rail': {
                                            opacity: 0.3,
                                        }
                                    }}
                                />
                            </>
                        )}
                    </Box>
                </Box>


            </Box >
        </TransitionsModal>
    );
}
