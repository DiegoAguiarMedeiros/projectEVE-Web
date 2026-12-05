import { useEffect, useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";

import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { TransactionEntry } from "src/types/Transactions";
import {
  useAddTransactionEntry,
  useUpdateTransactionEntry,
} from "src/features/transactions/api/useTransactionEntries";

type QuickEntryDialogProps = {
  open: boolean;
  onClose: () => void;
  transactionId: string;
  transactionDescription: string;
  entry?: TransactionEntry | null;
};

export function QuickEntryDialog({
  open,
  onClose,
  transactionId,
  transactionDescription,
  entry,
}: QuickEntryDialogProps) {
  const { t } = useTranslation();
  const addMutation = useAddTransactionEntry();
  const updateMutation = useUpdateTransactionEntry();

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [note, setNote] = useState("");
  const [errorAmount, setErrorAmount] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmount(entry ? String(entry.amount) : "");
      setDate(entry?.date ? dayjs(entry.date) : dayjs());
      setNote(entry?.note ?? "");
      setErrorAmount(null);
    }
  }, [open, entry]);

  const isPending = addMutation.isPending || updateMutation.isPending;

  const handleSubmit = async () => {
    const num = Number(amount);
    if (!amount.trim() || Number.isNaN(num) || num <= 0) {
      setErrorAmount(t("envelope.validation.amount_required"));
      return;
    }
    setErrorAmount(null);

    const formattedDate = (date ?? dayjs()).format("YYYY-MM-DD");

    try {
      if (entry?.id) {
        await updateMutation.mutateAsync({
          transactionId,
          entryId: entry.id,
          amount: num,
          date: formattedDate,
          note: note.trim(),
        });
      } else {
        await addMutation.mutateAsync({
          transactionId,
          amount: num,
          date: formattedDate,
          note: note.trim() || undefined,
          status: "transaction.status.pending",
        });
      }
      onClose();
    } catch {
      // handled by mutation snackbar
    }
  };

  return (
    <TransitionsModal
      open={open}
      handleClose={onClose}
      handleOpen={() => {}}
      openButton={<></>}
      okButton={
        <Button
          type="submit"
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isPending}
          loading={isPending}
        >
          {entry?.id ? t("common.save") : t("common.add")}
        </Button>
      }
    >
      <Box
        gap={1.5}
        display="flex"
        flexDirection="column"
        alignItems="center"
        sx={{ width: "100%" }}
      >
        <Typography variant="h4" sx={{ width: "100%" }}>
          {entry?.id
            ? t("transaction.entries.edit_title", { defaultValue: "Editar lançamento" })
            : t("transaction.entries.add_title", { defaultValue: "Novo lançamento" })}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ width: "100%", mt: -1 }}>
          {transactionDescription}
        </Typography>

        <CurrencyInput
          fullWidth
          name="entry-amount"
          label={t("envelope.transaction.amount")}
          placeholder={t("envelope.transaction.placeholder.amount")}
          value={amount}
          onChange={setAmount}
          error={!!errorAmount}
          helperText={errorAmount ?? ""}
        />

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            sx={{ width: "100%" }}
            name="entry-date"
            label={t("envelope.transaction.date")}
            value={date}
            onChange={(newValue) => setDate(newValue)}
            format="DD/MM/YYYY"
          />
        </LocalizationProvider>

        <TextField
          fullWidth
          name="entry-note"
          label={t("transaction.entries.note_label", { defaultValue: "Observação (opcional)" })}
          placeholder={t("transaction.entries.note_placeholder", {
            defaultValue: "Ex: Ida ao trabalho, aeroporto...",
          })}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Box>
    </TransitionsModal>
  );
}
