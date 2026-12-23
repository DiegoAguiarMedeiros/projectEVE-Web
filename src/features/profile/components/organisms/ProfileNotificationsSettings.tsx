import { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useTranslation } from "react-i18next";

const NOTIFICATIONS_STORAGE_KEY = "eve-notifications";

type NotificationPreferences = {
  enabled: boolean;
  email: boolean;
  push: boolean;
};

const defaultPreferences: NotificationPreferences = {
  enabled: true,
  email: true,
  push: true,
};

export function ProfileNotificationsSettings({ sx }: Pick<CardProps, "sx">) {
  const { t } = useTranslation();

  const [preferences, setPreferences] = useState<NotificationPreferences>(() => {
    try {
      const saved = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultPreferences;
    } catch {
      return defaultPreferences;
    }
  });

  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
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
              bgcolor: (theme) => alpha(theme.palette.info.main, 0.12),
              color: "info.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Iconify icon="solar:bell-bing-bold-duotone" width={22} />
          </Box>
        }
        title={t("profile.notifications.title")}
        sx={{ textAlign: "left" }}
      />
      <Divider />
      <CardContent sx={{ p: 3 }}>
        <Stack divider={<Divider flexItem />} spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 0.75 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Iconify icon="solar:bell-bing-bold-duotone" width={22} />
              <Typography variant="body1" fontWeight={500}>
                {t("profile.notifications.enable")}
              </Typography>
            </Box>
            <Switch
              checked={preferences.enabled}
              onChange={() => handleToggle("enabled")}
              color="primary"
            />
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 0.75 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Iconify icon="solar:letter-bold-duotone" width={22} />
              <Typography
                variant="body1"
                color={preferences.enabled ? "text.primary" : "text.disabled"}
              >
                {t("profile.notifications.email")}
              </Typography>
            </Box>
            <Switch
              checked={preferences.email}
              onChange={() => handleToggle("email")}
              disabled={!preferences.enabled}
              color="primary"
            />
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 0.75 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Iconify icon="solar:smartphone-bold-duotone" width={22} />
              <Typography
                variant="body1"
                color={preferences.enabled ? "text.primary" : "text.disabled"}
              >
                {t("profile.notifications.push")}
              </Typography>
            </Box>
            <Switch
              checked={preferences.push}
              onChange={() => handleToggle("push")}
              disabled={!preferences.enabled}
              color="primary"
            />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
