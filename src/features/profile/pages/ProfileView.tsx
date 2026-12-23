import * as React from "react";
import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { DashboardContent } from "src/layouts/dashboard";
import { ChipTabs } from "src/shared/ui/molecules/chip-tabs";
import { ProfileInfoForm } from "src/features/profile/components/organisms/ProfileInfoForm";
import { ProfileAvatarSelector } from "src/features/profile/components/organisms/ProfileAvatarSelector";
import { ProfilePasswordForm } from "src/features/profile/components/organisms/ProfilePasswordForm";
import { ProfileAppearanceSettings } from "src/features/profile/components/organisms/ProfileAppearanceSettings";
import { ProfileNotificationsSettings } from "src/features/profile/components/organisms/ProfileNotificationsSettings";
import { ProfileLocaleSettings } from "src/features/profile/components/organisms/ProfileLocaleSettings";
import { ProfileFormatSettings } from "src/features/profile/components/organisms/ProfileFormatSettings";
import { ProfileDeleteAccount } from "src/features/profile/components/organisms/ProfileDeleteAccount";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  if (value !== index) return null;
  return (
    <Box
      role="tabpanel"
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
      }}
      {...other}
    >
      <Box
        sx={{
          width: "100%",
          p: { xs: 1.5, md: 3 },
          pb: { xs: 4, md: 5 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function a11yProps(index: number) {
  return {
    id: `profile-tab-${index}`,
    "aria-controls": `profile-tabpanel-${index}`,
  };
}

export function ProfileView() {
  const { t } = useTranslation();
  const [value, setValue] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const tabs = [
    { label: t("profile.tabs.personal"), index: 0 },
    { label: t("profile.tabs.avatar"), index: 1 },
    { label: t("profile.tabs.security"), index: 2 },
    { label: t("profile.tabs.appearance"), index: 3 },
    { label: t("profile.notifications.title"), index: 4 },
    { label: t("profile.tabs.preferences"), index: 5 },
  ];

  return (
    <DashboardContent sx={{ overflow: "hidden" }}>
      <Box sx={{ width: "100%", display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        {isMobile ? (
          <Box sx={{ flexShrink: 0 }}>
            <ChipTabs tabs={tabs} activeIndex={value} onChange={setValue} />
          </Box>
        ) : (
          <Box
            sx={{
              flexShrink: 0,
              borderBottom: 1,
              borderColor: "divider",
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Tabs value={value} onChange={handleChange} aria-label={t("profile.title")}>
              {tabs.map((tab) => (
                <Tab
                  key={tab.index}
                  label={tab.label}
                  {...a11yProps(tab.index)}
                  sx={
                    value === tab.index
                      ? { backgroundColor: "var(--layout-nav-item-active-bg)" }
                      : null
                  }
                />
              ))}
            </Tabs>
          </Box>
        )}

        <CustomTabPanel value={value} index={0}>
          <ProfileInfoForm onChangeAvatarClick={() => setValue(1)} />
        </CustomTabPanel>

        <CustomTabPanel value={value} index={1}>
          <ProfileAvatarSelector />
        </CustomTabPanel>

        <CustomTabPanel value={value} index={2}>
          <Stack spacing={2.5}>
            <ProfilePasswordForm />
            <ProfileDeleteAccount />
          </Stack>
        </CustomTabPanel>

        <CustomTabPanel value={value} index={3}>
          <ProfileAppearanceSettings />
        </CustomTabPanel>

        <CustomTabPanel value={value} index={4}>
          <ProfileNotificationsSettings />
        </CustomTabPanel>

        <CustomTabPanel value={value} index={5}>
          <Stack spacing={2.5}>
            <ProfileLocaleSettings />
            <ProfileFormatSettings />
          </Stack>
        </CustomTabPanel>
      </Box>
    </DashboardContent>
  );
}
