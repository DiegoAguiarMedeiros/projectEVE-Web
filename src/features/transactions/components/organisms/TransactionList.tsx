import { useCallback, useState } from "react";
import {
    Box,
    Button,
    Chip,
    Collapse,
    Divider,
    IconButton,
    Portal,
    SpeedDial,
    SpeedDialAction,
    SpeedDialIcon,
    Stack,
    Typography,
} from "@mui/material";
import {
    Add,
    ArrowDownward,
    ArrowUpward,
    Delete,
    DeleteOutline,
    Edit,
    EditOutlined,
    KeyboardArrowDown,
    KeyboardArrowUp,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { TransactionForm } from "src/features/transactions/components/organisms/TransactionForm";
import { QuickEntryDialog } from "src/features/transactions/components/organisms/QuickEntryDialog";
import {
    TransactionEntry,
    Transactions,
    TransactionsStatus,
    TransactionsUpdateStatus,
} from "src/types/Transactions";
import { useDeleteTransactions } from "src/features/transactions/api/useDeleteTransactions";
import { useUpdateStatusTransactions } from "src/features/transactions/api/useUpdateStatusTransactions";
import {
    useDeleteTransactionEntry,
    useUpdateTransactionEntryStatus,
} from "src/features/transactions/api/useTransactionEntries";
import { Pagination } from "src/types/Pagination";
import { ITable } from "src/shared/hooks/useTable";
import { Envelopes } from "src/types/Envelopes";
import { useTranslation } from "react-i18next";
import { usePaths } from "src/hooks/usePaths";
import { useDateFormat } from "src/hooks/useDateFormat";
import { useNavigate } from "react-router-dom";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { InfiniteList } from "src/shared/ui/organisms/infiniteList/InfiniteList";
import { ItemList, ItemRow } from "src/shared/ui/molecules/itemList/ItemList";
import { fCurrency } from "src/utils/format-number";
import dayjs from "dayjs";

const STATUS_CHIP_COLOR: Record<string, "success" | "warning" | "error" | "default"> = {
    "transaction.status.completed": "success",
    "transaction.status.pending": "warning",
    "transaction.status.overdue": "error",
    "transaction.status.cancelled": "default",
};

type TransactionItemProps = {
    transaction: Transactions;
    onUpdateStatus: (data: TransactionsUpdateStatus) => void;
    onDelete: (id: string) => void;
    onUpdateEntryStatus: (transactionId: string, entryId: string, status: TransactionsStatus) => void;
    onDeleteEntry: (transactionId: string, entryId: string) => void;
    getTranslatedDescription: (desc: string, isTranslatable?: boolean) => string;
    envelopeId: string;
    allEnvelopes?: Envelopes[];
    hideDivider: boolean;
};

function TransactionItem({
    transaction,
    onUpdateStatus,
    onDelete,
    onUpdateEntryStatus,
    onDeleteEntry,
    getTranslatedDescription,
    envelopeId,
    allEnvelopes,
    hideDivider,
}: TransactionItemProps) {
    const { t } = useTranslation();
    const { formatDate } = useDateFormat();
    const [editOpen, setEditOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [quickEntryOpen, setQuickEntryOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<TransactionEntry | null>(null);

    const { description, amount, paymentMethod, status, type, isTranslatable, creditCardName } = transaction;
    const translatedDesc = getTranslatedDescription(description, isTranslatable);
    const isDebit = type === "Debit";
    const chipColor = STATUS_CHIP_COLOR[status] ?? "default";
    const isReallocation = paymentMethod === "envelope.transaction.payment_method.Reallocation";

    const entries: TransactionEntry[] =
        transaction.entries && transaction.entries.length > 0
            ? transaction.entries
            : [
                  {
                      amount: Number(amount),
                      date: transaction.date,
                      status,
                  },
              ];

    const entryCount = entries.length;
    const paidCount = entries.filter((e) => e.status === "transaction.status.completed").length;
    const isPartiallyPaid = entryCount > 1 && paidCount > 0 && paidCount < entryCount;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        onUpdateStatus({
            id: transaction.id,
            status:
                status === "transaction.status.completed"
                    ? "transaction.status.pending"
                    : "transaction.status.completed",
            creditCardName: transaction.creditCardName,
            isTranslatable: transaction.isTranslatable,
        });
    };

    return (
        <>
            <Box onClick={() => setExpanded((prev) => !prev)} sx={{ cursor: "pointer" }}>
                <ItemRow
                    hideDivider={hideDivider && !expanded}
                    config={{
                        avatar: {
                            bgcolor: isDebit ? "error.lighter" : "success.lighter",
                            icon: isDebit ? (
                                <ArrowUpward sx={{ color: "error.main", fontSize: 16 }} />
                            ) : (
                                <ArrowDownward sx={{ color: "success.main", fontSize: 16 }} />
                            ),
                        },
                        title: translatedDesc,
                        subtitle: (
                            <>
                                <Typography variant="caption" color="text.secondary">
                                    {creditCardName ?? t(paymentMethod)}
                                </Typography>
                                {entryCount > 1 && (
                                    <Chip
                                        label={
                                            isPartiallyPaid
                                                ? t("transaction.entries.paid_ratio", {
                                                      paid: paidCount,
                                                      total: entryCount,
                                                      defaultValue: `${paidCount}/${entryCount} pagos`,
                                                  })
                                                : t("transaction.entries.count", {
                                                      count: entryCount,
                                                      defaultValue: `${entryCount} lançamentos`,
                                                  })
                                        }
                                        size="small"
                                        variant="outlined"
                                        color={isPartiallyPaid ? "info" : "default"}
                                        sx={{ height: 18, fontSize: "0.65rem" }}
                                    />
                                )}
                                <Chip
                                    label={
                                        isPartiallyPaid
                                            ? t("transaction.entries.partial", {
                                                  defaultValue: "Parcial",
                                              })
                                            : t(status)
                                    }
                                    size="small"
                                    variant="outlined"
                                    color={isPartiallyPaid ? "info" : chipColor}
                                    onClick={isReallocation ? undefined : handleToggle}
                                    sx={{
                                        height: 18,
                                        fontSize: "0.65rem",
                                        cursor: isReallocation ? "default" : "pointer",
                                    }}
                                />
                            </>
                        ),
                        amount: (
                            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
                                <Typography
                                    variant="subtitle2"
                                    fontWeight={700}
                                    color={isDebit ? "error.main" : "success.main"}
                                >
                                    {isDebit ? "−" : "+"} {fCurrency(amount)}
                                </Typography>
                                {expanded ? (
                                    <KeyboardArrowUp fontSize="small" color="action" />
                                ) : (
                                    <KeyboardArrowDown fontSize="small" color="action" />
                                )}
                            </Stack>
                        ),
                        menuActions: [
                            ...(!isReallocation
                                ? [
                                      {
                                          label: t("transaction.entries.add_button", {
                                              defaultValue: "Adicionar valor/data",
                                          }),
                                          icon: <Add fontSize="small" />,
                                          onClick: () => {
                                              setEditingEntry(null);
                                              setQuickEntryOpen(true);
                                          },
                                      },
                                  ]
                                : []),
                            {
                                label: t("common.edit"),
                                icon: <Edit fontSize="small" />,
                                onClick: () => setEditOpen(true),
                            },
                            {
                                label: t("common.delete"),
                                icon: <Delete fontSize="small" />,
                                onClick: () => onDelete(transaction.id),
                                color: "error" as const,
                            },
                        ],
                    }}
                />
            </Box>

            <Collapse in={expanded} timeout="auto" unmountOnExit>
                <Box
                    sx={{
                        px: 2,
                        py: 1,
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                        borderBottom: hideDivider ? "none" : (theme) => `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <Stack spacing={0.75}>
                        {entries.map((entry, idx) => {
                            const entryStatus = entry.status ?? status;
                            const isCompleted = entryStatus === "transaction.status.completed";
                            return (
                                <Stack
                                    key={entry.id ?? idx}
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    spacing={1}
                                    sx={{
                                        py: 0.5,
                                        px: 1,
                                        borderRadius: 1,
                                        bgcolor: "background.paper",
                                    }}
                                >
                                    <Box sx={{ minWidth: 0, flex: 1 }}>
                                        <Typography variant="caption" fontWeight={600} display="block">
                                            {formatDate(entry.date)}
                                        </Typography>
                                        {entry.note && (
                                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                                                {entry.note}
                                            </Typography>
                                        )}
                                    </Box>
                                    <Typography variant="caption" fontWeight={700} color={isDebit ? "error.main" : "success.main"}>
                                        {fCurrency(entry.amount)}
                                    </Typography>
                                    <Chip
                                        size="small"
                                        label={t(entryStatus)}
                                        color={isCompleted ? "success" : "warning"}
                                        variant={isCompleted ? "filled" : "outlined"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (isReallocation) return;
                                            if (entry.id) {
                                                onUpdateEntryStatus(
                                                    transaction.id,
                                                    entry.id,
                                                    isCompleted
                                                        ? "transaction.status.pending"
                                                        : "transaction.status.completed"
                                                );
                                            }
                                        }}
                                        sx={{ height: 20, fontSize: "0.65rem" }}
                                    />
                                    {entry.id && !isReallocation && (
                                        <Stack direction="row" spacing={0}>
                                            <IconButton
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingEntry(entry);
                                                    setQuickEntryOpen(true);
                                                }}
                                            >
                                                <EditOutlined sx={{ fontSize: 16 }} />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeleteEntry(transaction.id, entry.id!);
                                                }}
                                            >
                                                <DeleteOutline sx={{ fontSize: 16 }} />
                                            </IconButton>
                                        </Stack>
                                    )}
                                </Stack>
                            );
                        })}

                        {!isReallocation && (
                            <>
                                <Divider sx={{ my: 0.5 }} />
                                <Button
                                    size="small"
                                    variant="text"
                                    startIcon={<Add fontSize="small" />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingEntry(null);
                                        setQuickEntryOpen(true);
                                    }}
                                    sx={{ alignSelf: "flex-start" }}
                                >
                                    {t("transaction.entries.add_button", {
                                        defaultValue: "Adicionar valor/data",
                                    })}
                                </Button>
                            </>
                        )}
                    </Stack>
                </Box>
            </Collapse>

            <TransactionForm
                data={transaction}
                buttonLabel=""
                envelopeId={envelopeId}
                allEnvelopes={allEnvelopes}
                externalOpen={editOpen}
                onExternalClose={() => setEditOpen(false)}
            />

            <QuickEntryDialog
                open={quickEntryOpen}
                onClose={() => {
                    setQuickEntryOpen(false);
                    setEditingEntry(null);
                }}
                transactionId={transaction.id}
                transactionDescription={translatedDesc}
                entry={editingEntry}
            />
        </>
    );
}

type TransactionListProps = {
    envelopeId: string;
    transactions: Pagination<Transactions> | undefined;
    table: ITable;
    allEnvelopes?: Envelopes[];
    typeFilter?: string;
    onTypeFilterChange?: (type: string) => void;
};

export function TransactionList({
    envelopeId,
    transactions,
    table,
    allEnvelopes,
    typeFilter = "both",
    onTypeFilterChange,
}: TransactionListProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const paths = usePaths();

    const [addFormOpen, setAddFormOpen] = useState(false);

    const deleteTransactionMutation = useDeleteTransactions();
    const updateStatusTransactionMutation = useUpdateStatusTransactions();
    const updateEntryStatusMutation = useUpdateTransactionEntryStatus();
    const deleteEntryMutation = useDeleteTransactionEntry();

    const DeleteTransaction = useCallback(
        (id: string) => deleteTransactionMutation.mutate(id),
        [deleteTransactionMutation]
    );

    const UpdateStatusTransaction = useCallback(
        (data: TransactionsUpdateStatus) => updateStatusTransactionMutation.mutate(data),
        [updateStatusTransactionMutation]
    );

    const handleUpdateEntryStatus = useCallback(
        (transactionId: string, entryId: string, status: TransactionsStatus) => {
            updateEntryStatusMutation.mutate({ transactionId, entryId, status });
        },
        [updateEntryStatusMutation]
    );

    const handleDeleteEntry = useCallback(
        (transactionId: string, entryId: string) => {
            deleteEntryMutation.mutate({ transactionId, entryId });
        },
        [deleteEntryMutation]
    );

    const getTranslatedDescription = useCallback(
        (desc: string, isTranslatable?: boolean) => {
            if (!isTranslatable) return desc;
            const [key, arg] = desc.split("|");
            if (arg) return t(key, { name: arg });
            return t(key);
        },
        [t]
    );

    return (
        <InfiniteList
            pagination={transactions}
            table={table}
            scrollId="scrollableDiv"
            emptyText={t("transaction.empty")}
            allLoadedText={t("transaction.all_loaded")}
            resetKey={`${envelopeId}-${typeFilter}`}
            maxHeight="none"
            renderList={(items) => (
                <ItemList
                    items={items}
                    keyExtractor={(item) => item.id}
                    getDateKey={(item) => dayjs(item.date).format("YYYY-MM-DD")}
                    renderItem={(item, hideDivider) => (
                        <TransactionItem
                            transaction={item}
                            onUpdateStatus={UpdateStatusTransaction}
                            onDelete={DeleteTransaction}
                            onUpdateEntryStatus={handleUpdateEntryStatus}
                            onDeleteEntry={handleDeleteEntry}
                            getTranslatedDescription={getTranslatedDescription}
                            envelopeId={envelopeId}
                            allEnvelopes={allEnvelopes}
                            hideDivider={hideDivider}
                        />
                    )}
                />
            )}
            footer={
                <>
                    <Portal>
                        <SpeedDial
                            ariaLabel={t("common.actions")}
                            sx={{ position: "fixed", bottom: 24, right: 24, zIndex: 1300 }}
                            icon={<SpeedDialIcon />}
                        >
                            <SpeedDialAction
                                icon={<Add />}
                                tooltipTitle={t("common.add")}
                                tooltipOpen
                                onClick={() => setAddFormOpen(true)}
                                sx={{
                                    "& .MuiSpeedDialAction-staticTooltipLabel": {
                                        bgcolor: "background.neutral",
                                        color: "text.primary",
                                    },
                                }}
                                FabProps={{
                                    sx: {
                                        bgcolor: "background.neutral",
                                        color: "text.primary",
                                        "&:hover": { bgcolor: "action.hover" },
                                    },
                                }}
                            />
                            <SpeedDialAction
                                icon={<Iconify icon="solar:transfer-vertical-bold-duotone" />}
                                tooltipTitle={t("common.reallocate")}
                                tooltipOpen
                                onClick={() => navigate(paths.reallocation)}
                                sx={{
                                    "& .MuiSpeedDialAction-staticTooltipLabel": {
                                        bgcolor: "background.neutral",
                                        color: "text.primary",
                                    },
                                }}
                                FabProps={{
                                    sx: {
                                        bgcolor: "background.neutral",
                                        color: "text.primary",
                                        "&:hover": { bgcolor: "action.hover" },
                                    },
                                }}
                            />
                        </SpeedDial>
                    </Portal>

                    <TransactionForm
                        buttonLabel=""
                        envelopeId={envelopeId}
                        allEnvelopes={allEnvelopes}
                        externalOpen={addFormOpen}
                        onExternalClose={() => setAddFormOpen(false)}
                    />
                </>
            }
        />
    );
}
