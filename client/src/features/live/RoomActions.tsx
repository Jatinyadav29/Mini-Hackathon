import { Link } from "react-router";
import { GameButton } from "@/components/ui/GameButton";
import { useCreateSquad } from "@/features/squads/hooks/useCreateSquad";
import { getApiError } from "@/lib/api";
import type { Snapshot, Command } from "./useLiveRoom";

interface Props {
  room: Snapshot;
  mine: Snapshot["members"][number];
  connected: boolean;
  send: (command: Command) => void;
}

export default function RoomActions({ room, mine, connected, send }: Props) {
  const save = useCreateSquad();
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        {room.phase === "lobby" && room.members[0] === mine && (
          <GameButton
            disabled={!connected || room.members.length < 2 || room.members.some((m) => !m.online)}
            onClick={() => send({ type: "start" })}
          >
            Start draft
          </GameButton>
        )}
        {room.phase === "finished" &&
          (save.data ? (
            <Link className="text-volt underline" to={"/squad/" + save.data.id}>
              View saved squad
            </Link>
          ) : (
            <GameButton
              disabled={!connected || save.isPending}
              onClick={() =>
                save.mutate({
                  formation: "4-3-3",
                  name: "Live XI " + room.code,
                  slots: mine.picks.map((p) => ({ slotId: p.slotId, player: p.player.id })),
                })
              }
            >
              Save my XI
            </GameButton>
          ))}
        <GameButton
          variant="secondary"
          disabled={!connected || save.isPending}
          onClick={() => send({ type: "leave" })}
        >
          Leave room
        </GameButton>
      </div>
      {save.error && <p role="alert">{getApiError(save.error).message}</p>}
    </>
  );
}
