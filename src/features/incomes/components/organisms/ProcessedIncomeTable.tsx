import { useCallback, useEffect, } from "react";
import { Box, Card, Chip, TableContainer, Table, TableBody, TablePagination, Typography } from "@mui/material";
import { useDateFormat } from "src/hooks/useDateFormat";
import { ITable, useTable } from "src/shared/hooks/useTable";
import { TableNoData } from "src/shared/ui/organisms/table/TableNoData";
import { CustomTableRow } from "src/shared/ui/organisms/table/TableRow";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { CustomTableHead } from "src/shared/ui/organisms/table/TableHead";
import { TableToolbar } from "src/shared/ui/organisms/table/TableToolbar";
import Chips from "src/shared/ui/atoms/chip/chip";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { IncomeForm } from "src/features/incomes/components/organisms/ProcessedIncomeForm";
import { Pagination } from "src/types/Pagination";
import { ProcessedIncomes } from "src/types/ProcessedIncomes";
// import { useDeleteIncomes } from "src/hooks/mutations/processed-incomes/useDeleteIncomes";
// import { useUpdateIncomes } from "src/hooks/mutations/processed-incomes/useUpdateIncomes";
import { useDeleteProcessedIncomes } from "src/features/incomes/api/useDeleteProcessedIncomes";
import { useDeleteAllProcessedIncomes } from "src/features/incomes/api/useDeleteAllProcessedIncomes";
import { Envelopes } from "src/types/Envelopes";
import { useTranslation } from "react-i18next";
import { fCurrency, fNumber } from "src/utils/format-number";
import { labelDisplayedRows } from "src/shared/ui/atoms/labelDisplayedRows/LabelDisplayedRows";
import { useCurrency } from "src/hooks/useCurrency";


type IncomeTableProps = {
    processedIncomes: Pagination<ProcessedIncomes> | undefined
    totalProcessedIncomes: number | undefined
    table: ITable;
    envelopes: Envelopes[];
    readOnly?: boolean;
}
export function IncomeTable({ processedIncomes, totalProcessedIncomes, table, envelopes, readOnly = false }: IncomeTableProps) {
    const { t, i18n } = useTranslation();
    const { formatDate } = useDateFormat();

    const { symbol } = useCurrency();
    const {
        month,
        year,
    } = SelectedMonthYearStore();

    const deleteIncomeMutation = useDeleteProcessedIncomes();
    const deleteAllIncomesMutation = useDeleteAllProcessedIncomes();

    const DeleteIncome = useCallback((id: string) => {
        deleteIncomeMutation.mutate(id);
    }, [deleteIncomeMutation]);

    const DeleteSelectedIncomes = useCallback(() => {
        if (table.selected.length === 0) return;
        deleteAllIncomesMutation.mutate(table.selected, {
            onSuccess: () => table.onSelectAllRows(false, []),
        });
    }, [deleteAllIncomesMutation, table]);

    // const UpdateStatusIncome = useCallback((data: IncomesUpdateStatus) => {
    //     updateStatusIncomeMutation.mutate(data)
    // }, [updateStatusIncomeMutation]);

    const IncomeRow = (row: ProcessedIncomes, deleteIncome: (id: string) => void) => {
        const { id } = row;

        const handleDeleteIncome = () => {
            deleteIncome(id)
        }
        const { description, totalIncomeProcessed, day: incomeDay, month: incomeMonth, year: incomeYear, isSplitted, envelopeId, isPendingAllocation } = row;

        const envelopeLabel = isPendingAllocation ? (
            <Chip
                size="small"
                color="warning"
                label={t('income.pending_allocation')}
            />
        ) : isSplitted
            ? t('income.table.all')
            : (envelopes.find(e => e.id === envelopeId)?.name ? t(envelopes.find(e => e.id === envelopeId)!.name) : t('income.table.one'));

        // const handleClick = (incomesId: string, newStatus: IncomesStatus) => {
        //     // UpdateStatusIncome({
        //     //     id: incomesId, status: newStatus,
        //     // })
        // }

        return (<CustomTableRow
            key={id}
            readOnly={readOnly}
            selected={table.selected.includes(id)}
            onSelectRow={() => table.onSelectRow(id)}
            rowKeys={[description, `${symbol} ${fNumber(totalIncomeProcessed, { minimumFractionDigits: 2 })}`, formatDate(`${incomeYear}-${incomeMonth}-${incomeDay}`), envelopeLabel]}
            form={<IncomeForm envelopes={envelopes}
                data={row}
                buttonIcon={<Iconify icon="solar:pen-bold" />}
                buttonLabel={t('common.edit')}
            />}
            handleDelete={handleDeleteIncome} />)

    }

    return (
        <Card sx={{ width: "100%", display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, boxShadow: "none", border: `1px solid var(--layout-nav-border-color)`, borderRadius: 0 }}>
            {!readOnly && (
                <TableToolbar
                    numSelected={table.selected.length}
                    form={<IncomeForm envelopes={envelopes} buttonLabel={t('common.add')} />}
                    onDeleteSelected={DeleteSelectedIncomes}
                />
            )}

            <TableContainer sx={{ overflow: "auto", flex: 1, minHeight: 0 }}>
                <Table sx={{ minWidth: 800 }}>
                    {processedIncomes && processedIncomes.data.length > 0 ? <CustomTableHead
                        order={table.order}
                        orderBy={table.orderBy}
                        rowCount={processedIncomes.data.length}
                        numSelected={table.selected.length}
                        onSort={table.onSort}
                        hideCheckbox={readOnly}
                        onSelectAllRows={(checked) =>
                            table.onSelectAllRows(
                                checked,
                                processedIncomes.data.map((processedIncome) => processedIncome.id!)
                            )
                        }
                        headLabel={[
                            { id: "description", label: t('income.table.headers.description') },
                            { id: "amount", label: t('income.table.headers.amount') },
                            { id: "date", label: t('income.table.headers.date') },
                            { id: "envelope", label: t('income.table.headers.envelope') },
                            { id: "" },
                        ]}
                    /> : <></>}

                    <TableBody>
                        {processedIncomes && processedIncomes.data.length < 1
                            ?
                            <TableNoData message={t('income.table.empty')} />
                            :
                            processedIncomes && processedIncomes.data.map(processedIncome => (IncomeRow(processedIncome, DeleteIncome)))
                        }
                    </TableBody>
                </Table>
            </TableContainer>
            {processedIncomes && processedIncomes.data.length > 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
                    {totalProcessedIncomes !== undefined && (
                        <Box sx={{ px: 3, display: 'flex', flexShrink: 0 }}>
                            <Typography variant="subtitle2" color="text.secondary">
                                {t('income.table.total')}:&nbsp;
                            </Typography>
                            <Typography variant="subtitle2" fontWeight="bold">
                                {fCurrency(totalProcessedIncomes)}
                            </Typography>
                        </Box>
                    )}
                    <TablePagination
                        labelRowsPerPage={t("pagination.rows_per_page")}
                        labelDisplayedRows={labelDisplayedRows}
                        component="div"
                        page={table.page}
                        count={processedIncomes.totalItems}
                        rowsPerPage={table.rowsPerPage}
                        onPageChange={table.onChangePage}
                        rowsPerPageOptions={[5, 10, 25]}
                        onRowsPerPageChange={table.onChangeRowsPerPage}
                        sx={{ flex: 1 }}
                    />
                </Box>
            ) : <></>}
        </Card>
    )
}
export { IncomeTable as ProcessedIncomeTable };
