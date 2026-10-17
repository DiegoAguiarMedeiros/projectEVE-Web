import { useTheme } from "@mui/material/styles";
import { Chip } from "@mui/material";
import { useTranslation } from "react-i18next";


type BadgeProps = {
    readonly envelopeAllocation: number;
}
export default function Badges({ envelopeAllocation }: BadgeProps) {
    const theme = useTheme();
    const { t } = useTranslation();

    const getBadgeText = () => {
        if (envelopeAllocation == 100) {
            return t('settings.envelope.allocation_full');
        }

        if (envelopeAllocation <= 100) {
            return t('settings.envelope.allocation_remaining', { count: Number.parseFloat((100 - envelopeAllocation).toFixed(2)) });
        }

        return t('settings.envelope.allocation_exceeded', { count: Number.parseFloat((envelopeAllocation - 100).toFixed(2)) });
    }

    const getBadgeColor = () => {
        if (envelopeAllocation == 100) {
            return theme.palette.success.main;
        }
        if (envelopeAllocation <= 100) {
            return theme.palette.warning.main;
        }

        return theme.palette.error.main;
    }

    return (
        <Chip sx={{
            width: "200px",
            backgroundColor: getBadgeColor(),
            color: "white",
        }} label={getBadgeText()} />
    );
}
