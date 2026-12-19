import React, { useEffect, useRef, useState } from "react";
import { Box, Card, Grid, Paper, Typography, useMediaQuery } from "@mui/material";
import { useTranslation } from "react-i18next";

import { Pagination } from "src/types/Pagination";
import { Envelopes } from "src/types/Envelopes";
import { Transactions } from "src/types/Transactions";
import { ITable } from "src/shared/hooks/useTable";
import { fCurrency } from "src/utils/format-number";
import { TransactionDisplay } from "src/features/transactions/components/organisms/TransactionDisplay";
import { RealEnvelopesCard } from "src/features/envelopes/components/molecules/RealEnvelopeCard";
import { ShareWithGroupModal } from "src/features/groups/components/ShareWithGroupModal";

type SwiperEnvelopProps = {
  envelopes: Envelopes[];
  currentIndex: number;
  handleSlideClick: (index: number) => void;
  envelopeActived: string;
  transactions: Pagination<Transactions> | undefined;
  table: ITable;
  activeBorderColor: string;
  typeFilter?: string;
  onTypeFilterChange?: (type: string) => void;
  readOnly?: boolean;
  summaryOnly?: { totalIn: number; totalOut: number; amount: number } | null;
};

export default function SwiperEnvelop({
  envelopes,
  currentIndex,
  handleSlideClick,
  envelopeActived,
  transactions,
  table,
  activeBorderColor,
  typeFilter = "both",
  onTypeFilterChange = () => {},
  readOnly = false,
  summaryOnly = null,
}: SwiperEnvelopProps) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isDragging, setIsDragging] = useState(false);
  const [sharingEnvelope, setSharingEnvelope] = useState<Envelopes | null>(null);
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

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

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
          gap: { xs: 2, md: 1 },
          overflowX: "auto",
          overflowY: "hidden",
          px: { xs: "12.5%", sm: "22.5%", md: 1 },
          py: 2,
          scrollSnapType: isDragging ? "none" : {
            xs: "x mandatory",
            md: "none",
          },
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": {
            display: "none",
          },
          cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        {envelopes.map((envelope, index) => (
          <Box
            key={envelope.id}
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
                md: "0 0 220px",
                lg: "0 0 240px",
              },
              scrollSnapAlign: "center",
              userSelect: "none",
            }}
          >
            <Grid sx={{ width: "100%" }}>
              <RealEnvelopesCard
                envelope={envelope}
                activeCard={envelopeActived === envelope.id}
                fullWidth
                onShare={readOnly ? undefined : () => setSharingEnvelope(envelope)}
              />
            </Grid>
          </Box>
        ))}
      </Box>

      {summaryOnly ? (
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
            border: "1px solid var(--layout-nav-border-color)",
            borderTop: `3px solid ${activeBorderColor}`,
            p: 2,
          }}
        >
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  textAlign: "center",
                  bgcolor: "background.neutral",
                  borderRadius: 2,
                  border: "1px solid var(--layout-nav-border-color)",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t("groups.share.envelope_total_in")}
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="success.main">
                  + {fCurrency(summaryOnly.totalIn)}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  textAlign: "center",
                  bgcolor: "background.neutral",
                  borderRadius: 2,
                  border: "1px solid var(--layout-nav-border-color)",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t("groups.share.envelope_total_out")}
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="error.main">
                  − {fCurrency(summaryOnly.totalOut)}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  textAlign: "center",
                  bgcolor: "background.neutral",
                  borderRadius: 2,
                  border: "1px solid var(--layout-nav-border-color)",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t("balance")}
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="primary.main">
                  {fCurrency(summaryOnly.amount)}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
          <Typography variant="body2" color="text.secondary" align="center">
            {t("groups.share.envelope_summary_notice")}
          </Typography>
        </Card>
      ) : (
        <TransactionDisplay
          transactions={transactions}
          envelopeId={envelopeActived}
          table={table}
          activeBorderColor={activeBorderColor}
          allEnvelopes={envelopes}
          typeFilter={typeFilter}
          onTypeFilterChange={onTypeFilterChange}
          readOnly={readOnly}
        />
      )}

      {!readOnly && (
        <ShareWithGroupModal
          open={Boolean(sharingEnvelope)}
          onClose={() => setSharingEnvelope(null)}
          resourceType="envelope"
          resourceId={sharingEnvelope?.id}
          resourceLabel={sharingEnvelope?.name}
        />
      )}
    </Box>
  );
}
export { SwiperEnvelop as EnvelopeSwiper };
