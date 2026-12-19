export type CardType = "Credit" | "Debit" | "Both";

export const allCardTypes: CardType[] = ["Credit", "Debit", "Both"];

export interface CreditCards {
    id: string;
    name: string;
    flag: Flags;
    type?: CardType;
    closingDay?: number | null;
    dueDay?: number | null;
    color?: string | null;
    active: boolean;
    userId: string;
}

export interface CreditCardsPost extends Omit<CreditCards, "id" | "active" | "userId"> { }

export function filterCardsByPaymentMethod(
    cards: CreditCards[],
    paymentMethod?: string
): CreditCards[] {
    if (paymentMethod === "envelope.transaction.payment_method.CreditCard") {
        return cards.filter((c) => !c.type || c.type === "Credit" || c.type === "Both");
    }
    if (paymentMethod === "envelope.transaction.payment_method.DebitCard") {
        return cards.filter((c) => c.type === "Debit" || c.type === "Both");
    }
    return [];
}

export type Flags = "Visa" |
    "Mastercard" |
    "Elo" |
    "Hipercard" |
    "American Express" |
    "Diners Club";

export const allFlags: Flags[] = [
    "Visa",
    "Mastercard",
    "Elo",
    "Hipercard",
    "American Express",
    "Diners Club",
]