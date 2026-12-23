import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import type { CardProps } from "@mui/material/Card";
import { alpha } from "@mui/material/styles";
import { Warning } from "@mui/icons-material";
import { useSnackbar } from "notistack";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDeleteAccount } from "src/features/profile/api/useDeleteAccount";
import { usePaths } from "src/hooks/usePaths";

export function ProfileDeleteAccount({ sx }: Pick<CardProps, "sx">) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const paths = usePaths();
  const [open, setOpen] = useState(false);

  const { mutate: deleteAccount, isPending } = useDeleteAccount(() => {
    navigate(paths.signIn);
  });

  const handleConfirm = () => {
    deleteAccount(undefined, {
      onError: (err: any) => {
        enqueueSnackbar(
          err.response?.data?.message || t("profile.delete_account.error"),
          { variant: "error" }
        );
        setOpen(false);
      },
    });
  };

  return (
    <>
      <Card
        sx={{
          border: (theme) => `1px solid ${alpha(theme.palette.error.main, 0.35)}`,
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
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.12),
                color: "error.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Warning fontSize="small" />
            </Box>
          }
          title={t("profile.delete_account.title")}
          slotProps={{ title: { variant: "h6", color: "error.main" } }}
          sx={{ textAlign: "left" }}
        />
        <Divider />
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
            spacing={2.5}
          >
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, flex: 1 }}>
              {t("profile.delete_account.warning")}
            </Typography>

            <Button
              size="large"
              variant="contained"
              color="error"
              onClick={() => setOpen(true)}
              sx={{ flexShrink: 0, width: { xs: "100%", sm: "auto" } }}
            >
              {t("profile.delete_account.button")}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("profile.delete_account.dialog.title")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("profile.delete_account.dialog.description")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={isPending}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            loading={isPending}
            onClick={handleConfirm}
          >
            {t("profile.delete_account.dialog.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
