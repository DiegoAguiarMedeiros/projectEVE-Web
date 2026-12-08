import { Box, Button, FormControl, FormHelperText, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { Envelopes } from "src/types/Envelopes";
import { useCreateDebts } from "src/features/debts/api/useCreateDebts";
import { useUpdateDebts } from "src/features/debts/api/useUpdateDebts";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { filterCardsByPaymentMethod } from "src/types/CreditCards";
import { allDebtTypes, Debts, DebtsPost, DebtType } from "src/types/Debts";
import { useTranslation } from "react-i18next";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";



type DebtFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: Debts;
    envelopes: Envelopes[];
    externalOpen?: boolean;
    onExternalClose?: () => void;
}

export function DebtForm({ buttonLabel, buttonIcon, data, envelopes, externalOpen, onExternalClose }: DebtFormProps) {
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        clearForm();
        setOpen(false);
        onExternalClose?.();
    };

    useEffect(() => {
        if (externalOpen) setOpen(true);
    }, [externalOpen]);

    const envelopeId = envelopes.find(envelope => envelope.name === "debts")?.id;
    const { data: creditCardsData } = useAllCreditCards();
    const creditCapableCards = useMemo(
        () =>
            filterCardsByPaymentMethod(
                creditCardsData?.data ?? [],
                "envelope.transaction.payment_method.CreditCard"
            ),
        [creditCardsData?.data]
    );
    const hasCreditCard = creditCapableCards.length > 0;

    const [description, setDescription] = useState<string>(data ? data.description : "");
    const [amount, setAmount] = useState<string>(data ? String(data.amount) : "");
    const [installmentsTotal, setInstallmentsTotal] = useState<string>(data ? String(data.installmentsTotal) : "");
    const [installmentsPaid, setInstallmentsPaid] = useState<string>(data ? String(data.installmentsPaid) : "");
    const [paymentDay, setPaymentDay] = useState<string>(data ? String(data.paymentDay) : "");
    const [debtType, setDebtType] = useState<DebtType>(data?.debtType ?? "Loan");
    const [creditCardId, setCreditCardId] = useState<string>(data?.creditCardId ?? "");
    const [startDate, setStartDate] = useState<Dayjs | null>(
        data?.startDate ? dayjs(data.startDate) : dayjs()
    );

    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorAmount, setErrorAmount] = useState<string | null>(null);
    const [errorInstallmentsTotal, setErrorInstallmentsTotal] = useState<string | null>(null);
    const [errorInstallmentsPaid, setErrorInstallmentsPaid] = useState<string | null>(null);
    const [errorPaymentDay, setErrorPaymentDay] = useState<string | null>(null);
    const [errorCreditCard, setErrorCreditCard] = useState<string | null>(null);

    const selectableDebtTypes = useMemo(
        () => allDebtTypes.filter((dt) => dt !== "CreditCard" || hasCreditCard),
        [hasCreditCard]
    );

    useEffect(() => {
        if (open) {
            setDescription(data ? data.description : "");
            setAmount(data ? String(data.amount) : "");
            setInstallmentsTotal(data ? String(data.installmentsTotal) : "");
            setInstallmentsPaid(data ? String(data.installmentsPaid) : "0");
            setPaymentDay(data ? String(data.paymentDay) : "");
            setDebtType(data?.debtType ?? "Loan");
            setCreditCardId(data?.creditCardId ?? "");
            setStartDate(data?.startDate ? dayjs(data.startDate) : dayjs());
            setErrorDescription(null);
            setErrorAmount(null);
            setErrorInstallmentsTotal(null);
            setErrorInstallmentsPaid(null);
            setErrorPaymentDay(null);
            setErrorCreditCard(null);
            setError(null);
        }
    }, [open, data]);

    const clearForm = () => {
        setDescription("");
        setAmount("");
        setInstallmentsTotal("");
        setInstallmentsPaid("0");
        setPaymentDay("");
        setDebtType("Loan");
        setCreditCardId("");
        setStartDate(dayjs());
        setErrorDescription(null);
        setErrorAmount(null);
        setErrorInstallmentsTotal(null);
        setErrorInstallmentsPaid(null);
        setErrorPaymentDay(null);
        setErrorCreditCard(null);
        setError(null);
    };

    const isEditing = Boolean(data);

    const handleDebtTypeChange = (nextType: DebtType) => {
        setDebtType(nextType);
        setErrorCreditCard(null);
        if (nextType !== "CreditCard") {
            setCreditCardId("");
        } else if (!creditCardId && creditCapableCards.length > 0) {
            const first = creditCapableCards[0];
            setCreditCardId(first.id);
            if (isEditing && first.dueDay) setPaymentDay(String(first.dueDay));
        }
    };

    const handleCreditCardChange = (cardId: string) => {
        setCreditCardId(cardId);
        setErrorCreditCard(null);
        const card = creditCapableCards.find((c) => c.id === cardId);
        if (isEditing && card?.dueDay) {
            setPaymentDay(String(card.dueDay));
            setErrorPaymentDay(null);
        }
    };

    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateDebts();

    const updateMutation = useUpdateDebts();

    const submitAction = async (debts: DebtsPost) => {
        setIsPending(true);
        setError(null);

        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    description: debts.description,
                    amount: debts.amount,
                    installmentsTotal: debts.installmentsTotal,
                    installmentsPaid: debts.installmentsPaid,
                    paymentDay: debts.paymentDay ?? data.paymentDay,
                    status: debts.status,
                    debtType: debts.debtType,
                    creditCardId: debts.creditCardId,
                    startDate: debts.startDate,
                });
            } else {
                await createMutation.mutateAsync({
                    envelopeId: debts.envelopeId,
                    description: debts.description,
                    amount: debts.amount,
                    installmentsTotal: debts.installmentsTotal,
                    installmentsPaid: debts.installmentsPaid,
                    status: debts.status,
                    debtType: debts.debtType,
                    creditCardId: debts.creditCardId,
                    startDate: debts.startDate,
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
        const isCreditCardValid =
            debtType !== "CreditCard" ||
            (() => {
                if (!creditCardId) {
                    setErrorCreditCard(t("settings.debt.validation.credit_card_required"));
                    return false;
                }
                setErrorCreditCard(null);
                return true;
            })();

        const isValid = [
            validateDescription(),
            validateAmount(),
            validateInstallmentsTotal(),
            validateInstallmentsPaid(),
            isEditing ? validatePaymentDay() : true,
            isCreditCardValid,
        ].every(Boolean);

        if (isValid) {
            await submitAction({
                envelopeId,
                description,
                amount,
                installmentsTotal,
                installmentsPaid,
                ...(isEditing ? { paymentDay } : {}),
                status: "debt.status.pending",
                debtType,
                creditCardId: debtType === "CreditCard" ? creditCardId : null,
                startDate: (startDate ?? dayjs()).format("YYYY-MM-DD"),
            });
        }
    };

    const validateDescription = useCallback(() => {

        if (!description.trim()) {
            setErrorDescription(t('settings.debt.validation.description_required'));
            return false;
        }
        setErrorDescription(null);
        return true;
    }, [description, t]);

    const validateAmount = useCallback(() => {
        if (!`${amount}`.trim()) {
            setErrorAmount(t('settings.debt.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(amount))) {
            setErrorAmount(t('settings.debt.validation.amount_numeric'));
            return false;
        }
        setErrorAmount(null);
        return true;
    }, [amount, t]);

    const validateInstallmentsTotal = useCallback(() => {
        if (!`${installmentsTotal}`.trim()) {
            setErrorInstallmentsTotal(t('settings.debt.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(installmentsTotal))) {
            setErrorInstallmentsTotal(t('settings.debt.validation.amount_numeric'));
            return false;
        }
        setErrorInstallmentsTotal(null);
        return true;
    }, [installmentsTotal, t]);

    const validateInstallmentsPaid = useCallback(() => {
        if (!`${installmentsPaid}`.trim()) {
            setErrorInstallmentsPaid(t('settings.debt.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(installmentsPaid))) {
            setErrorInstallmentsPaid(t('settings.debt.validation.amount_numeric'));
            return false;
        }
        setErrorInstallmentsPaid(null);
        return true;
    }, [installmentsPaid, t]);

    const validatePaymentDay = useCallback(() => {
        const day = Number(paymentDay);
        if (!`${paymentDay}`.trim()) {
            setErrorPaymentDay(t('settings.debt.validation.payment_day_required'));
            return false;
        }
        if (Number.isNaN(day) || day < 1 || day > 31) {
            setErrorPaymentDay(t('settings.debt.validation.payment_day_range'));
            return false;
        }
        setErrorPaymentDay(null);
        return true;
    }, [paymentDay, t]);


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
                    {t('settings.debt.title')}
                </Typography>
                {error && <p>{error.message}</p>}
                <TextField
                    fullWidth
                    name="description"
                    label={t('settings.debt.description')}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={validateDescription}
                    error={!!errorDescription}
                    helperText={errorDescription ?? ""}
                />

                <Stack direction="row" spacing={1.5} sx={{ width: "100%" }}>
                    <FormControl fullWidth>
                        <InputLabel id="debt-type-label">{t("settings.debt.debt_type")}</InputLabel>
                        <Select
                            labelId="debt-type-label"
                            label={t("settings.debt.debt_type")}
                            value={debtType}
                            onChange={(e) => handleDebtTypeChange(e.target.value as DebtType)}
                        >
                            {selectableDebtTypes.map((dt) => (
                                <MenuItem key={dt} value={dt}>
                                    {t(`settings.debt.debt_types.${dt}`)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {hasCreditCard && debtType === "CreditCard" && (
                        <FormControl fullWidth error={!!errorCreditCard}>
                            <InputLabel id="debt-credit-card-label">
                                {t("settings.debt.credit_card")}
                            </InputLabel>
                            <Select
                                labelId="debt-credit-card-label"
                                label={t("settings.debt.credit_card")}
                                value={creditCardId}
                                onChange={(e) => handleCreditCardChange(e.target.value)}
                            >
                                {creditCapableCards.map((card) => (
                                    <MenuItem key={card.id} value={card.id}>
                                        {card.name} ({card.flag})
                                    </MenuItem>
                                ))}
                            </Select>
                            {errorCreditCard && <FormHelperText>{errorCreditCard}</FormHelperText>}
                        </FormControl>
                    )}
                </Stack>

                <Stack direction="row" spacing={1.5} sx={{ width: "100%" }}>
                    <CurrencyInput
                        fullWidth
                        name="amount"
                        label={t('settings.debt.amount')}
                        value={amount}
                        onChange={setAmount}
                        onBlur={validateAmount}
                        error={!!errorAmount}
                        helperText={errorAmount ?? ""}
                    />
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label={t("settings.debt.start_date")}
                            value={startDate}
                            onChange={(newVal) => setStartDate(newVal)}
                            format="DD/MM/YYYY"
                            slotProps={{ textField: { fullWidth: true } }}
                        />
                    </LocalizationProvider>
                </Stack>

                <Stack direction="row" spacing={1.5} sx={{ width: "100%" }}>
                    <TextField
                        fullWidth
                        type="number"
                        name="installmentsPaid"
                        label={t('settings.debt.installments_paid')}
                        value={installmentsPaid}
                        onChange={(e) => setInstallmentsPaid(e.target.value)}
                        onBlur={validateInstallmentsPaid}
                        error={!!errorInstallmentsPaid}
                        helperText={errorInstallmentsPaid ?? ""}
                        slotProps={{
                            input: {
                                inputMode: "numeric",
                            }
                        }}
                    />
                    <TextField
                        fullWidth
                        type="number"
                        name="installmentsTotal"
                        label={t('settings.debt.installments_total')}
                        value={installmentsTotal}
                        onChange={(e) => setInstallmentsTotal(e.target.value)}
                        onBlur={validateInstallmentsTotal}
                        error={!!errorInstallmentsTotal}
                        helperText={errorInstallmentsTotal ?? ""}
                        slotProps={{
                            input: {
                                inputMode: "numeric",
                            }
                        }}
                    />
                </Stack>

                {isEditing && (
                    <TextField
                        fullWidth
                        type="number"
                        name="paymentDay"
                        label={t('settings.debt.payment_day')}
                        value={paymentDay}
                        onChange={(e) => setPaymentDay(e.target.value)}
                        onBlur={validatePaymentDay}
                        error={!!errorPaymentDay}
                        helperText={errorPaymentDay ?? ""}
                        slotProps={{
                            input: {
                                inputMode: "numeric",
                                "aria-valuemin": 1,
                                "aria-valuemax": 31,
                            }
                        }}
                    />
                )}
            </Box >
        </TransitionsModal>
    );
}
