import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useNumberFormat } from "src/hooks/useNumberFormat";
import { useDateFormat } from "src/hooks/useDateFormat";
import type { NumberFormatStyle } from "src/utils/numberFormat";
import type { DateFormatCode } from "src/utils/date-format";

const numberOptions: { style: NumberFormatStyle; labelKey: string; example: string }[] = [
  { style: "dot-comma", labelKey: "profile.number_format.dot_comma", example: "1.000,00" },
  { style: "comma-dot", labelKey: "profile.number_format.comma_dot", example: "1,000.00" },
];

export function ProfileFormatSettings({ sx }: Pick<CardProps, "sx">) {
  const { t } = useTranslation();
  const { style, setStyle } = useNumberFormat();
  const { code, setDateFormat, dateFormats } = useDateFormat();

  return (
    <Grid container spacing={2.5} sx={sx}>
      {/* Number Format Card */}
      <Grid size={{ xs: 12, md: 6 }} sx={{ display: "flex", flexDirection: "column" }}>
        <Card
          sx={{
            border: "1px solid var(--layout-nav-border-color)",
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          <CardHeader
            avatar={
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  bgcolor: (theme) => alpha(theme.palette.info.main, 0.12),
                  color: "info.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Iconify icon="solar:calculator-bold-duotone" width={22} />
              </Box>
            }
            title={t("profile.number_format.title")}
            sx={{ textAlign: "left" }}
          />
          <Divider />
          <CardContent sx={{ p: 2, flex: 1 }}>
            <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {numberOptions.map((option) => {
                const isSelected = style === option.style;
                return (
                  <ListItemButton
                    key={option.style}
                    selected={isSelected}
                    onClick={() => setStyle(option.style)}
                    sx={{
                      borderRadius: 1.5,
                      border: (theme) =>
                        isSelected
                          ? `1px solid ${alpha(theme.palette.primary.main, 0.45)}`
                          : "1px solid transparent",
                    }}
                  >
                    <ListItemText
                      primary={t(option.labelKey)}
                      secondary={option.example}
                      slotProps={{ primary: { fontWeight: isSelected ? 700 : 500 } }}
                    />
                    {isSelected && (
                      <Iconify icon="solar:check-circle-bold" width={20} color="primary.main" />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Date Format Card */}
      <Grid size={{ xs: 12, md: 6 }} sx={{ display: "flex", flexDirection: "column" }}>
        <Card
          sx={{
            border: "1px solid var(--layout-nav-border-color)",
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          <CardHeader
            avatar={
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  bgcolor: (theme) => alpha(theme.palette.warning.main, 0.12),
                  color: "warning.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Iconify icon="solar:calendar-bold-duotone" width={22} />
              </Box>
            }
            title={t("profile.date_format.title")}
            sx={{ textAlign: "left" }}
          />
          <Divider />
          <CardContent sx={{ p: 2, flex: 1 }}>
            <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {dateFormats.map((option) => {
                const isSelected = code === option.code;
                return (
                  <ListItemButton
                    key={option.code}
                    selected={isSelected}
                    onClick={() => setDateFormat(option.code as DateFormatCode)}
                    sx={{
                      borderRadius: 1.5,
                      border: (theme) =>
                        isSelected
                          ? `1px solid ${alpha(theme.palette.primary.main, 0.45)}`
                          : "1px solid transparent",
                    }}
                  >
                    <ListItemText
                      primary={t(option.label)}
                      secondary={option.example}
                      slotProps={{ primary: { fontWeight: isSelected ? 700 : 500 } }}
                    />
                    {isSelected && (
                      <Iconify icon="solar:check-circle-bold" width={20} color="primary.main" />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
