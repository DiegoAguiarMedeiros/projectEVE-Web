import { Box, Button, FormControl, IconButton, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { Envelopes } from "src/types/Envelopes";
import { FixedExpenses, FixedExpensesPost } from "src/types/FixedExpenses";
import { allPaymentMethod, PaymentMethod } from "src/types/Transactions";
import { useCreateFixedExpenses } from "src/features/settings/api/useCreateFixedExpenses";
import { useUpdateFixedExpenses } from "src/features/settings/api/useUpdateFixedExpenses";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { filterCardsByPaymentMethod } from "src/types/CreditCards";
import { useTranslation } from "react-i18next";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";


type FixedExpenseFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: FixedExpenses;
    envelopes: Envelopes[]
    externalOpen?: boolean;
    onExternalClose?: () => void;
}

export function FixedExpenseForm({ buttonLabel, buttonIcon, data, envelopes, externalOpen, onExternalClose }: FixedExpenseFormProps) {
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

    const [description, setDescription] = useState(data ? data.description : "");
    const [amount, setAmount] = useState(data ? String(data.amount) : "");
    const [paymentDay, setPaymentDay] = useState(data ? String(data.paymentDay) : "");
    const [envelope, setEnvelope] = useState(data ? data.envelopeId : "");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
        data?.paymentMethod ?? "envelope.transaction.payment_method.Cash"
    );
    const [creditCardId, setCreditCardId] = useState<string>(data?.creditCardId ?? "");

    const { data: creditCardsData } = useAllCreditCards();
    const creditCards = creditCardsData?.data ?? [];

    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorAmount, setErrorAmount] = useState<string | null>(null);
    const [errorPaymentDay, setErrorPaymentDay] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setDescription(data ? data.description : "");
            setAmount(data ? String(data.amount) : "");
            setPaymentDay(data ? String(data.paymentDay) : "");
            setEnvelope(data ? data.envelopeId : "");
            setPaymentMethod(data?.paymentMethod ?? "envelope.transaction.payment_method.Cash");
            setCreditCardId(data?.creditCardId ?? "");
            setErrorDescription(null);
            setErrorAmount(null);
            setErrorPaymentDay(null);
            setError(null);
        }
    }, [open, data]);

    const clearForm = () => {
        setDescription("")
        setAmount("")
        setPaymentDay("")
        setEnvelope("")
        setPaymentMethod("envelope.transaction.payment_method.Cash")
        setCreditCardId("")
        setErrorDescription(null)
        setErrorAmount(null)
        setErrorPaymentDay(null)
        setError(null)
    };

    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateFixedExpenses();

    const updateMutation = useUpdateFixedExpenses();

    const submitAction = async (fixedExpense: FixedExpensesPost) => {
        setIsPending(true);
        setError(null);

        const isCardMethod =
            fixedExpense.paymentMethod === "envelope.transaction.payment_method.CreditCard" ||
            fixedExpense.paymentMethod === "envelope.transaction.payment_method.DebitCard";
        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    envelopeId: fixedExpense.envelopeId,
                    description: fixedExpense.description,
                    amount: fixedExpense.amount,
                    paymentDay: fixedExpense.paymentDay,
                    paymentMethod: fixedExpense.paymentMethod,
                    creditCardId: isCardMethod ? fixedExpense.creditCardId : undefined,
                });
            } else {
                await createMutation.mutateAsync({
                    description: fixedExpense.description,
                    amount: fixedExpense.amount,
                    paymentDay: fixedExpense.paymentDay,
                    envelopeId: fixedExpense.envelopeId,
                    paymentMethod: fixedExpense.paymentMethod,
                    creditCardId: isCardMethod ? fixedExpense.creditCardId : undefined,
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
            validateAmount(),
            validatePaymentDay(),
        ].every(Boolean) && !!envelope;

        if (isValid) {
            await submitAction({
                description, amount,
                paymentDay,
                envelopeId: envelope,
                paymentMethod,
                creditCardId: creditCardId || undefined,
            });
        }
    };

    const validateDescription = useCallback(() => {
        if (!description.trim()) {
            setErrorDescription(t('settings.fixed_expense.validation.description_required'));
            return false;
        }
        setErrorDescription(null);
        return true;
    }, [description, t]);

    const validateAmount = useCallback(() => {
        if (!`${amount}`.trim()) {
            setErrorAmount(t('settings.fixed_expense.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(amount))) {
            setErrorAmount(t('settings.fixed_expense.validation.amount_numeric'));
            return false;
        }
        setErrorAmount(null);
        return true;
    }, [amount, t]);

    const validatePaymentDay = useCallback(() => {
        const day = Number(paymentDay);
        if (!`${paymentDay}`.trim()) {
            setErrorPaymentDay(t('settings.fixed_expense.validation.payment_day_required'));
            return false;
        }
        if (Number.isNaN(day) || day < 1 || day > 31) {
            setErrorPaymentDay(t('settings.fixed_expense.validation.payment_day_range'));
            return false;
        }
        setErrorPaymentDay(null);
        return true;
    }, [paymentDay, t]);


    const handleSelectChange = (event: SelectChangeEvent<string>) => {
        setEnvelope(event.target.value);
    };

    const handlePaymentMethodChange = (event: SelectChangeEvent<PaymentMethod>) => {
        const value = event.target.value as PaymentMethod;
        setPaymentMethod(value);
        const matchingCards = filterCardsByPaymentMethod(creditCards, value);
        if (matchingCards.length === 0) {
            setCreditCardId("");
        } else if (!matchingCards.some((c) => c.id === creditCardId)) {
            setCreditCardId(matchingCards[0].id);
        }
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
                    {t('settings.fixed_expense.title')}
                </Typography>
                {error && <p>{error.message}</p>}

                <FormControl fullWidth>
                    <InputLabel id="evenlope-id-select-label">{t('settings.fixed_expense.envelope')}</InputLabel>
                    <Select
                        labelId="evenlope-id-select-label"
                        id="evenlope-id-select"
                        label={t('settings.fixed_expense.envelope')}
                        sx={{ width: "100%", mb: 3 }}
                        name="envelope"
                        value={envelope}
                        onChange={handleSelectChange}
                    >
                        {envelopes.filter((e) => e.name !== 'debts' && e.name !== 'goals').map((env, index) => (
                            <MenuItem key={index} value={env.id}>{t(env.name)}</MenuItem>
                        ))}
                    </Select>
                </FormControl>


                <TextField
                    fullWidth
                    name="description"
                    label={t('settings.fixed_expense.description')}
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
                    label={t('settings.fixed_expense.amount')}
                    value={amount}
                    onChange={setAmount}
                    onBlur={validateAmount}
                    sx={{ mb: 3 }}
                    error={!!errorAmount}
                    helperText={errorAmount ?? ""}
                />

                <TextField
                    fullWidth
                    type="number"
                    name="paymentDay"
                    label={t('settings.fixed_expense.payment_day')}
                    value={paymentDay}
                    onChange={(e) => setPaymentDay(e.target.value)}
                    onBlur={validatePaymentDay}
                    sx={{ mb: 3 }}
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

                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel id="fixed-expense-payment-method-label">{t('envelope.transaction.payment_method_label')}</InputLabel>
                    <Select
                        labelId="fixed-expense-payment-method-label"
                        id="fixed-expense-payment-method-select"
                        label={t('envelope.transaction.payment_method_label')}
                        sx={{ width: "100%" }}
                        name="paymentMethod"
                        value={paymentMethod}
                        onChange={handlePaymentMethodChange}
                    >
                        {allPaymentMethod.map((method, index) => {
                            if (method === "envelope.transaction.payment_method.Reallocation") {
                                return null;
                            }
                            if (
                                method === "envelope.transaction.payment_method.CreditCard" &&
                                filterCardsByPaymentMethod(creditCards, method).length === 0
                            ) {
                                return null;
                            }
                            return (
                                <MenuItem key={index} value={method}>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <span>{t(method)}</span>
                                    </Stack>
                                </MenuItem>
                            );
                        })}
                    </Select>
                </FormControl>

                {(() => {
                    const filteredCards = filterCardsByPaymentMethod(creditCards, paymentMethod);
                    if (filteredCards.length === 0) return null;
                    return (
                        <FormControl fullWidth sx={{ mb: 3 }}>
                            <InputLabel id="fixed-expense-credit-card-label">{t(paymentMethod)}</InputLabel>
                            <Select
                                labelId="fixed-expense-credit-card-label"
                                id="fixed-expense-credit-card-select"
                                label={t(paymentMethod)}
                                sx={{ width: "100%" }}
                                value={creditCardId}
                                onChange={(e) => setCreditCardId(e.target.value)}
                            >
                                {filteredCards.map((card) => (
                                    <MenuItem key={card.id} value={card.id}>
                                        {card.name} ({card.flag})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    );
                })()}

            </Box >
        </TransitionsModal>
    );
}
