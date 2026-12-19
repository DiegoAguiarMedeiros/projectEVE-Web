import type { IconButtonProps } from "@mui/material/IconButton";

import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import List from "@mui/material/List";
import Badge from "@mui/material/Badge";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import ListItemText from "@mui/material/ListItemText";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemButton from "@mui/material/ListItemButton";
import {
  Groups,
  Share,
  AccountBalanceWallet,
  CheckCircleOutline,
  CancelOutlined,
  DeleteOutline,
} from "@mui/icons-material";

import { fToNow } from "src/utils/format-time";
import { fCurrency } from "src/utils/format-number";
import { usePaths } from "src/hooks/usePaths";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { Scrollbar } from "src/shared/ui/atoms/scrollbar";
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "src/features/notifications/api/useNotifications";
import { useRespondInvitation } from "src/features/groups/api/useGroups";
import { AppNotification } from "src/types/Notifications";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";

export type NotificationsPopoverProps = IconButtonProps;

export function NotificationsPopover({ sx, ...other }: NotificationsPopoverProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const paths = usePaths();
  const { setMonth, setYear } = SelectedMonthYearStore();

  const { data } = useNotifications(0, 30);
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();
  const deleteMutation = useDeleteNotification();
  const respondInvitationMutation = useRespondInvitation();

  const notifications = data?.items ?? [];
  const totalUnRead = data?.unreadCount ?? 0;

  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);

  const handleOpenPopover = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setOpenPopover(event.currentTarget);
    },
    []
  );

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    markAllReadMutation.mutate();
  }, [markAllReadMutation]);

  const formatNotificationText = (notif: AppNotification) => {
    const parts = (notif.message || "").split("|");
    switch (notif.type) {
      case "group_invite": {
        const [inviterName = "", groupName = ""] = parts;
        return {
          title: t("notifications_panel.types.group_invite_title"),
          body: t("notifications_panel.types.group_invite_body", {
            user: inviterName,
            group: groupName,
          }),
          icon: <Groups sx={{ color: "primary.main" }} fontSize="small" />,
        };
      }
      case "group_invite_accepted": {
        const [userName = "", groupName = ""] = parts;
        return {
          title: t("notifications_panel.types.group_invite_accepted_title"),
          body: t("notifications_panel.types.group_invite_accepted_body", {
            user: userName,
            group: groupName,
          }),
          icon: <CheckCircleOutline sx={{ color: "success.main" }} fontSize="small" />,
        };
      }
      case "group_invite_rejected": {
        const [userName = "", groupName = ""] = parts;
        return {
          title: t("notifications_panel.types.group_invite_rejected_title"),
          body: t("notifications_panel.types.group_invite_rejected_body", {
            user: userName,
            group: groupName,
          }),
          icon: <CancelOutlined sx={{ color: "warning.main" }} fontSize="small" />,
        };
      }
      case "item_shared": {
        const [senderName = "", resourceType = "", resourceLabel = "", groupName = ""] = parts;
        const translatedLabel = resourceLabel ? t(resourceLabel) : "";
        const typeLabel = t(`groups.resource_types.${resourceType}`, {
          defaultValue: resourceType,
        });
        return {
          title: t("notifications_panel.types.item_shared_title"),
          body: t("notifications_panel.types.item_shared_body", {
            user: senderName,
            type: typeLabel,
            item: translatedLabel,
            group: groupName,
          }),
          icon: <Share sx={{ color: "info.main" }} fontSize="small" />,
        };
      }
      case "group_transfer_received": {
        const [senderName = "", rawAmount = "0", groupName = ""] = parts;
        return {
          title: t("notifications_panel.types.transfer_received_title"),
          body: t("notifications_panel.types.transfer_received_body", {
            user: senderName,
            amount: fCurrency(Number(rawAmount)),
            group: groupName,
          }),
          icon: <AccountBalanceWallet sx={{ color: "success.main" }} fontSize="small" />,
        };
      }
      case "bill_split_received": {
        const [ownerName = "", desc = "", rawAmount = "0", envName = ""] = parts;
        return {
          title: t("notifications_panel.types.bill_split_received_title"),
          body: t("notifications_panel.types.bill_split_received_body", {
            user: ownerName,
            description: desc,
            amount: fCurrency(Number(rawAmount)),
            envelope: envName ? t(envName) : "",
          }),
          icon: <Groups sx={{ color: "info.main" }} fontSize="small" />,
        };
      }
      case "bill_split_paid": {
        const [participantName = "", desc = "", rawAmount = "0"] = parts;
        return {
          title: t("notifications_panel.types.bill_split_paid_title"),
          body: t("notifications_panel.types.bill_split_paid_body", {
            user: participantName,
            description: desc,
            amount: fCurrency(Number(rawAmount)),
          }),
          icon: <CheckCircleOutline sx={{ color: "success.main" }} fontSize="small" />,
        };
      }
      default:
        return {
          title: t(notif.title),
          body: notif.message,
          icon: <Groups sx={{ color: "primary.main" }} fontSize="small" />,
        };
    }
  };

  const handleClickNotification = (notif: AppNotification) => {
    if (!notif.isRead) {
      markReadMutation.mutate(notif.id);
    }
    handleClosePopover();

    if (notif.type === "group_transfer_received") {
      if (notif.metadata?.month && notif.metadata?.year) {
        setMonth(Number(notif.metadata.month) as any);
        setYear(Number(notif.metadata.year));
      }
      navigate(paths.incomes);
      return;
    }

    if (notif.type === "bill_split_received" || notif.type === "bill_split_paid") {
      if (notif.metadata?.month && notif.metadata?.year) {
        setMonth(Number(notif.metadata.month) as any);
        setYear(Number(notif.metadata.year));
      }
      navigate(paths.envelopes);
      return;
    }

    const groupId = notif.metadata?.groupId;
    if (groupId) {
      navigate(`${paths.groups}?groupId=${groupId}`);
    } else {
      navigate(paths.groups);
    }
  };

  const handleRespondInvite = (
    e: React.MouseEvent,
    notif: AppNotification,
    accept: boolean
  ) => {
    e.stopPropagation();
    const memberId = notif.metadata?.memberId;
    if (!memberId) return;
    respondInvitationMutation.mutate(
      { memberId, accept },
      {
        onSuccess: () => {
          if (!notif.isRead) {
            markReadMutation.mutate(notif.id);
          }
        },
      }
    );
  };

  return (
    <>
      <IconButton
        color={openPopover ? "primary" : "default"}
        onClick={handleOpenPopover}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <Iconify width={24} icon="solar:bell-bing-bold-duotone" />
        </Badge>
      </IconButton>

      <Popover
        open={Boolean(openPopover)}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: 320, sm: 380 },
              maxWidth: "95vw",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          sx={{
            py: 2,
            pl: 2.5,
            pr: 1.5,
          }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {t("notifications_panel.title")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("notifications_panel.unread_count", { count: totalUnRead })}
            </Typography>
          </Box>

          {totalUnRead > 0 && (
            <Tooltip title={t("notifications_panel.mark_all_read")}>
              <IconButton
                color="primary"
                onClick={handleMarkAllAsRead}
                disabled={markAllReadMutation.isPending}
              >
                <Iconify icon="solar:check-read-outline" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ borderStyle: "dashed" }} />

        <Scrollbar
          fillContent
          sx={{
            minHeight: 220,
            maxHeight: 420,
          }}
        >
          {notifications.length === 0 ? (
            <Box
              sx={{
                py: 6,
                px: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <Iconify
                width={40}
                icon="solar:bell-off-bold-duotone"
                sx={{ color: "text.disabled", mb: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                {t("notifications_panel.empty")}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {notifications.map((notif) => {
                const formatted = formatNotificationText(notif);
                const canRespondInvite =
                  notif.type === "group_invite" &&
                  Boolean(notif.metadata?.memberId) &&
                  !notif.isRead;

                return (
                  <ListItemButton
                    key={notif.id}
                    onClick={() => handleClickNotification(notif)}
                    alignItems="flex-start"
                    sx={{
                      py: 1.5,
                      px: 2,
                      borderBottom: (theme) =>
                        `1px dashed ${theme.palette.divider}`,
                      ...(!notif.isRead && {
                        bgcolor: "action.selected",
                      }),
                    }}
                  >
                    <ListItemAvatar sx={{ mt: 0.5, minWidth: 44 }}>
                      <Avatar
                        sx={{
                          width: 34,
                          height: 34,
                          bgcolor: "background.neutral",
                        }}
                      >
                        {formatted.icon}
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      primary={
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="flex-start"
                          spacing={1}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {formatted.title}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMutation.mutate(notif.id);
                            }}
                            sx={{ p: 0.25, color: "text.disabled" }}
                          >
                            <DeleteOutline sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Stack>
                      }
                      secondary={
                        <Box component="span" sx={{ display: "block", mt: 0.25 }}>
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: "block" }}
                          >
                            {formatted.body}
                          </Typography>

                          {canRespondInvite && (
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ mt: 1 }}
                            >
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                disabled={respondInvitationMutation.isPending}
                                onClick={(e) =>
                                  handleRespondInvite(e, notif, true)
                                }
                              >
                                {t("groups.invitations.accept")}
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="inherit"
                                disabled={respondInvitationMutation.isPending}
                                onClick={(e) =>
                                  handleRespondInvite(e, notif, false)
                                }
                              >
                                {t("groups.invitations.decline")}
                              </Button>
                            </Stack>
                          )}

                          <Typography
                            component="span"
                            variant="caption"
                            sx={{
                              mt: 0.75,
                              gap: 0.5,
                              display: "flex",
                              alignItems: "center",
                              color: "text.disabled",
                            }}
                          >
                            <Iconify width={13} icon="solar:clock-circle-outline" />
                            {fToNow(notif.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                );
              })}
            </List>
          )}
        </Scrollbar>

        <Divider sx={{ borderStyle: "dashed" }} />

        <Box sx={{ p: 1 }}>
          <Button
            fullWidth
            color="primary"
            onClick={() => {
              handleClosePopover();
              navigate(paths.groups);
            }}
          >
            {t("notifications_panel.go_to_groups")}
          </Button>
        </Box>
      </Popover>
    </>
  );
}
