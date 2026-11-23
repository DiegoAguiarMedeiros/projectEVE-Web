import { PaymentMethod } from "./Transactions";

export interface FixedExpenses {
    id: string;
    envelopeId: string;
    description: string;
    amount: string;
    paymentDay: string;
    paymentMethod?: PaymentMethod;
    creditCardId?: string;
    creditCardName?: string;
}

export interface FixedExpensesPost extends Omit<FixedExpenses, "id" | "creditCardName"> { }