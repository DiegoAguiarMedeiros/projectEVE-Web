import { useMediaQuery } from "@mui/material";

import { CreditCardsTable } from "src/features/settings/components/organisms/CreditCardTable";
import { CreditCardList } from "src/features/settings/components/organisms/CreditCardList";
import { Pagination } from "src/types/Pagination";
import { CreditCards } from "src/types/CreditCards";
import { ITable } from "src/shared/hooks/useTable";

type CreditCardsDisplayProps = {
    creditCards: Pagination<CreditCards> | undefined;
    table: ITable;
};

export function CreditCardsDisplay({
    creditCards,
    table,
}: CreditCardsDisplayProps) {
    const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

    if (isMobile) {
        return (
            <CreditCardList
                creditCards={creditCards}
                table={table}
            />
        );
    }

    return (
        <CreditCardsTable
            creditCards={creditCards}
            table={table}
        />
    );
}
