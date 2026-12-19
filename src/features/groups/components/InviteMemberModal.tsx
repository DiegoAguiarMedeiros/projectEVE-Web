import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { PersonAdd } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { useInviteMember } from "../api/useGroups";

export interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
}

export function InviteMemberModal({
  open,
  onClose,
  groupId,
}: InviteMemberModalProps) {
  const { t } = useTranslation();
  const inviteMutation = useInviteMember();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setEmail("");
      setEmailError(null);
    }
  }, [open]);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setEmailError(t("auth.validation.email_invalid"));
      return;
    }
    setEmailError(null);

    await inviteMutation.mutateAsync({ groupId, email: trimmed });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <PersonAdd color="primary" fontSize="small" />
        {t("groups.members.invite_title")}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t("groups.members.invite_subtitle")}
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="email"
            label={t("auth.email")}
            placeholder="exemplo@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={Boolean(emailError)}
            helperText={emailError ?? ""}
            autoFocus
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={inviteMutation.isPending}
        >
          {t("groups.members.send_invite")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
