import { useState, useEffect, useCallback } from "react";
import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useUser } from "src/features/profile/api/useUser";
import { useUpdateUser } from "src/features/profile/api/useUpdateUser";
import {
  PROFILE_AVATARS,
  getProfileAvatarSrc,
} from "src/features/profile/constants/avatars";

export function ProfileAvatarSelector({ sx }: Pick<CardProps, "sx">) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { data: user } = useUser();

  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAvatar(user?.avatar ?? null);
  }, [user?.avatar]);

  const { mutate: updateUser, isPending } = useUpdateUser(() => {
    enqueueSnackbar(t("profile.avatar.saved_success"), { variant: "success" });
  });

  const currentSavedAvatar = user?.avatar ?? null;
  const hasChanges = selectedAvatar !== currentSavedAvatar;

  const handleSave = useCallback(() => {
    updateUser(
      { avatar: selectedAvatar },
      {
        onError: () => {
          enqueueSnackbar(t("profile.avatar.save_error"), { variant: "error" });
        },
      }
    );
  }, [updateUser, selectedAvatar, enqueueSnackbar, t]);

  const handleRemove = useCallback(() => {
    setSelectedAvatar(null);
  }, []);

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
            <Iconify icon="solar:gallery-edit-bold-duotone" width={22} />
          </Box>
        }
        title={t("profile.avatar.title")}
        subheader={t("profile.avatar.subtitle")}
        sx={{ textAlign: "left" }}
      />
      <Divider />
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 3, p: { xs: 2, md: 3 } }}>
        {/* Current Preview + Save Actions */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems="center"
          spacing={2.5}
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
            border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
          }}
        >
          <Avatar
            src={getProfileAvatarSrc(selectedAvatar)}
            alt={user?.name}
            sx={{
              width: 84,
              height: 84,
              fontSize: 30,
              fontWeight: 700,
              border: (theme) => `3px solid ${theme.palette.primary.main}`,
              boxShadow: (theme) => theme.shadows[4],
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </Avatar>

          <Box sx={{ textAlign: { xs: "center", sm: "left" }, flex: 1 }}>
            <Typography variant="h6">{user?.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              {selectedAvatar
                ? t("profile.avatar.selected_hint")
                : t("profile.avatar.default_hint")}
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            {selectedAvatar && (
              <Button
                variant="outlined"
                color="inherit"
                size="medium"
                onClick={handleRemove}
                disabled={isPending}
                startIcon={<Iconify icon="solar:trash-bin-trash-bold" width={18} />}
              >
                {t("profile.avatar.remove")}
              </Button>
            )}
            <Button
              size="medium"
              variant="contained"
              loading={isPending}
              disabled={!hasChanges}
              onClick={handleSave}
            >
              {t("profile.avatar.save")}
            </Button>
          </Stack>
        </Stack>

        {/* 32 Avatars Unified Grid */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(4, 1fr)",
              sm: "repeat(4, 1fr)",
              md: "repeat(8, 1fr)",
            },
            gap: 1.5,
          }}
        >
          {PROFILE_AVATARS.map((item) => {
            const isSelected = selectedAvatar === item.id;
            return (
              <ButtonBase
                key={item.id}
                onClick={() => setSelectedAvatar(item.id)}
                aria-label={item.id}
                aria-pressed={isSelected}
                sx={{
                  position: "relative",
                  borderRadius: "50%",
                  p: 0.5,
                  aspectRatio: "1 / 1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: (theme) =>
                    isSelected
                      ? `3px solid ${theme.palette.primary.main}`
                      : "2px solid transparent",
                  bgcolor: (theme) =>
                    isSelected ? alpha(theme.palette.primary.main, 0.12) : "transparent",
                  transition: "transform 0.18s ease, border-color 0.18s ease",
                  "&:hover": {
                    transform: "scale(1.06)",
                    borderColor: (theme) =>
                      isSelected
                        ? theme.palette.primary.main
                        : alpha(theme.palette.primary.main, 0.5),
                  },
                }}
              >
                <Avatar
                  src={item.src}
                  alt={item.id}
                  sx={{
                    width: "100%",
                    height: "100%",
                  }}
                />
                {isSelected && (
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 2,
                      right: 2,
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: 2,
                    }}
                  >
                    <Iconify icon="eva:checkmark-fill" width={14} />
                  </Box>
                )}
              </ButtonBase>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
