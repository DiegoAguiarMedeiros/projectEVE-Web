import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Fab,
  Paper,
  Radio,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import { useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import {
  ConflictResolution,
  resolveConflict,
  SyncConflictDTO,
} from "../api/SyncService";
import { useSyncConflictsStore } from "../store/useSyncConflictsStore";

function formatValue(val: unknown): string {
  if (val === undefined || val === null || val === "") return "—";
  if (typeof val === "boolean") return val ? "Sim" : "Não";
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
}

function getAllDisplayFields(conflict: SyncConflictDTO): string[] {
  if (conflict.conflictingFields.length > 0) {
    return conflict.conflictingFields;
  }
  const keys = new Set<string>();
  const skip = new Set(["id", "userId", "version", "entries", "splits"]);
  for (const src of [conflict.baseSnapshot, conflict.localSnapshot, conflict.remoteSnapshot]) {
    if (!src) continue;
    for (const k of Object.keys(src)) {
      if (!skip.has(k)) keys.add(k);
    }
  }
  return Array.from(keys);
}

export function SyncConflictsModal() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const { conflicts, isModalOpen, openModal, closeModal, removeConflict } =
    useSyncConflictsStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [fieldChoices, setFieldChoices] = useState<Record<string, "local" | "remote">>({});
  const [customValues, setCustomValues] = useState<Record<string, string>>({});

  const activeConflict = useMemo(() => {
    if (conflicts.length === 0) return null;
    return conflicts[Math.min(activeIndex, conflicts.length - 1)] || conflicts[0];
  }, [conflicts, activeIndex]);

  useEffect(() => {
    if (!activeConflict) return;
    const initialChoices: Record<string, "local" | "remote"> = {};
    const initialCustom: Record<string, string> = {};
    const fields = getAllDisplayFields(activeConflict);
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
        const fields = getAllDisplayFields(activeConflict);
        for (const f of fields) {
          if (f === "amount" && customValues[f] !== undefined && customValues[f] !== "") {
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
      enqueueSnackbar(t("sync.conflicts.resolved_success"), { variant: "success" });
    } catch (err: any) {
      const msg = err?.response?.data?.message || "errors.unexpected";
      enqueueSnackbar(t(msg), { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const fields = activeConflict ? getAllDisplayFields(activeConflict) : [];
  const entityLabel = activeConflict
    ? t(`sync.entities.${activeConflict.entityType}`, activeConflict.entityType)
    : "";
  const conflictKindLabel = activeConflict
    ? t(`sync.kinds.${activeConflict.conflictKind}`, activeConflict.conflictKind)
    : "";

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
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <CallSplitIcon color="error" />
            <Box>
              <Typography variant="h6">
                {t("sync.conflicts.title")} ({Math.min(activeIndex, conflicts.length - 1) + 1}/
                {conflicts.length})
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {entityLabel} • {activeConflict?.action}
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={closeModal} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {activeConflict && (
            <Stack spacing={2}>
              <Alert severity="warning">
                <strong>{conflictKindLabel}</strong>
                {activeConflict.errorCode ? ` — ${t(activeConflict.errorCode)}` : ""}
              </Alert>

              {conflicts.length > 1 && (
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {conflicts.map((c, idx) => (
                    <Chip
                      key={c.id}
                      label={`${idx + 1}. ${t(`sync.entities.${c.entityType}`, c.entityType)}`}
                      color={idx === activeIndex ? "error" : "default"}
                      variant={idx === activeIndex ? "filled" : "outlined"}
                      onClick={() => setActiveIndex(idx)}
                      size="small"
                    />
                  ))}
                </Stack>
              )}

              {activeConflict.localSnapshot?.description ||
              activeConflict.remoteSnapshot?.description ||
              activeConflict.localSnapshot?.name ||
              activeConflict.remoteSnapshot?.name ? (
                <Typography variant="subtitle1" fontWeight={700}>
                  {activeConflict.localSnapshot?.description ||
                    activeConflict.remoteSnapshot?.description ||
                    activeConflict.localSnapshot?.name ||
                    activeConflict.remoteSnapshot?.name}
                </Typography>
              ) : null}

              <Divider />

              <Stack spacing={1.5}>
                {fields.map((field) => {
                  const baseVal = activeConflict.baseSnapshot?.[field];
                  const localVal = activeConflict.localSnapshot?.[field];
                  const remoteVal = activeConflict.remoteSnapshot?.[field];
                  const isBudgetField =
                    activeConflict.conflictKind === "DOMAIN_RULE" && field === "amount";

                  return (
                    <Paper
                      key={field}
                      variant="outlined"
                      sx={{ p: 1.5, borderRadius: 2 }}
                    >
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        {t(`sync.fields.${field}`, field)}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mb: 1, fontFamily: "monospace" }}
                      >
                        BASE: {formatValue(baseVal)}
                      </Typography>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                          gap: 1.5,
                        }}
                      >
                        <Paper
                          onClick={() =>
                            setFieldChoices((prev) => ({ ...prev, [field]: "local" }))
                          }
                          sx={{
                            p: 1.25,
                            cursor: "pointer",
                            border: 1.5,
                            borderColor:
                              fieldChoices[field] === "local"
                                ? "warning.main"
                                : "divider",
                            bgcolor:
                              fieldChoices[field] === "local"
                                ? "warning.lighter"
                                : "background.paper",
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Radio
                              size="small"
                              checked={fieldChoices[field] === "local"}
                              color="warning"
                            />
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              sx={{ fontFamily: "monospace" }}
                            >
                              {"<<<<<<< "}
                              {t("sync.conflicts.ours_label")}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" sx={{ pl: 4, fontWeight: 600 }}>
                            {formatValue(localVal)}
                          </Typography>
                        </Paper>

                        <Paper
                          onClick={() =>
                            setFieldChoices((prev) => ({ ...prev, [field]: "remote" }))
                          }
                          sx={{
                            p: 1.25,
                            cursor: "pointer",
                            border: 1.5,
                            borderColor:
                              fieldChoices[field] === "remote"
                                ? "info.main"
                                : "divider",
                            bgcolor:
                              fieldChoices[field] === "remote"
                                ? "info.lighter"
                                : "background.paper",
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Radio
                              size="small"
                              checked={fieldChoices[field] === "remote"}
                              color="info"
                            />
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              sx={{ fontFamily: "monospace" }}
                            >
                              {">>>>>>> "}
                              {t("sync.conflicts.theirs_label")}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" sx={{ pl: 4, fontWeight: 600 }}>
                            {formatValue(remoteVal)}
                          </Typography>
                        </Paper>
                      </Box>

                      {isBudgetField && (
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          sx={{ mt: 1.5 }}
                          label={t("sync.conflicts.custom_amount_label")}
                          value={customValues[field] ?? ""}
                          onChange={(e) =>
                            setCustomValues((prev) => ({ ...prev, [field]: e.target.value }))
                          }
                        />
                      )}
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, flexWrap: "wrap", gap: 1 }}>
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
            {t("sync.conflicts.apply_merge")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
