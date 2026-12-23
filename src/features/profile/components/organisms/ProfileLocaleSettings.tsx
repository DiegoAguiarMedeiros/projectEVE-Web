import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { _langs } from "src/_mock";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useCurrency } from "src/hooks/useCurrency";
import {
  DEFAULT_LANG,
  SUPPORTED_LANGS,
  SupportedLang,
  getLang,
  getPath,
  getRouteKeyFromSegment,
} from "src/routes/paths";

export function ProfileLocaleSettings({ sx }: Pick<CardProps, "sx">) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { code, setCurrency, currencies } = useCurrency();

  const handleChangeLang = (nextLang: string) => {
    if (!SUPPORTED_LANGS.includes(nextLang as SupportedLang)) {
      i18n.changeLanguage(nextLang);
      return;
    }
    const newLang = nextLang as SupportedLang;
    const currentLangCode = getLang(i18n.language);
    const parts = location.pathname.replace(/^\//, "").split("/");
    const segment = currentLangCode === DEFAULT_LANG ? (parts[0] ?? "") : (parts[1] ?? "");
    const routeKey = getRouteKeyFromSegment(currentLangCode, segment);
    const newPath = routeKey ? getPath(newLang, routeKey) : getPath(newLang, "home");
    const search = location.search ?? "";
    const hash = location.hash ?? "";
    i18n.changeLanguage(newLang);
    navigate(`${newPath}${search}${hash}`, { replace: true });
  };

  return (
    <Grid container spacing={2.5} sx={sx}>
      {/* Language Card */}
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
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Iconify icon="solar:global-bold-duotone" width={22} />
              </Box>
            }
            title={t("profile.language.title")}
            sx={{ textAlign: "left" }}
          />
          <Divider />
          <CardContent sx={{ p: 2, flex: 1 }}>
            <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {_langs.map((option) => {
                const isSelected = option.value === i18n.language;
                return (
                  <ListItemButton
                    key={option.value}
                    selected={isSelected}
                    onClick={() => handleChangeLang(option.value)}
                    sx={{
                      borderRadius: 1.5,
                      border: (theme) =>
                        isSelected
                          ? `1px solid ${alpha(theme.palette.primary.main, 0.45)}`
                          : "1px solid transparent",
                    }}
                  >
                    <ListItemIcon sx={{ mr: 1.5, minWidth: "unset" }}>
                      <Box
                        component="img"
                        alt={option.label}
                        src={option.icon}
                        sx={{ width: 26, height: 20, borderRadius: 0.5, objectFit: "cover" }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={option.label}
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

      {/* Currency Card */}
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
                  bgcolor: (theme) => alpha(theme.palette.success.main, 0.12),
                  color: "success.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Iconify icon="solar:wallet-money-bold-duotone" width={22} />
              </Box>
            }
            title={t("profile.currency.title")}
            sx={{ textAlign: "left" }}
          />
          <Divider />
          <CardContent sx={{ p: 2, flex: 1 }}>
            <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {currencies.map((option) => {
                const isSelected = option.code === code;
                return (
                  <ListItemButton
                    key={option.code}
                    selected={isSelected}
                    onClick={() => setCurrency(option.code)}
                    sx={{
                      borderRadius: 1.5,
                      border: (theme) =>
                        isSelected
                          ? `1px solid ${alpha(theme.palette.primary.main, 0.45)}`
                          : "1px solid transparent",
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ mr: 2, minWidth: 32, color: "primary.main", fontWeight: 700 }}
                    >
                      {option.symbol}
                    </Typography>
                    <ListItemText
                      primary={option.label}
                      secondary={option.code}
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
