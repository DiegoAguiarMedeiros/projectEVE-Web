import { useCallback, useState, useEffect } from "react";
import Box from "@mui/material/Box";
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useUpdateUser } from "src/features/profile/api/useUpdateUser";
import { useUser } from "src/features/profile/api/useUser";
import { getProfileAvatarSrc } from "src/features/profile/constants/avatars";

type ProfileInfoFormProps = Pick<CardProps, "sx"> & {
  onChangeAvatarClick?: () => void;
};

export function ProfileInfoForm({ sx, onChangeAvatarClick }: ProfileInfoFormProps) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { data: user } = useUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errorName, setErrorName] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const { mutate: updateUser, isPending } = useUpdateUser(() => {
    enqueueSnackbar("Perfil atualizado com sucesso!", { variant: "success" });
  });

  const validateName = useCallback(() => {
    if (!name.trim()) {
      setErrorName("O nome é obrigatório.");
      return false;
    }
    setErrorName(null);
    return true;
  }, [name]);

  const handleSubmit = useCallback(async () => {
    if (!validateName()) return;
    updateUser({ name: name.trim() });
  }, [updateUser, name, validateName]);

  const hasChanges = name.trim() !== (user?.name || "").trim();

  return (
    <Grid container spacing={2.5} sx={sx}>
      {/* Left Profile Summary Card */}
      <Grid size={{ xs: 12, md: 4 }} sx={{ display: "flex", flexDirection: "column" }}>
        <Card
          sx={{
            border: "1px solid var(--layout-nav-border-color)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            p: 3.5,
            flex: 1,
          }}
        >
          <Box
            sx={{
              p: 0.75,
              borderRadius: "50%",
              border: (theme) => `2px dashed ${alpha(theme.palette.primary.main, 0.45)}`,
              mb: 2,
            }}
          >
            <Avatar
              src={getProfileAvatarSrc(user?.avatar)}
              alt={user?.name}
              sx={{
                width: 108,
                height: 108,
                fontSize: 38,
                fontWeight: 700,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                boxShadow: (theme) => theme.shadows[4],
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </Box>

          <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
            {user?.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, wordBreak: "break-all" }}>
            {email}
          </Typography>

          {onChangeAvatarClick && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<Iconify icon="solar:gallery-edit-bold-duotone" width={18} />}
              onClick={onChangeAvatarClick}
            >
              {t("profile.tabs.avatar")}
            </Button>
          )}
        </Card>
      </Grid>

      {/* Right Personal Info Form Card */}
      <Grid size={{ xs: 12, md: 8 }} sx={{ display: "flex", flexDirection: "column" }}>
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
                <Iconify icon="solar:user-id-bold-duotone" width={22} />
              </Box>
            }
            title={t("profile.personal_info")}
            subheader={email}
            sx={{ textAlign: "left" }}
          />
          <Divider />
          <CardContent sx={{ display: "flex", flexDirection: "column", flex: 1, p: 3 }}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                name="name"
                label="Nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={validateName}
                error={!!errorName}
                helperText={errorName ?? ""}
              />

              <TextField
                fullWidth
                disabled
                name="email"
                label="E-mail"
                value={email}
                helperText="O e-mail não pode ser alterado."
              />
            </Stack>

            <Box sx={{ flexGrow: 1 }} />

            <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
              <Button
                size="large"
                type="submit"
                variant="contained"
                loading={isPending}
                disabled={!hasChanges}
                onClick={handleSubmit}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                Salvar Alterações
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
