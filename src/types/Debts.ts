export type DebtType =
    | "Loan"
    | "Financing"
    | "CreditCard"
    | "Installment"
    | "Overdraft"
    | "Personal"
    | "Other";

export const allDebtTypes: DebtType[] = [
    "Loan",
    "Financing",
    "CreditCard",
    "Installment",
    "Overdraft",
    "Personal",
    "Other",
];

export interface Debts {
    id: string;
    envelopeId?: string;
    description: string;
    amount: string;
    installmentsTotal: string;
    installmentsPaid: string;
    paymentDay: string;
    status: DebtsStatus;
    debtType?: DebtType;
    creditCardId?: string | null;
    startDate?: string | null;
}

export type DebtsStatus = "debt.status.pending" | "debt.status.paid" | "debt.status.overdue";

export interface DebtsPost extends Omit<Debts, "id" | "paymentDay"> {
    paymentDay?: string;
}

