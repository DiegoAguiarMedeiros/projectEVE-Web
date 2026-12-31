import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import CloudOutlinedIcon from "@mui/icons-material/CloudOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import RestoreIcon from "@mui/icons-material/Restore";
import SmartphoneOutlinedIcon from "@mui/icons-material/SmartphoneOutlined";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { Iconify } from "src/shared/ui/atoms/iconify";
import {
  ConflictResolution,
  resolveConflict,
  SyncConflictDTO,
} from "../api/SyncService";
import { useSyncConflictsStore } from "../store/useSyncConflictsStore";
import {
  ConflictRecordChip,
  ConflictValueTone,
  CreditCardLookupItem,
  EnvelopeLookupItem,
  extractRecordSummaryChips,
  formatConflictFieldValue,
  FormattedConflictValue,
  getConflictDisplayFields,
  getConflictRecordTitle,
} from "../utils/conflictFormatters";

const PAYMENT_METHOD_ICONS: Record<string, string> = {
  "envelope.transaction.payment_method.CreditCard": "solar:card-bold",
  "envelope.transaction.payment_method.DebitCard": "solar:card-bold",
  "envelope.transaction.payment_method.Cash": "solar:wallet-money-bold",
  "envelope.transaction.payment_method.BankTransfer": "solar:transfer-horizontal-bold",
  "envelope.transaction.payment_method.DirectDebit": "solar:bank-bold",
  "envelope.transaction.payment_method.Pix": "ic:baseline-pix",
  "envelope.transaction.payment_method.Ticket": "solar:document-bold",
  "envelope.transaction.payment_method.Reallocation": "solar:transfer-vertical-bold-duotone",
};

function isHexColor(color?: string): color is string {
  return Boolean(color && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color));
}

function getToneChipColor(
  tone?: ConflictValueTone
): "success" | "warning" | "error" | "info" | "default" {
  if (tone === "success") return "success";
  if (tone === "warning") return "warning";
  if (tone === "error") return "error";
  if (tone === "info") return "info";
  return "default";
}

function renderFormattedValue(formatted: FormattedConflictValue) {
  if (formatted.tone && formatted.tone !== "default") {
    return (
      <Chip
        size="small"
        label={formatted.text}
        color={getToneChipColor(formatted.tone)}
        sx={{
          fontWeight: 700,
          height: 24,
          "& .MuiChip-label": { px: 1.25 },
        }}
      />
    );
  }

  return (
    <Stack direction="row" alignItems="center" spacing={0.75} component="span">
      {formatted.colorDot && (
        <Box
          component="span"
          sx={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            bgcolor: formatted.colorDot,
            border: "1px solid",
            borderColor: "divider",
            flexShrink: 0,
          }}
        />
      )}
      <Typography
        component="span"
        variant="body2"
        fontWeight={700}
        color="text.primary"
      >
        {formatted.text}
      </Typography>
    </Stack>
  );
}

function renderSummaryChipIcon(chip: ConflictRecordChip) {
  if (chip.colorDot) {
    return (
      <Box
        component="span"
        sx={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          bgcolor: chip.colorDot,
          boxShadow: isHexColor(chip.colorDot)
            ? `0 0 0 2px ${alpha(chip.colorDot, 0.22)}`
            : undefined,
          flexShrink: 0,
        }}
      />
    );
  }
  switch (chip.icon) {
    case "date":
      return (
        <CalendarTodayOutlinedIcon
          sx={{ fontSize: 14, color: "text.secondary", flexShrink: 0 }}
        />
      );
    case "card":
      return (
        <CreditCardOutlinedIcon
          sx={{ fontSize: 15, color: "text.secondary", flexShrink: 0 }}
        />
      );
    case "payment":
      if (chip.paymentMethodKey && PAYMENT_METHOD_ICONS[chip.paymentMethodKey]) {
        return (
          <Iconify
            icon={PAYMENT_METHOD_ICONS[chip.paymentMethodKey]}
            width={15}
            sx={{ color: "text.secondary" }}
          />
        );
      }
      return (
        <PaymentsOutlinedIcon
          sx={{ fontSize: 15, color: "text.secondary", flexShrink: 0 }}
        />
      );
    case "type_debit":
      return <ArrowDownwardRoundedIcon sx={{ fontSize: 15, flexShrink: 0 }} />;
    case "type_credit":
      return <ArrowUpwardRoundedIcon sx={{ fontSize: 15, flexShrink: 0 }} />;
    case "type":
      return (
        <SwapVertIcon
          sx={{ fontSize: 15, color: "text.secondary", flexShrink: 0 }}
        />
      );
    default:
      return null;
  }
}

function SummaryChip({ chip }: { chip: ConflictRecordChip }) {
  const icon = renderSummaryChipIcon(chip);
  const isAmount = chip.icon === "amount";
  const isDate = chip.icon === "date";
  const validColorDot = isHexColor(chip.colorDot) ? chip.colorDot : null;
  const hasTone = Boolean(chip.tone && chip.tone !== "default");

  return (
    <Box
      component="span"
      sx={(theme) => {
        if (validColorDot) {
          return {
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            height: 28,
            px: 1.25,
            borderRadius: "999px",
            border: "1px solid",
            borderColor: alpha(validColorDot, 0.36),
            bgcolor: alpha(validColorDot, 0.14),
            color: "text.primary",
            fontSize: "0.78rem",
            fontWeight: 600,
            lineHeight: 1,
          };
        }

        if (hasTone) {
          const paletteKey = getToneChipColor(chip.tone) as
            | "success"
            | "warning"
            | "error"
            | "info";
          const paletteColor = theme.palette[paletteKey];
          return {
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            height: 28,
            px: 1.25,
            borderRadius: "999px",
            border: "1px solid",
            borderColor: alpha(paletteColor.main, 0.34),
            bgcolor: alpha(paletteColor.main, 0.14),
            color:
              theme.palette.mode === "dark"
                ? paletteColor.light
                : paletteColor.dark,
            fontSize: "0.78rem",
            fontWeight: 700,
            lineHeight: 1,
          };
        }

        if (isAmount) {
          return {
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            height: 28,
            px: 1.25,
            borderRadius: "999px",
            border: "1px solid",
            borderColor: alpha(theme.palette.text.primary, 0.18),
            bgcolor: alpha(theme.palette.text.primary, 0.08),
            color: "text.primary",
            fontSize: "0.78rem",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1,
          };
        }

        return {
          display: "inline-flex",
          alignItems: "center",
          gap: 0.75,
          height: 28,
          px: 1.25,
          borderRadius: "999px",
          border: "1px solid",
          borderColor: alpha(theme.palette.grey[500], 0.22),
          bgcolor: alpha(theme.palette.grey[500], 0.1),
          color: "text.primary",
          fontSize: "0.78rem",
          fontWeight: 600,
          fontVariantNumeric: isDate ? "tabular-nums" : undefined,
          lineHeight: 1,
        };
      }}
    >
      {icon}
      <span>{chip.label}</span>
    </Box>
  );
}

export function SyncConflictsModal() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const { conflicts, isModalOpen, openModal, closeModal, removeConflict } =
    useSyncConflictsStore();

  const { data: envelopesData } = useListEnvelopes();
  const { data: creditCardsData } = useAllCreditCards();

  const envelopesMap = useMemo<Record<string, EnvelopeLookupItem>>(() => {
    const map: Record<string, EnvelopeLookupItem> = {};
    if (Array.isArray(envelopesData)) {
      for (const env of envelopesData) {
        map[env.id] = { id: env.id, name: env.name, color: env.color };
      }
    }
    return map;
  }, [envelopesData]);

  const cardsMap = useMemo<Record<string, CreditCardLookupItem>>(() => {
    const map: Record<string, CreditCardLookupItem> = {};
    const list = creditCardsData?.data;
    if (Array.isArray(list)) {
      for (const card of list) {
        map[card.id] = { id: card.id, name: card.name, flag: card.flag };
      }
    }
    return map;
  }, [creditCardsData]);

  const formatCtx = useMemo(
    () => ({ t, envelopesMap, cardsMap }),
    [t, envelopesMap, cardsMap]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [fieldChoices, setFieldChoices] = useState<
    Record<string, "local" | "remote">
  >({});
  const [customValues, setCustomValues] = useState<Record<string, string>>({});

  const activeConflict = useMemo(() => {
    if (conflicts.length === 0) return null;
    return (
      conflicts[Math.min(activeIndex, conflicts.length - 1)] || conflicts[0]
    );
  }, [conflicts, activeIndex]);

  useEffect(() => {
    if (!activeConflict) return;
    const initialChoices: Record<string, "local" | "remote"> = {};
    const initialCustom: Record<string, string> = {};
    const fields = getConflictDisplayFields(activeConflict);
    for (const f of fields) {
      initialChoices[f] = "local";
      if (f === "amount" && activeConflict.localSnapshot?.amount !== undefined) {
        initialCustom[f] = String(activeConflict.localSnapshot.amount);
      }
    }
    setFieldChoices(initialChoices);
    setCustomValues(initialCustom);
  }, [activeConflict]);

  if (conflicts.length === 0) {
    return null;
  }

  const handleResolve = async (resolution: ConflictResolution) => {
    if (!activeConflict) return;
    setSubmitting(true);
    try {
      let customPayload: Record<string, any> | undefined;
      if (resolution === "CUSTOM_MERGE") {
        customPayload = {
          ...(activeConflict.remoteSnapshot || {}),
          ...(activeConflict.autoMergedSnapshot || {}),
        };
        const fields = getConflictDisplayFields(activeConflict);
        for (const f of fields) {
          if (
            f === "amount" &&
            customValues[f] !== undefined &&
            customValues[f] !== ""
          ) {
            customPayload[f] = Number(customValues[f]);
          } else if (fieldChoices[f] === "remote") {
            customPayload[f] = activeConflict.remoteSnapshot?.[f];
          } else {
            customPayload[f] = activeConflict.localSnapshot?.[f];
          }
        }
      }

      await resolveConflict(activeConflict.id, {
        resolution,
        customPayload,
      });

      removeConflict(activeConflict.id);
      setActiveIndex(0);
      queryClient.invalidateQueries();
      enqueueSnackbar(t("sync.conflicts.resolved_success"), {
        variant: "success",
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message || "errors.unexpected";
      enqueueSnackbar(t(msg), { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const setAllFieldChoices = (side: "local" | "remote") => {
    if (!activeConflict) return;
    const next: Record<string, "local" | "remote"> = {};
    for (const f of getConflictDisplayFields(activeConflict)) {
      next[f] = side;
    }
    setFieldChoices(next);
  };

  const renderModifiedChangesList = (
    conflict: SyncConflictDTO,
    side: "local" | "remote"
  ) => {
    const fields = getConflictDisplayFields(conflict);
    const afterSnap =
      side === "local" ? conflict.localSnapshot : conflict.remoteSnapshot;

    return (
      <Stack spacing={1.25} sx={{ mt: 1.5 }}>
        {fields.map((field) => {
          const baseFormatted = formatConflictFieldValue(
            field,
            conflict.baseSnapshot?.[field],
            formatCtx
          );
          const afterFormatted = formatConflictFieldValue(
            field,
            afterSnap?.[field],
            formatCtx
          );
          const hasBase =
            conflict.baseSnapshot?.[field] !== undefined &&
            conflict.baseSnapshot?.[field] !== null &&
            conflict.baseSnapshot?.[field] !== "";

          return (
            <Box
              key={field}
              sx={{
                p: 1.25,
                borderRadius: 1.5,
                bgcolor: (theme) => alpha(theme.palette.background.paper, 0.72),
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{ display: "block", mb: 0.75 }}
              >
                {t(`sync.fields.${field}`, field)}
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                flexWrap="wrap"
                useFlexGap
              >
                {hasBase && (
                  <>
                    <Box sx={{ opacity: 0.78 }}>
                      {renderFormattedValue(baseFormatted)}
                    </Box>
                    <ArrowForwardIcon
                      sx={{ fontSize: 16, color: "text.secondary" }}
                    />
                  </>
                )}
                {renderFormattedValue(afterFormatted)}
              </Stack>
            </Box>
          );
        })}
      </Stack>
    );
  };

  const fields = activeConflict ? getConflictDisplayFields(activeConflict) : [];
  const entityLabel = activeConflict
    ? t(`sync.entities.${activeConflict.entityType}`, activeConflict.entityType)
    : "";
  const actionLabel = activeConflict
    ? t(`sync.actions.${activeConflict.action}`, activeConflict.action)
    : "";
  const conflictKindLabel = activeConflict
    ? t(`sync.kinds.${activeConflict.conflictKind}`, activeConflict.conflictKind)
    : "";
  const explanationText = activeConflict
    ? t(`sync.explanations.${activeConflict.conflictKind}`, "")
    : "";
  const recordTitle = activeConflict
    ? getConflictRecordTitle(activeConflict, t)
    : "";
  const summaryChips = activeConflict
    ? extractRecordSummaryChips(activeConflict, formatCtx)
    : [];

  const alertSeverity =
    activeConflict?.conflictKind === "DOMAIN_RULE"
      ? "error"
      : activeConflict?.conflictKind === "FIELD_COLLISION"
      ? "info"
      : "warning";

  return (
    <>
      {!isModalOpen && (
        <Fab
          color="error"
          variant="extended"
          onClick={openModal}
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1400,
          }}
        >
          <CallSplitIcon sx={{ mr: 1 }} />
          {t("sync.conflicts.pending_banner", { count: conflicts.length })}
        </Fab>
      )}

      <Dialog
        open={isModalOpen && !!activeConflict}
        onClose={closeModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2.5 },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            py: 2,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.14),
                color: "error.main",
                flexShrink: 0,
              }}
            >
              <CallSplitIcon />
            </Box>
            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6" lineHeight={1.25}>
                  {t("sync.conflicts.title")}
                </Typography>
                <Chip
                  size="small"
                  color="error"
                  variant="outlined"
                  label={`${Math.min(activeIndex, conflicts.length - 1) + 1} / ${conflicts.length}`}
                  sx={{ fontWeight: 700, height: 22 }}
                />
              </Stack>
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.75}
                sx={{ mt: 0.75 }}
              >
                <Chip
                  size="small"
                  label={entityLabel}
                  sx={{
                    height: 22,
                    fontWeight: 600,
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.16),
                    color: "text.primary",
                  }}
                />
                <Chip
                  size="small"
                  label={actionLabel}
                  variant="outlined"
                  sx={{ height: 22, fontWeight: 600 }}
                />
              </Stack>
            </Box>
          </Stack>
          <IconButton onClick={closeModal} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ py: 2.5 }}>
          {activeConflict && (
            <Stack spacing={2.5}>
              {conflicts.length > 1 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {conflicts.map((c, idx) => (
                    <Chip
                      key={c.id}
                      label={`${idx + 1}. ${t(`sync.entities.${c.entityType}`, c.entityType)} — ${getConflictRecordTitle(c, t)}`}
                      color={idx === activeIndex ? "error" : "default"}
                      variant={idx === activeIndex ? "filled" : "outlined"}
                      onClick={() => setActiveIndex(idx)}
                      size="small"
                      sx={{ maxWidth: 260 }}
                    />
                  ))}
                </Stack>
              )}

              {/* Record Context Summary Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: (theme) => alpha(theme.palette.grey[500], 0.06),
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
                >
                  {t("sync.badges.record_summary")}
                </Typography>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="text.primary"
                  sx={{ mt: 0.25 }}
                >
                  {recordTitle}
                </Typography>
                {summaryChips.length > 0 && (
                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                    useFlexGap
                    sx={{ mt: 1.25 }}
                  >
                    {summaryChips.map((chip) => (
                      <SummaryChip key={chip.key} chip={chip} />
                    ))}
                  </Stack>
                )}
              </Paper>

              {/* Plain-language explanation */}
              <Alert
                severity={alertSeverity}
                sx={{
                  borderRadius: 2,
                  bgcolor: (theme) =>
                    alpha(theme.palette[alertSeverity].main, 0.12),
                  color: "text.primary",
                  border: "1px solid",
                  borderColor: (theme) =>
                    alpha(theme.palette[alertSeverity].main, 0.3),
                }}
              >
                <AlertTitle sx={{ fontWeight: 700, mb: 0.5 }}>
                  {conflictKindLabel}
                </AlertTitle>
                <Typography variant="body2" color="text.primary">
                  {explanationText}
                </Typography>
                {activeConflict.errorCode && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.75, fontWeight: 600 }}
                  >
                    {t(activeConflict.errorCode)}
                  </Typography>
                )}
              </Alert>

              {/* Tailored Body by ConflictKind */}
              {activeConflict.conflictKind === "MODIFY_DELETE" && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      borderColor: (theme) =>
                        alpha(theme.palette.warning.main, 0.5),
                      bgcolor: (theme) =>
                        alpha(theme.palette.warning.main, 0.08),
                      color: "text.primary",
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <SmartphoneOutlinedIcon color="warning" fontSize="small" />
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        color="text.primary"
                      >
                        {t("sync.badges.modified_on_app")}
                      </Typography>
                    </Stack>
                    {renderModifiedChangesList(activeConflict, "local")}
                  </Paper>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      borderColor: (theme) =>
                        alpha(theme.palette.error.main, 0.5),
                      bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      textAlign: "center",
                      gap: 1,
                      minHeight: 140,
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: (theme) =>
                          alpha(theme.palette.error.main, 0.14),
                        color: "error.main",
                      }}
                    >
                      <DeleteOutlineIcon />
                    </Box>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="error.main"
                    >
                      {t("sync.badges.deleted_on_server")}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {activeConflict.conflictKind === "DELETE_MODIFY" && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      borderColor: (theme) =>
                        alpha(theme.palette.error.main, 0.5),
                      bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      textAlign: "center",
                      gap: 1,
                      minHeight: 140,
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: (theme) =>
                          alpha(theme.palette.error.main, 0.14),
                        color: "error.main",
                      }}
                    >
                      <DeleteOutlineIcon />
                    </Box>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="error.main"
                    >
                      {t("sync.badges.deleted_on_app")}
                    </Typography>
                  </Paper>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      borderColor: (theme) =>
                        alpha(theme.palette.info.main, 0.5),
                      bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
                      color: "text.primary",
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <CloudOutlinedIcon color="info" fontSize="small" />
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        color="text.primary"
                      >
                        {t("sync.badges.modified_on_server")}
                      </Typography>
                    </Stack>
                    {renderModifiedChangesList(activeConflict, "remote")}
                  </Paper>
                </Box>
              )}

              {activeConflict.conflictKind === "DOMAIN_RULE" && (
                <Stack spacing={1.5}>
                  {fields.map((field) => {
                    const baseVal = formatConflictFieldValue(
                      field,
                      activeConflict.baseSnapshot?.[field],
                      formatCtx
                    );
                    const localVal = formatConflictFieldValue(
                      field,
                      activeConflict.localSnapshot?.[field],
                      formatCtx
                    );
                    const isAmount = field === "amount";

                    return (
                      <Paper
                        key={field}
                        variant="outlined"
                        sx={{ p: 2, borderRadius: 2 }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          flexWrap="wrap"
                          gap={1}
                          sx={{ mb: 1.5 }}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {t(`sync.fields.${field}`, field)}
                          </Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={t("sync.values.original_value", {
                              value: baseVal.text,
                            })}
                          />
                        </Stack>

                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Typography variant="body2" color="text.secondary">
                            {t("sync.conflicts.ours_label")}:
                          </Typography>
                          {renderFormattedValue(localVal)}
                        </Stack>

                        {isAmount && (
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            sx={{ mt: 2 }}
                            label={t("sync.conflicts.custom_amount_label")}
                            value={customValues[field] ?? ""}
                            onChange={(e) =>
                              setCustomValues((prev) => ({
                                ...prev,
                                [field]: e.target.value,
                              }))
                            }
                          />
                        )}
                      </Paper>
                    );
                  })}
                </Stack>
              )}

              {activeConflict.conflictKind === "FIELD_COLLISION" && (
                <Stack spacing={1.5}>
                  {fields.length > 1 && (
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        variant="text"
                        color="warning"
                        startIcon={<SmartphoneOutlinedIcon fontSize="small" />}
                        onClick={() => setAllFieldChoices("local")}
                      >
                        {t("sync.buttons.use_all_app")}
                      </Button>
                      <Button
                        size="small"
                        variant="text"
                        color="info"
                        startIcon={<CloudOutlinedIcon fontSize="small" />}
                        onClick={() => setAllFieldChoices("remote")}
                      >
                        {t("sync.buttons.use_all_server")}
                      </Button>
                    </Stack>
                  )}

                  {fields.map((field) => {
                    const baseVal = formatConflictFieldValue(
                      field,
                      activeConflict.baseSnapshot?.[field],
                      formatCtx
                    );
                    const localVal = formatConflictFieldValue(
                      field,
                      activeConflict.localSnapshot?.[field],
                      formatCtx
                    );
                    const remoteVal = formatConflictFieldValue(
                      field,
                      activeConflict.remoteSnapshot?.[field],
                      formatCtx
                    );
                    const isLocalSelected = fieldChoices[field] !== "remote";

                    return (
                      <Paper
                        key={field}
                        variant="outlined"
                        sx={{ p: 2, borderRadius: 2 }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          flexWrap="wrap"
                          gap={1}
                          sx={{ mb: 1.5 }}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {t(`sync.fields.${field}`, field)}
                          </Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={t("sync.values.original_value", {
                              value: baseVal.text,
                            })}
                            sx={{ color: "text.secondary" }}
                          />
                        </Stack>

                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                            gap: 1.5,
                          }}
                        >
                          <Paper
                            role="radio"
                            aria-checked={isLocalSelected}
                            tabIndex={0}
                            onClick={() =>
                              setFieldChoices((prev) => ({
                                ...prev,
                                [field]: "local",
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setFieldChoices((prev) => ({
                                  ...prev,
                                  [field]: "local",
                                }));
                              }
                            }}
                            sx={{
                              p: 1.5,
                              cursor: "pointer",
                              borderRadius: 1.5,
                              border: 1.5,
                              borderColor: isLocalSelected
                                ? "warning.main"
                                : "divider",
                              bgcolor: (theme) =>
                                isLocalSelected
                                  ? alpha(theme.palette.warning.main, 0.14)
                                  : theme.palette.background.paper,
                              color: "text.primary",
                              transition: "all 0.15s ease",
                            }}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              sx={{ mb: 1 }}
                            >
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={0.75}
                              >
                                <SmartphoneOutlinedIcon
                                  fontSize="small"
                                  sx={{
                                    color: isLocalSelected
                                      ? "warning.main"
                                      : "text.secondary",
                                  }}
                                />
                                <Typography
                                  variant="caption"
                                  fontWeight={700}
                                  color={
                                    isLocalSelected
                                      ? "warning.main"
                                      : "text.secondary"
                                  }
                                >
                                  {t("sync.conflicts.ours_label")}
                                </Typography>
                              </Stack>
                              {isLocalSelected ? (
                                <CheckCircleIcon
                                  fontSize="small"
                                  color="warning"
                                />
                              ) : (
                                <RadioButtonUncheckedIcon
                                  fontSize="small"
                                  sx={{ color: "text.disabled" }}
                                />
                              )}
                            </Stack>
                            <Box sx={{ pl: 0.25 }}>
                              {renderFormattedValue(localVal)}
                            </Box>
                          </Paper>

                          <Paper
                            role="radio"
                            aria-checked={!isLocalSelected}
                            tabIndex={0}
                            onClick={() =>
                              setFieldChoices((prev) => ({
                                ...prev,
                                [field]: "remote",
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setFieldChoices((prev) => ({
                                  ...prev,
                                  [field]: "remote",
                                }));
                              }
                            }}
                            sx={{
                              p: 1.5,
                              cursor: "pointer",
                              borderRadius: 1.5,
                              border: 1.5,
                              borderColor: !isLocalSelected
                                ? "info.main"
                                : "divider",
                              bgcolor: (theme) =>
                                !isLocalSelected
                                  ? alpha(theme.palette.info.main, 0.14)
                                  : theme.palette.background.paper,
                              color: "text.primary",
                              transition: "all 0.15s ease",
                            }}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              sx={{ mb: 1 }}
                            >
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={0.75}
                              >
                                <CloudOutlinedIcon
                                  fontSize="small"
                                  sx={{
                                    color: !isLocalSelected
                                      ? "info.main"
                                      : "text.secondary",
                                  }}
                                />
                                <Typography
                                  variant="caption"
                                  fontWeight={700}
                                  color={
                                    !isLocalSelected
                                      ? "info.main"
                                      : "text.secondary"
                                  }
                                >
                                  {t("sync.conflicts.theirs_label")}
                                </Typography>
                              </Stack>
                              {!isLocalSelected ? (
                                <CheckCircleIcon
                                  fontSize="small"
                                  color="info"
                                />
                              ) : (
                                <RadioButtonUncheckedIcon
                                  fontSize="small"
                                  sx={{ color: "text.disabled" }}
                                />
                              )}
                            </Stack>
                            <Box sx={{ pl: 0.25 }}>
                              {renderFormattedValue(remoteVal)}
                            </Box>
                          </Paper>
                        </Box>
                      </Paper>
                    );
                  })}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2,
            flexWrap: "wrap",
            gap: 1,
            justifyContent: "flex-end",
          }}
        >
          {activeConflict?.conflictKind === "MODIFY_DELETE" && (
            <>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                disabled={submitting}
                onClick={() => handleResolve("KEEP_REMOTE")}
              >
                {t("sync.buttons.keep_deletion")}
              </Button>
              <Button
                variant="contained"
                color="warning"
                startIcon={<RestoreIcon />}
                disabled={submitting}
                onClick={() => handleResolve("KEEP_LOCAL")}
              >
                {t("sync.buttons.restore_app_version")}
              </Button>
            </>
          )}

          {activeConflict?.conflictKind === "DELETE_MODIFY" && (
            <>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                disabled={submitting}
                onClick={() => handleResolve("KEEP_LOCAL")}
              >
                {t("sync.buttons.confirm_deletion")}
              </Button>
              <Button
                variant="contained"
                color="info"
                startIcon={<CloudOutlinedIcon />}
                disabled={submitting}
                onClick={() => handleResolve("KEEP_REMOTE")}
              >
                {t("sync.buttons.keep_server_version")}
              </Button>
            </>
          )}

          {activeConflict?.conflictKind === "DOMAIN_RULE" && (
            <>
              <Button
                variant="outlined"
                color="inherit"
                disabled={submitting}
                onClick={() => handleResolve("KEEP_REMOTE")}
              >
                {t("sync.buttons.discard_offline")}
              </Button>
              <Button
                variant="contained"
                color="primary"
                disabled={submitting}
                onClick={() => handleResolve("CUSTOM_MERGE")}
              >
                {t("sync.buttons.save_adjusted")}
              </Button>
            </>
          )}

          {activeConflict?.conflictKind === "FIELD_COLLISION" && (
            <>
              <Button
                variant="outlined"
                color="info"
                disabled={submitting}
                onClick={() => handleResolve("KEEP_REMOTE")}
              >
                {t("sync.conflicts.keep_remote")}
              </Button>
              <Button
                variant="outlined"
                color="warning"
                disabled={submitting}
                onClick={() => handleResolve("KEEP_LOCAL")}
              >
                {t("sync.conflicts.keep_local")}
              </Button>
              <Button
                variant="contained"
                color="primary"
                disabled={submitting}
                onClick={() => handleResolve("CUSTOM_MERGE")}
              >
                {t("sync.buttons.confirm_selected")}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
