import { Alert, Box, Button, FormControl, FormControlLabel, FormLabel, IconButton, InputLabel, MenuItem, Radio, RadioGroup, Select, SelectChangeEvent, TextField, Typography } from "@mui/material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { startTransition, useActionState, useCallback, useEffect, useImperativeHandle, useRef, useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { useSnackbar, VariantType } from "notistack";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { ProcessedIncomes, ProcessedIncomesPlayload } from "src/types/ProcessedIncomes";
import { Envelopes } from "src/types/Envelopes";
import { useCreateProcessedIncomes } from "src/features/incomes/api/useCreateProcessedIncomes";
import { useUpdateProcessedIncomes } from "src/features/incomes/api/useUpdateProcessedIncomes";
import { useTranslation } from "react-i18next";


type IncomeFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: ProcessedIncomes;
    envelopes: Envelopes[]
    externalOpen?: boolean;
    onExternalClose?: () => void;
    fixedMonth?: number;
    fixedYear?: number;
}

export function IncomeForm({ buttonLabel, buttonIcon, data, envelopes, externalOpen, onExternalClose, fixedMonth, fixedYear }: IncomeFormProps) {
    const isDayOnly = fixedMonth !== undefined && fixedYear !== undefined;

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        onExternalClose?.();
    };

    useEffect(() => {
        if (externalOpen) setOpen(true);
    }, [externalOpen]);
    const [envelopeId, setEnvelopeId] = useState(data ? data.envelopeId ?? "" : "");
    const [description, setDescription] = useState(data ? data.description : "");
    const [isSplitted, setIsSplitted] = useState(data ? data.isSplitted : true);
    const [totalIncomeProcessed, setTotalIncomeProcessed] = useState(data ? String(data.totalIncomeProcessed) : "");
    const [day, setDay] = useState(data ? String(data.day) : "");
    const [month, setMonth] = useState(data ? String(data.month) : "");
    const [year, setYear] = useState(data ? String(data.year) : "");
    const dateValue = day && month && year ? dayjs(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`) : null;
    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorTotalIncomeProcessed, setErrorTotalIncomeProcessed] = useState<string | null>(null);
    const [errorInstallmentsTotal, setErrorInstallmentsTotal] = useState<string | null>(null);
    const [errorInstallmentsPaid, setErrorInstallmentsPaid] = useState<string | null>(null);
    const [errorPaymentDay, setErrorPaymentDay] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setEnvelopeId(data ? data.envelopeId ?? (envelopes[0]?.id ?? "") : "");
            setDescription(data ? data.description : "");
            setIsSplitted(data ? (data.isPendingAllocation ? true : data.isSplitted) : true);
            setTotalIncomeProcessed(data ? String(data.totalIncomeProcessed) : "");
            setDay(data ? String(data.day) : "");
            setMonth(data ? String(data.month) : "");
            setYear(data ? String(data.year) : "");
            setErrorDescription(null);
            setErrorTotalIncomeProcessed(null);
            setError(null);
        }
    }, [open, data, envelopes]);

    const queryClient = useQueryClient();

    const clearForm = () => {
        setDescription("");
        setTotalIncomeProcessed("");
        setEnvelopeId("");
        setIsSplitted(true);
        setDay("");
        setMonth("");
        setYear("");
        setErrorDescription(null);
        setErrorTotalIncomeProcessed(null);
        setError(null);
    };



    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateProcessedIncomes();

    const updateMutation = useUpdateProcessedIncomes();

    const submitAction = async (processedIncomes: ProcessedIncomesPlayload) => {
        setIsPending(true);
        setError(null);

        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    description: processedIncomes.description,
                    totalIncomeProcessed: processedIncomes.totalIncomeProcessed,
                    envelopeId: !isSplitted ? processedIncomes.envelopeId : undefined,
                    day: processedIncomes.day,
                    month: processedIncomes.month,
                    year: processedIncomes.year,
                    isSplitted: !!isSplitted,
                });
            } else {
                await createMutation.mutateAsync({
                    description: processedIncomes.description,
                    totalIncomeProcessed: processedIncomes.totalIncomeProcessed,
                    envelopeId: !isSplitted ? processedIncomes.envelopeId : undefined,
                    day: processedIncomes.day,
                    month: processedIncomes.month,
                    year: processedIncomes.year,
                    isSplitted: !!isSplitted,
                });
            }

            clearForm();
            handleClose();
        } catch (err: any) {
            setError(err);
        } finally {
            setIsPending(false);
        }
    };

    const handleSubmit = async () => {
        const isValid = [
            validateDescription(),
            validateTotalIncomeProcessed(),
        ].every(Boolean);

        if (isValid) {
            startTransition(async () => {
                submitAction({
                    description,
                    totalIncomeProcessed,
                    envelopeId,
                    day,
                    month: isDayOnly ? String(fixedMonth) : month,
                    year: isDayOnly ? String(fixedYear) : year,
                    isSplitted: !!isSplitted
                });
            });
        }
    };


    const handleChangeDate = (newValue: any) => {
        if (newValue && dayjs(newValue).isValid()) {
            setDay(String(newValue.date()));
            setMonth(String(newValue.month() + 1)); // Mês começa do 0
            setYear(String(newValue.year()));
        } else {
            setDay("");
            setMonth("");
            setYear("");
        }
    };

    const { t } = useTranslation();

    const validateDescription = useCallback(() => {
        if (!description.trim()) {
            setErrorDescription(t('income.validation.description_required'));
            return false;
        }
        setErrorDescription(null);
        return true;
    }, [description, t]);

    const validateTotalIncomeProcessed = useCallback(() => {
        if (!`${totalIncomeProcessed}`.trim()) {
            setErrorTotalIncomeProcessed(t('income.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(totalIncomeProcessed))) {
            setErrorTotalIncomeProcessed(t('income.validation.amount_numeric'));
            return false;
        }
        setErrorTotalIncomeProcessed(null);
        return true;
    }, [totalIncomeProcessed, t]);

    const handleSelectChange = (event: SelectChangeEvent<string>) => {
        setEnvelopeId(event.target.value);
    };


    return (

        <TransitionsModal
            open={open}
            handleClose={handleClose}
            handleOpen={handleOpen}
            openButton={externalOpen !== undefined
                ? <></>
                : !buttonIcon
                ?
                <Button variant="contained" color="primary" onClick={handleOpen}  >{buttonLabel}</Button>
                :
                <Button
                    style={{ display: "flex", gap: "16px", background: "none", border: "none", cursor: "pointer", margin: 0, padding: 0 }}
                    onClick={handleOpen}
                >
                    {buttonIcon}{buttonLabel === 'common.add' ? t('common.add') : buttonLabel === 'common.edit' ? t('common.edit') : buttonLabel}
                </Button>
            }

            okButton={<Button type="submit" variant="contained" color="primary" onClick={handleSubmit} disabled={isPending} loading={isPending}>{data ? t('common.save') : t('common.add')}</Button>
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
                    {t('income.title')}
                </Typography>
                {data?.isPendingAllocation && (
                    <Alert severity="warning" sx={{ width: "100%", mb: 1 }}>
                        {t('income.pending_allocation_hint')}
                    </Alert>
                )}
                {error && <p>{error.message}</p>}
                <TextField
                    fullWidth
                    name="description"
                    label={t('income.table.headers.description')}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={validateDescription}
                    sx={{ mb: 3 }}
                    error={!!errorDescription}
                    helperText={errorDescription ?? ""}
                />
                <CurrencyInput
                    fullWidth
                    name="amount"
                    label={t('income.table.headers.amount')}
                    value={totalIncomeProcessed}
                    onChange={setTotalIncomeProcessed}
                    onBlur={validateTotalIncomeProcessed}
                    sx={{ mb: 3 }}
                    error={!!errorTotalIncomeProcessed}
                    helperText={errorTotalIncomeProcessed ?? ""}
                />
                {isDayOnly ? (
                    <TextField
                        fullWidth
                        type="number"
                        name="paymentDay"
                        label={t('settings.income.payment_day')}
                        value={day}
                        onChange={(e) => setDay(e.target.value)}
                        sx={{ mb: 3 }}
                        slotProps={{
                            input: {
                                inputMode: "numeric",
                                "aria-valuemin": 1,
                                "aria-valuemax": 31,
                            }
                        }}
                    />
                ) : (
                    <>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                sx={{ width: "100%", mb: 3 }}
                                name="date"
                                label={t('envelope.transaction.date')}
                                value={dateValue}
                                onChange={handleChangeDate}
                                format="DD/MM/YYYY"
                            />
                        </LocalizationProvider>
                        <FormControl fullWidth sx={{ border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '8px', p: 2, mb: 3 }}>
                            <FormLabel>{t('income.split')}</FormLabel>
                            <Box sx={{ display: 'flex', width: '100%', gap: '8px', mt: 3 }}>
                                <Button fullWidth variant={!isSplitted ? "outlined" : "contained"} color="primary" onClick={() => { setIsSplitted(true); setEnvelopeId(""); }} >{t('income.yes')}</Button>
                                <Button fullWidth variant={isSplitted ? "outlined" : "contained"} color="primary" onClick={() => { setIsSplitted(false); if (!envelopeId && envelopes[0]) setEnvelopeId(envelopes[0].id); }} >{t('income.no')}</Button>
                            </Box>
                        </FormControl>
                        {!isSplitted && <FormControl fullWidth>
                            <InputLabel id="envelopes-select-label">{t('income.table.headers.envelope')}</InputLabel>
                            <Select
                                labelId="envelopes-select-label"
                                id="envelope-select"
                                label={t('income.table.headers.envelope')}
                                sx={{ width: "100%", mb: 3 }}
                                name="envelope"
                                value={envelopeId}
                                onChange={handleSelectChange}
                            >
                                {envelopes.map((f, index) => (
                                    <MenuItem key={index} value={f.id}>{t(f.name)}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>}
                    </>
                )}

            </Box >
        </TransitionsModal>
    );
}

export { IncomeForm as ProcessedIncomeForm };
