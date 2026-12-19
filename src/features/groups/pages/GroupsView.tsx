import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Grid,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  Add,
  ArrowDownward,
  ArrowUpward,
  DeleteOutline,
  EditOutlined,
  ExitToApp,
  Groups as GroupsIcon,
  PersonAdd,
  Share,
  SwapHoriz,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { DashboardContent } from "src/layouts/dashboard";
import { ChipTabs } from "src/shared/ui/molecules/chip-tabs/ChipTabs";
import { useUser } from "src/features/profile/api/useUser";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useDateFormat } from "src/hooks/useDateFormat";
import { usePaths } from "src/hooks/usePaths";
import { fCurrency } from "src/utils/format-number";
import { Group } from "src/types/Groups";
import {
  useDeleteGroup,
  useGroupInvitations,
  useGroupShares,
  useGroupTransfers,
  useMyGroups,
  useRemoveMember,
  useRespondInvitation,
} from "../api/useGroups";
import { CreateEditGroupModal } from "../components/CreateEditGroupModal";
import { InviteMemberModal } from "../components/InviteMemberModal";
import { GroupTransferModal } from "../components/GroupTransferModal";
import { SharedResourcesSection } from "../components/SharedResourcesSection";

export function GroupsView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const paths = usePaths();
  const { formatDate } = useDateFormat();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: currentUser } = useUser();
  const { month, year } = SelectedMonthYearStore();

  const { data: groups = [], isLoading: groupsLoading } = useMyGroups();
  const { data: invitations = [] } = useGroupInvitations();

  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<number>(0);

  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const respondInvitationMutation = useRespondInvitation();
  const deleteGroupMutation = useDeleteGroup();
  const removeMemberMutation = useRemoveMember();

  useEffect(() => {
    const paramGroupId = searchParams.get("groupId");
    if (paramGroupId && groups.some((g) => g.id === paramGroupId)) {
      setSelectedGroupId(paramGroupId);
      return;
    }
    if (
      groups.length > 0 &&
      (!selectedGroupId || !groups.some((g) => g.id === selectedGroupId))
    ) {
      setSelectedGroupId(groups[0].id);
    } else if (groups.length === 0) {
      setSelectedGroupId("");
    }
  }, [groups, selectedGroupId, searchParams]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? null,
    [groups, selectedGroupId]
  );

  const { data: sharesData } = useGroupShares(activeGroup?.id, year, month);
  const { data: transfers = [] } = useGroupTransfers(activeGroup?.id);

  const isOwner = activeGroup?.ownerId === currentUser?.id;

  const tabItems = [
    { label: t("groups.tabs.shared"),index:1, icon: <Share fontSize="small" /> },
    { label: t("groups.tabs.transfers"), index: 2, icon: <SwapHoriz fontSize="small" /> },
    { label: t("groups.tabs.members"), index: 3, icon: <GroupsIcon fontSize="small" /> },
  ];

  const handleSelectGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
    setSearchParams({ groupId });
  };

  return (
    <DashboardContent sx={{ p: 1 }}>
      <Stack spacing={1} sx={{ flex: 1 }}>
        {invitations.length > 0 && (
          <Card
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 2,
              boxShadow: "none",
              borderColor: "primary.main",
              bgcolor: "background.paper",
            }}
          >
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
              {t("groups.invitations.pending_title", {
                count: invitations.length,
              })}
            </Typography>
            <Stack spacing={1.5}>
              {invitations.map((inv) => (
                <Stack
                  key={inv.id}
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "stretch", sm: "center" }}
                  spacing={1.5}
                  sx={{
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: "background.neutral",
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {inv.groupName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t("groups.invitations.invited_by", {
                        name: inv.invitedByName || "",
                      })}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() =>
                        respondInvitationMutation.mutate({
                          memberId: inv.id,
                          accept: true,
                        })
                      }
                      disabled={respondInvitationMutation.isPending}
                    >
                      {t("groups.invitations.accept")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      onClick={() =>
                        respondInvitationMutation.mutate({
                          memberId: inv.id,
                          accept: false,
                        })
                      }
                      disabled={respondInvitationMutation.isPending}
                    >
                      {t("groups.invitations.decline")}
                    </Button>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Card>
        )}

        {!groupsLoading && groups.length === 0 ? (
          <Card
            variant="outlined"
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 2,
              boxShadow: "none",
              border: "1px solid var(--layout-nav-border-color)",
            }}
          >
            <GroupsIcon
              sx={{ fontSize: 56, color: "text.disabled", mb: 1.5 }}
            />
            <Typography variant="h6" fontWeight={700}>
              {t("groups.empty_title")}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, mb: 2.5 }}
            >
              {t("groups.empty_subtitle")}
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setEditingGroup(null);
                setCreateGroupOpen(true);
              }}
            >
              {t("groups.create_button")}
            </Button>
          </Card>
        ) : (
          <Grid container spacing={1} sx={{ flex: 1, alignItems: "stretch" }}>
            <Grid size={{ xs: 12, md: 3 }}>
              <Card
                variant="outlined"
                sx={{
                  overflow: "hidden",
                  borderRadius: 2,
                  boxShadow: "none",
                  border: "1px solid var(--layout-nav-border-color)",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ px: 2, py: 1.25, bgcolor: "background.neutral" }}
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    {t("groups.my_groups")} ({groups.length})
                  </Typography>
                  <Tooltip title={t("groups.create_button")}>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => {
                        setEditingGroup(null);
                        setCreateGroupOpen(true);
                      }}
                    >
                      <Add fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
                <Divider />
                <List disablePadding>
                  {groups.map((g, idx) => (
                    <ListItemButton
                      key={g.id}
                      selected={g.id === activeGroup?.id}
                      onClick={() => handleSelectGroup(g.id)}
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderBottom:
                          idx < groups.length - 1
                            ? (theme) => `1px solid ${theme.palette.divider}`
                            : "none",
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" fontWeight={700}>
                            {g.name}
                          </Typography>
                        }
                        secondary={t("groups.members_count", {
                          count: g.memberCount,
                        })}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 9 }}>
              {activeGroup && (
                <Card
                  variant="outlined"
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 2,
                    boxShadow: "none",
                    border: "1px solid var(--layout-nav-border-color)",
                  }}
                >
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1.5}
                    sx={{ mb: 2 }}
                  >
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="h5" fontWeight={800}>
                          {activeGroup.name}
                        </Typography>
                        <Chip
                          size="small"
                          color={isOwner ? "primary" : "default"}
                          label={
                            isOwner
                              ? t("groups.roles.owner")
                              : t("groups.roles.member")
                          }
                        />
                      </Stack>
                      {activeGroup.description && (
                        <Typography variant="body2" color="text.secondary">
                          {activeGroup.description}
                        </Typography>
                      )}
                    </Box>

                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<SwapHoriz />}
                        onClick={() => setTransferOpen(true)}
                      >
                        {t("groups.transfer.button")}
                      </Button>

                      {isOwner ? (
                        <>
                          <Tooltip title={t("common.edit")}>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setEditingGroup(activeGroup);
                                setCreateGroupOpen(true);
                              }}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t("common.delete")}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() =>
                                deleteGroupMutation.mutate(activeGroup.id)
                              }
                              disabled={deleteGroupMutation.isPending}
                            >
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      ) : (
                        currentUser?.id && (
                          <Button
                            size="small"
                            color="error"
                            startIcon={<ExitToApp />}
                            onClick={() =>
                              removeMemberMutation.mutate({
                                groupId: activeGroup.id,
                                memberUserId: currentUser.id,
                              })
                            }
                          >
                            {t("groups.members.leave")}
                          </Button>
                        )
                      )}
                    </Stack>
                  </Stack>

                  {isMobile ? (
                    <Box sx={{ mb: 2.5 }}>
                      <ChipTabs
                        tabs={tabItems.map((tab, index) => ({ label: tab.label, index }))}
                        activeIndex={activeTab}
                        onChange={setActiveTab}
                      />
                    </Box>
                  ) : (
                    <Tabs
                      value={activeTab}
                      onChange={(_, val) => setActiveTab(val)}
                      sx={{
                        mb: 2,
                        borderBottom: (theme) =>
                          `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      {tabItems.map((tab) => (
                        <Tab
                          key={tab.index}
                          icon={tab.icon}
                          iconPosition="start"
                          label={tab.label}
                        />
                      ))}
                    </Tabs>
                  )}

                  {activeTab === 0 && (
                    <SharedResourcesSection
                      group={activeGroup}
                      currentUserId={currentUser?.id}
                      sharedWithMe={sharesData?.sharedWithMe ?? []}
                      myShares={sharesData?.myShares ?? []}
                      onOpenShareModal={() =>
                        navigate(`${paths.groups}/${activeGroup.id}/compartilhamentos`)
                      }
                      onSelectMember={(memberUserId) =>
                        navigate(`${paths.groups}/${activeGroup.id}/${memberUserId}`)
                      }
                    />
                  )}

                  {activeTab === 1 && (
                    <Stack spacing={2.5}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle1" fontWeight={700}>
                          {t("groups.transfer.history_title")}
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<SwapHoriz />}
                          onClick={() => setTransferOpen(true)}
                        >
                          {t("groups.transfer.button")}
                        </Button>
                      </Stack>

                      <Alert severity="info">
                        {t("groups.transfer.explanation")}
                      </Alert>

                      {transfers.length === 0 ? (
                        <Card
                          variant="outlined"
                          sx={{
                            p: 4,
                            textAlign: "center",
                            bgcolor: "background.neutral",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            {t("groups.transfer.empty")}
                          </Typography>
                        </Card>
                      ) : (
                        <Stack spacing={1.25}>
                          {transfers.map((tr) => {
                            const isSent = tr.fromUserId === currentUser?.id;
                            return (
                              <Card
                                key={tr.id}
                                variant="outlined"
                                sx={{ p: 2 }}
                              >
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                  spacing={2}
                                >
                                  <Stack
                                    direction="row"
                                    spacing={1.5}
                                    alignItems="center"
                                  >
                                    <Avatar
                                      sx={{
                                        bgcolor: isSent
                                          ? "error.lighter"
                                          : "success.lighter",
                                        color: isSent
                                          ? "error.main"
                                          : "success.main",
                                        width: 36,
                                        height: 36,
                                      }}
                                    >
                                      {isSent ? (
                                        <ArrowUpward fontSize="small" />
                                      ) : (
                                        <ArrowDownward fontSize="small" />
                                      )}
                                    </Avatar>
                                    <Box>
                                      <Typography
                                        variant="subtitle2"
                                        fontWeight={700}
                                      >
                                        {tr.description}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {isSent
                                          ? t("groups.transfer.sent_to_label", {
                                              name: tr.toUserName || "",
                                            })
                                          : t(
                                              "groups.transfer.received_from_label",
                                              {
                                                name: tr.fromUserName || "",
                                              }
                                            )}{" "}
                                        • {formatDate(tr.createdAt)} (
                                        {String(tr.month).padStart(2, "0")}/
                                        {tr.year})
                                      </Typography>
                                    </Box>
                                  </Stack>

                                  <Typography
                                    variant="subtitle1"
                                    fontWeight={800}
                                    color={
                                      isSent ? "error.main" : "success.main"
                                    }
                                  >
                                    {isSent ? "−" : "+"} {fCurrency(tr.amount)}
                                  </Typography>
                                </Stack>
                              </Card>
                            );
                          })}
                        </Stack>
                      )}
                    </Stack>
                  )}

                  {activeTab === 2 && (
                    <Stack spacing={2.5}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle1" fontWeight={700}>
                          {t("groups.tabs.members")} (
                          {activeGroup.members.length})
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<PersonAdd />}
                          onClick={() => setInviteOpen(true)}
                        >
                          {t("groups.members.invite_button")}
                        </Button>
                      </Stack>

                      <Stack spacing={1.25}>
                        {activeGroup.members.map((member) => {
                          const canRemove =
                            isOwner && member.userId !== activeGroup.ownerId;
                          const canViewShared =
                            member.status === "accepted" &&
                            member.userId !== currentUser?.id;
                          return (
                            <Card
                              key={member.id}
                              variant="outlined"
                              onClick={
                                canViewShared
                                  ? () =>
                                      navigate(
                                        `${paths.groups}/${activeGroup.id}/${member.userId}`
                                      )
                                  : undefined
                              }
                              sx={{
                                px: 2,
                                py: 1.5,
                                cursor: canViewShared ? "pointer" : "default",
                                "&:hover": canViewShared
                                  ? { bgcolor: "action.hover" }
                                  : undefined,
                              }}
                            >
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                spacing={1}
                              >
                                <Stack
                                  direction="row"
                                  spacing={1.5}
                                  alignItems="center"
                                >
                                  <Avatar sx={{ width: 36, height: 36 }}>
                                    {(member.name || "?")[0]?.toUpperCase()}
                                  </Avatar>
                                  <Box>
                                    <Stack
                                      direction="row"
                                      spacing={1}
                                      alignItems="center"
                                    >
                                      <Typography
                                        variant="subtitle2"
                                        fontWeight={700}
                                      >
                                        {member.name}
                                      </Typography>
                                      <Chip
                                        size="small"
                                        color={
                                          member.role === "owner"
                                            ? "primary"
                                            : "default"
                                        }
                                        label={t(`groups.roles.${member.role}`)}
                                      />
                                      {member.status === "pending" && (
                                        <Chip
                                          size="small"
                                          color="warning"
                                          variant="outlined"
                                          label={t("groups.status.pending")}
                                        />
                                      )}
                                    </Stack>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {member.email}
                                    </Typography>
                                  </Box>
                                </Stack>

                                {canRemove && (
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeMemberMutation.mutate({
                                        groupId: activeGroup.id,
                                        memberUserId: member.userId,
                                      });
                                    }}
                                    disabled={removeMemberMutation.isPending}
                                  >
                                    <DeleteOutline fontSize="small" />
                                  </IconButton>
                                )}
                              </Stack>
                            </Card>
                          );
                        })}
                      </Stack>
                    </Stack>
                  )}
                </Card>
              )}
            </Grid>
          </Grid>
        )}
      </Stack>

      <CreateEditGroupModal
        open={createGroupOpen}
        onClose={() => {
          setCreateGroupOpen(false);
          setEditingGroup(null);
        }}
        group={editingGroup}
        onCreated={(g) => handleSelectGroup(g.id)}
      />

      {activeGroup && (
        <>
          <InviteMemberModal
            open={inviteOpen}
            onClose={() => setInviteOpen(false)}
            groupId={activeGroup.id}
          />
          <GroupTransferModal
            open={transferOpen}
            onClose={() => setTransferOpen(false)}
            group={activeGroup}
          />
        </>
      )}
    </DashboardContent>
  );
}
