import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CONFIG } from "src/config-global";
import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { useListTransactionsByCard } from "src/features/transactions/api/useListTransactionsByCard";
import { useCardsMonthlySummary } from "src/features/transactions/api/useCardsMonthlySummary";
import { getCardAccentColor } from "src/features/cards/components/molecules/RealCreditCard";
import { CardsView } from "src/features/cards/pages/CardsView";

export default function CardsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const table = useTable();
  const { month, year } = SelectedMonthYearStore();

  const [activeCardId, setActiveCardId] = useState<string>("");
  const [currentIndex, setCurrentIndex] = useState(() => {
    const saved = localStorage.getItem("lastCardSlideIndex");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [activeBorderColor, setActiveBorderColor] = useState<string>("#1877F2");
  const [typeFilter, setTypeFilter] = useState<string>("both");

  const { data: cardsRes, isLoading: cardsLoading } = useAllCreditCards();
  const cards = useMemo(
    () => (cardsRes?.data ?? []).filter((card) => card.type !== "Debit"),
    [cardsRes?.data]
  );

  const { data: envelopes = [] } = useListEnvelopes();
  const { data: cardsSummary } = useCardsMonthlySummary(year, month);
  const { data: transactions } = useListTransactionsByCard(
    activeCardId,
    year,
    month,
    table,
    typeFilter === "both" ? undefined : typeFilter
  );

  useEffect(() => {
    table.onResetPage();
  }, [month, year, table.onResetPage]);

  useEffect(() => {
    if (cards.length > 0) {
      const saved = localStorage.getItem("lastCardSlideIndex");
      const raw = saved ? parseInt(saved, 10) : 0;
      const index = Math.min(Math.max(0, raw), cards.length - 1);
      const card = cards[index];
      if (card) {
        setCurrentIndex(index);
        setActiveCardId(card.id);
        setActiveBorderColor(getCardAccentColor(card));
      }
    } else {
      setActiveCardId("");
    }
  }, [cards]);

  const handleSlideClick = (index: number) => {
    localStorage.setItem("lastCardSlideIndex", index.toString());
    setCurrentIndex(index);
    const selected = cards[index];
    if (selected) {
      setActiveCardId(selected.id);
      setActiveBorderColor(getCardAccentColor(selected));
      queryClient.invalidateQueries({ queryKey: ["transactions", "by-card"] });
    }
  };

  if (cardsLoading) {
    return (
      <>
        <title>{`${t("nav.cards")} - ${CONFIG.appName}`}</title>
        <ConfigSkeleton />
      </>
    );
  }

  return (
    <>
      <title>{`${t("nav.cards")} - ${CONFIG.appName}`}</title>
      <CardsView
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
        onTypeFilterChange={setTypeFilter}
      />
    </>
  );
}
