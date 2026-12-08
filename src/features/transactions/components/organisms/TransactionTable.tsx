import { formatPaymentMethodLabel, isPaymentOverdue } from "src/utils/paymentMethod";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    Checkbox,
    Chip,
    Collapse,
    IconButton,
    MenuItem,
    MenuList,
    Popover,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
    menuItemClasses,
} from "@mui/material";
import {
    Add,
    DeleteOutline,
    EditOutlined,
    KeyboardArrowDown,
    KeyboardArrowUp,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useDateFormat } from "src/hooks/useDateFormat";
import { ITable } from "src/shared/hooks/useTable";
import { TableNoData } from "src/shared/ui/organisms/table/TableNoData";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { CustomTableHead } from "src/shared/ui/organisms/table/TableHead";
import { TableToolbar } from "src/shared/ui/organisms/table/TableToolbar";
import Chips from "src/shared/ui/atoms/chip/chip";
import { TransactionForm } from "src/features/transactions/components/organisms/TransactionForm";
import { QuickEntryDialog } from "src/features/transactions/components/organisms/QuickEntryDialog";
import { TransactionEntriesModal } from "src/features/transactions/components/organisms/TransactionEntriesModal";
import { useCurrency } from "src/hooks/useCurrency";
import { Pagination } from "src/types/Pagination";
import {
    TransactionEntry,
    Transactions,
    TransactionsStatus,
    TransactionsUpdateStatus,
} from "src/types/Transactions";
import { Envelopes } from "src/types/Envelopes";
import { useDeleteTransactions } from "src/features/transactions/api/useDeleteTransactions";
import { useUpdateStatusTransactions } from "src/features/transactions/api/useUpdateStatusTransactions";
import {
    useDeleteTransactionEntry,
    useUpdateTransactionEntryStatus,
} from "src/features/transactions/api/useTransactionEntries";
import { useTranslation } from "react-i18next";
import { usePaths } from "src/hooks/usePaths";
import { fCurrency } from "src/utils/format-number";
import { labelDisplayedRows } from "src/shared/ui/atoms/labelDisplayedRows/LabelDisplayedRows";
import dayjs from "dayjs";

type TransactionTableProps = {
    envelopeId: string;
    transactions: Pagination<Transactions> | undefined;
    table: ITable;
    activeBorderColor: string;
    allEnvelopes?: Envelopes[];
    typeFilter?: string;
    onTypeFilterChange?: (type: string) => void;
};

type ExpandableRowProps = {
    row: Transactions;
    selected: boolean;
    onSelectRow: () => void;
    envelopeId: string;
    allEnvelopes?: Envelopes[];
    supportsEntries: boolean;
    onDelete: (id: string) => void;
    onUpdateStatus: (data: TransactionsUpdateStatus) => void;
    onUpdateEntryStatus: (transactionId: string, entryId: string, status: TransactionsStatus) => void;
    onDeleteEntry: (transactionId: string, entryId: string) => void;
    onOpenEntriesModal: (tx: Transactions) => void;
    getTranslatedDescription: (desc: string, isTranslatable?: boolean) => string;
    formatDate: (date: any) => string;
};

function ExpandableTransactionRow({
    row,
    selected,
    onSelectRow,
    envelopeId,
    allEnvelopes,
    supportsEntries,
    onDelete,
    onUpdateStatus,
    onUpdateEntryStatus,
    onDeleteEntry,
    onOpenEntriesModal,
    getTranslatedDescription,
    formatDate,
}: ExpandableRowProps) {
    const { t } = useTranslation();
    const { symbol, format } = useCurrency();
    const [expanded, setExpanded] = useState(false);
    const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
    const [editTxOpen, setEditTxOpen] = useState(false);
    const [quickEntryOpen, setQuickEntryOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<TransactionEntry | null>(null);

    const { id, description, amount, paymentMethod, date, status, type, isTranslatable, creditCardName } = row;
    const translatedDesc = getTranslatedDescription(description, isTranslatable);
    const entries: TransactionEntry[] =
        row.entries && row.entries.length > 0
            ? row.entries
            : [
                  {
                      amount: Number(amount),
                      date,
                      status,
                      paymentMethod,
                      creditCardId: row.creditCardId,
                      creditCardName,
                      creditCardDueDay: row.creditCardDueDay,
                      creditCardClosingDay: row.creditCardClosingDay,
                  },
              ];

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
    const isOverdue =
        row.entries && row.entries.length > 0
            ? entries.some((e) =>
                  isPaymentOverdue(
                      e.status ?? status,
                      e.date,
                      e.paymentMethod ?? paymentMethod,
                      e.creditCardDueDay ?? row.creditCardDueDay,
                      e.creditCardClosingDay ?? row.creditCardClosingDay
                  )
              )
            : isPaymentOverdue(
                  status,
                  date,
                  paymentMethod,
                  row.creditCardDueDay,
                  row.creditCardClosingDay
              );

    const handleOpenQuickAdd = (e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingEntry(null);
        setQuickEntryOpen(true);
    };

    const handleOpenEditEntry = (entry: TransactionEntry) => {
        setEditingEntry(entry);
        setQuickEntryOpen(true);
    };

    return (
        <Fragment>
            <TableRow
                hover
                tabIndex={-1}
                role="checkbox"
                selected={selected}
                onClick={supportsEntries ? () => onOpenEntriesModal(row) : undefined}
                sx={{
                    cursor: supportsEntries ? "pointer" : "default",
                    "& > *": { borderBottom: supportsEntries && expanded ? "unset" : undefined },
                }}
            >
                <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                    <Stack direction="row" alignItems="center">
                        <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
                        {supportsEntries && (
                            <IconButton
                                size="small"
                                aria-label="expand row"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setExpanded((prev) => !prev);
                                }}
                            >
                                {expanded ? (
                                    <KeyboardArrowUp fontSize="small" />
                                ) : (
                                    <KeyboardArrowDown fontSize="small" />
                                )}
                            </IconButton>
                        )}
                    </Stack>
                </TableCell>

                <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="subtitle2">
                            {translatedDesc}
                        </Typography>
                        {supportsEntries && entryCount > 1 && (
                            <Chip
                                size="small"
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
                                color={isPartiallyPaid ? "info" : "default"}
                                variant="outlined"
                                sx={{ height: 22, fontSize: "0.72rem" }}
                            />
                        )}
                    </Stack>
                </TableCell>

                <TableCell>
                    {type === "Debit"
                        ? t("envelope.transaction.type.debit")
                        : t("envelope.transaction.type.credit")}
                </TableCell>

                <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                        {symbol} {format(Number(amount))}
                    </Typography>
                </TableCell>

                <TableCell>
                    {uniqueEntryPaymentLabels.length > 0 ? (
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {uniqueEntryPaymentLabels.map((label) => (
                                <Chip
                                    key={label}
                                    label={label}
                                    size="small"
                                    variant="outlined"
                                    sx={{ height: 22, fontSize: "0.75rem" }}
                                />
                            ))}
                        </Stack>
                    ) : (
                        "—"
                    )}
                </TableCell>

                <TableCell>{formatDate(date)}</TableCell>

                <TableCell>
                    {supportsEntries && isPartiallyPaid ? (
                        <Chip
                            label={t("transaction.entries.partial")}
                            color="info"
                            sx={{ color: "white", cursor: "pointer" }}
                            onClick={(e) => {
                                e.stopPropagation();
                                onUpdateStatus({
                                    id,
                                    status: "transaction.status.completed",
                                });
                            }}
                        />
                    ) : (
                        <Box
                            component="span"
                            sx={{ display: "inline-flex" }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Chips
                                label={t(status)}
                                labels={[
                                    t("transaction.status.paid"),
                                    isOverdue
                                        ? t("transaction.status.overdue")
                                        : t("transaction.status.pending"),
                                ]}
                                nonMatchColor={isOverdue ? "error" : "warning"}
                                fieldName="transaction.status.completed"
                                click={() =>
                                    onUpdateStatus({
                                        id,
                                        status:
                                            status === "transaction.status.completed"
                                                ? "transaction.status.pending"
                                                : "transaction.status.completed",
                                    })
                                }
                            />
                        </Box>
                    )}
                </TableCell>

                <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
                        {supportsEntries && !isReallocation && (
                            <Tooltip title={t("transaction.entries.quick_add_tooltip")}>
                                <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={handleOpenQuickAdd}
                                >
                                    <Add fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        <IconButton
                            onClick={(e) => {
                                e.stopPropagation();
                                setOpenPopover(e.currentTarget);
                            }}
                        >
                            <Iconify icon="eva:more-vertical-fill" />
                        </IconButton>
                    </Stack>
                </TableCell>
            </TableRow>

            {supportsEntries && (
            <TableRow>
                <TableCell colSpan={8} sx={{ py: 0, bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02) }}>
                    <Collapse in={expanded} timeout="auto" unmountOnExit>
                        <Box sx={{ py: 1.5, px: 3 }}>
                            <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                sx={{ mb: 1 }}
                            >
                                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase" }}>
                                    {t("transaction.entries.section_title")}{" "}
                                    ({entryCount})
                                </Typography>
                                {!isReallocation && (
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<Add fontSize="small" />}
                                        onClick={handleOpenQuickAdd}
                                    >
                                        {t("common.add")}
                                    </Button>
                                )}
                            </Stack>

                            <Table size="small">
                                <TableBody>
                                    {entries.map((entry, idx) => {
                                        const rawEntryStatus = entry.status ?? status;
                                        const entryPaymentMethod = entry.paymentMethod ?? paymentMethod;
                                        const isEntryOverdue = isPaymentOverdue(
                                            rawEntryStatus,
                                            entry.date,
                                            entryPaymentMethod,
                                            entry.creditCardDueDay ?? row.creditCardDueDay,
                                            entry.creditCardClosingDay ?? row.creditCardClosingDay
                                        );
                                        const entryStatus = isEntryOverdue
                                            ? "transaction.status.overdue"
                                            : rawEntryStatus;
                                        const isCompleted = entryStatus === "transaction.status.completed";
                                        const entryPaymentLabel = formatPaymentMethodLabel(
                                            entryPaymentMethod,
                                            entry.creditCardName,
                                            t
                                        );
                                        return (
                                            <TableRow
                                                key={entry.id ?? idx}
                                                sx={{
                                                    "&:last-child td": { borderBottom: 0 },
                                                }}
                                            >
                                                <TableCell sx={{ width: 140, color: "text.secondary" }}>
                                                    {formatDate(entry.date)}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color={entry.note ? "text.primary" : "text.disabled"}>
                                                        {entry.note || "—"}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ width: 160 }}>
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
                                                <TableCell sx={{ width: 140 }}>
                                                    <Typography variant="subtitle2" fontWeight={600}>
                                                        {fCurrency(entry.amount)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ width: 140 }}>
                                                    <Chip
                                                        size="small"
                                                        variant={isCompleted ? "filled" : "outlined"}
                                                        color={isCompleted ? "success" : isEntryOverdue ? "error" : "warning"}
                                                        label={t(entryStatus)}
                                                        onClick={() => {
                                                            if (isReallocation) return;
                                                            if (entry.id) {
                                                                onUpdateEntryStatus(
                                                                    id,
                                                                    entry.id,
                                                                    isCompleted
                                                                        ? "transaction.status.pending"
                                                                        : "transaction.status.completed"
                                                                );
                                                            } else {
                                                                onUpdateStatus({
                                                                    id,
                                                                    status: isCompleted
                                                                        ? "transaction.status.pending"
                                                                        : "transaction.status.completed",
                                                                });
                                                            }
                                                        }}
                                                        sx={{ cursor: isReallocation ? "default" : "pointer" }}
                                                    />
                                                </TableCell>
                                                <TableCell align="right" sx={{ width: 100 }}>
                                                    {entry.id && !isReallocation && (
                                                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                                            <Tooltip title={t("common.edit")}>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleOpenEditEntry(entry)}
                                                                >
                                                                    <EditOutlined fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title={t("common.delete")}>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => onDeleteEntry(id, entry.id!)}
                                                                >
                                                                    <DeleteOutline fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Stack>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
            )}

            <Popover
                open={!!openPopover}
                anchorEl={openPopover}
                onClose={() => setOpenPopover(null)}
                anchorOrigin={{ vertical: "top", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <MenuList
                    disablePadding
                    sx={{
                        p: 0.5,
                        gap: 0.5,
                        width: 160,
                        display: "flex",
                        flexDirection: "column",
                        [`& .${menuItemClasses.root}`]: {
                            px: 1,
                            gap: 1.5,
                            borderRadius: 0.75,
                            [`&.${menuItemClasses.selected}`]: { bgcolor: "action.selected" },
                        },
                    }}
                >
                    {supportsEntries && !isReallocation && (
                        <MenuItem
                            onClick={() => {
                                setOpenPopover(null);
                                setEditingEntry(null);
                                setQuickEntryOpen(true);
                            }}
                        >
                            <Add fontSize="small" />
                            {t("common.add")}
                        </MenuItem>
                    )}
                    <MenuItem
                        onClick={() => {
                            setOpenPopover(null);
                            setEditTxOpen(true);
                        }}
                    >
                        <Iconify icon="solar:pen-bold" />
                        {t("common.edit")}
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setOpenPopover(null);
                            onDelete(id);
                        }}
                        sx={{ color: "error.main" }}
                    >
                        <Iconify icon="solar:trash-bin-trash-bold" />
                        {t("common.delete")}
                    </MenuItem>
                </MenuList>
            </Popover>

            <TransactionForm
                data={row}
                buttonLabel={t("common.edit")}
                envelopeId={envelopeId}
                allEnvelopes={allEnvelopes}
                externalOpen={editTxOpen}
                onExternalClose={() => setEditTxOpen(false)}
            />

            {supportsEntries && (
                <QuickEntryDialog
                    open={quickEntryOpen}
                    onClose={() => {
                        setQuickEntryOpen(false);
                        setEditingEntry(null);
                    }}
                    transactionId={id}
                    transactionDescription={translatedDesc}
                    entry={editingEntry}
                />
            )}
        </Fragment>
    );
}

export function TransactionTable({
    envelopeId,
    transactions,
    table,
    activeBorderColor,
    allEnvelopes,
    typeFilter,
    onTypeFilterChange,
}: TransactionTableProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const paths = usePaths();
    const { formatDate } = useDateFormat();
    const [selectedModalTxId, setSelectedModalTxId] = useState<string | null>(null);

    const activeEnvelope = allEnvelopes?.find((env) => env.id === envelopeId);
    const supportsEntries =
        activeEnvelope?.name !== "debts" && activeEnvelope?.name !== "goals";

    useEffect(() => {
        setSelectedModalTxId(null);
    }, [envelopeId]);

    const selectedModalTx =
        transactions?.data.find((tx) => tx.id === selectedModalTxId) ?? null;

    const deleteTransactionMutation = useDeleteTransactions();
    const updateStatusTransactionMutation = useUpdateStatusTransactions();
    const updateEntryStatusMutation = useUpdateTransactionEntryStatus();
    const deleteEntryMutation = useDeleteTransactionEntry();

    const DeleteTransaction = useCallback(
        (id: string) => {
            deleteTransactionMutation.mutate(id);
        },
        [deleteTransactionMutation]
    );

    const DeleteSelectedTransactions = useCallback(async () => {
        if (table.selected.length === 0) return;
        await Promise.all(table.selected.map((id) => deleteTransactionMutation.mutateAsync(id)));
        table.onSelectAllRows(false, []);
    }, [deleteTransactionMutation, table]);

    const UpdateStatusTransaction = useCallback(
        (data: TransactionsUpdateStatus) => {
            updateStatusTransactionMutation.mutate(data);
        },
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
        (desc: string, descriptionIsTranslatable?: boolean) => {
            if (!descriptionIsTranslatable) return desc;
            const [key, arg] = desc.split("|");
            if (arg) {
                const translatedArg = t(arg);
                return t(key, { name: translatedArg });
            }
            return t(key);
        },
        [t]
    );

    return (
        <Card
            sx={{
                position: "relative",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
                boxShadow: "none",
                borderRadius: 0,
                border: `1px solid var(--layout-nav-border-color)`,
            }}
        >
            <TableToolbar
                numSelected={table.selected.length}
                form={
                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            startIcon={<Iconify icon="solar:transfer-vertical-bold-duotone" />}
                            onClick={() => navigate(paths.reallocation)}
                        >
                            {t("common.reallocate")}
                        </Button>
                        <TransactionForm
                            buttonLabel={t("common.add")}
                            envelopeId={envelopeId}
                            allEnvelopes={allEnvelopes}
                        />
                    </Box>
                }
                typeFilter={typeFilter}
                onTypeFilterChange={onTypeFilterChange}
                onDeleteSelected={DeleteSelectedTransactions}
            />

            <TableContainer
                sx={{ overflow: "auto", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}
            >
                {transactions && transactions.data.length < 1 ? (
                    <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <TableNoData message={t("transaction.empty")} inTable={false} />
                    </Box>
                ) : (
                    <Table sx={{ minWidth: 800 }}>
                        <CustomTableHead
                            order={table.order}
                            orderBy={table.orderBy}
                            rowCount={transactions?.data.length ?? 0}
                            numSelected={table.selected.length}
                            onSort={table.onSort}
                            onSelectAllRows={(checked) =>
                                table.onSelectAllRows(
                                    checked,
                                    transactions?.data.map((transaction) => transaction.id!) ?? []
                                )
                            }
                            headLabel={[
                                { id: "description", label: t("transaction.headers.description") },
                                { id: "type", label: t("transaction.headers.type") },
                                { id: "amount", label: t("transaction.headers.amount") },
                                { id: "paymentMethod", label: t("transaction.headers.payment_method") },
                                { id: "date", label: t("transaction.headers.date") },
                                { id: "status", label: t("transaction.headers.status") },
                                { id: "" },
                            ]}
                            activeBorderColor={activeBorderColor}
                        />
                        <TableBody>
                            {transactions?.data.map((transaction) => (
                                <ExpandableTransactionRow
                                    key={transaction.id}
                                    row={transaction}
                                    selected={table.selected.includes(transaction.id)}
                                    onSelectRow={() => table.onSelectRow(transaction.id)}
                                    envelopeId={envelopeId}
                                    allEnvelopes={allEnvelopes}
                                    supportsEntries={supportsEntries}
                                    onDelete={DeleteTransaction}
                                    onUpdateStatus={UpdateStatusTransaction}
                                    onUpdateEntryStatus={handleUpdateEntryStatus}
                                    onDeleteEntry={handleDeleteEntry}
                                    onOpenEntriesModal={(tx) => setSelectedModalTxId(tx.id)}
                                    getTranslatedDescription={getTranslatedDescription}
                                    formatDate={formatDate}
                                />
                            ))}
                        </TableBody>
                    </Table>
                )}
            </TableContainer>
            {transactions && transactions.data.length > 0 ? (
                <TablePagination
                    labelRowsPerPage={t("pagination.rows_per_page")}
                    labelDisplayedRows={labelDisplayedRows}
                    component="div"
                    page={table.page}
                    count={transactions.totalItems}
                    rowsPerPage={table.rowsPerPage}
                    onPageChange={table.onChangePage}
                    rowsPerPageOptions={[5, 10, 25]}
                    onRowsPerPageChange={table.onChangeRowsPerPage}
                    sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}` }}
                />
            ) : (
                <></>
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
                />
            )}
        </Card>
    );
}
