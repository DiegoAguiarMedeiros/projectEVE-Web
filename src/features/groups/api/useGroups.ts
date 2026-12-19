import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import {
  CreateGroupPayload,
  SharedResourceType,
  ShareItemPayload,
  TransferGroupFundsPayload,
  UpdateGroupPayload,
} from "src/types/Groups";
import {
  createGroup,
  deleteGroup,
  inviteGroupMember,
  listGroupInvitations,
  listGroupShares,
  listGroupTransfers,
  listMyGroups,
  listResourceShares,
  removeGroupMember,
  respondGroupInvitation,
  shareItemWithGroup,
  transferGroupFunds,
  unshareGroupItem,
  updateGroup,
} from "./GroupsService";

function extractErrorKey(error: any, fallbackKey: string): string {
  const msg =
    error?.response?.data?.message ||
    error?.message ||
    fallbackKey;
  return typeof msg === "string" ? msg : fallbackKey;
}

export function useMyGroups() {
  return useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const res = await listMyGroups();
      return res.data;
    },
  });
}

export function useGroupInvitations() {
  return useQuery({
    queryKey: ["group-invitations"],
    queryFn: async () => {
      const res = await listGroupInvitations();
      return res.data;
    },
  });
}

export function useGroupShares(
  groupId: string | undefined,
  year: number,
  month: number
) {
  return useQuery({
    queryKey: ["group-shares", groupId, year, month],
    queryFn: async () => {
      const res = await listGroupShares(groupId!, year, month);
      return res.data;
    },
    enabled: Boolean(groupId),
  });
}

export function useResourceShares(
  resourceType: SharedResourceType | undefined,
  resourceId: string | undefined,
  enabled = true
) {
  return useQuery({
    queryKey: ["group-shares", "by-resource", resourceType, resourceId],
    queryFn: async () => {
      const res = await listResourceShares(resourceType!, resourceId!);
      return res.data;
    },
    enabled: Boolean(enabled && resourceType && resourceId),
  });
}

export function useGroupTransfers(groupId: string | undefined) {
  return useQuery({
    queryKey: ["group-transfers", groupId],
    queryFn: async () => {
      const res = await listGroupTransfers(groupId!);
      return res.data;
    },
    enabled: Boolean(groupId),
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: CreateGroupPayload) => {
      const res = await createGroup(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      enqueueSnackbar(t("groups.feedback.created"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useUpdateGroup() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: UpdateGroupPayload) => {
      const res = await updateGroup(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      enqueueSnackbar(t("groups.feedback.updated"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useDeleteGroup() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (groupId: string) => {
      await deleteGroup(groupId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["group-shares"] });
      queryClient.invalidateQueries({ queryKey: ["group-transfers"] });
      enqueueSnackbar(t("groups.feedback.deleted"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async ({
      groupId,
      email,
    }: {
      groupId: string;
      email: string;
    }) => {
      const res = await inviteGroupMember(groupId, email);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      enqueueSnackbar(t("groups.feedback.invited"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useRespondInvitation() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async ({
      memberId,
      accept,
    }: {
      memberId: string;
      accept: boolean;
    }) => {
      await respondGroupInvitation(memberId, accept);
      return accept;
    },
    onSuccess: (accepted) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["group-invitations"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      enqueueSnackbar(
        t(
          accepted
            ? "groups.feedback.invitation_accepted"
            : "groups.feedback.invitation_rejected"
        ),
        { variant: "success" }
      );
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useRemoveMember() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async ({
      groupId,
      memberUserId,
    }: {
      groupId: string;
      memberUserId: string;
    }) => {
      await removeGroupMember(groupId, memberUserId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["group-shares"] });
      enqueueSnackbar(t("groups.feedback.member_removed"), {
        variant: "success",
      });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useShareItem() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: ShareItemPayload) => {
      const res = await shareItemWithGroup(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-shares"] });
      enqueueSnackbar(t("groups.feedback.shared"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useUnshareItem() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async ({
      groupId,
      shareId,
    }: {
      groupId: string;
      shareId: string;
    }) => {
      await unshareGroupItem(groupId, shareId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-shares"] });
      enqueueSnackbar(t("groups.feedback.unshared"), { variant: "success" });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}

export function useTransferGroupFunds() {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: TransferGroupFundsPayload) => {
      const res = await transferGroupFunds(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["envelopes"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-current-envelopes"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-month-overview"] });
      queryClient.invalidateQueries({ queryKey: ["graph-analytics-envelopes-by-year"] });
      enqueueSnackbar(t("groups.feedback.transfer_sent"), {
        variant: "success",
      });
    },
    onError: (err) => {
      enqueueSnackbar(t(extractErrorKey(err, "errors.unexpected")), {
        variant: "error",
      });
    },
  });
}
