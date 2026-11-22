import { useEffect } from "react";
import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { CONFIG } from "src/config-global";
import { useListCreditCards } from "src/features/settings/api/useListCreditCards";
import { useListDebts } from "src/features/debts/api/useListDebts";
import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { useListFixedExpenses } from "src/features/settings/api/useListFixedExpenses";
import { useListGoals } from "src/features/goals/api/useListGoals";
import { useListIncomes } from "src/features/incomes/api/useListIncomes";

import { SettingsView } from "src/features/settings/pages";
import { useTable } from "src/shared/hooks/useTable";

// ----------------------------------------------------------------------

export default function Page() {
  const incomesTable = useTable();
  const goalsTable = useTable();
  const debtsTable = useTable();
  const fixedExpensesTable = useTable();
  const creditCardsTable = useTable();

  const { data: incomes, isLoading: incomesIsLoading } = useListIncomes(incomesTable);
  const { data: goals, isLoading: goalsIsLoading } = useListGoals(goalsTable);
  const { data: debts, isLoading: debtsIsLoading } = useListDebts(debtsTable);
  const { data: fixedExpenses, isLoading: fixedExpensesIsLoading } = useListFixedExpenses(fixedExpensesTable);
  const { data: creditCards, isLoading: creditCardsIsLoading } = useListCreditCards(creditCardsTable);
  const { data: envelopes, isLoading: envelopesIsLoading } = useListEnvelopes();

  if (
    envelopesIsLoading ||
    (incomesIsLoading && goalsIsLoading && debtsIsLoading && fixedExpensesIsLoading && creditCardsIsLoading)
  ) {
    return (
      <>
        <title> {`Configurações - ${CONFIG.appName}`}</title>

        <ConfigSkeleton />
      </>
    );
  }
  return (
    <>
      <title> {`Configurações - ${CONFIG.appName}`}</title>

      <SettingsView
        envelopes={envelopes || []}
        incomes={incomes}
        goals={goals}
        debts={debts}
        fixedExpenses={fixedExpenses}
        creditCards={creditCards}
        incomesTable={incomesTable}
        goalsTable={goalsTable}
        debtsTable={debtsTable}
        fixedExpensesTable={fixedExpensesTable}
        creditCardsTable={creditCardsTable}
      />
    </>
  );
}
