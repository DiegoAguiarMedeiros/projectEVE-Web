/**
 * Returns how many installments are effectively "paid" for the selected month/year context.
 * When `startDate` is provided, installments strictly before the selected month are
 * forecasted as paid, while the selected month itself is only paid if `realPaidInstallments`
 * already covers it.
 */
export function getEffectivePaidInstallments(
    realPaidInstallments: number,
    totalInstallments: number,
    selectedMonth: number, // 1-based (from store)
    selectedYear: number,
    startDate?: string | Date | null,
    paymentDay?: number,
    creditCard?: DebtCreditCardSchedule | null
): number {
    if (startDate) {
        const first = getFirstInstallmentMonthInfo(
            realPaidInstallments,
            paymentDay ?? 1,
            startDate,
            creditCard
        );
        const monthsSinceFirst =
            (selectedYear - first.year) * 12 + (selectedMonth - 1 - first.month);
        if (monthsSinceFirst < 0) return 0;
        const projectedBeforeSelected = Math.min(totalInstallments, monthsSinceFirst);
        const maxUpToSelected = Math.min(totalInstallments, monthsSinceFirst + 1);
        return Math.max(
            projectedBeforeSelected,
            Math.min(realPaidInstallments, maxUpToSelected)
        );
    }

    const now = new Date();
    const offsetFromNow =
        (selectedYear - now.getFullYear()) * 12 + (selectedMonth - 1 - now.getMonth());

    if (offsetFromNow > 0) {
        return Math.min(totalInstallments, realPaidInstallments + offsetFromNow);
    }

    const selectedIndex = realPaidInstallments + offsetFromNow;
    if (selectedIndex < 0) return 0;
    const clampedIndex = Math.min(selectedIndex, totalInstallments);
    return Math.min(realPaidInstallments, clampedIndex);
}

export type DebtCreditCardSchedule = {
    closingDay?: number | null;
    dueDay?: number | null;
};

export function parseDebtStartDate(startDate?: string | Date | null): Date | null {
    if (!startDate) return null;
    if (startDate instanceof Date) {
        return Number.isNaN(startDate.getTime()) ? null : startDate;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(startDate);
    if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
    const parsed = new Date(startDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getFirstInstallmentMonthInfo(
    realPaidInstallments: number,
    paymentDay: number,
    startDate?: string | Date | null,
    creditCard?: DebtCreditCardSchedule | null
): { year: number; month: number; paymentDay: number } {
    const parsedStart = parseDebtStartDate(startDate);
    if (!parsedStart) {
        const now = new Date();
        const fallback = new Date(now.getFullYear(), now.getMonth() - realPaidInstallments, 1);
        return {
            year: fallback.getFullYear(),
            month: fallback.getMonth(),
            paymentDay: creditCard?.dueDay ?? paymentDay,
        };
    }

    const startYear = parsedStart.getFullYear();
    const startMonth = parsedStart.getMonth();
    const startDay = parsedStart.getDate();

    let startMonthOffset = 0;
    let effectivePaymentDay = paymentDay;

    if (creditCard) {
        const closingDay = creditCard.closingDay ?? null;
        const dueDay = creditCard.dueDay ?? paymentDay;
        effectivePaymentDay = dueDay;

        const invoiceCloseOffset = closingDay != null && startDay >= closingDay ? 1 : 0;
        const dueAfterCloseOffset = closingDay != null && dueDay < closingDay ? 1 : 0;
        startMonthOffset = invoiceCloseOffset + dueAfterCloseOffset;
    }

    const first = new Date(startYear, startMonth + startMonthOffset, 1);
    return {
        year: first.getFullYear(),
        month: first.getMonth(),
        paymentDay: effectivePaymentDay,
    };
}

/**
 * Returns the payment date (DD/MM/YYYY) for installment at index `i`.
 * When `startDate` is provided, installment #1 (index 0) starts at `startDate`'s month/year
 * (shifted by credit card closing/due rules when `creditCard` is provided).
 * Otherwise falls back to anchoring on the real paid count and the current date.
 */
export function getInstallmentDate(
    index: number,
    realPaidInstallments: number,
    paymentDay: number,
    startDate?: string | Date | null,
    creditCard?: DebtCreditCardSchedule | null
): string {
    const first = getFirstInstallmentMonthInfo(realPaidInstallments, paymentDay, startDate, creditCard);
    const targetMonth = first.month + index;
    const lastDayOfTargetMonth = new Date(first.year, targetMonth + 1, 0).getDate();
    const clampedDay = Math.min(Math.max(1, first.paymentDay), lastDayOfTargetMonth);
    const date = new Date(first.year, targetMonth, clampedDay);
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${date.getFullYear()}`;
}
