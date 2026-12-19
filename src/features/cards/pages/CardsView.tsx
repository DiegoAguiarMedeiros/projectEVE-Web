import { Box, Button, Card, Typography } from "@mui/material";
import { CreditCard as CreditCardIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DashboardContent } from "src/layouts/dashboard";
import { usePaths } from "src/hooks/usePaths";
import { CreditCards } from "src/types/CreditCards";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { Transactions } from "src/types/Transactions";
import { ITable } from "src/shared/hooks/useTable";
import { CardsMonthlySummary } from "src/features/transactions/api/TransactionsService";
import { CardSwiper } from "src/features/cards/components/organisms/CardSwiper";

type CardsViewProps = {
  cards: CreditCards[];
  envelopes: Envelopes[];
  cardsSummary?: CardsMonthlySummary;
  currentIndex: number;
  handleSlideClick: (index: number) => void;
  activeCardId: string;
  transactions: Pagination<Transactions> | undefined;
  table: ITable;
  activeBorderColor: string;
  typeFilter?: string;
  onTypeFilterChange?: (type: string) => void;
};

export function CardsView({
  cards,
  envelopes,
  cardsSummary,
  currentIndex,
  handleSlideClick,
  activeCardId,
  transactions,
  table,
  activeBorderColor,
  typeFilter,
  onTypeFilterChange,
}: CardsViewProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const paths = usePaths();

  if (cards.length === 0) {
    return (
      <DashboardContent sx={{ p: 1 }}>
        <Card
          variant="outlined"
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 2,
            boxShadow: "none",
            border: "1px solid var(--layout-nav-border-color)",
          }}
        >
          <CreditCardIcon
            sx={{ fontSize: 56, color: "text.disabled", mb: 1.5 }}
          />
          <Typography variant="h6" fontWeight={700}>
            {t("cards_page.empty_title")}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5, mb: 2.5 }}
          >
            {t("cards_page.empty_subtitle")}
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(paths.settings)}
          >
            {t("cards_page.go_to_settings")}
          </Button>
        </Card>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        <CardSwiper
          cards={cards}
          envelopes={envelopes}
          cardsSummary={cardsSummary}
          currentIndex={currentIndex}
          handleSlideClick={handleSlideClick}
          activeCardId={activeCardId}
          transactions={transactions}
          table={table}
          activeBorderColor={activeBorderColor}
          typeFilter={typeFilter}
          onTypeFilterChange={onTypeFilterChange}
        />
      </Box>
    </DashboardContent>
  );
}
