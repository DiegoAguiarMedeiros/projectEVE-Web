import { Box, Chip, Stack, Typography } from "@mui/material";
import { darken } from "@mui/material/styles";
import { CreditCard as CreditCardIcon } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { CreditCards, Flags } from "src/types/CreditCards";
import { fCurrency } from "src/utils/format-number";

const FLAG_COLORS: Record<Flags, { main: string; gradient: string }> = {
  Visa: {
    main: "#1A4D8F",
    gradient: "linear-gradient(135deg, #1A4D8F 0%, #0F2B52 100%)",
  },
  Mastercard: {
    main: "#D64531",
    gradient: "linear-gradient(135deg, #D64531 0%, #8C1D18 100%)",
  },
  Elo: {
    main: "#00897B",
    gradient: "linear-gradient(135deg, #00897B 0%, #004D40 100%)",
  },
  Hipercard: {
    main: "#B71C1C",
    gradient: "linear-gradient(135deg, #C62828 0%, #7F0000 100%)",
  },
  "American Express": {
    main: "#0277BD",
    gradient: "linear-gradient(135deg, #0288D1 0%, #01579B 100%)",
  },
  "Diners Club": {
    main: "#455A64",
    gradient: "linear-gradient(135deg, #546E7A 0%, #263238 100%)",
  },
};

export function getCardAccentColor(card?: CreditCards | null): string {
  if (!card) return "#1877F2";
  if (card.color) return card.color;
  return FLAG_COLORS[card.flag]?.main ?? "#1877F2";
}

function getCardPalette(card: CreditCards): { main: string; gradient: string } {
  if (card.color) {
    let darkShade = card.color;
    try {
      darkShade = darken(card.color, 0.35);
    } catch {
      darkShade = card.color;
    }
    return {
      main: card.color,
      gradient: `linear-gradient(135deg, ${card.color} 0%, ${darkShade} 100%)`,
    };
  }
  return (
    FLAG_COLORS[card.flag] ?? {
      main: "#1877F2",
      gradient: "linear-gradient(135deg, #1877F2 0%, #0C44AE 100%)",
    }
  );
}

type RealCreditCardProps = {
  card: CreditCards;
  activeCard?: boolean;
  monthlyTotal?: number;
  transactionCount?: number;
  fullWidth?: boolean;
};

export function RealCreditCard({
  card,
  activeCard = false,
  monthlyTotal = 0,
  transactionCount = 0,
  fullWidth = false,
}: RealCreditCardProps) {
  const { t } = useTranslation();
  const palette = getCardPalette(card);

  const cardType = card.type || "Credit";
  const typeLabel =
    cardType === "Debit"
      ? t("cards_page.types.debit")
      : cardType === "Both"
      ? t("cards_page.types.both")
      : t("cards_page.types.credit");

  return (
    <Box
      sx={{
        position: "relative",
        width: fullWidth ? "100%" : 240,
        height: 132,
        borderRadius: 2,
        p: 2,
        color: "#FFFFFF",
        background: palette.gradient,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        opacity: activeCard ? 1 : 0.78,
        transform: activeCard ? "scale(1.03)" : "scale(0.97)",
        boxShadow: activeCard
          ? `0 10px 24px -6px ${palette.main}88`
          : "0 2px 8px rgba(0,0,0,0.18)",
        border: activeCard
          ? "2px solid rgba(255,255,255,0.65)"
          : "1px solid rgba(255,255,255,0.18)",
        transition: "transform 0.2s ease, opacity 0.2s ease, box-shadow 0.2s ease",
        userSelect: "none",
      }}
    >
      {/* Decorative subtle circle */}
      <Box
        sx={{
          position: "absolute",
          right: -24,
          top: -24,
          width: 96,
          height: 96,
          borderRadius: "50%",
          bgcolor: "rgba(255,255,255,0.08)",
          pointerEvents: "none",
        }}
      />

      {/* Top row: flag + type */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <CreditCardIcon sx={{ fontSize: 18, opacity: 0.9 }} />
          <Typography
            variant="caption"
            fontWeight={700}
            sx={{ letterSpacing: 0.4, opacity: 0.95 }}
          >
            {card.flag}
          </Typography>
        </Stack>

        <Chip
          size="small"
          label={typeLabel}
          sx={{
            height: 20,
            fontSize: "0.68rem",
            fontWeight: 700,
            color: "#FFFFFF",
            bgcolor: "rgba(255,255,255,0.2)",
            "& .MuiChip-label": { px: 1 },
          }}
        />
      </Stack>

      {/* Card Name */}
      <Box>
        <Typography variant="subtitle1" fontWeight={800} noWrap>
          {card.name}
        </Typography>
        {(card.closingDay || card.dueDay) && (
          <Typography variant="caption" sx={{ opacity: 0.8, display: "block" }} noWrap>
            {card.closingDay
              ? `${t("cards_page.closing_day", { day: card.closingDay })}`
              : ""}
            {card.closingDay && card.dueDay ? " · " : ""}
            {card.dueDay
              ? `${t("cards_page.due_day", { day: card.dueDay })}`
              : ""}
          </Typography>
        )}
      </Box>

      {/* Bottom row: total + tx count */}
      <Stack
        direction="row"
        alignItems="baseline"
        justifyContent="space-between"
        spacing={1}
      >
        <Typography variant="subtitle1" fontWeight={800}>
          {fCurrency(monthlyTotal)}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.85 }}>
          {t("cards_page.transactions_count", { count: transactionCount })}
        </Typography>
      </Stack>
    </Box>
  );
}
