import { api } from "src/api/client";
import {
  CreateGroupPayload,
  Group,
  GroupInvitation,
  GroupMember,
  GroupShare,
  GroupSharesResponse,
  GroupTransfer,
  SharedResourceType,
  ShareItemPayload,
  TransferGroupFundsPayload,
  UpdateGroupPayload,
} from "src/types/Groups";

export const listMyGroups = () => api.get<Group[]>("/groups");

export const getGroupById = (groupId: string) =>
  api.get<Group>(`/groups/${groupId}`);

export const listGroupInvitations = () =>
  api.get<GroupInvitation[]>("/groups/invitations");

export const respondGroupInvitation = (memberId: string, accept: boolean) =>
  api.post<void>(`/groups/invitations/${memberId}/respond`, { accept });

export const createGroup = (payload: CreateGroupPayload) =>
  api.post<Group>("/groups", payload);

export const updateGroup = ({ groupId, ...payload }: UpdateGroupPayload) =>
  api.put<Group>(`/groups/${groupId}`, payload);

export const deleteGroup = (groupId: string) =>
  api.delete<void>(`/groups/${groupId}`);

export const inviteGroupMember = (groupId: string, email: string) =>
  api.post<GroupMember>(`/groups/${groupId}/invite`, { email });

export const removeGroupMember = (groupId: string, memberUserId: string) =>
  api.delete<void>(`/groups/${groupId}/members/${memberUserId}`);

export const shareItemWithGroup = ({
  groupId,
  ...payload
}: ShareItemPayload) =>
  api.post<GroupShare[]>(`/groups/${groupId}/shares`, payload);

export const listGroupShares = (groupId: string, year: number, month: number) =>
  api.get<GroupSharesResponse>(`/groups/${groupId}/shares`, {
    params: { year, month },
  });

export const listResourceShares = (
  resourceType: SharedResourceType,
  resourceId: string
) =>
  api.get<GroupShare[]>("/groups/shares/by-resource", {
    params: { resourceType, resourceId },
  });

export const unshareGroupItem = (groupId: string, shareId: string) =>
  api.delete<void>(`/groups/${groupId}/shares/${shareId}`);

export const transferGroupFunds = ({
  groupId,
  ...payload
}: TransferGroupFundsPayload) =>
  api.post<GroupTransfer>(`/groups/${groupId}/transfers`, payload);

export const listGroupTransfers = (groupId: string) =>
  api.get<GroupTransfer[]>(`/groups/${groupId}/transfers`);
