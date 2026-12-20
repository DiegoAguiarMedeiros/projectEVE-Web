import { useMediaQuery } from "@mui/material";

import { TransactionTable } from "src/features/transactions/components/organisms/TransactionTable";
import { TransactionList } from "src/features/transactions/components/organisms/TransactionList";
import { Pagination } from "src/types/Pagination";
import { Envelopes } from "src/types/Envelopes";
import { Transactions } from "src/types/Transactions";
import { ITable } from "src/shared/hooks/useTable";

type TransactionDisplayProps = {
  envelopeId: string;
  transactions: Pagination<Transactions> | undefined;
  table: ITable;
  activeBorderColor: string;
  allEnvelopes?: Envelopes[];
  typeFilter?: string;
  onTypeFilterChange?: (type: string) => void;
  readOnly?: boolean;
  showEnvelope?: boolean;
  defaultCreditCardId?: string;
};

export function TransactionDisplay({
  envelopeId,
  transactions,
  table,
  activeBorderColor,
  allEnvelopes,
  typeFilter = "both",
  onTypeFilterChange = () => {},
  readOnly = false,
  showEnvelope = false,
  defaultCreditCardId,
}: TransactionDisplayProps) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  if (isMobile) {
    return (
      <TransactionList
        transactions={transactions}
        envelopeId={envelopeId}
        table={table}
        allEnvelopes={allEnvelopes}
        typeFilter={typeFilter}
        onTypeFilterChange={onTypeFilterChange}
        readOnly={readOnly}
        showEnvelope={showEnvelope}
        defaultCreditCardId={defaultCreditCardId}
      />
    );
  }

  return (
    <TransactionTable
      transactions={transactions}
      envelopeId={envelopeId}
      table={table}
      activeBorderColor={activeBorderColor}
      allEnvelopes={allEnvelopes}
      typeFilter={typeFilter}
      onTypeFilterChange={onTypeFilterChange}
      readOnly={readOnly}
      showEnvelope={showEnvelope}
      defaultCreditCardId={defaultCreditCardId}
    />
  );
}
