import { api } from "@/lib/api";
import type { ApiSuccess, Draft, Squad, SquadVisibility } from "@/types";

export const draftKeys = {
  current: ["drafts", "current"] as const,
};

const path = (id: string, action: string) => `/drafts/${encodeURIComponent(id)}/${action}`;

/** The draft in progress, or null. */
export async function fetchCurrentDraft() {
  const { data } = await api.get<ApiSuccess<Draft | null>>("/drafts/current");
  return data.data;
}

/** Starts a new draft (abandoning any in progress) with its captain pack. */
export async function startDraft() {
  const { data } = await api.post<ApiSuccess<Draft>>("/drafts");
  return data.data;
}

export async function chooseCaptain(input: {
  id: string;
  playerId: string;
  formation: string;
  slotId: string;
}) {
  const { id, ...body } = input;
  const { data } = await api.post<ApiSuccess<Draft>>(path(id, "captain"), body);
  return data.data;
}

/** Draws (or, if already open, returns) the pack for one slot. */
export async function openSlot({ id, slotId }: { id: string; slotId: string }) {
  const { data } = await api.post<ApiSuccess<Draft>>(path(id, "open"), { slotId });
  return data.data;
}

export async function pickPlayer(input: { id: string; slotId: string; playerId: string }) {
  const { id, ...body } = input;
  const { data } = await api.post<ApiSuccess<Draft>>(path(id, "pick"), body);
  return data.data;
}

/** Saves the full draft as a squad (mode "draft"). */
export async function finishDraft(input: {
  id: string;
  name: string;
  visibility: SquadVisibility;
}) {
  const { id, ...body } = input;
  const { data } = await api.post<ApiSuccess<Squad>>(path(id, "finish"), body);
  return data.data;
}
