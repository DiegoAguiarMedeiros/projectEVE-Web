import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { Group } from "src/types/Groups";
import { useCreateGroup, useUpdateGroup } from "../api/useGroups";

export interface CreateEditGroupModalProps {
  open: boolean;
  onClose: () => void;
  group?: Group | null;
  onCreated?: (group: Group) => void;
}

export function CreateEditGroupModal({
  open,
  onClose,
  group,
  onCreated,
}: CreateEditGroupModalProps) {
  const { t } = useTranslation();
  const createMutation = useCreateGroup();
  const updateMutation = useUpdateGroup();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(group?.name ?? "");
      setDescription(group?.description ?? "");
      setNameError(null);
    }
  }, [open, group]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setNameError(t("errors.groups.name_required"));
      return;
    }
    setNameError(null);

    if (group) {
      await updateMutation.mutateAsync({
        groupId: group.id,
        name: name.trim(),
        description: description.trim() || null,
      });
    } else {
      const created = await createMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
      });
      onCreated?.(created);
    }
    onClose();
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        {group ? t("groups.edit_title") : t("groups.create_title")}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <TextField
            fullWidth
            size="small"
            label={t("groups.fields.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={Boolean(nameError)}
            helperText={nameError ?? ""}
            autoFocus
          />
          <TextField
            fullWidth
            size="small"
            multiline
            rows={2}
            label={t("groups.fields.description")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={isLoading}>
          {group ? t("common.save") : t("common.create")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
