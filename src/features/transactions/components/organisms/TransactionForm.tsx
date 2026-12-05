import {
    Box,
    Button,
    Divider,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    SelectChangeEvent,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { Add, DeleteOutline } from "@mui/icons-material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { useCallback, useEffect, useMemo, useState } from "react";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useCreateTransactions } from "src/features/transactions/api/useCreateTransactions";
import { useUpdateTransactions } from "src/features/transactions/api/useUpdateTransactions";
import {
    Transactions,
    PaymentMethod,
    TransactionsStatus,
    allPaymentMethod,
} from "src/types/Transactions";
import { Envelopes } from "src/types/Envelopes";

import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { fCurrency } from "src/utils/format-number";
import { useTranslation } from "react-i18next";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";

type EntryDraft = {
    id?: string;
    amount: string;
    date: Dayjs | null;
    note: string;
    status: TransactionsStatus;
};

type TransactionFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: Transactions;
    envelopeId: string;
    allEnvelopes?: Envelopes[];
    externalOpen?: boolean;
    onExternalClose?: () => void;
};

const createEmptyEntry = (status: TransactionsStatus = "transaction.status.pending"): EntryDraft => ({
    amount: "",
    date: dayjs(),
    note: "",
    status,
});

export function TransactionForm({
    buttonLabel,
    buttonIcon,
    data,
    envelopeId,
    allEnvelopes = [],
    externalOpen,
    onExternalClose,
}: TransactionFormProps) {
    const { month, year } = SelectedMonthYearStore();
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);

    const buildInitialEntries = useCallback((tx?: Transactions): EntryDraft[] => {
        if (!tx) return [createEmptyEntry()];
        if (tx.entries && tx.entries.length > 0) {
            return tx.entries.map((entry) => ({
                id: entry.id,
                amount: String(entry.amount ?? ""),
                date: entry.date ? dayjs(entry.date) : dayjs(),
                note: entry.note ?? "",
                status: entry.status ?? tx.status ?? "transaction.status.pending",
            }));
        }
        return [
            {
                amount: String(tx.amount ?? ""),
                date: tx.date ? dayjs(tx.date) : dayjs(),
                note: "",
                status: tx.status ?? "transaction.status.pending",
            },
        ];
    }, []);

    const [description, setDescription] = useState(data ? data.description : "");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
        data ? data.paymentMethod : "envelope.transaction.payment_method.DebitCard"
    );
    const [creditCardId, setCreditCardId] = useState<string>(data?.creditCardId ?? "");
    const [entries, setEntries] = useState<EntryDraft[]>(() => buildInitialEntries(data));

    const { data: creditCardsData } = useAllCreditCards();
    const creditCards = creditCardsData?.data ?? [];

    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorEntries, setErrorEntries] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateTransactions();
    const updateMutation = useUpdateTransactions();

    const clearTransactionForm = useCallback(() => {
        setDescription("");
        setCreditCardId("");
        setPaymentMethod("envelope.transaction.payment_method.DebitCard");
        setEntries([createEmptyEntry()]);
        setError(null);
        setErrorDescription(null);
        setErrorEntries(null);
    }, []);

    const handleClose = () => {
        clearTransactionForm();
        setOpen(false);
        onExternalClose?.();
    };

    useEffect(() => {
        if (externalOpen) setOpen(true);
    }, [externalOpen]);

    useEffect(() => {
        if (open) {
            setDescription(data ? data.description : "");
            setPaymentMethod(
                data ? data.paymentMethod : "envelope.transaction.payment_method.DebitCard"
            );
            setCreditCardId(data?.creditCardId ?? "");
            setEntries(buildInitialEntries(data));
            setError(null);
            setErrorDescription(null);
            setErrorEntries(null);
        }
    }, [open, data, buildInitialEntries]);

    const totalAmount = useMemo(
        () =>
            entries.reduce((sum, item) => {
                const val = Number(item.amount);
                return sum + (Number.isNaN(val) ? 0 : val);
            }, 0),
        [entries]
    );

    const validateDescription = useCallback(() => {
        if (!description.trim()) {
            setErrorDescription(t("envelope.validation.description_required"));
            return false;
        }
        setErrorDescription(null);
        return true;
    }, [description, t]);

    const validateEntries = useCallback(() => {
        if (entries.length === 0) {
            setErrorEntries(t("envelope.validation.amount_required"));
            return false;
        }
        for (const entry of entries) {
            const num = Number(entry.amount);
            if (!entry.amount.trim() || Number.isNaN(num) || num <= 0) {
                setErrorEntries(t("envelope.validation.amount_required"));
                return false;
            }
        }
        setErrorEntries(null);
        return true;
    }, [entries, t]);

    const handleAddEntryRow = () => {
        setEntries((prev) => [...prev, createEmptyEntry()]);
    };

    const handleRemoveEntryRow = (index: number) => {
        setEntries((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
    };

    const handleEntryChange = <K extends keyof EntryDraft>(
        index: number,
        field: K,
        value: EntryDraft[K]
    ) => {
        setEntries((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        );
    };

    const handleSelectChange = (event: SelectChangeEvent<PaymentMethod>) => {
        const value = event.target.value as PaymentMethod;
        setPaymentMethod(value);
        if (value !== "envelope.transaction.payment_method.CreditCard") {
            setCreditCardId("");
        }
    };

    const handleTransactionSubmit = async () => {
        const isDescValid = validateDescription();
        const areEntriesValid = validateEntries();
        if (!isDescValid || !areEntriesValid) return;

        setIsPending(true);
        setError(null);

        const isCreditCard =
            paymentMethod === "envelope.transaction.payment_method.CreditCard";
        const formattedEntries = entries.map((entry) => ({
            id: entry.id,
            amount: Number(entry.amount),
            date: (entry.date ?? dayjs()).format("YYYY-MM-DD"),
            note: entry.note.trim() || undefined,
            status: entry.status,
        }));

        const latestEntryDate = entries.reduce<Dayjs>(
            (latest, current) => {
                const d = current.date ?? dayjs();
                return d.isAfter(latest) ? d : latest;
            },
            entries[0]?.date ?? dayjs()
        );

        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    description: description.trim(),
                    amount: String(totalAmount),
                    status: data.status,
                    envelopeId,
                    paymentMethod,
                    creditCardId: isCreditCard ? creditCardId || undefined : undefined,
                    date: latestEntryDate,
                    referenceYear: data.referenceYear ?? year,
                    referenceMonth: data.referenceMonth ?? month,
                    type: data.type ?? "Debit",
                    entries: formattedEntries,
                });
            } else {
                await createMutation.mutateAsync({
                    description: description.trim(),
                    amount: String(totalAmount),
                    status: "transaction.status.pending",
                    envelopeId,
                    paymentMethod,
                    creditCardId: isCreditCard ? creditCardId || undefined : undefined,
                    date: latestEntryDate,
                    referenceYear: year,
                    referenceMonth: month,
                    type: "Debit",
                    entries: formattedEntries,
                });
            }

            clearTransactionForm();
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
            openButton={
                externalOpen !== undefined ? (
                    <></>
                ) : !buttonIcon ? (
                    <Button variant="contained" color="primary" onClick={handleOpen}>
                        {buttonLabel}
                    </Button>
                ) : (
                    <Button
                        style={{
                            display: "flex",
                            gap: "16px",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            margin: 0,
                            padding: 0,
                        }}
                        onClick={handleOpen}
                    >
                        {buttonIcon}
                        {buttonLabel === "Adicionar" ? t("common.add") : buttonLabel}
                    </Button>
                )
            }
            okButton={
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    onClick={handleTransactionSubmit}
                    disabled={isPending}
                    loading={isPending}
                >
                    {data ? t("common.save") : t("common.add")}
                </Button>
            }
        >
            <Box
                gap={1.5}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifySelf="center"
                sx={{ width: "100%" }}
            >
                <Typography variant="h3" noWrap>
                    {t("envelope.transaction.tabs.transaction")}
                </Typography>
                {error && (
                    <Typography variant="caption" color="error">
                        {error.message}
                    </Typography>
                )}

                <TextField
                    fullWidth
                    name="description"
                    label={t("envelope.transaction.description")}
                    placeholder={t("envelope.transaction.placeholder.description")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={validateDescription}
                    error={!!errorDescription}
                    helperText={errorDescription ?? ""}
                />

                <FormControl fullWidth>
                    <InputLabel id="payment-method-select-label">
                        {t("envelope.transaction.payment_method_label")}
                    </InputLabel>
                    <Select
                        labelId="payment-method-select-label"
                        id="payment-method-select"
                        label={t("envelope.transaction.payment_method_label")}
                        sx={{ width: "100%" }}
                        name="paymentMethod"
                        value={paymentMethod}
                        onChange={handleSelectChange}
                    >
                        {allPaymentMethod.map((f, index) => {
                            if (f === "envelope.transaction.payment_method.Reallocation") {
                                return null;
                            }
                            if (
                                f === "envelope.transaction.payment_method.CreditCard" &&
                                creditCards.length === 0
                            ) {
                                return null;
                            }
                            return (
                                <MenuItem key={index} value={f}>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <span>{t(f)}</span>
                                    </Stack>
                                </MenuItem>
                            );
                        })}
                    </Select>
                </FormControl>

                {paymentMethod === "envelope.transaction.payment_method.CreditCard" &&
                    creditCards.length > 0 && (
                        <FormControl fullWidth>
                            <InputLabel id="credit-card-select-label">
                                {t("envelope.transaction.payment_method.CreditCard")}
                            </InputLabel>
                            <Select
                                labelId="credit-card-select-label"
                                id="credit-card-select"
                                label={t("envelope.transaction.payment_method.CreditCard")}
                                sx={{ width: "100%" }}
                                value={creditCardId}
                                onChange={(e) => setCreditCardId(e.target.value)}
                            >
                                {creditCards.map((card) => (
                                    <MenuItem key={card.id} value={card.id}>
                                        {card.name} ({card.flag})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                <Divider sx={{ width: "100%", my: 0.5 }} />

                <Box sx={{ width: "100%" }}>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ mb: 1 }}
                    >
                        <Typography variant="subtitle2" color="text.secondary">
                            {t("transaction.entries.section_title", {
                                defaultValue: "Datas e valores",
                            })}
                        </Typography>
                        {entries.length > 1 && (
                            <Typography variant="subtitle2" color="primary.main" fontWeight={700}>
                                {t("transaction.entries.total", { defaultValue: "Total" })}:{" "}
                                {fCurrency(totalAmount)}
                            </Typography>
                        )}
                    </Stack>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <Stack
                            spacing={1.25}
                            sx={{ maxHeight: 260, overflowY: "auto", pr: 0.5, pt: 0.5 }}
                        >
                            {entries.map((entry, index) => (
                                <Box
                                    key={entry.id ?? index}
                                    sx={{
                                        p: 1.25,
                                        borderRadius: 1.5,
                                        border: (theme) => `1px solid ${theme.palette.divider}`,
                                        bgcolor: "background.neutral",
                                    }}
                                >
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <CurrencyInput
                                            size="small"
                                            fullWidth
                                            name={`entry-amount-${index}`}
                                            label={t("envelope.transaction.amount")}
                                            placeholder={t("envelope.transaction.placeholder.amount")}
                                            value={entry.amount}
                                            onChange={(val) => handleEntryChange(index, "amount", val)}
                                        />
                                        <DatePicker
                                            label={t("envelope.transaction.date")}
                                            value={entry.date}
                                            onChange={(newVal) =>
                                                handleEntryChange(index, "date", newVal)
                                            }
                                            format="DD/MM/YYYY"
                                            slotProps={{
                                                textField: { size: "small", fullWidth: true },
                                            }}
                                        />
                                        {entries.length > 1 && (
                                            <Tooltip
                                                title={t("common.delete")}
                                            >
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleRemoveEntryRow(index)}
                                                >
                                                    <DeleteOutline fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        )}
                                    </Stack>
                                    {entries.length > 1 && (
                                        <TextField
                                            size="small"
                                            fullWidth
                                            sx={{ mt: 1 }}
                                            label={t("transaction.entries.note_label", {
                                                defaultValue: "Observação (opcional)",
                                            })}
                                            value={entry.note}
                                            onChange={(e) =>
                                                handleEntryChange(index, "note", e.target.value)
                                            }
                                        />
                                    )}
                                </Box>
                            ))}
                        </Stack>
                    </LocalizationProvider>

                    {errorEntries && (
                        <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block" }}>
                            {errorEntries}
                        </Typography>
                    )}

                    <Button
                        fullWidth
                        size="small"
                        variant="outlined"
                        startIcon={<Add />}
                        onClick={handleAddEntryRow}
                        sx={{ mt: 1.25 }}
                    >
                        {t("transaction.entries.add_another", {
                            defaultValue: "Adicionar outra data e valor",
                        })}
                    </Button>
                </Box>
            </Box>
        </TransitionsModal>
    );
}
