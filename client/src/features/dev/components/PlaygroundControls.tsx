import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import {
  ALL_SIZES,
  ALL_VARIANTS,
  type PlaygroundState,
  type ReducedMotionMode,
  type Stage,
} from "../playgroundParams";
import { SAMPLE_PLAYERS, SAMPLE_WITH_ART } from "../samplePlayers";
import ControlGroup from "./ControlGroup";
import ToggleChip from "./ToggleChip";

type Props = {
  state: PlaygroundState;
  update: (patch: Partial<PlaygroundState>) => void;
  toggleVariant: (v: PlaygroundState["variants"][number]) => void;
  toggleSize: (s: PlaygroundState["sizes"][number]) => void;
};

const PLAYERS = [SAMPLE_WITH_ART, ...SAMPLE_PLAYERS];
const RM: [ReducedMotionMode, string][] = [
  ["system", "Follow OS"],
  ["on", "On"],
  ["off", "Off"],
];
const STAGES: [Stage, string][] = [
  ["bg", "Page"],
  ["surface", "Panel"],
  ["pitch", "Pitch"],
];

/** The /dev/cards control panel. Every change lands in the URL. */
const PlaygroundControls = ({ state, update, toggleVariant, toggleSize }: Props) => (
  <div className="space-y-3 rounded-panel bg-surface p-4 ring-1 ring-line">
    <ControlGroup label="Variants">
      <ToggleChip
        pressed={state.variants.length === ALL_VARIANTS.length}
        onToggle={() => update({ variants: ALL_VARIANTS })}
      >
        All
      </ToggleChip>
      {ALL_VARIANTS.map((v) => (
        <ToggleChip key={v} pressed={state.variants.includes(v)} onToggle={() => toggleVariant(v)}>
          {CARD_VARIANTS[v].label}
        </ToggleChip>
      ))}
    </ControlGroup>

    <ControlGroup label="Sizes">
      {ALL_SIZES.map((s) => (
        <ToggleChip key={s} pressed={state.sizes.includes(s)} onToggle={() => toggleSize(s)}>
          {s}
        </ToggleChip>
      ))}
    </ControlGroup>

    <ControlGroup label="Player">
      <select
        aria-label="Player"
        value={state.player}
        onChange={(e) => update({ player: e.target.value })}
        className="rounded-control bg-surface-2 px-3 py-1.5 text-small text-fg ring-1 ring-line focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {PLAYERS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} · {p.rating} {p.positions[0]}
            {p.imageUrl ? " · with art" : ""}
          </option>
        ))}
      </select>
    </ControlGroup>

    <ControlGroup label="State">
      <ToggleChip pressed={state.tilt} onToggle={() => update({ tilt: !state.tilt })}>
        Tilt
      </ToggleChip>
      <ToggleChip pressed={state.faceDown} onToggle={() => update({ faceDown: !state.faceDown })}>
        Face down
      </ToggleChip>
      <ToggleChip pressed={state.selected} onToggle={() => update({ selected: !state.selected })}>
        Selected
      </ToggleChip>
    </ControlGroup>

    <ControlGroup label="Reduced motion">
      {RM.map(([mode, label]) => (
        <ToggleChip
          key={mode}
          pressed={state.reducedMotion === mode}
          onToggle={() => update({ reducedMotion: mode })}
        >
          {label}
        </ToggleChip>
      ))}
    </ControlGroup>

    <ControlGroup label="Background">
      {STAGES.map(([stage, label]) => (
        <ToggleChip key={stage} pressed={state.stage === stage} onToggle={() => update({ stage })}>
          {label}
        </ToggleChip>
      ))}
    </ControlGroup>
  </div>
);

export default PlaygroundControls;
