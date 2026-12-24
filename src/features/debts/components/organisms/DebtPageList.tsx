import { useCallback, useState } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DebtForm } from "src/features/debts/components/organisms/DebtForm";
import { DebtPageItem } from "src/features/debts/components/molecules/DebtPageItem";
import { ItemList } from "src/shared/ui/molecules/itemList/ItemList";
import { useDeleteDebts } from "src/features/debts/api/useDeleteDebts";
import AddButton from "src/shared/ui/atoms/addButton/addButton";
import { Debts } from "src/types/Debts";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { ITable } from "src/shared/hooks/useTable";
import { useTranslation } from "react-i18next";
import { useCurrency } from "src/hooks/useCurrency";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { getEffectivePaidInstallments } from "src/features/debts/utils/debtUtils";
import { InfiniteList } from "src/shared/ui/organisms/infiniteList/InfiniteList";
import { DebtSummary } from "src/features/debts/api/DebtsService";

type DebtPageListProps = {
    debts: Pagination<Debts> | undefined;
    debtSummary: DebtSummary | undefined;
    table: ITable;
    envelopes: Envelopes[];
    readOnly?: boolean;
};

export function DebtPageList({ debts, debtSummary, table, envelopes, readOnly = false }: DebtPageListProps) {
    const { t } = useTranslation();
    const { symbol } = useCurrency();
    const { month: selectedMonth, year: selectedYear } = SelectedMonthYearStore();
    const { data: creditCardsData } = useAllCreditCards();
    const [addFormOpen, setAddFormOpen] = useState(false);
    const [allItems, setAllItems] = useState<Debts[]>([]);

    const getCardForDebt = (d: Debts) =>
        d.debtType === "CreditCard" && d.creditCardId
            ? (creditCardsData?.data ?? []).find((c) => c.id === d.creditCardId)
            : undefined;

    const deleteDebtMutation = useDeleteDebts();
    const handleDelete = useCallback(
        (id: string) => deleteDebtMutation.mutate(id),
        [deleteDebtMutation]
    );

    const fallbackTotalDebt = allItems.reduce((sum, d) => sum + Number(d.amount) * Number(d.installmentsTotal), 0);
    const fallbackTotalPaid = allItems.reduce((sum, d) => {
        const effectivePaid = getEffectivePaidInstallments(
            Number(d.installmentsPaid),
            Number(d.installmentsTotal),
            selectedMonth,
            selectedYear,
            d.startDate,
            Number(d.paymentDay),
            getCardForDebt(d)
        );
        return sum + Number(d.amount) * effectivePaid;
    }, 0);
    const totalDebt = debtSummary?.totalDebt ?? fallbackTotalDebt;
    const totalPaid = debtSummary?.totalPaid ?? fallbackTotalPaid;
    const totalRemaining = debtSummary?.totalRemaining ?? (totalDebt - totalPaid);

    return (
        <InfiniteList
            pagination={debts}
            table={table}
            scrollId="debtPageScrollableDiv"
            emptyText={t("debts_page.table.empty")}
            allLoadedText={t("settings.debt.table.all_loaded")}
            maxHeight="calc(100vh - 200px)"

            onItemsChange={setAllItems}
            header={
                <Grid container spacing={1.5} sx={{ pt: 1.5, px: 1, mb: 1.5 }}>
                    <Grid size={{ xs: 12 }}>
                        <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: "background.neutral", borderRadius: 2, border: `1px solid var(--layout-nav-border-color)` }}>
                            <Typography variant="caption" color="text.secondary">{t("debts_page.summary.total")}</Typography>
                            <Typography variant="subtitle1" fontWeight={700}>{symbol} {totalDebt.toFixed(2)}</Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                        <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: (theme) => alpha(theme.palette.success.main, 0.12), borderRadius: 2, border: `1px solid var(--layout-nav-border-color)` }}>
                            <Typography variant="caption" color="text.secondary">{t("debts_page.summary.paid")}</Typography>
                            <Typography variant="subtitle1" fontWeight={700} color="success.main">{symbol} {totalPaid.toFixed(2)}</Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                        <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: (theme) => alpha(theme.palette.error.main, 0.12), borderRadius: 2, border: `1px solid var(--layout-nav-border-color)` }}>
                            <Typography variant="caption" color="text.secondary">{t("debts_page.summary.remaining")}</Typography>
                            <Typography variant="subtitle1" fontWeight={700} color="error.main">{symbol} {totalRemaining.toFixed(2)}</Typography>
                        </Paper>
                    </Grid>
                </Grid>
            }
            renderList={(items) => (
                <ItemList
                    items={items.filter((debt) =>
                        getEffectivePaidInstallments(
                            Number(debt.installmentsPaid),
                            Number(debt.installmentsTotal),
                            selectedMonth,
                            selectedYear,
                            debt.startDate,
                            Number(debt.paymentDay),
                            getCardForDebt(debt)
                        ) < Number(debt.installmentsTotal)
                    )}
                    keyExtractor={(row) => row.id}
                    renderItem={(row, hideDivider) => (
                        <DebtPageItem
                            debt={row}
                            envelopes={envelopes}
                            onDelete={handleDelete}
                            hideDivider={hideDivider}
                        />
                    )}
                />
            )}
            footer={
                readOnly ? undefined : (
                    <>
                        <AddButton onClick={() => setAddFormOpen(true)} />
                        <DebtForm
                            buttonLabel=""
                            envelopes={envelopes}
                            externalOpen={addFormOpen}
                            onExternalClose={() => setAddFormOpen(false)}
                        />
                    </>
                )
            }
        />
    );
}
