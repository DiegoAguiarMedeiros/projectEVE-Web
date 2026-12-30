import { api } from "src/api/client";
import { generateUuid } from "src/utils/uuid";
import {
  CreateGroupPayload,
  Group,
  GroupInvitation,
  GroupMember,
  GroupSplitTransaction,
  GroupTransfer,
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

export const createGroup = (payload: CreateGroupPayload & { id?: string }) =>
  api.post<Group>("/groups", { ...payload, id: payload.id ?? generateUuid() });

export const updateGroup = ({ groupId, ...payload }: UpdateGroupPayload) =>
  api.put<Group>(`/groups/${groupId}`, payload);

export const deleteGroup = (groupId: string) =>
  api.delete<void>(`/groups/${groupId}`);

export const inviteGroupMember = (groupId: string, email: string) =>
  api.post<GroupMember>(`/groups/${groupId}/invite`, { email });

export const removeGroupMember = (groupId: string, memberUserId: string) =>
  api.delete<void>(`/groups/${groupId}/members/${memberUserId}`);

export const listGroupSplits = (groupId: string) =>
  api.get<GroupSplitTransaction[]>(`/groups/${groupId}/splits`);

export const transferGroupFunds = ({
  groupId,
  ...payload
}: TransferGroupFundsPayload & { id?: string }) =>
  api.post<GroupTransfer>(`/groups/${groupId}/transfers`, {
    ...payload,
    id: payload.id ?? generateUuid(),
  });

export const listGroupTransfers = (groupId: string) =>
  api.get<GroupTransfer[]>(`/groups/${groupId}/transfers`);
