import { useCallback, useState } from "react";
import { formatPaymentMethodLabel } from "src/utils/paymentMethod";
import { Card, Chip, IconButton, TableContainer, Table, TableBody, TablePagination, TableRow, TableCell, Tooltip } from "@mui/material";
import SkeletonLoading from "src/shared/ui/atoms/skeleton/SkeletonLoading";
import { ITable } from "src/shared/hooks/useTable";
import { TableNoData } from "src/shared/ui/organisms/table/TableNoData";
import { CustomTableRow } from "src/shared/ui/organisms/table/TableRow";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { CustomTableHead } from "src/shared/ui/organisms/table/TableHead";
import { TableToolbar } from "src/shared/ui/organisms/table/TableToolbar";
import { FixedExpenseForm } from "src/features/settings/components/organisms/FixedExpenseForm";
import { ShareWithGroupModal } from "src/features/groups/components/ShareWithGroupModal";
import { Envelopes } from "src/types/Envelopes";
import { FixedExpenses } from "src/types/FixedExpenses";
import { Pagination } from "src/types/Pagination";
import { useDeleteFixedExpenses } from "src/features/settings/api/useDeleteFixedExpenses";
import { useDeleteAllFixedExpenses } from "src/features/settings/api/useDeleteAllFixedExpenses";
import { useTranslation } from "react-i18next";
import { fCurrency } from "src/utils/format-number";
import { labelDisplayedRows } from "src/shared/ui/atoms/labelDisplayedRows/LabelDisplayedRows";


type FixedExpenseTableProps = {
    envelopes: Envelopes[];
    fixedExpenses: Pagination<FixedExpenses> | undefined
    table: ITable
}
export function FixedExpenseTable({ envelopes, fixedExpenses, table }: FixedExpenseTableProps) {
    const { t, i18n } = useTranslation();
    const [sharingFixedExpense, setSharingFixedExpense] = useState<FixedExpenses | null>(null);


    const deleteFixedExpenseMutation = useDeleteFixedExpenses();
    const deleteAllFixedExpensesMutation = useDeleteAllFixedExpenses();

    const DeleteFixedExpense = useCallback((id: string) => {
        deleteFixedExpenseMutation.mutate(id)
    }, [deleteFixedExpenseMutation]);

    const DeleteSelectedFixedExpenses = useCallback(() => {
        if (table.selected.length === 0) return;
        deleteAllFixedExpensesMutation.mutate(table.selected, {
            onSuccess: () => table.onSelectAllRows(false, []),
        });
    }, [deleteAllFixedExpensesMutation, table]);

    const FixedExpenseRow = (row: FixedExpenses, deleteFixedExpense: (id: string) => void) => {
        const { id } = row;


        const handleDeleteFixedExpense = () => {
            deleteFixedExpense(id)
        }
        const { description, envelopeId, amount, paymentDay, paymentMethod, creditCardName } = row;

        return (<CustomTableRow
            key={id}
            selected={table.selected.includes(id)}
            onSelectRow={() => table.onSelectRow(id)}
            rowKeys={[
                t(envelopes.find(envelope => envelope.id === envelopeId)?.name ?? ""),
                description,
                fCurrency(amount),
                <Chip
                    label={
                        formatPaymentMethodLabel(
                            paymentMethod ?? 'envelope.transaction.payment_method.Cash',
                            creditCardName,
                            t
                        ) ?? ''
                    }
                    size="small"
                    variant="outlined"
                    sx={{ height: 22, fontSize: "0.75rem" }}
                />,
                paymentDay]}
            extraActions={
                <Tooltip title={t("groups.share.action")}>
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSharingFixedExpense(row);
                        }}
                    >
                        <Iconify icon="solar:share-bold" />
                    </IconButton>
                </Tooltip>
            }
            form={<FixedExpenseForm
                key={id}
                envelopes={envelopes ?? []}
                data={row}
                buttonIcon={<Iconify icon="solar:pen-bold" />}
                buttonLabel={t('common.edit')} />}
            handleDelete={handleDeleteFixedExpense} />)

    }

    return (
        <Card sx={{ width: "100%", borderRadius: 0, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", border: `1px solid var(--layout-nav-border-color)` }}>
            <TableToolbar
                numSelected={table.selected.length}
                form={<FixedExpenseForm envelopes={envelopes ?? []} buttonLabel={t('common.add')} />}
                onDeleteSelected={DeleteSelectedFixedExpenses}
            />

            <TableContainer sx={{ overflow: "auto", flex: 1, minHeight: 0 }}>
                <Table sx={{ minWidth: 800 }}>
                    {fixedExpenses && fixedExpenses.data.length > 0 ? <CustomTableHead
                        order={table.order}
                        orderBy={table.orderBy}
                        rowCount={fixedExpenses.data.length}
                        numSelected={table.selected.length}
                        onSort={table.onSort}
                        onSelectAllRows={(checked) =>
                            table.onSelectAllRows(
                                checked,
                                fixedExpenses.data.map((investment) => investment.id!)
                            )
                        }
                        headLabel={[
                            { id: "envelope", label: t('settings.fixed_expense.table.headers.envelope') },
                            { id: "description", label: t('settings.fixed_expense.table.headers.description') },
                            { id: "amount", label: t('settings.fixed_expense.table.headers.amount') },
                            { id: "paymentMethod", label: t('envelope.transaction.payment_method_label') },
                            { id: "paymentDay", label: t('settings.fixed_expense.table.headers.payment_day') },
                            { id: "" },
                        ]}
                    /> : <></>}

                    <TableBody>
                        {!fixedExpenses ? (
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <SkeletonLoading count={5} height={60} />
                                </TableCell>
                            </TableRow>
                        ) : fixedExpenses.data.length < 1
                            ?
                            <TableNoData message={t('settings.fixed_expense.table.no_data')} />
                            :
                            fixedExpenses.data.map(fixedExpense => (FixedExpenseRow(fixedExpense, DeleteFixedExpense)))
                        }
                    </TableBody>
                </Table>
            </TableContainer>
            {fixedExpenses && fixedExpenses.data.length > 0 ? <TablePagination
                labelRowsPerPage={t("pagination.rows_per_page")}
                        labelDisplayedRows={labelDisplayedRows}
                component="div"
                page={table.page}
                count={fixedExpenses.totalItems}
                rowsPerPage={table.rowsPerPage}
                onPageChange={table.onChangePage}
                rowsPerPageOptions={[5, 10, 25]}
                onRowsPerPageChange={table.onChangeRowsPerPage}
                sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}` }}
            /> : <></>}

            <ShareWithGroupModal
                open={Boolean(sharingFixedExpense)}
                onClose={() => setSharingFixedExpense(null)}
                resourceType="fixed_expense"
                resourceId={sharingFixedExpense?.id}
                resourceLabel={sharingFixedExpense?.description}
            />
        </Card>
    )
}