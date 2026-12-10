import { api } from "@/lib/api";
import type { ApiSuccess, Squad, SquadCardTheme, SquadVisibility } from "@/types";

export const squadKeys = {
  all: ["squads"] as const,
  mine: ["squads", "mine"] as const,
  detail: (id: string) => ["squads", "detail", id] as const,
};

export interface SquadInput {
  name: string;
  formation: string;
  slots: { slotId: string; player: string }[];
  visibility?: SquadVisibility;
  cardTheme?: SquadCardTheme;
  /** A filled slot; `null` clears the captain (PATCH). */
  captainSlot?: string | null;
}

export async function fetchMySquads() {
  const { data } = await api.get<ApiSuccess<Squad[]>>("/squads/me");
  return data.data;
}

export async function fetchSquad(id: string) {
  const { data } = await api.get<ApiSuccess<Squad>>(`/squads/${encodeURIComponent(id)}`);
  return data.data;
}

export async function createSquad(input: SquadInput) {
  const { data } = await api.post<ApiSuccess<Squad>>("/squads", input);
  return data.data;
}

/** Saves the caller's (edited) copy of squad `sourceId`, linked to it. */
export async function remixSquad(sourceId: string, input: SquadInput) {
  const { data } = await api.post<ApiSuccess<Squad>>(
    `/squads/${encodeURIComponent(sourceId)}/remix`,
    input,
  );
  return data.data;
}

export async function updateSquad(id: string, changes: Partial<SquadInput>) {
  const { data } = await api.patch<ApiSuccess<Squad>>(`/squads/${encodeURIComponent(id)}`, changes);
  return data.data;
}

export async function deleteSquad(id: string) {
  await api.delete(`/squads/${encodeURIComponent(id)}`);
}
