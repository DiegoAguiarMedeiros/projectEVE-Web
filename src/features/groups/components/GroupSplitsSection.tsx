import {
  Avatar,
  Box,
  Card,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { CallSplit, CheckCircleOutline, Schedule } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { getProfileAvatarSrc } from "src/features/profile/constants/avatars";
import { GroupSplitTransaction } from "src/types/Groups";
import { fCurrency } from "src/utils/format-number";
import { fDate } from "src/utils/format-time";

interface GroupSplitsSectionProps {
  splits: GroupSplitTransaction[];
  isLoading: boolean;
  currentUserId?: string;
}

export function GroupSplitsSection({
  splits,
  isLoading,
  currentUserId,
}: GroupSplitsSectionProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <Stack spacing={1.5}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={110} sx={{ borderRadius: 2 }} />
        ))}
      </Stack>
    );
  }

  if (splits.length === 0) {
    return (
      <Box
        sx={{
          py: 6,
          px: 2,
          textAlign: "center",
          borderRadius: 2,
          border: (theme) => `1px dashed ${theme.palette.divider}`,
        }}
      >
        <CallSplit sx={{ fontSize: 44, color: "text.disabled", mb: 1 }} />
        <Typography variant="subtitle1" fontWeight={700}>
          {t("groups.splits.empty_title")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t("groups.splits.empty_subtitle")}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={1.5}>
      {splits.map((item) => {
        const isOwnerCurrentUser = item.ownerUserId === currentUserId;
        return (
          <Card
            key={item.ownerTransactionId}
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 2,
              boxShadow: "none",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1}
            >
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography variant="subtitle1" fontWeight={700}>
                    {item.description}
                  </Typography>
                  {item.envelopeName && (
                    <Chip
                      size="small"
                      label={t(item.envelopeName)}
                      variant="outlined"
                      sx={{
                        height: 20,
                        fontSize: "0.7rem",
                        borderColor: item.envelopeColor || undefined,
                      }}
                    />
                  )}
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                  <Avatar
                    src={getProfileAvatarSrc(item.ownerAvatar)}
                    alt={item.ownerName}
                    sx={{ width: 20, height: 20, fontSize: "0.7rem" }}
                  >
                    {(item.ownerName || "?")[0]?.toUpperCase()}
                  </Avatar>
                  <Typography variant="caption" color="text.secondary">
                    {t("groups.splits.paid_by", {
                      name: isOwnerCurrentUser
                        ? `${item.ownerName} (${t("groups.splits.you")})`
                        : item.ownerName,
                    })}
                    {" · "}
                    {fDate(item.date)}
                  </Typography>
                </Stack>
              </Box>

              <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t("groups.splits.total_amount")}
                </Typography>
                <Typography variant="subtitle1" fontWeight={800} color="error.main">
                  {fCurrency(item.totalAmount)}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            <Typography
              variant="caption"
              fontWeight={700}
              color="text.secondary"
              sx={{ display: "block", mb: 1 }}
            >
              {t("groups.splits.split_with")}
            </Typography>

            <Stack spacing={1}>
              {item.participants.map((p) => {
                const isParticipantCurrentUser = p.participantUserId === currentUserId;
                const isPaid = p.status === "paid";
                return (
                  <Stack
                    key={p.id}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={1}
                    sx={{
                      px: 1.5,
                      py: 1,
                      borderRadius: 1.5,
                      bgcolor: "background.neutral",
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                      <Avatar
                        src={getProfileAvatarSrc(p.participantAvatar)}
                        alt={p.participantName}
                        sx={{ width: 28, height: 28, fontSize: "0.75rem" }}
                      >
                        {(p.participantName || "?")[0]?.toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {isParticipantCurrentUser
                            ? `${p.participantName} (${t("groups.splits.you")})`
                            : p.participantName}
                        </Typography>
                        {p.percentage != null && (
                          <Typography variant="caption" color="text.secondary">
                            {p.percentage}%
                          </Typography>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" flexShrink={0}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {fCurrency(p.amount)}
                      </Typography>
                      <Chip
                        size="small"
                        icon={
                          isPaid ? (
                            <CheckCircleOutline sx={{ fontSize: 14 }} />
                          ) : (
                            <Schedule sx={{ fontSize: 14 }} />
                          )
                        }
                        color={isPaid ? "success" : "warning"}
                        variant="outlined"
                        label={
                          isPaid
                            ? t("groups.splits.status_paid")
                            : t("groups.splits.status_pending")
                        }
                        sx={{ height: 22, fontSize: "0.7rem" }}
                      />
                    </Stack>
                  </Stack>
                );
              })}
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
}
