import React, { useEffect, useRef, useState } from "react";
import { Box, Card, Typography, useMediaQuery } from "@mui/material";
import { useTranslation } from "react-i18next";
import { CreditCards } from "src/types/CreditCards";
import { Envelopes } from "src/types/Envelopes";
import { Pagination } from "src/types/Pagination";
import { Transactions } from "src/types/Transactions";
import { ITable } from "src/shared/hooks/useTable";
import { CardsMonthlySummary } from "src/features/transactions/api/TransactionsService";
import { TransactionDisplay } from "src/features/transactions/components/organisms/TransactionDisplay";
import { RealCreditCard } from "src/features/cards/components/molecules/RealCreditCard";

type CardSwiperProps = {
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
  readOnly?: boolean;
  hideTransactions?: boolean;
};

export function CardSwiper({
  cards,
  envelopes,
  cardsSummary,
  currentIndex,
  handleSlideClick,
  activeCardId,
  transactions,
  table,
  activeBorderColor,
  typeFilter = "both",
  onTypeFilterChange = () => {},
  readOnly = false,
  hideTransactions = false,
}: CardSwiperProps) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const dragDistance = useRef(0);
  const lastActiveIndex = useRef(currentIndex);

  useEffect(() => {
    lastActiveIndex.current = currentIndex;
  }, [currentIndex]);

  const handleScrollNative = () => {
    if (!isMobile || !containerRef.current) return;

    const container = containerRef.current;
    const containerCenter = container.scrollLeft + container.clientWidth / 2;

    let closestIndex = lastActiveIndex.current;
    let minDistance = Infinity;

    cardRefs.current.forEach((card, index) => {
      if (card) {
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const distance = Math.abs(containerCenter - cardCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = index;
        }
      }
    });

    if (closestIndex !== lastActiveIndex.current) {
      lastActiveIndex.current = closestIndex;
      handleSlideClick(closestIndex);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - containerRef.current.offsetLeft);
    setScrollLeft(containerRef.current.scrollLeft);
    dragDistance.current = 0;
  };

  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    dragDistance.current = Math.abs(x - startX);
    containerRef.current.scrollLeft = scrollLeft - walk;
  };

  useEffect(() => {
    table.onResetPage();

    const card = cardRefs.current[currentIndex];
    if (!card) return;

    const container = containerRef.current;
    if (container && isMobile) {
      const containerCenter = container.scrollLeft + container.clientWidth / 2;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      if (Math.abs(containerCenter - cardCenter) > 30) {
        card.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    } else {
      card.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [currentIndex, isMobile]);

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
      }}
    >
      <Box
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onScroll={handleScrollNative}
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          gap: { xs: 2, md: 1.5 },
          overflowX: "auto",
          overflowY: "hidden",
          px: { xs: "12.5%", sm: "22.5%", md: 1.5 },
          py: 2,
          scrollSnapType: isDragging
            ? "none"
            : { xs: "x mandatory", md: "none" },
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        {cards.map((card, index) => {
          const summary = cardsSummary?.[card.id];
          return (
            <Box
              key={card.id}
              ref={(el: HTMLDivElement | null) => {
                cardRefs.current[index] = el;
              }}
              onClick={(e) => {
                if (dragDistance.current > 5) {
                  e.stopPropagation();
                  e.preventDefault();
                  return;
                }
                handleSlideClick(index);
              }}
              sx={{
                cursor: isDragging ? "grabbing" : "pointer",
                flex: {
                  xs: "0 0 75%",
                  sm: "0 0 55%",
                  md: "0 0 240px",
                  lg: "0 0 260px",
                },
                scrollSnapAlign: "center",
                userSelect: "none",
              }}
            >
              <RealCreditCard
                card={card}
                activeCard={activeCardId === card.id}
                monthlyTotal={summary?.total ?? 0}
                transactionCount={summary?.count ?? 0}
                fullWidth
              />
            </Box>
          );
        })}
      </Box>

      {hideTransactions ? (
        <Card
          sx={{
            position: "relative",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            minHeight: 120,
            boxShadow: "none",
            borderRadius: 0,
            border: "1px solid var(--layout-nav-border-color)",
            borderTop: `3px solid ${activeBorderColor}`,
            p: 3,
          }}
        >
          <Typography variant="body2" color="text.secondary" align="center">
            {t("groups.share.card_summary_notice")}
          </Typography>
        </Card>
      ) : (
        <TransactionDisplay
          transactions={transactions}
          envelopeId=""
          table={table}
          activeBorderColor={activeBorderColor}
          allEnvelopes={envelopes}
          typeFilter={typeFilter}
          onTypeFilterChange={onTypeFilterChange}
          readOnly={readOnly}
          showEnvelope
          defaultCreditCardId={activeCardId}
        />
      )}
    </Box>
  );
}
