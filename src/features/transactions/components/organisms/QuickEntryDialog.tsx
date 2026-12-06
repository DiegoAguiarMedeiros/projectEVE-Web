import { useEffect, useState } from "react";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";

import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { PaymentMethod, TransactionEntry, allPaymentMethod } from "src/types/Transactions";
import {
  useAddTransactionEntry,
  useUpdateTransactionEntry,
} from "src/features/transactions/api/useTransactionEntries";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { filterCardsByPaymentMethod } from "src/types/CreditCards";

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
  const { data: creditCardsData } = useAllCreditCards();
  const creditCards = creditCardsData?.data ?? [];

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    "envelope.transaction.payment_method.DebitCard"
  );
  const [creditCardId, setCreditCardId] = useState<string>("");
  const [errorAmount, setErrorAmount] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmount(entry ? String(entry.amount) : "");
      setDate(entry?.date ? dayjs(entry.date) : dayjs());
      setNote(entry?.note ?? "");
      setPaymentMethod(
        entry?.paymentMethod ?? "envelope.transaction.payment_method.DebitCard"
      );
      setCreditCardId(entry?.creditCardId ?? "");
      setErrorAmount(null);
    }
  }, [open, entry]);

  const isPending = addMutation.isPending || updateMutation.isPending;

  const handlePaymentMethodChange = (event: SelectChangeEvent<PaymentMethod>) => {
    const value = event.target.value as PaymentMethod;
    setPaymentMethod(value);
    const matchingCards = filterCardsByPaymentMethod(creditCards, value);
    if (!matchingCards.some((c) => c.id === creditCardId)) {
      setCreditCardId("");
    }
  };

  const handleSubmit = async () => {
    const num = Number(amount);
    if (!amount.trim() || Number.isNaN(num) || num <= 0) {
      setErrorAmount(t("envelope.validation.amount_required"));
      return;
    }
    setErrorAmount(null);

    const formattedDate = (date ?? dayjs()).format("YYYY-MM-DD");
    const isCardMethod =
      paymentMethod === "envelope.transaction.payment_method.CreditCard" ||
      paymentMethod === "envelope.transaction.payment_method.DebitCard";

    try {
      if (entry?.id) {
        await updateMutation.mutateAsync({
          transactionId,
          entryId: entry.id,
          amount: num,
          date: formattedDate,
          note: note.trim(),
          paymentMethod,
          creditCardId: isCardMethod ? creditCardId || null : null,
        });
      } else {
        await addMutation.mutateAsync({
          transactionId,
          amount: num,
          date: formattedDate,
          note: note.trim() || undefined,
          status: "transaction.status.pending",
          paymentMethod,
          creditCardId: isCardMethod ? creditCardId || undefined : undefined,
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
          {transactionDescription}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ width: "100%", mt: -1 }}>
          {entry?.id
            ? t("transaction.entries.edit_title")
            : t("transaction.entries.add_title")}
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

        <FormControl fullWidth>
          <InputLabel id="entry-payment-method-label">
            {t("envelope.transaction.payment_method_label")}
          </InputLabel>
          <Select
            labelId="entry-payment-method-label"
            id="entry-payment-method-select"
            label={t("envelope.transaction.payment_method_label")}
            value={paymentMethod}
            onChange={handlePaymentMethodChange}
          >
            {allPaymentMethod.map((method) => {
              if (method === "envelope.transaction.payment_method.Reallocation") {
                return null;
              }
              if (
                method === "envelope.transaction.payment_method.CreditCard" &&
                filterCardsByPaymentMethod(creditCards, method).length === 0
              ) {
                return null;
              }
              return (
                <MenuItem key={method} value={method}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>{t(method)}</span>
                  </Stack>
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>

        {(() => {
          const filteredCards = filterCardsByPaymentMethod(creditCards, paymentMethod);
          if (filteredCards.length === 0) return null;
          return (
            <FormControl fullWidth>
              <InputLabel id="entry-credit-card-label">
                {t(paymentMethod)}
              </InputLabel>
              <Select
                labelId="entry-credit-card-label"
                id="entry-credit-card-select"
                label={t(paymentMethod)}
                value={creditCardId}
                onChange={(e) => setCreditCardId(e.target.value)}
              >
                {filteredCards.map((card) => (
                  <MenuItem key={card.id} value={card.id}>
                    {card.name} ({card.flag})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        })()}

        <TextField
          fullWidth
          name="entry-note"
          label={t("transaction.entries.note_label")}
          placeholder={t("transaction.entries.note_placeholder")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Box>
    </TransitionsModal>
  );
}
