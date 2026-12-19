import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  SxProps,
  Theme,
} from "@mui/material";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CreditCards, filterCardsByPaymentMethod } from "src/types/CreditCards";
import { allPaymentMethod, PaymentMethod } from "src/types/Transactions";

const CARD_VALUE_SEPARATOR = "::";
const GROUP_TRANSFER_VALUE = "__group_transfer__";
const CREDIT_CARD_METHOD: PaymentMethod = "envelope.transaction.payment_method.CreditCard";
const DEBIT_CARD_METHOD: PaymentMethod = "envelope.transaction.payment_method.DebitCard";

type PaymentMethodSelectProps = {
  id?: string;
  label?: string;
  size?: "small" | "medium";
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  paymentMethod: PaymentMethod;
  creditCardId: string;
  creditCards: CreditCards[];
  allowGroupTransfer?: boolean;
  isGroupTransfer?: boolean;
  onSelectGroupTransfer?: () => void;
  onChange: (paymentMethod: PaymentMethod, creditCardId: string) => void;
};

type PaymentOption = {
  value: string;
  label: string;
};

export function PaymentMethodSelect({
  id = "payment-method",
  label,
  size = "medium",
  fullWidth = true,
  sx,
  paymentMethod,
  creditCardId,
  creditCards,
  allowGroupTransfer = false,
  isGroupTransfer = false,
  onSelectGroupTransfer,
  onChange,
}: PaymentMethodSelectProps) {
  const { t } = useTranslation();
  const resolvedLabel = label ?? t("envelope.transaction.payment_method_label");

  const options = useMemo<PaymentOption[]>(() => {
    const items: PaymentOption[] = [];

    const creditCapableCards = filterCardsByPaymentMethod(creditCards, CREDIT_CARD_METHOD);
    for (const card of creditCapableCards) {
      items.push({
        value: `${CREDIT_CARD_METHOD}${CARD_VALUE_SEPARATOR}${card.id}`,
        label: `${card.name} (${card.flag}) • ${t(CREDIT_CARD_METHOD)}`,
      });
    }

    const debitCapableCards = filterCardsByPaymentMethod(creditCards, DEBIT_CARD_METHOD);
    for (const card of debitCapableCards) {
      items.push({
        value: `${DEBIT_CARD_METHOD}${CARD_VALUE_SEPARATOR}${card.id}`,
        label: `${card.name} (${card.flag}) • ${t(DEBIT_CARD_METHOD)}`,
      });
    }

    for (const method of allPaymentMethod) {
      if (
        method === "envelope.transaction.payment_method.Reallocation" ||
        method === CREDIT_CARD_METHOD ||
        method === DEBIT_CARD_METHOD
      ) {
        continue;
      }
      items.push({
        value: method,
        label: t(method),
      });
    }

    if (allowGroupTransfer) {
      items.push({
        value: GROUP_TRANSFER_VALUE,
        label: t("envelope.transaction.payment_method.GroupTransfer"),
      });
    }

    return items;
  }, [creditCards, allowGroupTransfer, t]);

  const isCardMethod =
    paymentMethod === CREDIT_CARD_METHOD || paymentMethod === DEBIT_CARD_METHOD;

  const rawSelectedValue = isGroupTransfer
    ? GROUP_TRANSFER_VALUE
    : isCardMethod && creditCardId
      ? `${paymentMethod}${CARD_VALUE_SEPARATOR}${creditCardId}`
      : paymentMethod;

  const hasSelectedOption = options.some((opt) => opt.value === rawSelectedValue);

  const handleChange = (event: SelectChangeEvent<string>) => {
    const selected = event.target.value;
    if (selected === GROUP_TRANSFER_VALUE) {
      onSelectGroupTransfer?.();
      return;
    }
    if (selected.includes(CARD_VALUE_SEPARATOR)) {
      const [method, cardId] = selected.split(CARD_VALUE_SEPARATOR);
      onChange(method as PaymentMethod, cardId);
    } else {
      onChange(selected as PaymentMethod, "");
    }
  };

  return (
    <FormControl fullWidth={fullWidth} size={size} sx={sx}>
      <InputLabel id={`${id}-label`}>{resolvedLabel}</InputLabel>
      <Select
        labelId={`${id}-label`}
        id={`${id}-select`}
        label={resolvedLabel}
        value={rawSelectedValue}
        onChange={handleChange}
      >
        {!hasSelectedOption && (
          <MenuItem value={rawSelectedValue} sx={{ display: "none" }}>
            {t(paymentMethod)}
          </MenuItem>
        )}
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
