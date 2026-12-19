import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { SwapHoriz } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { useUser } from "src/features/profile/api/useUser";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { fCurrency } from "src/utils/format-number";
import { Group } from "src/types/Groups";
import { useTransferGroupFunds } from "../api/useGroups";

export interface GroupTransferModalProps {
  open: boolean;
  onClose: () => void;
  group: Group | null;
}

export function GroupTransferModal({
  open,
  onClose,
  group,
}: GroupTransferModalProps) {
  const { t } = useTranslation();
  const { data: currentUser } = useUser();
  const { month, year } = SelectedMonthYearStore();
  const { data: envelopes = [] } = useListEnvelopesWithAmount(year, month);
  const transferMutation = useTransferGroupFunds();

  const [toUserId, setToUserId] = useState("");
  const [fromEnvelopeId, setFromEnvelopeId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [amountError, setAmountError] = useState<string | null>(null);

  const recipients = useMemo(
    () =>
      (group?.members ?? []).filter(
        (m) => m.status === "accepted" && m.userId !== currentUser?.id
      ),
    [group, currentUser?.id]
  );

  useEffect(() => {
    if (open) {
      setToUserId(recipients.length > 0 ? recipients[0].userId : "");
      setFromEnvelopeId(envelopes.length > 0 ? envelopes[0].id : "");
      setAmount("");
      setDescription("");
      setAmountError(null);
    }
  }, [open, recipients, envelopes]);

  const selectedEnvelope = envelopes.find((e) => e.id === fromEnvelopeId);
  const availableBalance = Number(selectedEnvelope?.amount ?? 0);

  const handleSubmit = async () => {
    if (!group) return;
    const numericAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setAmountError(t("envelope.validation.amount_positive"));
      return;
    }
    if (numericAmount > availableBalance) {
      setAmountError(t("envelope.validation.insufficient_funds"));
      return;
    }
    setAmountError(null);

    await transferMutation.mutateAsync({
      groupId: group.id,
      toUserId,
      fromEnvelopeId,
      amount: numericAmount,
      year,
      month,
      description: description.trim() || undefined,
    });
    onClose();
  };

  const canSubmit =
    Boolean(group) &&
    Boolean(toUserId) &&
    Boolean(fromEnvelopeId) &&
    Boolean(amount.trim()) &&
    !transferMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <SwapHoriz color="primary" />
        {t("groups.transfer.modal_title")}
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Alert severity="info">{t("groups.transfer.explanation")}</Alert>

          {recipients.length === 0 ? (
            <Alert severity="warning">
              {t("groups.share.no_other_members")}
            </Alert>
          ) : envelopes.length === 0 ? (
            <Alert severity="warning">
              {t("groups.transfer.no_processed_envelopes")}
            </Alert>
          ) : (
            <>
              <FormControl fullWidth size="small">
                <InputLabel>{t("groups.transfer.recipient")}</InputLabel>
                <Select
                  value={toUserId}
                  label={t("groups.transfer.recipient")}
                  onChange={(e) => setToUserId(e.target.value)}
                >
                  {recipients.map((m) => (
                    <MenuItem key={m.userId} value={m.userId}>
                      {m.name} ({m.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>{t("groups.transfer.source_envelope")}</InputLabel>
                <Select
                  value={fromEnvelopeId}
                  label={t("groups.transfer.source_envelope")}
                  onChange={(e) => setFromEnvelopeId(e.target.value)}
                >
                  {envelopes.map((env) => (
                    <MenuItem key={env.id} value={env.id}>
                      {t(env.name)} —{" "}
                      {t("available", { amount: fCurrency(env.amount ?? 0) })}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <CurrencyInput
                fullWidth
                size="small"
                name="transferAmount"
                label={t("envelope.transfer.amount_label")}
                value={amount}
                onChange={setAmount}
                error={ Boolean(amountError) }
                helperText={
                  amountError ??
                  t("available", { amount: fCurrency(availableBalance) })
                }
              />

              <TextField
                fullWidth
                size="small"
                label={t("envelope.transaction.description")}
                placeholder={t("groups.transfer.description_placeholder")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!canSubmit}
        >
          {t("common.transfer")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
