import { formatPaymentMethodLabel, isPaymentOverdue } from "src/utils/paymentMethod";
import { useCallback, useState } from "react";
import {
    Box,
    Chip,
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
    Edit,
    Share,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { TransactionForm } from "src/features/transactions/components/organisms/TransactionForm";
import { QuickEntryDialog } from "src/features/transactions/components/organisms/QuickEntryDialog";
import { TransactionEntriesModal } from "src/features/transactions/components/organisms/TransactionEntriesModal";
import { ShareWithGroupModal } from "src/features/groups/components/ShareWithGroupModal";
import {
    TransactionEntry,
    Transactions,
    TransactionsUpdateStatus,
} from "src/types/Transactions";
import { useDeleteTransactions } from "src/features/transactions/api/useDeleteTransactions";
import { useUpdateStatusTransactions } from "src/features/transactions/api/useUpdateStatusTransactions";
import { Pagination } from "src/types/Pagination";
import { ITable } from "src/shared/hooks/useTable";
import { Envelopes } from "src/types/Envelopes";
import { useTranslation } from "react-i18next";
import { usePaths } from "src/hooks/usePaths";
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
    onOpenEntriesModal: (tx: Transactions) => void;
    getTranslatedDescription: (desc: string, isTranslatable?: boolean) => string;
    envelopeId: string;
    allEnvelopes?: Envelopes[];
    supportsEntries: boolean;
    hideDivider: boolean;
    readOnly?: boolean;
    showEnvelope?: boolean;
    defaultCreditCardId?: string;
};

function TransactionItem({
    transaction,
    onUpdateStatus,
    onDelete,
    onOpenEntriesModal,
    getTranslatedDescription,
    envelopeId,
    allEnvelopes,
    supportsEntries,
    hideDivider,
    readOnly = false,
    showEnvelope = false,
    defaultCreditCardId,
}: TransactionItemProps) {
    const { t } = useTranslation();
    const [editOpen, setEditOpen] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);
    const [quickEntryOpen, setQuickEntryOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<TransactionEntry | null>(null);

    const { description, amount, paymentMethod, status, type, isTranslatable, creditCardName } = transaction;
    const translatedDesc = getTranslatedDescription(description, isTranslatable);
    const isDebit = type === "Debit";
    const allEntries: TransactionEntry[] =
        transaction.entries && transaction.entries.length > 0
            ? transaction.entries
            : [
                  {
                      amount: Number(amount),
                      date: transaction.date,
                      status,
                      paymentMethod,
                      creditCardId: transaction.creditCardId,
                      creditCardName,
                      creditCardDueDay: transaction.creditCardDueDay,
                      creditCardClosingDay: transaction.creditCardClosingDay,
                  },
              ];
    const entries: TransactionEntry[] = defaultCreditCardId
        ? allEntries.filter((entry) => {
              const entryMethod = entry.paymentMethod ?? paymentMethod;
              const entryCardId =
                  entry.creditCardId ?? (!entry.paymentMethod ? transaction.creditCardId : undefined);
              return (
                  entryCardId === defaultCreditCardId &&
                  entryMethod === "envelope.transaction.payment_method.CreditCard"
              );
          })
        : allEntries;
    const displayAmount = defaultCreditCardId
        ? Math.round(entries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0) * 100) / 100
        : Number(amount);

    const isOverdue =
        transaction.entries && transaction.entries.length > 0
            ? entries.some((e) =>
                  isPaymentOverdue(
                      e.status ?? status,
                      e.date,
                      e.paymentMethod ?? paymentMethod,
                      e.creditCardDueDay ?? transaction.creditCardDueDay,
                      e.creditCardClosingDay ?? transaction.creditCardClosingDay
                  )
              )
            : isPaymentOverdue(
                  status,
                  transaction.date,
                  paymentMethod,
                  transaction.creditCardDueDay,
                  transaction.creditCardClosingDay
              );
    const effectiveStatus = isOverdue ? "transaction.status.overdue" : status;
    const chipColor = STATUS_CHIP_COLOR[effectiveStatus] ?? "default";
    const isReallocation = paymentMethod === "envelope.transaction.payment_method.Reallocation";

    const entryCount = entries.length;
    const paidCount = entries.filter((e) => e.status === "transaction.status.completed").length;
    const isPartiallyPaid = entryCount > 1 && paidCount > 0 && paidCount < entryCount;
    const uniqueEntryPaymentLabels = Array.from(
        new Set(
            entries
                .map((entry) =>
                    formatPaymentMethodLabel(
                        entry.paymentMethod ?? paymentMethod,
                        entry.creditCardName ?? (entry.paymentMethod ? undefined : creditCardName),
                        t
                    )
                )
                .filter((label): label is string => Boolean(label))
        )
    );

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
            <Box
                onClick={() => {
                    if (supportsEntries && entryCount > 1) {
                        onOpenEntriesModal(transaction);
                    } else if (!readOnly) {
                        setEditOpen(true);
                    }
                }}
                sx={{
                    cursor: (supportsEntries && entryCount > 1) || !readOnly ? "pointer" : "default",
                }}
            >
                <ItemRow
                    hideDivider={hideDivider}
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
                                {(!supportsEntries || entryCount === 1) && uniqueEntryPaymentLabels.length > 0 && (
                                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap alignItems="center">
                                        {uniqueEntryPaymentLabels.map((label) => (
                                            <Chip
                                                key={label}
                                                label={label}
                                                size="small"
                                                variant="outlined"
                                                sx={{ height: 18, fontSize: "0.65rem" }}
                                            />
                                        ))}
                                    </Stack>
                                )}
                                {supportsEntries && entryCount > 1 && (
                                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap alignItems="center">
                                        <Chip
                                            label={
                                                isPartiallyPaid
                                                    ? t("transaction.entries.paid_ratio", {
                                                          paid: paidCount,
                                                          total: entryCount,
                                                      })
                                                    : t("transaction.entries.count", {
                                                          count: entryCount,
                                                      })
                                            }
                                            size="small"
                                            variant="outlined"
                                            color={isPartiallyPaid ? "info" : "default"}
                                            sx={{ height: 18, fontSize: "0.65rem" }}
                                        />
                                        {uniqueEntryPaymentLabels.map((label) => (
                                            <Chip
                                                key={label}
                                                label={label}
                                                size="small"
                                                variant="outlined"
                                                sx={{ height: 18, fontSize: "0.65rem" }}
                                            />
                                        ))}
                                    </Stack>
                                )}
                                {showEnvelope && (() => {
                                    const rowEnv = allEnvelopes?.find((e) => e.id === transaction.envelopeId);
                                    if (!rowEnv) return null;
                                    const envColor = rowEnv.color;
                                    return (
                                        <Chip
                                            label={t(rowEnv.name)}
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                height: 18,
                                                fontSize: "0.65rem",
                                                fontWeight: 600,
                                                borderColor: envColor || undefined,
                                                color: envColor || undefined,
                                                bgcolor: envColor ? alpha(envColor, 0.1) : undefined,
                                            }}
                                        />
                                    );
                                })()}
                                {transaction.splitInfo?.role === "owner" &&
                                    transaction.splitInfo.participants &&
                                    transaction.splitInfo.participants.length > 0 && (() => {
                                        const paidSplits = transaction.splitInfo.participants.filter(
                                            (p) => p.status === "paid"
                                        ).length;
                                        const totalSplits = transaction.splitInfo.participants.length;
                                        const allPaid = paidSplits === totalSplits;
                                        const participantNames = transaction.splitInfo.participants
                                            .map((p) => p.participantName)
                                            .filter(Boolean)
                                            .join(", ");
                                        return (
                                            <Chip
                                                size="small"
                                                color={allPaid ? "success" : "info"}
                                                variant="outlined"
                                                label={t("bill_split.badge_owner", {
                                                    names: participantNames,
                                                    paid: paidSplits,
                                                    total: totalSplits,
                                                })}
                                                sx={{ height: 18, fontSize: "0.65rem" }}
                                            />
                                        );
                                    })()}
                                {transaction.splitInfo?.role === "participant" && (
                                    <Chip
                                        size="small"
                                        color="secondary"
                                        variant="outlined"
                                        label={t("bill_split.badge_participant", {
                                            name: transaction.splitInfo.ownerName || "",
                                        })}
                                        sx={{ height: 18, fontSize: "0.65rem" }}
                                    />
                                )}
                                <Chip
                                    label={
                                        supportsEntries && isPartiallyPaid
                                            ? t("transaction.entries.partial")
                                            : t(effectiveStatus)
                                    }
                                    size="small"
                                    variant="outlined"
                                    color={supportsEntries && isPartiallyPaid ? "info" : chipColor}
                                    onClick={readOnly || isReallocation ? undefined : handleToggle}
                                    sx={{
                                        height: 18,
                                        fontSize: "0.65rem",
                                        cursor: readOnly || isReallocation ? "default" : "pointer",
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
                                    {isDebit ? "−" : "+"} {fCurrency(displayAmount)}
                                </Typography>
                            </Stack>
                        ),
                        menuActions: readOnly
                            ? undefined
                            : [
                                  ...(supportsEntries && !isReallocation
                                      ? [
                                            {
                                                label: t("common.add"),
                                                icon: <Add fontSize="small" />,
                                                onClick: () => {
                                                    setEditingEntry(null);
                                                    setQuickEntryOpen(true);
                                                },
                                            },
                                        ]
                                      : []),
                                  {
                                      label: t("groups.share.action"),
                                      icon: <Share fontSize="small" />,
                                      onClick: () => setShareOpen(true),
                                  },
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

            <TransactionForm
                data={transaction}
                buttonLabel=""
                envelopeId={envelopeId}
                allEnvelopes={allEnvelopes}
                showEnvelopeSelector={showEnvelope}
                externalOpen={editOpen}
                onExternalClose={() => setEditOpen(false)}
            />

            <ShareWithGroupModal
                open={shareOpen}
                onClose={() => setShareOpen(false)}
                resourceType="transaction"
                resourceId={transaction.id}
                resourceLabel={translatedDesc}
            />

            {supportsEntries && (
                <QuickEntryDialog
                    open={quickEntryOpen}
                    onClose={() => {
                        setQuickEntryOpen(false);
                        setEditingEntry(null);
                    }}
                    transactionId={transaction.id}
                    transactionDescription={translatedDesc}
                    entry={editingEntry}
                    defaultCreditCardId={defaultCreditCardId}
                    hidePaymentMethod={!editingEntry && Boolean(defaultCreditCardId)}
                />
            )}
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
    readOnly?: boolean;
    showEnvelope?: boolean;
    defaultCreditCardId?: string;
};

export function TransactionList({
    envelopeId,
    transactions,
    table,
    allEnvelopes,
    typeFilter = "both",
    onTypeFilterChange,
    readOnly = false,
    showEnvelope = false,
    defaultCreditCardId,
}: TransactionListProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const paths = usePaths();

    const activeEnvelope = allEnvelopes?.find((env) => env.id === envelopeId);
    const supportsEntries =
        activeEnvelope?.name !== "debts" && activeEnvelope?.name !== "goals";

    const [addFormOpen, setAddFormOpen] = useState(false);
    const [selectedModalTxId, setSelectedModalTxId] = useState<string | null>(null);

    const selectedModalTx =
        transactions?.data.find((tx) => tx.id === selectedModalTxId) ?? null;

    const deleteTransactionMutation = useDeleteTransactions();
    const updateStatusTransactionMutation = useUpdateStatusTransactions();

    const DeleteTransaction = useCallback(
        (id: string) => deleteTransactionMutation.mutate(id),
        [deleteTransactionMutation]
    );

    const UpdateStatusTransaction = useCallback(
        (data: TransactionsUpdateStatus) => updateStatusTransactionMutation.mutate(data),
        [updateStatusTransactionMutation]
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
            resetKey={`${envelopeId}-${defaultCreditCardId ?? ""}-${typeFilter}`}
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
                            onOpenEntriesModal={(tx) => setSelectedModalTxId(tx.id)}
                            getTranslatedDescription={getTranslatedDescription}
                            envelopeId={item.envelopeId || envelopeId}
                            allEnvelopes={allEnvelopes}
                            supportsEntries={supportsEntries}
                            hideDivider={hideDivider}
                            readOnly={readOnly}
                            showEnvelope={showEnvelope}
                            defaultCreditCardId={defaultCreditCardId}
                        />
                    )}
                />
            )}
            footer={
                <>
                    {!readOnly && (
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
                                    {!showEnvelope && (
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
                                    )}
                                </SpeedDial>
                            </Portal>

                            <TransactionForm
                                buttonLabel=""
                                envelopeId={envelopeId || allEnvelopes?.[0]?.id || ""}
                                allEnvelopes={allEnvelopes}
                                showEnvelopeSelector={showEnvelope}
                                defaultCreditCardId={defaultCreditCardId}
                                hidePaymentMethod={Boolean(defaultCreditCardId)}
                                externalOpen={addFormOpen}
                                onExternalClose={() => setAddFormOpen(false)}
                            />
                        </>
                    )}

                    {supportsEntries && (
                        <TransactionEntriesModal
                            transaction={selectedModalTx}
                            translatedDescription={
                                selectedModalTx
                                    ? getTranslatedDescription(
                                          selectedModalTx.description,
                                          selectedModalTx.isTranslatable
                                      )
                                    : ""
                            }
                            open={!!selectedModalTx}
                            onClose={() => setSelectedModalTxId(null)}
                            readOnly={readOnly}
                            defaultCreditCardId={defaultCreditCardId}
                        />
                    )}
                </>
            }
        />
    );
}
