import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import {
  AccountBalance,
  AccountBalanceWallet,
  ArrowBack,
  CreditCard as CreditCardIcon,
  Dashboard,
  Payments,
  Savings,
} from "@mui/icons-material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { DashboardContent } from "src/layouts/dashboard";
import { usePaths } from "src/hooks/usePaths";
import { useUser } from "src/features/profile/api/useUser";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { useAllCreditCards } from "src/features/settings/api/useAllCreditCards";
import { getCardAccentColor } from "src/features/cards/components/molecules/RealCreditCard";
import { listDebts } from "src/features/debts/api/DebtsService";
import { listGoals } from "src/features/goals/api/GoalsService";
import { fCurrency } from "src/utils/format-number";
import { GroupMember, GroupShare, SharedResourceType } from "src/types/Groups";
import { shareItemWithGroup, unshareGroupItem } from "../api/GroupsService";
import {
  useGroupShares,
  useMyGroups,
  useShareItem,
  useUnshareItem,
} from "../api/useGroups";

const CARD_SX = {
  borderRadius: 2,
  boxShadow: "none",
  border: "1px solid var(--layout-nav-border-color)",
  overflow: "hidden",
};

interface EditingItem {
  resourceType: SharedResourceType;
  resourceId: string;
  label: string;
  detailMode?: "envelope" | "card" | null;
}

interface EditItemShareModalProps {
  open: boolean;
  item: EditingItem | null;
  shares: GroupShare[];
  otherMembers: GroupMember[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (opts: {
    shareWithAll: boolean;
    targetUserIds?: string[];
    includeTransactions?: boolean;
  }) => Promise<void>;
}

function EditItemShareModal({
  open,
  item,
  shares,
  otherMembers,
  isSaving,
  onClose,
  onSave,
}: EditItemShareModalProps) {
  const { t } = useTranslation();

  const [audienceMode, setAudienceMode] = useState<"all" | "specific">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [includeTransactions, setIncludeTransactions] = useState<boolean>(true);

  useEffect(() => {
    if (!open || !item) return;
    if (shares.length === 0 || shares.some((s) => s.shareWithAll)) {
      setAudienceMode("all");
      setSelectedIds([]);
    } else {
      setAudienceMode("specific");
      setSelectedIds(
        shares
          .filter((s) => !s.shareWithAll && s.targetUserId)
          .map((s) => s.targetUserId as string)
      );
    }
    setIncludeTransactions(
      shares.length > 0 ? shares[0].includeTransactions !== false : true
    );
  }, [open, item, shares]);

  const toggleMember = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const canSave =
    audienceMode === "all" ||
    (audienceMode === "specific" && selectedIds.length > 0);

  const handleConfirm = async () => {
    if (!canSave) return;
    await onSave({
      shareWithAll: audienceMode === "all",
      targetUserIds: audienceMode === "all" ? undefined : selectedIds,
      includeTransactions: item?.detailMode ? includeTransactions : true,
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          {item?.label}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t("groups.share.manage_button")}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.5} sx={{ pt: 0.5 }}>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ display: "block", mb: 0.5 }}
            >
              {t("groups.share.who_can_view")}
            </Typography>
            <RadioGroup
              value={audienceMode}
              onChange={(e) =>
                setAudienceMode(e.target.value as "all" | "specific")
              }
            >
              <FormControlLabel
                value="all"
                control={<Radio size="small" />}
                label={t("groups.share.all_members")}
              />
              <FormControlLabel
                value="specific"
                control={<Radio size="small" />}
                label={t("groups.share.specific_members")}
                disabled={otherMembers.length === 0}
              />
            </RadioGroup>

            {audienceMode === "specific" && otherMembers.length > 0 && (
              <Box
                sx={{
                  mt: 1,
                  pl: 1.5,
                  borderLeft: (theme) => `2px solid ${theme.palette.divider}`,
                }}
              >
                <FormGroup>
                  {otherMembers.map((member) => (
                    <FormControlLabel
                      key={member.userId}
                      control={
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(member.userId)}
                          onChange={() => toggleMember(member.userId)}
                        />
                      }
                      label={member.name || member.email}
                    />
                  ))}
                </FormGroup>
              </Box>
            )}
          </Box>

          {item?.detailMode && (
            <>
              <Divider />
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ display: "block", mb: 0.5 }}
                >
                  {item.detailMode === "card"
                    ? t("groups.share.card_detail_label")
                    : t("groups.share.envelope_detail_label")}
                </Typography>
                <RadioGroup
                  value={includeTransactions ? "full" : "summary"}
                  onChange={(e) =>
                    setIncludeTransactions(e.target.value === "full")
                  }
                >
                  <FormControlLabel
                    value="full"
                    control={<Radio size="small" />}
                    label={
                      item.detailMode === "card"
                        ? t("groups.share.card_full")
                        : t("groups.share.envelope_full")
                    }
                  />
                  <FormControlLabel
                    value="summary"
                    control={<Radio size="small" />}
                    label={
                      item.detailMode === "card"
                        ? t("groups.share.card_summary_only")
                        : t("groups.share.envelope_summary_only")
                    }
                  />
                </RadioGroup>
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.5 }}>
        <Button color="inherit" onClick={onClose} disabled={isSaving}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!canSave || isSaving}
        >
          {t("common.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

interface ShareRowActionsProps {
  shares: GroupShare[];
  isPending: boolean;
  isCoveredByMaster?: boolean;
  showEnvelopeDetail?: boolean;
  onToggle: (checked: boolean) => void;
}

function ShareRowActions({
  shares,
  isPending,
  isCoveredByMaster = false,
  showEnvelopeDetail = false,
  onToggle,
}: ShareRowActionsProps) {
  const { t } = useTranslation();

  if (isCoveredByMaster) {
    return (
      <Stack direction="row" alignItems="center" spacing={1} flexShrink={0}>
        <Chip
          size="small"
          variant="outlined"
          label={t("groups.share.included_by_all")}
        />
        <Box onClick={(e) => e.stopPropagation()}>
          <Switch
            checked
            disabled={isPending}
            onChange={(_, checked) => onToggle(checked)}
          />
        </Box>
      </Stack>
    );
  }

  const isShared = shares.length > 0;
  const isAll = shares.some((s) => s.shareWithAll);
  const specificNames = shares
    .filter((s) => !s.shareWithAll)
    .map((s) => s.targetUserName || s.targetUserEmail || "")
    .filter(Boolean);
  const summaryOnly =
    showEnvelopeDetail && isShared && shares[0].includeTransactions === false;

  const audienceText = isAll
    ? t("groups.share.all_members")
    : specificNames.length <= 2
    ? specificNames.join(", ")
    : `${specificNames[0]} +${specificNames.length - 1}`;

  return (
    <Stack direction="row" alignItems="center" spacing={0.75} flexShrink={0}>
      {isShared && (
        <>
          <Chip
            size="small"
            color={isAll ? "primary" : "info"}
            variant="outlined"
            label={audienceText}
          />
          {summaryOnly && (
            <Chip
              size="small"
              variant="outlined"
              label={t("groups.share.envelope_summary_only")}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            />
          )}
        </>
      )}

      <Box onClick={(e) => e.stopPropagation()}>
        <Switch
          checked={isShared}
          disabled={isPending}
          onChange={(_, checked) => onToggle(checked)}
        />
      </Box>
    </Stack>
  );
}

export function GroupSharesSettingsView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const paths = usePaths();
  const queryClient = useQueryClient();
  const { groupId = "" } = useParams<{ groupId: string }>();
  const { data: currentUser } = useUser();
  const { month, year } = SelectedMonthYearStore();

  const { data: groups = [] } = useMyGroups();
  const activeGroup = useMemo(
    () => groups.find((g) => g.id === groupId) ?? null,
    [groups, groupId]
  );

  const { data: sharesData } = useGroupShares(groupId, year, month);
  const myShares = useMemo(
    () => sharesData?.myShares ?? [],
    [sharesData?.myShares]
  );

  const { data: envelopes = [] } = useListEnvelopesWithAmount(year, month);
  const { data: cardsRes } = useAllCreditCards();
  const cards = cardsRes?.data ?? [];
  const { data: debtsPage } = useQuery({
    queryKey: ["debts", 0, 100, "createdAt", "desc"],
    queryFn: () => listDebts({ page: 0, pageSize: 100 }).then((r) => r.data),
  });
  const { data: goalsPage } = useQuery({
    queryKey: ["goals", 0, 100, "createdAt", "desc"],
    queryFn: () => listGoals({ page: 0, pageSize: 100 }).then((r) => r.data),
  });

  const debts = debtsPage?.data ?? [];
  const goals = goalsPage?.data ?? [];

  const shareMutation = useShareItem();
  const unshareMutation = useUnshareItem();

  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});
  const [editingItem, setEditingItem] = useState<EditingItem | null>(null);

  const otherAcceptedMembers = useMemo(
    () =>
      (activeGroup?.members ?? []).filter(
        (m) => m.status === "accepted" && m.userId !== currentUser?.id
      ),
    [activeGroup?.members, currentUser?.id]
  );

  const getItemShares = (
    resourceType: SharedResourceType,
    resourceId: string
  ): GroupShare[] =>
    myShares.filter(
      (s) => s.resourceType === resourceType && s.resourceId === resourceId
    );

  const withPending = async (key: string, fn: () => Promise<void>) => {
    if (pendingKeys[key]) return;
    setPendingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      await fn();
    } finally {
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const getAllIdsForType = (resourceType: SharedResourceType): string[] => {
    if (resourceType === "envelope") return envelopes.map((e) => e.id);
    if (resourceType === "credit_card") return cards.map((c) => c.id);
    if (resourceType === "debt") return debts.map((d) => d.id);
    if (resourceType === "goal") return goals.map((g) => g.id);
    return [];
  };

  const splitMasterShare = async (
    resourceType: SharedResourceType,
    targetItemId: string,
    overrideForTarget?: {
      shareWithAll: boolean;
      targetUserIds?: string[];
      includeTransactions?: boolean;
    }
  ) => {
    const masterShares = getItemShares(resourceType, userId);
    const masterIsAll = masterShares.some((s) => s.shareWithAll);
    const masterTargetIds = masterShares
      .filter((s) => !s.shareWithAll && s.targetUserId)
      .map((s) => s.targetUserId as string);
    const masterIncludeTx =
      masterShares.length > 0
        ? masterShares[0].includeTransactions !== false
        : true;

    const allIds = getAllIdsForType(resourceType);
    const otherIds = allIds.filter((id) => id !== targetItemId);

    await Promise.all([
      ...masterShares.map((s) => unshareGroupItem(groupId, s.id)),
      ...otherIds.map((id) =>
        shareItemWithGroup({
          groupId,
          resourceType,
          resourceId: id,
          shareWithAll: masterIsAll,
          targetUserIds: masterIsAll ? undefined : masterTargetIds,
          includeTransactions: masterIncludeTx,
        })
      ),
      ...(overrideForTarget
        ? [
            shareItemWithGroup({
              groupId,
              resourceType,
              resourceId: targetItemId,
              shareWithAll: overrideForTarget.shareWithAll,
              targetUserIds: overrideForTarget.shareWithAll
                ? undefined
                : overrideForTarget.targetUserIds,
              includeTransactions: overrideForTarget.includeTransactions,
            }),
          ]
        : []),
    ]);

    await queryClient.invalidateQueries({ queryKey: ["group-shares"] });
  };

  const handleQuickToggle = (
    resourceType: SharedResourceType,
    resourceId: string,
    checked: boolean
  ) => {
    const key = `${resourceType}:${resourceId}`;
    const isMaster = resourceId === userId;
    const isCoveredByMaster =
      !isMaster &&
      (resourceType === "envelope" ||
        resourceType === "credit_card" ||
        resourceType === "debt" ||
        resourceType === "goal") &&
      getItemShares(resourceType, userId).length > 0;

    withPending(key, async () => {
      if (!checked && isCoveredByMaster) {
        await splitMasterShare(resourceType, resourceId);
        return;
      }

      if (checked) {
        if (
          isMaster &&
          (resourceType === "envelope" ||
            resourceType === "credit_card" ||
            resourceType === "debt" ||
            resourceType === "goal")
        ) {
          const childShares = myShares.filter(
            (s) => s.resourceType === resourceType && s.resourceId !== userId
          );
          await Promise.all(
            childShares.map((s) => unshareGroupItem(groupId, s.id))
          );
        }
        await shareMutation.mutateAsync({
          groupId,
          resourceType,
          resourceId,
          shareWithAll: true,
          includeTransactions: true,
        });
      } else {
        const shares = getItemShares(resourceType, resourceId);
        for (const s of shares) {
          await unshareMutation.mutateAsync({ groupId, shareId: s.id });
        }
      }
    });
  };

  const userId = currentUser?.id ?? "";
  const allEnvelopesShared = getItemShares("envelope", userId).length > 0;
  const allCardsShared = getItemShares("credit_card", userId).length > 0;
  const allDebtsShared = getItemShares("debt", userId).length > 0;
  const allGoalsShared = getItemShares("goal", userId).length > 0;

  return (
    <DashboardContent sx={{ p: 1 }}>
      <Stack spacing={1.5}>
        {/* Top bar */}
        <Card variant="outlined" sx={{ ...CARD_SX, p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Button
              size="small"
              color="inherit"
              startIcon={<ArrowBack />}
              onClick={() => navigate(`${paths.groups}?groupId=${groupId}`)}
            >
              {t("common.back")}
            </Button>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {t("groups.share.manage_button")}
                {activeGroup ? ` · ${activeGroup.name}` : ""}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t("groups.share.settings_subtitle")}
              </Typography>
            </Box>
          </Stack>
        </Card>

        {/* Budget & Income */}
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              variant="outlined"
              onClick={() =>
                userId &&
                setEditingItem({
                  resourceType: "budget",
                  resourceId: userId,
                  label: t("groups.resource_types.budget"),
                  detailMode: null,
                })
              }
              sx={{
                ...CARD_SX,
                p: 2,
                cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1.5}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                  <Avatar
                    sx={{
                      bgcolor: "primary.lighter",
                      color: "primary.main",
                      width: 38,
                      height: 38,
                    }}
                  >
                    <Dashboard fontSize="small" />
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                      {t("groups.resource_types.budget")}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                      {t("groups.share.budget_desc")}
                    </Typography>
                  </Box>
                </Stack>

                <ShareRowActions
                  shares={getItemShares("budget", userId)}
                  isPending={Boolean(pendingKeys[`budget:${userId}`]) || !userId}
                  onToggle={(c) => handleQuickToggle("budget", userId, c)}
                />
              </Stack>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              variant="outlined"
              onClick={() =>
                userId &&
                setEditingItem({
                  resourceType: "income",
                  resourceId: userId,
                  label: t("groups.resource_types.income"),
                  detailMode: null,
                })
              }
              sx={{
                ...CARD_SX,
                p: 2,
                cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1.5}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                  <Avatar
                    sx={{
                      bgcolor: "success.lighter",
                      color: "success.main",
                      width: 38,
                      height: 38,
                    }}
                  >
                    <Payments fontSize="small" />
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                      {t("groups.resource_types.income")}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                      {t("groups.share.income_desc")}
                    </Typography>
                  </Box>
                </Stack>

                <ShareRowActions
                  shares={getItemShares("income", userId)}
                  isPending={Boolean(pendingKeys[`income:${userId}`]) || !userId}
                  onToggle={(c) => handleQuickToggle("income", userId, c)}
                />
              </Stack>
            </Card>
          </Grid>
        </Grid>

        {/* Envelopes */}
        <Card variant="outlined" sx={CARD_SX}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1.5}
            onClick={() =>
              userId &&
              setEditingItem({
                resourceType: "envelope",
                resourceId: userId,
                label: t("groups.share.all_envelopes"),
                detailMode: "envelope",
              })
            }
            sx={{
              p: 2,
              bgcolor: "background.neutral",
              cursor: "pointer",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  bgcolor: "info.lighter",
                  color: "info.main",
                  width: 38,
                  height: 38,
                }}
              >
                <AccountBalanceWallet fontSize="small" />
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {t("nav.envelopes")}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {t("groups.share.all_envelopes")}
                </Typography>
              </Box>
            </Stack>

            <ShareRowActions
              shares={getItemShares("envelope", userId)}
              isPending={Boolean(pendingKeys[`envelope:${userId}`]) || !userId}
              showEnvelopeDetail
              onToggle={(c) => handleQuickToggle("envelope", userId, c)}
            />
          </Stack>

          <Divider />

          {envelopes.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t("groups.share.no_items_of_type")}
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {envelopes.map((env) => (
                <Stack
                  key={env.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1.5}
                  onClick={() =>
                    setEditingItem({
                      resourceType: "envelope",
                      resourceId: env.id,
                      label: t(env.name),
                      detailMode: "envelope",
                    })
                  }
                  sx={{
                    px: 2,
                    py: 1.25,
                    cursor: "pointer",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: env.color || "primary.main",
                        flexShrink: 0,
                      }}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {t(env.name)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {fCurrency(env.amount ?? 0)}
                      </Typography>
                    </Box>
                  </Stack>

                  <ShareRowActions
                    shares={getItemShares("envelope", env.id)}
                    isPending={Boolean(pendingKeys[`envelope:${env.id}`])}
                    isCoveredByMaster={allEnvelopesShared}
                    showEnvelopeDetail
                    onToggle={(c) => handleQuickToggle("envelope", env.id, c)}
                  />
                </Stack>
              ))}
            </Stack>
          )}
        </Card>

        {/* Cards */}
        <Card variant="outlined" sx={CARD_SX}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1.5}
            onClick={() =>
              userId &&
              setEditingItem({
                resourceType: "credit_card",
                resourceId: userId,
                label: t("groups.share.all_cards"),
                detailMode: "card",
              })
            }
            sx={{
              p: 2,
              bgcolor: "background.neutral",
              cursor: "pointer",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  bgcolor: "secondary.lighter",
                  color: "secondary.main",
                  width: 38,
                  height: 38,
                }}
              >
                <CreditCardIcon fontSize="small" />
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {t("nav.cards")}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {t("groups.share.all_cards")}
                </Typography>
              </Box>
            </Stack>

            <ShareRowActions
              shares={getItemShares("credit_card", userId)}
              isPending={Boolean(pendingKeys[`credit_card:${userId}`]) || !userId}
              showEnvelopeDetail
              onToggle={(c) => handleQuickToggle("credit_card", userId, c)}
            />
          </Stack>

          <Divider />

          {cards.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t("groups.share.no_items_of_type")}
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {cards.map((card) => (
                <Stack
                  key={card.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1.5}
                  onClick={() =>
                    setEditingItem({
                      resourceType: "credit_card",
                      resourceId: card.id,
                      label: card.name,
                      detailMode: "card",
                    })
                  }
                  sx={{
                    px: 2,
                    py: 1.25,
                    cursor: "pointer",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: getCardAccentColor(card),
                        flexShrink: 0,
                      }}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {card.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {card.flag} ·{" "}
                        {card.type === "Debit"
                          ? t("cards_page.types.debit")
                          : card.type === "Both"
                          ? t("cards_page.types.both")
                          : t("cards_page.types.credit")}
                      </Typography>
                    </Box>
                  </Stack>

                  <ShareRowActions
                    shares={getItemShares("credit_card", card.id)}
                    isPending={Boolean(pendingKeys[`credit_card:${card.id}`])}
                    isCoveredByMaster={allCardsShared}
                    showEnvelopeDetail
                    onToggle={(c) => handleQuickToggle("credit_card", card.id, c)}
                  />
                </Stack>
              ))}
            </Stack>
          )}
        </Card>

        {/* Debts */}
        <Card variant="outlined" sx={CARD_SX}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1.5}
            onClick={() =>
              userId &&
              setEditingItem({
                resourceType: "debt",
                resourceId: userId,
                label: t("groups.share.all_debts"),
                detailMode: null,
              })
            }
            sx={{
              p: 2,
              bgcolor: "background.neutral",
              cursor: "pointer",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  bgcolor: "error.lighter",
                  color: "error.main",
                  width: 38,
                  height: 38,
                }}
              >
                <AccountBalance fontSize="small" />
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {t("nav.debts")}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {t("groups.share.all_debts")}
                </Typography>
              </Box>
            </Stack>

            <ShareRowActions
              shares={getItemShares("debt", userId)}
              isPending={Boolean(pendingKeys[`debt:${userId}`]) || !userId}
              onToggle={(c) => handleQuickToggle("debt", userId, c)}
            />
          </Stack>

          <Divider />

          {debts.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t("groups.share.no_items_of_type")}
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {debts.map((debt) => (
                <Stack
                  key={debt.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1.5}
                  onClick={() =>
                    setEditingItem({
                      resourceType: "debt",
                      resourceId: debt.id,
                      label: debt.description,
                      detailMode: null,
                    })
                  }
                  sx={{
                    px: 2,
                    py: 1.25,
                    cursor: "pointer",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {debt.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fCurrency(debt.amount)} · {debt.installmentsPaid}/
                      {debt.installmentsTotal}
                    </Typography>
                  </Box>

                  <ShareRowActions
                    shares={getItemShares("debt", debt.id)}
                    isPending={Boolean(pendingKeys[`debt:${debt.id}`])}
                    isCoveredByMaster={allDebtsShared}
                    onToggle={(c) => handleQuickToggle("debt", debt.id, c)}
                  />
                </Stack>
              ))}
            </Stack>
          )}
        </Card>

        {/* Goals */}
        <Card variant="outlined" sx={CARD_SX}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1.5}
            onClick={() =>
              userId &&
              setEditingItem({
                resourceType: "goal",
                resourceId: userId,
                label: t("groups.share.all_goals"),
                detailMode: null,
              })
            }
            sx={{
              p: 2,
              bgcolor: "background.neutral",
              cursor: "pointer",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  bgcolor: "warning.lighter",
                  color: "warning.main",
                  width: 38,
                  height: 38,
                }}
              >
                <Savings fontSize="small" />
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {t("nav.goals")}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {t("groups.share.all_goals")}
                </Typography>
              </Box>
            </Stack>

            <ShareRowActions
              shares={getItemShares("goal", userId)}
              isPending={Boolean(pendingKeys[`goal:${userId}`]) || !userId}
              onToggle={(c) => handleQuickToggle("goal", userId, c)}
            />
          </Stack>

          <Divider />

          {goals.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t("groups.share.no_items_of_type")}
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {goals.map((goal) => (
                <Stack
                  key={goal.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1.5}
                  onClick={() =>
                    setEditingItem({
                      resourceType: "goal",
                      resourceId: goal.id,
                      label: goal.description,
                      detailMode: null,
                    })
                  }
                  sx={{
                    px: 2,
                    py: 1.25,
                    cursor: "pointer",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {goal.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fCurrency(goal.amount)} / {fCurrency(goal.amountTotal)}
                    </Typography>
                  </Box>

                  <ShareRowActions
                    shares={getItemShares("goal", goal.id)}
                    isPending={Boolean(pendingKeys[`goal:${goal.id}`])}
                    isCoveredByMaster={allGoalsShared}
                    onToggle={(c) => handleQuickToggle("goal", goal.id, c)}
                  />
                </Stack>
              ))}
            </Stack>
          )}
        </Card>
      </Stack>

      <EditItemShareModal
        open={Boolean(editingItem)}
        item={editingItem}
        shares={
          editingItem
            ? (() => {
                const direct = getItemShares(
                  editingItem.resourceType,
                  editingItem.resourceId
                );
                if (direct.length > 0) return direct;
                if (editingItem.resourceId !== userId) {
                  return getItemShares(editingItem.resourceType, userId);
                }
                return [];
              })()
            : []
        }
        otherMembers={otherAcceptedMembers}
        isSaving={
          editingItem
            ? Boolean(
                pendingKeys[
                  `${editingItem.resourceType}:${editingItem.resourceId}`
                ]
              )
            : false
        }
        onClose={() => setEditingItem(null)}
        onSave={async ({ shareWithAll, targetUserIds, includeTransactions }) => {
          if (!editingItem) return;
          const key = `${editingItem.resourceType}:${editingItem.resourceId}`;
          const isChildUnderMaster =
            editingItem.resourceId !== userId &&
            (editingItem.resourceType === "envelope" ||
              editingItem.resourceType === "credit_card" ||
              editingItem.resourceType === "debt" ||
              editingItem.resourceType === "goal") &&
            getItemShares(editingItem.resourceType, userId).length > 0;

          await withPending(key, async () => {
            if (isChildUnderMaster) {
              await splitMasterShare(
                editingItem.resourceType,
                editingItem.resourceId,
                { shareWithAll, targetUserIds, includeTransactions }
              );
              return;
            }
            await shareMutation.mutateAsync({
              groupId,
              resourceType: editingItem.resourceType,
              resourceId: editingItem.resourceId,
              shareWithAll,
              targetUserIds: shareWithAll ? undefined : targetUserIds,
              includeTransactions,
            });
          });
        }}
      />
    </DashboardContent>
  );
}
