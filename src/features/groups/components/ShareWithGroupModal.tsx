import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { DeleteOutline, Share } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useUser } from "src/features/profile/api/useUser";
import { useListEnvelopes } from "src/features/envelopes/api/useListEnvelopes";
import { listDebts } from "src/features/debts/api/DebtsService";
import { listGoals } from "src/features/goals/api/GoalsService";
import { fCurrency } from "src/utils/format-number";
import { SharedResourceType } from "src/types/Groups";
import {
  useMyGroups,
  useResourceShares,
  useShareItem,
  useUnshareItem,
} from "../api/useGroups";

export interface ShareWithGroupModalProps {
  open: boolean;
  onClose: () => void;
  resourceType?: SharedResourceType;
  resourceId?: string;
  resourceLabel?: string;
  defaultGroupId?: string;
}

const MENU_RESOURCE_TYPES: SharedResourceType[] = [
  "budget",
  "envelope",
  "debt",
  "goal",
  "income",
];

export function ShareWithGroupModal({
  open,
  onClose,
  resourceType: fixedResourceType,
  resourceId: fixedResourceId,
  resourceLabel: fixedResourceLabel,
  defaultGroupId,
}: ShareWithGroupModalProps) {
  const { t } = useTranslation();
  const { data: currentUser } = useUser();
  const { data: groups = [] } = useMyGroups();

  const isPickerMode = !fixedResourceType || !fixedResourceId;

  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [pickedType, setPickedType] = useState<SharedResourceType>(
    fixedResourceType ?? "budget"
  );
  const [pickedResourceId, setPickedResourceId] = useState<string>(
    fixedResourceId ?? ""
  );
  const [audienceMode, setAudienceMode] = useState<"all" | "specific">("all");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const effectiveType = fixedResourceType ?? pickedType;
  const effectiveResourceId = fixedResourceId ?? pickedResourceId;

  const { data: envelopes = [] } = useListEnvelopes();

  const { data: debtsPage } = useQuery({
    queryKey: ["debts", 0, 100, "createdAt", "desc"],
    queryFn: () => listDebts({ page: 0, pageSize: 100 }).then((r) => r.data),
    enabled: open && isPickerMode && effectiveType === "debt",
  });

  const { data: goalsPage } = useQuery({
    queryKey: ["goals", 0, 100, "createdAt", "desc"],
    queryFn: () => listGoals({ page: 0, pageSize: 100 }).then((r) => r.data),
    enabled: open && isPickerMode && effectiveType === "goal",
  });

  const { data: existingShares = [] } = useResourceShares(
    effectiveType,
    effectiveResourceId,
    open && Boolean(effectiveResourceId)
  );

  const shareMutation = useShareItem();
  const unshareMutation = useUnshareItem();

  useEffect(() => {
    if (open) {
      const initialGroup =
        defaultGroupId || (groups.length > 0 ? groups[0].id : "");
      setSelectedGroupId(initialGroup);
      setPickedType(fixedResourceType ?? "budget");
      setPickedResourceId(fixedResourceId ?? currentUser?.id ?? "");
      setAudienceMode("all");
      setSelectedMemberIds([]);
    }
  }, [
    open,
    defaultGroupId,
    fixedResourceType,
    fixedResourceId,
    groups,
    currentUser?.id,
  ]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId),
    [groups, selectedGroupId]
  );

  const otherAcceptedMembers = useMemo(
    () =>
      (activeGroup?.members ?? []).filter(
        (m) => m.status === "accepted" && m.userId !== currentUser?.id
      ),
    [activeGroup, currentUser?.id]
  );

  const isWholePageType =
    effectiveType === "budget" || effectiveType === "income";

  const pickerOptions = useMemo(() => {
    if (!isPickerMode || !currentUser?.id) return [];
    switch (effectiveType) {
      case "budget":
        return [{ id: currentUser.id, label: t("nav.budget") }];
      case "income":
        return [{ id: currentUser.id, label: t("nav.incomes") }];
      case "envelope":
        return [
          { id: currentUser.id, label: t("groups.share.all_envelopes") },
          ...envelopes.map((e) => ({ id: e.id, label: t(e.name) })),
        ];
      case "debt":
        return [
          { id: currentUser.id, label: t("groups.share.all_debts") },
          ...(debtsPage?.data ?? []).map((d) => ({
            id: d.id,
            label: `${d.description} (${fCurrency(d.amount)})`,
          })),
        ];
      case "goal":
        return [
          { id: currentUser.id, label: t("groups.share.all_goals") },
          ...(goalsPage?.data ?? []).map((g) => ({
            id: g.id,
            label: `${g.description} (${fCurrency(g.amountTotal)})`,
          })),
        ];
      default:
        return [];
    }
  }, [
    isPickerMode,
    effectiveType,
    currentUser?.id,
    envelopes,
    debtsPage,
    goalsPage,
    t,
  ]);

  useEffect(() => {
    if (isPickerMode && pickerOptions.length > 0) {
      const stillValid = pickerOptions.some(
        (opt) => opt.id === pickedResourceId
      );
      if (!stillValid) {
        setPickedResourceId(pickerOptions[0].id);
      }
    }
  }, [isPickerMode, pickerOptions, pickedResourceId]);

  const handleToggleMember = (memberUserId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberUserId)
        ? prev.filter((id) => id !== memberUserId)
        : [...prev, memberUserId]
    );
  };

  const canSubmit =
    Boolean(selectedGroupId) &&
    Boolean(effectiveResourceId) &&
    (audienceMode === "all" || selectedMemberIds.length > 0) &&
    !shareMutation.isPending;

  const handleShare = async () => {
    if (!canSubmit) return;
    await shareMutation.mutateAsync({
      groupId: selectedGroupId,
      resourceType: effectiveType,
      resourceId: effectiveResourceId,
      shareWithAll: audienceMode === "all",
      targetUserIds: audienceMode === "specific" ? selectedMemberIds : null,
    });
    if (!isPickerMode) {
      setSelectedMemberIds([]);
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Share color="primary" fontSize="small" />
        {t("groups.share.modal_title")}
      </DialogTitle>

      <DialogContent dividers>
        {groups.length === 0 ? (
          <Alert severity="info">{t("groups.share.no_groups_hint")}</Alert>
        ) : (
          <Stack spacing={2.5}>
            {!isPickerMode && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  bgcolor: "background.neutral",
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {t(`groups.resource_types.${effectiveType}`)}
                </Typography>
                <Typography variant="subtitle1" fontWeight={700}>
                  {fixedResourceLabel ? t(fixedResourceLabel) : ""}
                </Typography>
              </Box>
            )}

            <FormControl fullWidth size="small">
              <InputLabel>{t("groups.share.select_group")}</InputLabel>
              <Select
                value={selectedGroupId}
                label={t("groups.share.select_group")}
                onChange={(e) => {
                  setSelectedGroupId(e.target.value);
                  setSelectedMemberIds([]);
                }}
              >
                {groups.map((g) => (
                  <MenuItem key={g.id} value={g.id}>
                    {g.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {isPickerMode && (
              <>
                <FormControl fullWidth size="small">
                  <InputLabel>{t("groups.share.resource_type")}</InputLabel>
                  <Select
                    value={pickedType}
                    label={t("groups.share.resource_type")}
                    onChange={(e) => {
                      const nextType = e.target.value as SharedResourceType;
                      setPickedType(nextType);
                      setPickedResourceId(currentUser?.id ?? "");
                    }}
                  >
                    {MENU_RESOURCE_TYPES.map((rt) => (
                      <MenuItem key={rt} value={rt}>
                        {t(`groups.resource_types.${rt}`)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {!isWholePageType && (
                  <FormControl fullWidth size="small">
                    <InputLabel>{t("groups.share.select_item")}</InputLabel>
                    <Select
                      value={pickedResourceId}
                      label={t("groups.share.select_item")}
                      onChange={(e) => setPickedResourceId(e.target.value)}
                      disabled={pickerOptions.length === 0}
                    >
                      {pickerOptions.map((opt) => (
                        <MenuItem key={opt.id} value={opt.id}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </>
            )}

            <FormControl component="fieldset">
              <FormLabel component="legend">
                {t("groups.share.who_can_view")}
              </FormLabel>
              <RadioGroup
                row
                value={audienceMode}
                onChange={(e) =>
                  setAudienceMode(e.target.value as "all" | "specific")
                }
              >
                <FormControlLabel
                  value="all"
                  control={<Radio />}
                  label={t("groups.share.all_members")}
                />
                <FormControlLabel
                  value="specific"
                  control={<Radio />}
                  label={t("groups.share.specific_members")}
                  disabled={otherAcceptedMembers.length === 0}
                />
              </RadioGroup>
            </FormControl>

            {audienceMode === "specific" && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  maxHeight: 180,
                  overflowY: "auto",
                }}
              >
                {otherAcceptedMembers.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t("groups.share.no_other_members")}
                  </Typography>
                ) : (
                  <FormGroup>
                    {otherAcceptedMembers.map((member) => (
                      <FormControlLabel
                        key={member.userId}
                        control={
                          <Checkbox
                            size="small"
                            checked={selectedMemberIds.includes(member.userId)}
                            onChange={() => handleToggleMember(member.userId)}
                          />
                        }
                        label={`${member.name} (${member.email})`}
                      />
                    ))}
                  </FormGroup>
                )}
              </Box>
            )}

            {existingShares.length > 0 && (
              <>
                <Divider />
                <Box>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                    sx={{ textTransform: "uppercase", display: "block", mb: 1 }}
                  >
                    {t("groups.share.active_shares")}
                  </Typography>
                  <Stack spacing={1}>
                    {existingShares.map((s) => (
                      <Stack
                        key={s.id}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{
                          px: 1.5,
                          py: 0.75,
                          borderRadius: 1,
                          bgcolor: "background.neutral",
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body2" fontWeight={600}>
                            {s.groupName || ""}
                          </Typography>
                          <Chip
                            size="small"
                            color={s.shareWithAll ? "primary" : "info"}
                            variant="outlined"
                            label={
                              s.shareWithAll
                                ? t("groups.share.all_members")
                                : s.targetUserName || ""
                            }
                          />
                        </Stack>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            unshareMutation.mutate({
                              groupId: s.groupId,
                              shareId: s.id,
                            })
                          }
                          disabled={unshareMutation.isPending}
                        >
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              </>
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        {groups.length > 0 && (
          <Button
            variant="contained"
            onClick={handleShare}
            disabled={!canSubmit}
          >
            {t("groups.share.confirm")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
