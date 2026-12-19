import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  Collapse,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWallet,
  CalendarMonth,
  ChevronRight,
  DeleteOutline,
  KeyboardArrowDown,
  KeyboardArrowUp,
  ReceiptLong,
  RemoveCircleOutline,
  Savings,
  Share,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { useDateFormat } from "src/hooks/useDateFormat";
import { fCurrency } from "src/utils/format-number";
import { formatGoalDeadline } from "src/utils/goalDeadline";
import { Debts } from "src/types/Debts";
import {
  Group,
  GroupShare,
  HydratedGroupShare,
  SharedEnvelopeData,
  SharedFixedExpenseData,
  SharedGoalData,
  SharedTransactionData,
} from "src/types/Groups";
import { useUnshareItem } from "../api/useGroups";

export interface SharedResourcesSectionProps {
  group: Group;
  currentUserId?: string;
  sharedWithMe: HydratedGroupShare[];
  myShares: GroupShare[];
  onOpenShareModal: () => void;
  onSelectMember: (memberUserId: string) => void;
}

export function SharedEnvelopeCard({ item }: { item: HydratedGroupShare }) {
  const { t } = useTranslation();
  const { formatDate } = useDateFormat();
  const [expanded, setExpanded] = useState(false);
  const env = item.data as SharedEnvelopeData;
  const txList = env.transactions ?? [];

  const getTxDesc = (desc: string, isTranslatable?: boolean) => {
    if (!isTranslatable) return desc;
    const [key, arg] = desc.split("|");
    return arg ? t(key, { name: t(arg) }) : t(key);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        boxShadow: "none",
        border: "1px solid var(--layout-nav-border-color)",
        borderLeft: `4px solid ${env.color || "#1877F2"}`,
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        spacing={1}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <Chip
              size="small"
              icon={<AccountBalanceWallet sx={{ fontSize: 14 }} />}
              label={t("groups.resource_types.envelope")}
              color="primary"
              variant="outlined"
            />
          </Stack>
          <Typography variant="subtitle1" fontWeight={700}>
            {t(env.name)}
          </Typography>
        </Box>

        <Box sx={{ textAlign: "right" }}>
          <Typography variant="caption" color="text.secondary">
            {t("balance")}
          </Typography>
          <Typography variant="h6" fontWeight={800} color="primary.main">
            {fCurrency(env.amount ?? 0)}
          </Typography>
        </Box>
      </Stack>

      <Box sx={{ mt: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {t("groups.share.used_percentage")}
          </Typography>
          <Typography variant="caption" fontWeight={700}>
            {Number(env.used ?? 0).toFixed(0)}%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, Number(env.used ?? 0)))}
          sx={{ height: 6, borderRadius: 3 }}
        />
      </Box>

      <Box sx={{ mt: 1.5 }}>
        <Button
          size="small"
          color="inherit"
          onClick={() => setExpanded((prev) => !prev)}
          endIcon={expanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        >
          {t("groups.share.envelope_transactions_count", {
            count: txList.length,
          })}
        </Button>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Divider sx={{ my: 1 }} />
          {txList.length === 0 ? (
            <Typography variant="caption" color="text.secondary">
              {t("transaction.empty")}
            </Typography>
          ) : (
            <Stack spacing={1}>
              {txList.map((tx) => {
                const isDebit = tx.type === "Debit";
                return (
                  <Stack
                    key={tx.id}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                      py: 0.75,
                      px: 1.25,
                      borderRadius: 1,
                      bgcolor: "background.neutral",
                    }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {getTxDesc(tx.description, tx.isTranslatable)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(tx.date)} • {t(tx.status)}
                      </Typography>
                    </Box>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color={isDebit ? "error.main" : "success.main"}
                    >
                      {isDebit ? "−" : "+"} {fCurrency(tx.amount)}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </Collapse>
      </Box>
    </Card>
  );
}

export function SharedOtherItemCard({ item }: { item: HydratedGroupShare }) {
  const { t } = useTranslation();
  const { formatDate } = useDateFormat();

  const cardSx = {
    p: 2,
    borderRadius: 2,
    boxShadow: "none",
    border: "1px solid var(--layout-nav-border-color)",
  };

  if (item.resourceType === "transaction") {
    const tx = item.data as SharedTransactionData;
    const isDebit = tx.type === "Debit";
    const desc = tx.isTranslatable
      ? (() => {
          const [k, a] = tx.description.split("|");
          return a ? t(k, { name: t(a) }) : t(k);
        })()
      : tx.description;

    return (
      <Card variant="outlined" sx={cardSx}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Chip
                size="small"
                icon={<ReceiptLong sx={{ fontSize: 14 }} />}
                label={t("groups.resource_types.transaction")}
                color="info"
                variant="outlined"
              />
              {tx.envelopeName && (
                <Chip
                  size="small"
                  label={t(tx.envelopeName)}
                  variant="outlined"
                />
              )}
            </Stack>
            <Typography variant="subtitle1" fontWeight={700}>
              {desc}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatDate(tx.date)} • {t(tx.status)}
            </Typography>
          </Box>
          <Typography
            variant="h6"
            fontWeight={800}
            color={isDebit ? "error.main" : "success.main"}
          >
            {isDebit ? "−" : "+"} {fCurrency(tx.amount)}
          </Typography>
        </Stack>
      </Card>
    );
  }

  if (item.resourceType === "fixed_expense") {
    const fe = item.data as SharedFixedExpenseData;
    return (
      <Card variant="outlined" sx={cardSx}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Chip
                size="small"
                icon={<CalendarMonth sx={{ fontSize: 14 }} />}
                label={t("groups.resource_types.fixed_expense")}
                color="warning"
                variant="outlined"
              />
              {fe.envelopeName && (
                <Chip
                  size="small"
                  label={t(fe.envelopeName)}
                  variant="outlined"
                />
              )}
            </Stack>
            <Typography variant="subtitle1" fontWeight={700}>
              {fe.description}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("settings.fixed_expense.payment_day")}: {fe.paymentDay}
            </Typography>
          </Box>
          <Typography variant="h6" fontWeight={800} color="error.main">
            {fCurrency(fe.amount)}
          </Typography>
        </Stack>
      </Card>
    );
  }

  if (item.resourceType === "debt") {
    const debt = item.data as Debts;
    return (
      <Card variant="outlined" sx={cardSx}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Chip
                size="small"
                icon={<RemoveCircleOutline sx={{ fontSize: 14 }} />}
                label={t("groups.resource_types.debt")}
                color="error"
                variant="outlined"
              />
            </Stack>
            <Typography variant="subtitle1" fontWeight={700}>
              {debt.description}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("debts_page.table.headers.installments_paid")}:{" "}
              {debt.installmentsPaid}/{debt.installmentsTotal} •{" "}
              {t("settings.debt.payment_day")}: {debt.paymentDay}
            </Typography>
          </Box>
          <Typography variant="h6" fontWeight={800} color="error.main">
            {fCurrency(debt.amount)}
          </Typography>
        </Stack>
      </Card>
    );
  }

  const goal = item.data as SharedGoalData;
  const progress =
    Number(goal.amountTotal) > 0
      ? Math.min(100, (Number(goal.amount) / Number(goal.amountTotal)) * 100)
      : 0;

  return (
    <Card variant="outlined" sx={cardSx}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <Chip
              size="small"
              icon={<Savings sx={{ fontSize: 14 }} />}
              label={t("groups.resource_types.goal")}
              color="success"
              variant="outlined"
            />
          </Stack>
          <Typography variant="subtitle1" fontWeight={700}>
            {goal.description}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t("goals_page.table.headers.deadline")}:{" "}
            {formatGoalDeadline(t, goal.deadline, goal.monthYear)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: "right" }}>
          <Typography variant="subtitle2" fontWeight={700} color="success.main">
            {fCurrency(goal.amount)} / {fCurrency(goal.amountTotal)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {progress.toFixed(0)}%
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}

export function SharedResourcesSection({
  group,
  currentUserId,
  sharedWithMe,
  myShares,
  onOpenShareModal,
  onSelectMember,
}: SharedResourcesSectionProps) {
  const { t } = useTranslation();
  const unshareMutation = useUnshareItem();

  const otherAcceptedMembers = (group.members ?? []).filter(
    (m) => m.status === "accepted" && m.userId !== currentUserId
  );

  const countByUser = new Map<string, number>();
  for (const item of sharedWithMe) {
    countByUser.set(item.ownerUserId, (countByUser.get(item.ownerUserId) ?? 0) + 1);
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        spacing={1.5}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {t("groups.share.shared_with_me_title")}
        </Typography>

        <Button
          variant="contained"
          size="small"
          startIcon={<Share />}
          onClick={onOpenShareModal}
        >
          {t("groups.share.manage_button")}
        </Button>
      </Stack>

      {otherAcceptedMembers.length === 0 ? (
        <Card
          variant="outlined"
          sx={{ p: 3, textAlign: "center", bgcolor: "background.neutral" }}
        >
          <Typography variant="body2" color="text.secondary">
            {t("groups.share.no_other_members")}
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={1.5}>
          {otherAcceptedMembers.map((member) => {
            const count = countByUser.get(member.userId) ?? 0;
            return (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={member.userId}>
                <Card
                  variant="outlined"
                  sx={{
                    borderRadius: 2,
                    boxShadow: "none",
                    border: "1px solid var(--layout-nav-border-color)",
                    overflow: "hidden",
                  }}
                >
                  <CardActionArea
                    onClick={() => onSelectMember(member.userId)}
                    sx={{ p: 2 }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1.5}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                        sx={{ minWidth: 0 }}
                      >
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: "primary.main",
                            color: "primary.contrastText",
                            fontWeight: 700,
                          }}
                        >
                          {(member.name || "?")[0]?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            noWrap
                          >
                            {member.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            sx={{ display: "block" }}
                          >
                            {member.email}
                          </Typography>
                          <Chip
                            size="small"
                            color={count > 0 ? "primary" : "default"}
                            variant={count > 0 ? "filled" : "outlined"}
                            label={t("groups.share.items_shared_count", {
                              count,
                            })}
                            sx={{ mt: 0.75, height: 22 }}
                          />
                        </Box>
                      </Stack>
                      <ChevronRight color="action" />
                    </Stack>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Divider />

      <Box>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
          {t("groups.share.my_shares_title")}
        </Typography>

        {myShares.length === 0 ? (
          <Card
            variant="outlined"
            sx={{ p: 3, textAlign: "center", bgcolor: "background.neutral" }}
          >
            <Typography variant="body2" color="text.secondary">
              {t("groups.share.empty_my_shares")}
            </Typography>
          </Card>
        ) : (
          <Stack spacing={1}>
            {myShares.map((s) => (
              <Card
                key={s.id}
                variant="outlined"
                sx={{
                  px: 2,
                  py: 1.25,
                  borderRadius: 1.5,
                  boxShadow: "none",
                  border: "1px solid var(--layout-nav-border-color)",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ flexWrap: "wrap", gap: 0.75 }}
                  >
                    <Chip
                      size="small"
                      variant="outlined"
                      label={t(`groups.resource_types.${s.resourceType}`)}
                    />
                    <Typography variant="subtitle2" fontWeight={700}>
                      {s.resourceLabel ? t(s.resourceLabel) : ""}
                    </Typography>
                    <Chip
                      size="small"
                      color={s.shareWithAll ? "primary" : "info"}
                      label={
                        s.shareWithAll
                          ? t("groups.share.all_members")
                          : t("groups.share.shared_with_person", {
                              name: s.targetUserName || "",
                            })
                      }
                    />
                  </Stack>

                  <IconButton
                    size="small"
                    color="error"
                    onClick={() =>
                      unshareMutation.mutate({
                        groupId: group.id,
                        shareId: s.id,
                      })
                    }
                    disabled={unshareMutation.isPending}
                  >
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Stack>
              </Card>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
