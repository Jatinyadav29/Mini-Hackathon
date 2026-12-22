import RoomActions from "./RoomActions";
import PlayerCard from "@/components/cards/PlayerCard";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { useSession } from "@/features/auth/hooks/useSession";
import TurnClock from "./TurnClock";
import { useLiveRoom } from "./useLiveRoom";

export default function LiveDraft() {
  const { user } = useSession();
  const id = user!.id;
  const { room, send, notice, connected } = useLiveRoom(id);
  const mine = room?.members.find((m) => m.id === id);
  const active = room?.members.find((m) => m.id === room.active);
  const host = room?.members[0]?.id === id;
  const finished = room?.phase === "finished";
  const lobby = room?.phase === "lobby";
  return (
    <div className="min-h-screen bg-stage font-ui text-fg">
      <div className="mx-auto max-w-page space-y-6 px-(--space-gutter) pt-8 pb-28">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="hud-label text-brand-bright">Multiplayer · 4-3-3</p>
            <h1 className="display-game text-5xl">Snake draft</h1>
          </div>
          {room && (
            <p className="hud-label">
              Room{" "}
              <strong className="text-2xl tracking-widest text-volt select-all">{room.code}</strong>
            </p>
          )}
        </header>
        {!connected && <p role="status">Connecting to live draft…</p>}
        {notice && <p role="alert">{notice}</p>}
        {!room && connected && (
          <HudPanel feature tone="volt" pad="lg" className="mx-auto max-w-xl">
            <h2 className="display-game text-3xl">Draft with friends</h2>
            <p className="my-5 text-dim">
              Invite 2–4 managers including yourself. Pick from a shared pack for each position. The
              order reverses every round. After 30 seconds the highest-rated remaining card goes to
              the manager on the clock.
            </p>
            <GameButton onClick={() => send({ type: "create" })}>Create room</GameButton>
            <form
              className="mt-8 space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                const code = String(new FormData(event.currentTarget).get("code"))
                  .trim()
                  .toUpperCase();
                send({ type: "join", code });
              }}
            >
              <label htmlFor="code" className="hud-label">
                Have a room code?
              </label>
              <div className="flex flex-wrap gap-3">
                <input
                  id="code"
                  name="code"
                  className="min-w-0 flex-1 bg-sunken px-4 py-3 tracking-widest uppercase"
                  placeholder="8 characters"
                  required
                  maxLength={8}
                  pattern="[a-fA-F0-9]{8}"
                />
                <GameButton type="submit" variant="secondary">
                  Join room
                </GameButton>
              </div>
            </form>
          </HudPanel>
        )}
        {room && (
          <>
            <HudPanel feature tone="volt" pad="lg">
              {lobby && (
                <p className="mb-4">
                  Share the room code with friends.{" "}
                  {host ? "Start when everyone is here." : "Waiting for the host to start."}
                </p>
              )}
              {room.phase === "starting" && <p role="status">Dealing packs…</p>}
              {active && (
                <>
                  <p className="hud-label">
                    Round {Math.floor(room.turn / room.members.length) + 1} / 11 · {room.position}
                  </p>
                  <div className="my-4 flex justify-between gap-4 display-game text-3xl">
                    <h2 aria-live="polite" className="break-all">
                      {active === mine ? "Your pick" : active.name + " is picking"}
                    </h2>
                    <TurnClock key={room.turn} deadline={room.deadline} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {room.cards.map((player) => (
                      <button
                        className="@container flex flex-col items-center gap-2 enabled:cursor-pointer enabled:hover:text-volt"
                        key={player.id}
                        disabled={!connected || active !== mine}
                        onClick={() =>
                          send({
                            type: "pick",
                            turn: room.turn,
                            code: room.code,
                            player: player.id,
                          })
                        }
                      >
                        <PlayerCard player={player} size="sm" fluid interactive={false} />
                        <span className="text-sm">
                          {active === mine ? "Pick " : ""}
                          {player.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {finished && <h2 className="mb-4 display-game text-3xl">Draft complete</h2>}
              {(lobby || finished) && mine && (
                <RoomActions
                  key={id + room.code}
                  room={room}
                  mine={mine}
                  connected={connected}
                  send={send}
                />
              )}
            </HudPanel>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {room.members.map((member, index) => (
                <HudPanel
                  key={member.id}
                  tone={active === member ? "volt" : "brand"}
                  title={index === 0 ? "Host" : "Seat " + (index + 1)}
                  meta={member.online ? "Online" : "Offline"}
                >
                  <h3 className="mb-3 truncate display-game text-xl">
                    {member.name}
                    {member === mine ? " (you)" : ""}
                  </h3>
                  <ol className="space-y-2 text-sm">
                    {member.picks.map(({ slotId, player, automatic }) => (
                      <li key={slotId} className="flex gap-2">
                        <span className="w-8 shrink-0 text-dim uppercase">{slotId}</span>
                        <span className="truncate">{player.name}</span>
                        {automatic && <span className="text-dim">Auto</span>}
                        <strong className="ml-auto text-volt">{player.rating}</strong>
                      </li>
                    ))}
                  </ol>
                </HudPanel>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
