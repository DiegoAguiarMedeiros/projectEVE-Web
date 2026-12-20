import {
    Alert,
    Box,
    Button,
    Checkbox,
    Divider,
    FormControl,
    FormControlLabel,
    FormHelperText,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Switch,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Add, DeleteOutline } from "@mui/icons-material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { PaymentMethodSelect } from "src/shared/ui/molecules/PaymentMethodSelect";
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
    TransactionSplitInput,
} from "src/types/Transactions";
import { Envelopes } from "src/types/Envelopes";

import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { fCurrency } from "src/utils/format-number";
import { useTranslation } from "react-i18next";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { useMyGroups, useTransferGroupFunds } from "src/features/groups/api/useGroups";
import { useUser } from "src/features/profile/api/useUser";

type EntryDraft = {
    id?: string;
    amount: string;
    date: Dayjs | null;
    note: string;
    status: TransactionsStatus;
    paymentMethod: PaymentMethod;
    creditCardId: string;
};

type TransactionFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: Transactions;
    envelopeId: string;
    allEnvelopes?: Envelopes[];
    showEnvelopeSelector?: boolean;
    defaultCreditCardId?: string;
    hidePaymentMethod?: boolean;
    externalOpen?: boolean;
    onExternalClose?: () => void;
};

const createEmptyEntry = (
    status: TransactionsStatus = "transaction.status.pending",
    paymentMethod: PaymentMethod = "envelope.transaction.payment_method.Pix",
    creditCardId = ""
): EntryDraft => ({
    amount: "",
    date: dayjs(),
    note: "",
    status,
    paymentMethod,
    creditCardId,
});

export function TransactionForm({
    buttonLabel,
    buttonIcon,
    data,
    envelopeId,
    allEnvelopes = [],
    showEnvelopeSelector = false,
    defaultCreditCardId,
    hidePaymentMethod = false,
    externalOpen,
    onExternalClose,
}: TransactionFormProps) {
    const { month, year } = SelectedMonthYearStore();
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);

    const resolveInitialEnvelopeId = useCallback(
        (tx?: Transactions) => tx?.envelopeId || envelopeId || allEnvelopes[0]?.id || "",
        [envelopeId, allEnvelopes]
    );

    const [selectedEnvelopeId, setSelectedEnvelopeId] = useState<string>(() =>
        resolveInitialEnvelopeId(data)
    );
    const [errorEnvelope, setErrorEnvelope] = useState<string | null>(null);

    const effectiveEnvelopeId = showEnvelopeSelector ? selectedEnvelopeId : envelopeId;
    const activeEnvelope = allEnvelopes.find((env) => env.id === effectiveEnvelopeId);
    const supportsEntries =
        activeEnvelope?.name !== "debts" && activeEnvelope?.name !== "goals";

    const { data: creditCardsData } = useAllCreditCards();
    const creditCards = creditCardsData?.data ?? [];

    const defaultCardEntryDefaults = useMemo(() => {
        if (!defaultCreditCardId) {
            return {
                paymentMethod: "envelope.transaction.payment_method.Pix" as PaymentMethod,
                creditCardId: "",
            };
        }
        return {
            paymentMethod: "envelope.transaction.payment_method.CreditCard" as PaymentMethod,
            creditCardId: defaultCreditCardId,
        };
    }, [defaultCreditCardId]);

    const buildInitialEntries = useCallback(
        (tx?: Transactions): EntryDraft[] => {
            if (!tx) {
                return [
                    createEmptyEntry(
                        "transaction.status.pending",
                        defaultCardEntryDefaults.paymentMethod,
                        defaultCardEntryDefaults.creditCardId
                    ),
                ];
            }
            const fallbackMethod: PaymentMethod =
                tx.paymentMethod ?? "envelope.transaction.payment_method.DebitCard";
            if (supportsEntries && tx.entries && tx.entries.length > 0) {
                return tx.entries.map((entry) => ({
                    id: entry.id,
                    amount: String(entry.amount ?? ""),
                    date: entry.date ? dayjs(entry.date) : dayjs(),
                    note: entry.note ?? "",
                    status: entry.status ?? tx.status ?? "transaction.status.pending",
                    paymentMethod: entry.paymentMethod ?? fallbackMethod,
                    creditCardId: entry.creditCardId ?? (entry.paymentMethod ? "" : tx.creditCardId ?? ""),
                }));
            }
            return [
                {
                    amount: String(tx.amount ?? ""),
                    date: tx.date ? dayjs(tx.date) : dayjs(),
                    note: "",
                    status: tx.status ?? "transaction.status.pending",
                    paymentMethod: fallbackMethod,
                    creditCardId: tx.creditCardId ?? "",
                },
            ];
        },
        [supportsEntries, defaultCardEntryDefaults]
    );

    const [description, setDescription] = useState(data ? data.description : "");
    const [entries, setEntries] = useState<EntryDraft[]>(() => buildInitialEntries(data));

    const { data: groups = [] } = useMyGroups();
    const { data: currentUser } = useUser();

    const memberOptions = useMemo(() => {
        const list: Array<{
            key: string;
            groupId: string;
            groupName: string;
            userId: string;
            name: string;
            email: string;
        }> = [];
        for (const group of groups) {
            for (const member of group.members ?? []) {
                if (member.status === "accepted" && member.userId !== currentUser?.id) {
                    list.push({
                        key: `${group.id}::${member.userId}`,
                        groupId: group.id,
                        groupName: group.name,
                        userId: member.userId,
                        name: member.name,
                        email: member.email,
                    });
                }
            }
        }
        return list;
    }, [groups, currentUser?.id]);

    const [isGroupTransfer, setIsGroupTransfer] = useState(false);
    const [selectedMemberKey, setSelectedMemberKey] = useState("");
    const [errorMember, setErrorMember] = useState<string | null>(null);

    const [splitEnabled, setSplitEnabled] = useState(false);
    const [splitMode, setSplitMode] = useState<"equal" | "percentage" | "fixed">("equal");
    const [selectedSplitKeys, setSelectedSplitKeys] = useState<string[]>([]);
    const [splitValues, setSplitValues] = useState<Record<string, string>>({});
    const [errorSplit, setErrorSplit] = useState<string | null>(null);

    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorEntries, setErrorEntries] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateTransactions();
    const updateMutation = useUpdateTransactions();
    const transferGroupFundsMutation = useTransferGroupFunds();

    const canTransferToMember =
        !data && !hidePaymentMethod && memberOptions.length > 0 && entries.length === 1;

    const clearTransactionForm = useCallback(() => {
        setDescription("");
        setSelectedEnvelopeId(resolveInitialEnvelopeId());
        setErrorEnvelope(null);
        setEntries([
            createEmptyEntry(
                "transaction.status.pending",
                defaultCardEntryDefaults.paymentMethod,
                defaultCardEntryDefaults.creditCardId
            ),
        ]);
        setIsGroupTransfer(false);
        setSelectedMemberKey("");
        setErrorMember(null);
        setSplitEnabled(false);
        setSplitMode("equal");
        setSelectedSplitKeys([]);
        setSplitValues({});
        setErrorSplit(null);
        setError(null);
        setErrorDescription(null);
        setErrorEntries(null);
    }, [resolveInitialEnvelopeId, defaultCardEntryDefaults]);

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
            setSelectedEnvelopeId(resolveInitialEnvelopeId(data));
            setErrorEnvelope(null);
            setEntries(buildInitialEntries(data));
            setIsGroupTransfer(false);
            setSelectedMemberKey("");
            setErrorMember(null);
            setSplitEnabled(false);
            setSplitMode("equal");
            setSelectedSplitKeys([]);
            setSplitValues({});
            setErrorSplit(null);
            setError(null);
            setErrorDescription(null);
            setErrorEntries(null);
        }
    }, [open, data, buildInitialEntries, resolveInitialEnvelopeId]);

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
        setEntries((prev) => [
            ...prev,
            createEmptyEntry(
                "transaction.status.pending",
                defaultCardEntryDefaults.paymentMethod,
                defaultCardEntryDefaults.creditCardId
            ),
        ]);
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

    const handleEntryPaymentMethodChange = (
        index: number,
        paymentMethod: PaymentMethod,
        creditCardId: string
    ) => {
        if (isGroupTransfer) {
            setIsGroupTransfer(false);
            setErrorMember(null);
        }
        setEntries((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                          ...item,
                          paymentMethod,
                          creditCardId,
                      }
                    : item
            )
        );
    };

    const computedSplits = useMemo(() => {
        if (!splitEnabled || selectedSplitKeys.length === 0 || totalAmount <= 0) {
            return [] as Array<{
                key: string;
                groupId: string;
                participantUserId: string;
                name: string;
                amount: number;
                percentage: number;
            }>;
        }
        const totalParticipants = selectedSplitKeys.length + 1; // includes owner
        return selectedSplitKeys
            .map((key) => {
                const member = memberOptions.find((m) => m.key === key);
                if (!member) return null;
                let shareAmount = 0;
                let sharePct = 0;
                if (splitMode === "equal") {
                    sharePct = Math.round((100 / totalParticipants) * 100) / 100;
                    shareAmount = Math.round((totalAmount / totalParticipants) * 100) / 100;
                } else if (splitMode === "percentage") {
                    const pct = Number(splitValues[key] || 0);
                    sharePct = Number.isNaN(pct) ? 0 : Math.round(pct * 100) / 100;
                    shareAmount = Math.round(((totalAmount * sharePct) / 100) * 100) / 100;
                } else {
                    const amt = Number(splitValues[key] || 0);
                    shareAmount = Number.isNaN(amt) ? 0 : Math.round(amt * 100) / 100;
                    sharePct = totalAmount > 0 ? Math.round(((shareAmount / totalAmount) * 100) * 100) / 100 : 0;
                }
                return {
                    key,
                    groupId: member.groupId,
                    participantUserId: member.userId,
                    name: member.name,
                    amount: shareAmount,
                    percentage: sharePct,
                };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
    }, [splitEnabled, selectedSplitKeys, totalAmount, splitMode, splitValues, memberOptions]);

    const totalParticipantsShare = useMemo(
        () => Math.round(computedSplits.reduce((sum, s) => sum + s.amount, 0) * 100) / 100,
        [computedSplits]
    );
    const ownerShareAmount = Math.max(0, Math.round((totalAmount - totalParticipantsShare) * 100) / 100);
    const ownerSharePct = totalAmount > 0 ? Math.max(0, Math.round(((ownerShareAmount / totalAmount) * 100) * 100) / 100) : 0;

    const handleToggleSplitEnabled = (checked: boolean) => {
        setSplitEnabled(checked);
        setErrorSplit(null);
        if (checked && selectedSplitKeys.length === 0 && memberOptions.length === 1) {
            setSelectedSplitKeys([memberOptions[0].key]);
        }
    };

    const handleToggleSplitMember = (memberKey: string) => {
        setErrorSplit(null);
        setSelectedSplitKeys((prev) => {
            const next = prev.includes(memberKey)
                ? prev.filter((k) => k !== memberKey)
                : [...prev, memberKey];
            if (splitMode === "percentage" && next.length > 0) {
                const defaultPct = String(Math.round((100 / (next.length + 1)) * 100) / 100);
                setSplitValues((vals) => {
                    const updated = { ...vals };
                    for (const k of next) {
                        if (!updated[k]) updated[k] = defaultPct;
                    }
                    return updated;
                });
            }
            return next;
        });
    };

    const handleChangeSplitMode = (nextMode: "equal" | "percentage" | "fixed") => {
        setSplitMode(nextMode);
        setErrorSplit(null);
        if (selectedSplitKeys.length > 0) {
            const count = selectedSplitKeys.length + 1;
            const nextVals: Record<string, string> = {};
            for (const k of selectedSplitKeys) {
                if (nextMode === "percentage") {
                    nextVals[k] = String(Math.round((100 / count) * 100) / 100);
                } else if (nextMode === "fixed" && totalAmount > 0) {
                    nextVals[k] = String(Math.round((totalAmount / count) * 100) / 100);
                }
            }
            setSplitValues(nextVals);
        }
    };

    const handleSelectGroupTransfer = () => {
        setIsGroupTransfer(true);
        setSplitEnabled(false);
        setErrorSplit(null);
        setErrorDescription(null);
        setErrorMember(null);
        if (!selectedMemberKey && memberOptions.length === 1) {
            setSelectedMemberKey(memberOptions[0].key);
        }
    };

    const handleTransactionSubmit = async () => {
        if (showEnvelopeSelector && !effectiveEnvelopeId) {
            setErrorEnvelope(t("envelope.validation.envelope_required"));
            return;
        }
        setErrorEnvelope(null);

        if (isGroupTransfer) {
            const areEntriesValid = validateEntries();
            const selectedMember = memberOptions.find((m) => m.key === selectedMemberKey);
            if (!selectedMember) {
                setErrorMember(t("groups.transfer.select_recipient_error"));
            } else {
                setErrorMember(null);
            }
            if (!areEntriesValid || !selectedMember) return;

            setIsPending(true);
            setError(null);
            try {
                await transferGroupFundsMutation.mutateAsync({
                    groupId: selectedMember.groupId,
                    toUserId: selectedMember.userId,
                    fromEnvelopeId: effectiveEnvelopeId,
                    amount: Number(entries[0].amount),
                    year,
                    month,
                    description: description.trim() || undefined,
                });
                clearTransactionForm();
                handleClose();
            } catch (err: any) {
                setError(err);
            } finally {
                setIsPending(false);
            }
            return;
        }

        const isDescValid = validateDescription();
        const areEntriesValid = validateEntries();
        if (!isDescValid || !areEntriesValid) return;

        let splitsPayload: TransactionSplitInput[] | undefined;
        if (!data && splitEnabled) {
            if (selectedSplitKeys.length === 0) {
                setErrorSplit(t("bill_split.validation.select_member"));
                return;
            }
            if (computedSplits.some((s) => s.amount <= 0)) {
                setErrorSplit(t("bill_split.validation.invalid_amount"));
                return;
            }
            if (totalParticipantsShare > totalAmount) {
                setErrorSplit(t("bill_split.validation.exceeds_total"));
                return;
            }
            setErrorSplit(null);
            splitsPayload = computedSplits.map((s) => ({
                groupId: s.groupId,
                participantUserId: s.participantUserId,
                amount: s.amount,
                percentage: s.percentage,
            }));
        }

        setIsPending(true);
        setError(null);

        const formattedEntries = entries.map((entry) => {
            const isCardMethod =
                entry.paymentMethod === "envelope.transaction.payment_method.CreditCard" ||
                entry.paymentMethod === "envelope.transaction.payment_method.DebitCard";
            return {
                id: entry.id,
                amount: Number(entry.amount),
                date: (entry.date ?? dayjs()).format("YYYY-MM-DD"),
                note: entry.note.trim() || undefined,
                status: entry.status,
                paymentMethod: entry.paymentMethod,
                creditCardId: isCardMethod ? entry.creditCardId || undefined : undefined,
            };
        });

        const singleEntry = formattedEntries.length === 1 ? formattedEntries[0] : undefined;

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
                    envelopeId: effectiveEnvelopeId,
                    paymentMethod: singleEntry?.paymentMethod,
                    creditCardId: singleEntry?.creditCardId,
                    date: latestEntryDate,
                    referenceYear: data.referenceYear ?? year,
                    referenceMonth: data.referenceMonth ?? month,
                    type: data.type ?? "Debit",
                    ...(supportsEntries ? { entries: formattedEntries } : {}),
                });
            } else {
                await createMutation.mutateAsync({
                    description: description.trim(),
                    amount: String(totalAmount),
                    status: "transaction.status.pending",
                    envelopeId: effectiveEnvelopeId,
                    paymentMethod: singleEntry?.paymentMethod,
                    creditCardId: singleEntry?.creditCardId,
                    date: latestEntryDate,
                    referenceYear: year,
                    referenceMonth: month,
                    type: "Debit",
                    ...(supportsEntries ? { entries: formattedEntries } : {}),
                    ...(splitsPayload && splitsPayload.length > 0 ? { splits: splitsPayload } : {}),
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
                gap={2}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifySelf="center"
                sx={{ width: "100%" }}
            >
                <Typography variant="h3" noWrap>
                    {data ? data.description : t("envelope.transaction.tabs.transaction")}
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

                {showEnvelopeSelector && allEnvelopes.length > 0 && (
                    <FormControl fullWidth error={!!errorEnvelope}>
                        <InputLabel id="transaction-envelope-select-label">
                            {t("cards_page.table.envelope")}
                        </InputLabel>
                        <Select
                            labelId="transaction-envelope-select-label"
                            id="transaction-envelope-select"
                            value={selectedEnvelopeId}
                            label={t("cards_page.table.envelope")}
                            onChange={(e) => {
                                setSelectedEnvelopeId(e.target.value);
                                setErrorEnvelope(null);
                            }}
                        >
                            {allEnvelopes.map((env) => (
                                <MenuItem key={env.id} value={env.id}>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box
                                            sx={{
                                                width: 10,
                                                height: 10,
                                                borderRadius: "50%",
                                                bgcolor: env.color || "primary.main",
                                                flexShrink: 0,
                                            }}
                                        />
                                        <span>{t(env.name)}</span>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                        {errorEnvelope && <FormHelperText>{errorEnvelope}</FormHelperText>}
                    </FormControl>
                )}

                <Box sx={{ width: "100%" }}>
                    {supportsEntries && entries.length > 1 && (
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{ mb: 1.5 }}
                        >
                            <Typography variant="subtitle2" color="text.secondary">
                                {t("transaction.entries.section_title")}
                            </Typography>
                            <Typography variant="subtitle2" color="primary.main" fontWeight={700}>
                                {t("transaction.entries.total")}:{" "}
                                {fCurrency(totalAmount)}
                            </Typography>
                        </Stack>
                    )}

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <Stack
                            spacing={1.5}
                            sx={
                                supportsEntries && entries.length > 1
                                    ? { maxHeight: 340, overflowY: "auto", pr: 0.5 }
                                    : undefined
                            }
                        >
                            {entries.map((entry, index) => (
                                <Box
                                    key={entry.id ?? index}
                                    sx={
                                        supportsEntries && entries.length > 1
                                            ? {
                                                  p: 1.5,
                                                  borderRadius: 1.5,
                                                  bgcolor: (theme) =>
                                                      alpha(theme.palette.grey[500], 0.08),
                                              }
                                            : undefined
                                    }
                                >
                                    {supportsEntries && entries.length > 1 && (
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            justifyContent="space-between"
                                            sx={{ mb: 1 }}
                                        >
                                            <Typography
                                                variant="caption"
                                                fontWeight={700}
                                                color="text.secondary"
                                            >
                                                #{index + 1}
                                            </Typography>
                                            <Tooltip title={t("common.delete")}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleRemoveEntryRow(index)}
                                                >
                                                    <DeleteOutline fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    )}

                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <CurrencyInput
                                            size={entries.length > 1 ? "small" : "medium"}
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
                                                textField: {
                                                    size: entries.length > 1 ? "small" : "medium",
                                                    fullWidth: true,
                                                },
                                            }}
                                        />
                                    </Stack>

                                    {!hidePaymentMethod && (
                                        <PaymentMethodSelect
                                            id={`entry-payment-method-${index}`}
                                            size={entries.length > 1 ? "small" : "medium"}
                                            sx={{ mt: 1.5 }}
                                            paymentMethod={entry.paymentMethod}
                                            creditCardId={entry.creditCardId}
                                            creditCards={creditCards}
                                            allowGroupTransfer={canTransferToMember && index === 0}
                                            isGroupTransfer={isGroupTransfer && index === 0}
                                            onSelectGroupTransfer={handleSelectGroupTransfer}
                                            onChange={(nextMethod, nextCardId) =>
                                                handleEntryPaymentMethodChange(
                                                    index,
                                                    nextMethod,
                                                    nextCardId
                                                )
                                            }
                                        />
                                    )}

                                    {isGroupTransfer && index === 0 && (
                                        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                                            <FormControl fullWidth error={!!errorMember}>
                                                <InputLabel id="transfer-recipient-label">
                                                    {t("groups.transfer.recipient_label")}
                                                </InputLabel>
                                                <Select
                                                    labelId="transfer-recipient-label"
                                                    value={selectedMemberKey}
                                                    label={t("groups.transfer.recipient_label")}
                                                    onChange={(e) => {
                                                        setSelectedMemberKey(e.target.value);
                                                        setErrorMember(null);
                                                    }}
                                                >
                                                    {memberOptions.map((member) => (
                                                        <MenuItem key={member.key} value={member.key}>
                                                            {groups.length > 1
                                                                ? `${member.name} (${member.groupName})`
                                                                : member.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                {errorMember && (
                                                    <FormHelperText>{errorMember}</FormHelperText>
                                                )}
                                            </FormControl>
                                            <Alert severity="info">
                                                {t("groups.transfer.explanation")}
                                            </Alert>
                                        </Stack>
                                    )}

                                    {entries.length > 1 && (
                                        <TextField
                                            size="small"
                                            fullWidth
                                            sx={{ mt: 1.5 }}
                                            label={t("transaction.entries.note_label")}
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
                        <Typography variant="caption" color="error" sx={{ mt: 0.75, display: "block" }}>
                            {errorEntries}
                        </Typography>
                    )}

                    {supportsEntries && !isGroupTransfer && (
                        <Button
                            size="small"
                            variant="text"
                            startIcon={<Add />}
                            onClick={handleAddEntryRow}
                            sx={{ mt: 1.5 }}
                        >
                            {t("common.add")}
                        </Button>
                    )}

                    {!data && !isGroupTransfer && memberOptions.length > 0 && (
                        <Box
                            sx={{
                                mt: 2,
                                p: 1.5,
                                borderRadius: 1.5,
                                border: (theme) => `1px solid ${theme.palette.divider}`,
                                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.05),
                            }}
                        >
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={splitEnabled}
                                        onChange={(e) => handleToggleSplitEnabled(e.target.checked)}
                                    />
                                }
                                label={
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {t("bill_split.toggle_label")}
                                    </Typography>
                                }
                            />

                            {splitEnabled && (
                                <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                                    <ToggleButtonGroup
                                        size="small"
                                        exclusive
                                        fullWidth
                                        value={splitMode}
                                        onChange={(_, val) => val && handleChangeSplitMode(val)}
                                    >
                                        <ToggleButton value="equal">
                                            {t("bill_split.modes.equal")}
                                        </ToggleButton>
                                        <ToggleButton value="percentage">
                                            {t("bill_split.modes.percentage")}
                                        </ToggleButton>
                                        <ToggleButton value="fixed">
                                            {t("bill_split.modes.fixed")}
                                        </ToggleButton>
                                    </ToggleButtonGroup>

                                    <Stack spacing={1}>
                                        {memberOptions.map((member) => {
                                            const checked = selectedSplitKeys.includes(member.key);
                                            const computed = computedSplits.find((s) => s.key === member.key);
                                            return (
                                                <Stack
                                                    key={member.key}
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="space-between"
                                                    spacing={1}
                                                >
                                                    <FormControlLabel
                                                        sx={{ m: 0, flex: 1 }}
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                checked={checked}
                                                                onChange={() =>
                                                                    handleToggleSplitMember(member.key)
                                                                }
                                                            />
                                                        }
                                                        label={
                                                            <Typography variant="body2" fontWeight={600}>
                                                                {groups.length > 1
                                                                    ? `${member.name} (${member.groupName})`
                                                                    : member.name}
                                                            </Typography>
                                                        }
                                                    />

                                                    {checked && splitMode === "equal" && (
                                                        <Typography
                                                            variant="body2"
                                                            fontWeight={700}
                                                            color="primary.main"
                                                        >
                                                            {fCurrency(computed?.amount ?? 0)} (
                                                            {computed?.percentage ?? 0}%)
                                                        </Typography>
                                                    )}

                                                    {checked && splitMode === "percentage" && (
                                                        <Stack direction="row" spacing={1} alignItems="center">
                                                            <TextField
                                                                size="small"
                                                                type="number"
                                                                value={splitValues[member.key] ?? ""}
                                                                onChange={(e) => {
                                                                    setSplitValues((prev) => ({
                                                                        ...prev,
                                                                        [member.key]: e.target.value,
                                                                    }));
                                                                    setErrorSplit(null);
                                                                }}
                                                                sx={{ width: 92 }}
                                                                slotProps={{
                                                                    input: {
                                                                        endAdornment: (
                                                                            <InputAdornment position="end">
                                                                                %
                                                                            </InputAdornment>
                                                                        ),
                                                                    },
                                                                }}
                                                            />
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                sx={{ minWidth: 72, textAlign: "right" }}
                                                            >
                                                                {fCurrency(computed?.amount ?? 0)}
                                                            </Typography>
                                                        </Stack>
                                                    )}

                                                    {checked && splitMode === "fixed" && (
                                                        <Box sx={{ width: 130 }}>
                                                            <CurrencyInput
                                                                size="small"
                                                                fullWidth
                                                                name={`split-amount-${member.key}`}
                                                                value={splitValues[member.key] ?? ""}
                                                                onChange={(val) => {
                                                                    setSplitValues((prev) => ({
                                                                        ...prev,
                                                                        [member.key]: val,
                                                                    }));
                                                                    setErrorSplit(null);
                                                                }}
                                                            />
                                                        </Box>
                                                    )}
                                                </Stack>
                                            );
                                        })}
                                    </Stack>

                                    {selectedSplitKeys.length > 0 && totalAmount > 0 && (
                                        <>
                                            <Divider />
                                            <Stack
                                                direction="row"
                                                justifyContent="space-between"
                                                alignItems="center"
                                            >
                                                <Typography variant="caption" color="text.secondary">
                                                    {t("bill_split.your_share")}
                                                </Typography>
                                                <Typography variant="subtitle2" fontWeight={700}>
                                                    {fCurrency(ownerShareAmount)} ({ownerSharePct}%)
                                                </Typography>
                                            </Stack>
                                        </>
                                    )}

                                    {errorSplit && (
                                        <Typography variant="caption" color="error">
                                            {errorSplit}
                                        </Typography>
                                    )}

                                    <Alert severity="info" sx={{ py: 0.5 }}>
                                        {t("bill_split.hint")}
                                    </Alert>
                                </Stack>
                            )}
                        </Box>
                    )}
                </Box>
            </Box>
        </TransitionsModal>
    );
}
