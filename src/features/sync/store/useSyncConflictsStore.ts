import { create } from "zustand";
import { SyncConflictDTO } from "../api/SyncService";

interface SyncConflictsState {
  conflicts: SyncConflictDTO[];
  isModalOpen: boolean;
  setConflicts: (conflicts: SyncConflictDTO[]) => void;
  upsertConflicts: (incoming: SyncConflictDTO[]) => void;
  removeConflict: (conflictId: string) => void;
  openModal: () => void;
  closeModal: () => void;
  reset: () => void;
}

export const useSyncConflictsStore = create<SyncConflictsState>((set) => ({
  conflicts: [],
  isModalOpen: false,
  setConflicts: (conflicts) =>
    set({
      conflicts,
      isModalOpen: conflicts.length > 0,
    }),
  upsertConflicts: (incoming) =>
    set((state) => {
      const map = new Map<string, SyncConflictDTO>();
      for (const c of state.conflicts) map.set(c.id, c);
      for (const c of incoming) {
        if (c.status === "OPEN") {
          map.set(c.id, c);
        } else {
          map.delete(c.id);
        }
      }
      const next = Array.from(map.values());
      return {
        conflicts: next,
        isModalOpen: next.length > 0 ? true : state.isModalOpen,
      };
    }),
  removeConflict: (conflictId) =>
    set((state) => {
      const next = state.conflicts.filter((c) => c.id !== conflictId);
      return {
        conflicts: next,
        isModalOpen: next.length > 0 ? state.isModalOpen : false,
      };
    }),
  openModal: () => set({ isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false }),
  reset: () => set({ conflicts: [], isModalOpen: false }),
}));
