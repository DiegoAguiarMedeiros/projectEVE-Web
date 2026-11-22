import { Tooltip } from "@mui/material";
import { Activity } from "react";
import { useTranslation } from "react-i18next";
import { WarningAmber as WarningAmberIcon } from '@mui/icons-material';
import { fCurrency } from "src/utils/format-number";

type EnvelopeAlertProps = {
    readonly minAmount: number;
    readonly envelopeValue: number;
};
export default function EnvelopeAlert({ minAmount, envelopeValue }: EnvelopeAlertProps) {
    const { t } = useTranslation();
    return (<Activity mode={(minAmount && minAmount > envelopeValue) ? 'visible' : 'hidden'}>
        <Tooltip title={t("settings.envelope.below_minimum_amount", { amount: fCurrency(minAmount) })}>
            <WarningAmberIcon sx={{ color: 'warning.main' }} />
        </Tooltip>
    </Activity>)
}