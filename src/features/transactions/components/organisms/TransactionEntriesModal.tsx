import { useState } from "react";
import { alpha } from "@mui/material/styles";
import {
    Box,
    Button,
    Chip,
    IconButton,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";
import { Add, Close, DeleteOutline } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { TransactionEntry, Transactions, TransactionsStatus } from "src/types/Transactions";
import { useCurrency } from "src/hooks/useCurrency";
import { useDateFormat } from "src/hooks/useDateFormat";
import { formatPaymentMethodLabel, isPaymentOverdue } from "src/utils/paymentMethod";
import { Scrollbar } from "src/shared/ui/atoms/scrollbar";
import { QuickEntryDialog } from "src/features/transactions/components/organisms/QuickEntryDialog";
import {
    useDeleteTransactionEntry,
    useUpdateTransactionEntryStatus,
} from "src/features/transactions/api/useTransactionEntries";
import { useUpdateStatusTransactions } from "src/features/transactions/api/useUpdateStatusTransactions";

type TransactionEntriesModalProps = {
    transaction: Transactions | null;
    translatedDescription: string;
    open: boolean;
    onClose: () => void;
    readOnly?: boolean;
    defaultCreditCardId?: string;
};

export function TransactionEntriesModal({
    transaction,
    translatedDescription,
    open,
    onClose,
    readOnly = false,
    defaultCreditCardId,
}: TransactionEntriesModalProps) {
    const { t } = useTranslation();
    const { symbol, format } = useCurrency();
    const { formatDate } = useDateFormat();

    const updateEntryStatusMutation = useUpdateTransactionEntryStatus();
    const deleteEntryMutation = useDeleteTransactionEntry();
    const updateStatusTransactionMutation = useUpdateStatusTransactions();

    const [quickEntryOpen, setQuickEntryOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<TransactionEntry | null>(null);

    if (!open || !transaction) return null;

    const isReallocation =
        transaction.paymentMethod === "envelope.transaction.payment_method.Reallocation";

    const allEntries: TransactionEntry[] =
        transaction.entries && transaction.entries.length > 0
            ? transaction.entries
            : [
                  {
                      amount: Number(transaction.amount),
                      date: transaction.date,
                      status: transaction.status,
                      paymentMethod: transaction.paymentMethod,
                      creditCardId: transaction.creditCardId,
                      creditCardName: transaction.creditCardName,
                      creditCardDueDay: transaction.creditCardDueDay,
                      creditCardClosingDay: transaction.creditCardClosingDay,
                  },
              ];
    const entries: TransactionEntry[] = defaultCreditCardId
        ? allEntries.filter((entry) => {
              const entryMethod = entry.paymentMethod ?? transaction.paymentMethod;
              const entryCardId =
                  entry.creditCardId ??
                  (!entry.paymentMethod ? transaction.creditCardId : undefined);
              return (
                  entryCardId === defaultCreditCardId &&
                  entryMethod === "envelope.transaction.payment_method.CreditCard"
              );
          })
        : allEntries;

    const totalValue = entries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const paidValue = entries.reduce(
        (sum, e) =>
            sum + (e.status === "transaction.status.completed" ? Number(e.amount) || 0 : 0),
        0
    );
    const remainingValue = Math.max(0, totalValue - paidValue);

    const handleToggleEntryStatus = (entry: TransactionEntry) => {
        if (isReallocation || readOnly) return;
        const entryStatus = entry.status ?? transaction.status;
        const nextStatus: TransactionsStatus =
            entryStatus === "transaction.status.completed"
                ? "transaction.status.pending"
                : "transaction.status.completed";

        if (entry.id) {
            updateEntryStatusMutation.mutate({
                transactionId: transaction.id,
                entryId: entry.id,
                status: nextStatus,
            });
        } else {
            updateStatusTransactionMutation.mutate({
                id: transaction.id,
                status: nextStatus,
            });
        }
    };

    const handleDeleteEntry = async (entryId: string) => {
        const isLast = entries.length <= 1;
        await deleteEntryMutation.mutateAsync({
            transactionId: transaction.id,
            entryId,
        });
        if (isLast) {
            onClose();
        }
    };

    return (
        <>
            <Box
                sx={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 10,
                    bgcolor: "background.paper",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        px: 3,
                        py: 2,
                        flexShrink: 0,
                        borderBottom: 1,
                        borderColor: "divider",
                    }}
                >
                    <Box>
                        <Typography variant="h6">{translatedDescription}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {t("transaction.entries.count", {
                                count: entries.length,
                            })}{" "}
                            - {symbol} {format(totalValue)}
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={1.5} alignItems="center">
                        {!readOnly && !isReallocation && (
                            <Button
                                size="small"
                                variant="contained"
                                startIcon={<Add />}
                                onClick={() => {
                                    setEditingEntry(null);
                                    setQuickEntryOpen(true);
                                }}
                            >
                                {t("common.add")}
                            </Button>
                        )}
                        <IconButton onClick={onClose} size="small">
                            <Close />
                        </IconButton>
                    </Stack>
                </Box>

                {/* Content */}
                <Box
                    sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        p: 3,
                    }}
                >
                    <Stack direction="row" spacing={2} sx={{ mb: 3, flexShrink: 0 }}>
                        <Paper
                            elevation={0}
                            sx={{
                                flex: 1,
                                p: 2,
                                textAlign: "center",
                                bgcolor: "background.neutral",
                                borderRadius: 1.5,
                            }}
                        >
                            <Typography variant="caption" color="text.secondary">
                                {t("debts_page.installments_modal.total")}
                            </Typography>
                            <Typography variant="subtitle1" fontWeight={700}>
                                {symbol} {format(totalValue)}
                            </Typography>
                        </Paper>
                        <Paper
                            elevation={0}
                            sx={{
                                flex: 1,
                                p: 2,
                                textAlign: "center",
                                bgcolor: (theme) => alpha(theme.palette.success.main, 0.12),
                                borderRadius: 1.5,
                            }}
                        >
                            <Typography variant="caption" color="text.secondary">
                                {t("debts_page.installments_modal.paid")}
                            </Typography>
                            <Typography variant="subtitle1" fontWeight={700} color="success.main">
                                {symbol} {format(paidValue)}
                            </Typography>
                        </Paper>
                        <Paper
                            elevation={0}
                            sx={{
                                flex: 1,
                                p: 2,
                                textAlign: "center",
                                bgcolor: (theme) => alpha(theme.palette.error.main, 0.12),
                                borderRadius: 1.5,
                            }}
                        >
                            <Typography variant="caption" color="text.secondary">
                                {t("debts_page.installments_modal.remaining")}
                            </Typography>
                            <Typography variant="subtitle1" fontWeight={700} color="error.main">
                                {symbol} {format(remainingValue)}
                            </Typography>
                        </Paper>
                    </Stack>

                    <Scrollbar sx={{ flex: 1, minHeight: 0 }}>
                        <TableContainer>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        <TableCell>{t("transaction.headers.date")}</TableCell>
                                        <TableCell>
                                            {t("transaction.entries.note_label")}
                                        </TableCell>
                                        <TableCell>
                                            {t("transaction.headers.payment_method")}
                                        </TableCell>
                                        <TableCell>{t("transaction.headers.amount")}</TableCell>
                                        <TableCell>{t("transaction.headers.status")}</TableCell>
                                        <TableCell align="right" />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {entries.map((entry, idx) => {
                                        const rawEntryStatus = entry.status ?? transaction.status;
                                        const entryPaymentMethod =
                                            entry.paymentMethod ?? transaction.paymentMethod;
                                        const isEntryOverdue = isPaymentOverdue(
                                            rawEntryStatus,
                                            entry.date,
                                            entryPaymentMethod,
                                            entry.creditCardDueDay ?? transaction.creditCardDueDay,
                                            entry.creditCardClosingDay ?? transaction.creditCardClosingDay
                                        );
                                        const entryStatus = isEntryOverdue
                                            ? "transaction.status.overdue"
                                            : rawEntryStatus;
                                        const isCompleted =
                                            entryStatus === "transaction.status.completed";
                                        const entryPaymentLabel = formatPaymentMethodLabel(
                                            entryPaymentMethod,
                                            entry.creditCardName,
                                            t
                                        );
                                        return (
                                            <TableRow
                                                key={entry.id ?? idx}
                                                hover
                                                onClick={
                                                    !readOnly && entry.id && !isReallocation
                                                        ? () => {
                                                              setEditingEntry(entry);
                                                              setQuickEntryOpen(true);
                                                          }
                                                        : undefined
                                                }
                                                sx={{
                                                    cursor:
                                                        !readOnly && entry.id && !isReallocation
                                                            ? "pointer"
                                                            : "default",
                                                }}
                                            >
                                                <TableCell>#{idx + 1}</TableCell>
                                                <TableCell>{formatDate(entry.date)}</TableCell>
                                                <TableCell>
                                                    <Typography
                                                        variant="body2"
                                                        color={
                                                            entry.note
                                                                ? "text.primary"
                                                                : "text.disabled"
                                                        }
                                                    >
                                                        {entry.note || "—"}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {entryPaymentLabel ? (
                                                        <Chip
                                                            label={entryPaymentLabel}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ height: 22, fontSize: "0.75rem" }}
                                                        />
                                                    ) : (
                                                        <Typography variant="body2" color="text.disabled">
                                                            —
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {symbol} {format(Number(entry.amount))}
                                                </TableCell>
                                                <TableCell onClick={(e) => e.stopPropagation()}>
                                                    <Chip
                                                        label={t(entryStatus)}
                                                        color={isCompleted ? "success" : isEntryOverdue ? "error" : "warning"}
                                                        size="small"
                                                        variant="filled"
                                                        onClick={() => handleToggleEntryStatus(entry)}
                                                        sx={{
                                                            cursor:
                                                                readOnly || isReallocation
                                                                    ? "default"
                                                                    : "pointer",
                                                            color: "white",
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                                                    {!readOnly && entry.id && !isReallocation && (
                                                        <Tooltip title={t("common.delete")}>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() =>
                                                                    handleDeleteEntry(entry.id!)
                                                                }
                                                            >
                                                                <DeleteOutline fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Scrollbar>
                </Box>
            </Box>

            <QuickEntryDialog
                open={quickEntryOpen}
                onClose={() => {
                    setQuickEntryOpen(false);
                    setEditingEntry(null);
                }}
                transactionId={transaction.id}
                transactionDescription={translatedDescription}
                entry={editingEntry}
                defaultCreditCardId={defaultCreditCardId}
                hidePaymentMethod={!editingEntry && Boolean(defaultCreditCardId)}
            />
        </>
    );
}
