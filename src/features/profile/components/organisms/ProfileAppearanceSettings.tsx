import {
  Box,
  ButtonBase,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { DarkMode, LightMode } from "@mui/icons-material";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useThemeContext } from "src/context/ThemeContext";
import { useTranslation } from "react-i18next";

export function ProfileAppearanceSettings({ sx }: Pick<CardProps, "sx">) {
  const { mode, toggleTheme } = useThemeContext();
  const { t } = useTranslation();
  const isDark = mode === "dark";

  const handleSelectMode = (targetDark: boolean) => {
    if (isDark !== targetDark) {
      toggleTheme();
    }
  };

  return (
    <Card
      sx={{
        border: "1px solid var(--layout-nav-border-color)",
        display: "flex",
        flexDirection: "column",
        ...sx,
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
            <Iconify icon="solar:pallete-2-bold-duotone" width={22} />
          </Box>
        }
        title={t("profile.layout.title")}
        subheader={t("profile.layout.theme")}
        sx={{ textAlign: "left" }}
      />
      <Divider />
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
            gap: 2.5,
          }}
        >
          {/* Light Theme Card */}
          <ButtonBase
            onClick={() => handleSelectMode(false)}
            sx={{
              p: 3,
              borderRadius: 2,
              flexDirection: "column",
              gap: 1.5,
              border: (theme) =>
                !isDark
                  ? `2px solid ${theme.palette.primary.main}`
                  : `1px solid ${theme.palette.divider}`,
              bgcolor: (theme) =>
                !isDark ? alpha(theme.palette.primary.main, 0.08) : "transparent",
              transition: "all 0.18s ease",
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                bgcolor: (theme) => alpha(theme.palette.warning.main, 0.15),
                color: "warning.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LightMode />
            </Box>
            <Typography variant="subtitle1" fontWeight={!isDark ? 700 : 500}>
              {t("profile.layout.light")}
            </Typography>
          </ButtonBase>

          {/* Dark Theme Card */}
          <ButtonBase
            onClick={() => handleSelectMode(true)}
            sx={{
              p: 3,
              borderRadius: 2,
              flexDirection: "column",
              gap: 1.5,
              border: (theme) =>
                isDark
                  ? `2px solid ${theme.palette.primary.main}`
                  : `1px solid ${theme.palette.divider}`,
              bgcolor: (theme) =>
                isDark ? alpha(theme.palette.primary.main, 0.08) : "transparent",
              transition: "all 0.18s ease",
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
                color: "primary.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DarkMode />
            </Box>
            <Typography variant="subtitle1" fontWeight={isDark ? 700 : 500}>
              {t("profile.layout.dark")}
            </Typography>
          </ButtonBase>
        </Box>
      </CardContent>
    </Card>
  );
}
