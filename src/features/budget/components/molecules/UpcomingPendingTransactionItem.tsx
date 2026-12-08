import { isPaymentOverdue } from "src/utils/paymentMethod";
import { useState } from "react";
import {
    Button,
    Chip,
    ListItemIcon,
    ListItemText,
    MenuItem,
    MenuList,
    Popover,
    Typography,
} from "@mui/material";
import { ArrowUpward, Delete, Edit } from "@mui/icons-material";
import { Transactions, PaymentMethod, allPaymentMethod } from "src/types/Transactions";
import { CreditCards, filterCardsByPaymentMethod } from "src/types/CreditCards";
import { Envelopes } from "src/types/Envelopes";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { fNumberToCurrency } from "src/utils/format-number";
import { fDate } from "src/utils/format-time";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { ItemRow } from "src/shared/ui/molecules/itemList/ItemList";
import { TransactionForm } from "src/features/transactions/components/organisms/TransactionForm";

const PAYMENT_METHOD_ICONS: Record<PaymentMethod, string> = {
    "envelope.transaction.payment_method.CreditCard": "solar:card-bold",
    "envelope.transaction.payment_method.DebitCard": "solar:card-bold",
    "envelope.transaction.payment_method.Cash": "solar:wallet-money-bold",
    "envelope.transaction.payment_method.BankTransfer": "solar:transfer-horizontal-bold",
    "envelope.transaction.payment_method.DirectDebit": "solar:bank-bold",
    "envelope.transaction.payment_method.Pix": "ic:baseline-pix",
    "envelope.transaction.payment_method.Ticket": "solar:document-bold",
    "envelope.transaction.payment_method.Reallocation": "solar:transfer-vertical-bold-duotone",
};

type UpcomingPendingTransactionItemProps = {
    transaction: Transactions;
    envelopes: Envelopes[];
    onMarkAsPaid: (transaction: Transactions, paymentMethod: PaymentMethod, creditCardId?: string) => void;
    onDelete: (id: string) => void;
    creditCards: CreditCards[];
    hideDivider?: boolean;
};

export function UpcomingPendingTransactionItem({
    transaction,
    envelopes,
    onMarkAsPaid,
    onDelete,
    creditCards,
    hideDivider,
}: UpcomingPendingTransactionItemProps) {
    const { t } = useTranslation();
    const { description, amount, date, status, isTranslatable, envelopeId } = transaction;
    const envelopeName = envelopes.find(e => e.id === envelopeId)?.name || "";

    const isOverdue = isPaymentOverdue(
        status,
        date,
        transaction.paymentMethod,
        transaction.creditCardDueDay,
        transaction.creditCardClosingDay
    );
    const displayStatus = isOverdue ? "transaction.status.overdue" : status;
    const chipColor = status === "transaction.status.completed" ? "success"
        : isOverdue ? "error"
        : "warning";

    const [editOpen, setEditOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [cardSubmenu, setCardSubmenu] = useState<{
        anchor: HTMLElement;
        method: PaymentMethod;
    } | null>(null);

    const selectablePaymentMethods = allPaymentMethod.filter((m) => {
        if (m === "envelope.transaction.payment_method.Reallocation") return false;
        if (
            m === "envelope.transaction.payment_method.CreditCard" &&
            filterCardsByPaymentMethod(creditCards, m).length === 0
        ) {
            return false;
        }
        return true;
    });

    const handleClosePopover = () => {
        setAnchorEl(null);
        setCardSubmenu(null);
    };

    const handleSelectPaymentMethod = (paymentMethod: PaymentMethod) => {
        onMarkAsPaid(transaction, paymentMethod);
        handleClosePopover();
    };

    const handleSelectCard = (paymentMethod: PaymentMethod, creditCard: CreditCards) => {
        onMarkAsPaid(transaction, paymentMethod, creditCard.id);
        handleClosePopover();
    };

    return (
        <>
            <ItemRow
                hideDivider={hideDivider}
                config={{
                    avatar: {
                        bgcolor: "error.lighter",
                        icon: <ArrowUpward sx={{ color: "error.main", fontSize: 16 }} />,
                    },
                    title: isTranslatable ? t(description) : description,
                    subtitle: (
                        <>
                            <Typography variant="caption" color="text.secondary">
                                {t(envelopeName)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">&bull;</Typography>
                            <Typography variant="caption" color="text.secondary">
                                {fDate(date)}
                            </Typography>
                            <Chip
                                label={t(displayStatus)}
                                size="small"
                                color={chipColor}
                                variant="outlined"
                                sx={{ height: 18, fontSize: "0.65rem" }}
                            />
                        </>
                    ),
                    amount: (
                        <Typography variant="subtitle2" fontWeight={700} color="error.main">
                            {fNumberToCurrency(amount)}
                        </Typography>
                    ),
                    actions: status !== "transaction.status.completed" ? (
                        <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={(e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); }}
                            sx={{ minWidth: 0, px: 1, py: 0.25, fontSize: "0.7rem" }}
                        >
                            {t("common.pay")}
                        </Button>
                    ) : undefined,
                    menuActions: [
                        {
                            label: t("common.edit"),
                            icon: <Edit fontSize="small" />,
                            onClick: () => setEditOpen(true),
                        },
                        {
                            label: t("common.delete"),
                            icon: <Delete fontSize="small" />,
                            onClick: () => onDelete(transaction.id),
                            color: "error",
                        },
                    ],
                }}
            />

            <TransactionForm
                data={transaction}
                buttonLabel=""
                envelopeId={envelopeId}
                externalOpen={editOpen}
                onExternalClose={() => setEditOpen(false)}
            />

            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClosePopover}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{ paper: { sx: { bgcolor: "background.neutral" } } }}
            >
                <MenuList sx={{ p: 0.5 }}>
                    {selectablePaymentMethods.map((method) => {
                        const methodCards = filterCardsByPaymentMethod(creditCards, method);
                        if (methodCards.length > 0) {
                            const isSubmenuOpen = cardSubmenu?.method === method;
                            return (
                                <MenuItem
                                    key={method}
                                    onMouseEnter={(e) =>
                                        setCardSubmenu({ anchor: e.currentTarget, method })
                                    }
                                    onMouseLeave={() => setCardSubmenu(null)}
                                    sx={{ position: "relative" }}
                                >
                                    <ListItemIcon>
                                        <Iconify icon={PAYMENT_METHOD_ICONS[method]} />
                                    </ListItemIcon>
                                    <ListItemText>{t(method)}</ListItemText>
                                    <Iconify icon="eva:chevron-right-fill" width={16} sx={{ ml: 1 }} />

                                    <Popover
                                        open={isSubmenuOpen}
                                        anchorEl={isSubmenuOpen ? cardSubmenu.anchor : null}
                                        onClose={() => setCardSubmenu(null)}
                                        anchorOrigin={{ vertical: "top", horizontal: "right" }}
                                        transformOrigin={{ vertical: "top", horizontal: "left" }}
                                        sx={{ pointerEvents: "none" }}
                                        slotProps={{
                                            paper: {
                                                sx: {
                                                    pointerEvents: "auto",
                                                    bgcolor: "background.neutral",
                                                },
                                                onMouseLeave: () => setCardSubmenu(null),
                                            },
                                        }}
                                    >
                                        <MenuList sx={{ p: 0.5 }}>
                                            {methodCards.map((card) => (
                                                <MenuItem
                                                    key={card.id}
                                                    onClick={() => handleSelectCard(method, card)}
                                                >
                                                    <ListItemText>{card.name}</ListItemText>
                                                </MenuItem>
                                            ))}
                                        </MenuList>
                                    </Popover>
                                </MenuItem>
                            );
                        }

                        return (
                            <MenuItem key={method} onClick={() => handleSelectPaymentMethod(method)}>
                                <ListItemIcon>
                                    <Iconify icon={PAYMENT_METHOD_ICONS[method]} />
                                </ListItemIcon>
                                <ListItemText>{t(method)}</ListItemText>
                            </MenuItem>
                        );
                    })}
                </MenuList>
            </Popover>
        </>
    );
}
