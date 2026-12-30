import { api } from "src/api/client";

export type SyncEntityType =
  | "envelopes"
  | "credit-cards"
  | "incomes"
  | "fixed-expenses"
  | "goals"
  | "debts"
  | "processed-incomes"
  | "transactions"
  | "transaction-entries";

export type SyncAction = "CREATE" | "UPDATE" | "PATCH_STATUS" | "DELETE";

export type ConflictKind =
  | "FIELD_COLLISION"
  | "MODIFY_DELETE"
  | "DELETE_MODIFY"
  | "DOMAIN_RULE";

export type ConflictResolution = "KEEP_LOCAL" | "KEEP_REMOTE" | "CUSTOM_MERGE";

export interface SyncConflictDTO {
  id: string;
  userId: string;
  opId: string;
  entityType: SyncEntityType;
  entityId: string;
  action: SyncAction;
  conflictKind: ConflictKind;
  baseVersion: number | null;
  remoteVersion: number | null;
  baseSnapshot: Record<string, any> | null;
  localSnapshot: Record<string, any> | null;
  remoteSnapshot: Record<string, any> | null;
  autoMergedSnapshot: Record<string, any> | null;
  conflictingFields: string[];
  errorCode: string | null;
  status: "OPEN" | "RESOLVED";
  resolution: ConflictResolution | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface ResolveConflictPayload {
  resolution: ConflictResolution;
  customPayload?: Record<string, any> | null;
}

export const getOpenConflicts = () =>
  api.get<{ conflicts: SyncConflictDTO[] }>("/sync/conflicts");

export const resolveConflict = (id: string, payload: ResolveConflictPayload) =>
  api.post<{ conflict: SyncConflictDTO; updatedSnapshot?: Record<string, any> | null }>(
    `/sync/conflicts/${id}/resolve`,
    payload
  );
