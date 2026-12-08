import dayjs, { Dayjs } from "dayjs";
import { PaymentMethod, TransactionsStatus } from "src/types/Transactions";

const CREDIT_CARD_METHOD: PaymentMethod = "envelope.transaction.payment_method.CreditCard";
const DEBIT_CARD_METHOD: PaymentMethod = "envelope.transaction.payment_method.DebitCard";

export function formatPaymentMethodLabel(
  paymentMethod: PaymentMethod | undefined,
  creditCardName: string | undefined,
  t: (key: string) => string
): string | null {
  if (creditCardName) {
    if (paymentMethod === CREDIT_CARD_METHOD || paymentMethod === DEBIT_CARD_METHOD) {
      return `${creditCardName} (${t(paymentMethod)})`;
    }
    return creditCardName;
  }
  return paymentMethod ? t(paymentMethod) : null;
}

export function getEffectiveDueDate(
  date: string | Date | Dayjs,
  paymentMethod?: PaymentMethod,
  creditCardDueDay?: number | null,
  creditCardClosingDay?: number | null
): Dayjs {
  const parsed = dayjs(date);
  const purchaseYear = parsed.year();
  const purchaseMonth = parsed.month();
  const purchaseDay = parsed.date();

  if (
    paymentMethod === CREDIT_CARD_METHOD &&
    creditCardDueDay != null &&
    creditCardDueDay >= 1 &&
    creditCardDueDay <= 31
  ) {
    let monthOffset = 0;
    if (
      creditCardClosingDay != null &&
      creditCardClosingDay >= 1 &&
      creditCardClosingDay <= 31
    ) {
      const invoiceCloseOffset = purchaseDay >= creditCardClosingDay ? 1 : 0;
      const dueAfterCloseOffset = creditCardDueDay < creditCardClosingDay ? 1 : 0;
      monthOffset = invoiceCloseOffset + dueAfterCloseOffset;
    } else if (purchaseDay > creditCardDueDay) {
      monthOffset = 1;
    }

    const target = new Date(purchaseYear, purchaseMonth + monthOffset, 1);
    const targetYear = target.getFullYear();
    const targetMonth = target.getMonth();
    const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
    const validDay = Math.min(creditCardDueDay, lastDay);
    return dayjs(new Date(targetYear, targetMonth, validDay));
  }

  return parsed;
}

export function isPaymentOverdue(
  status: TransactionsStatus | undefined,
  date: string | Date | Dayjs | null | undefined,
  paymentMethod?: PaymentMethod,
  creditCardDueDay?: number | null,
  creditCardClosingDay?: number | null
): boolean {
  if (status === "transaction.status.overdue") {
    return true;
  }
  if (status !== "transaction.status.pending" || !date) {
    return false;
  }
  const dueDate = getEffectiveDueDate(
    date,
    paymentMethod,
    creditCardDueDay,
    creditCardClosingDay
  );
  return dueDate.isBefore(dayjs(), "day");
}
