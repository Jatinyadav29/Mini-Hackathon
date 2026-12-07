import { PlayIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { StatReadout } from "@/components/ui/StatReadout";
import HeroFan from "@/features/marketing/components/HeroFan";
import PitchMarkings from "@/features/marketing/components/PitchMarkings";

interface StartScreenProps {
  onStart: () => void;
  pending: boolean;
  error?: string | null;
}

const STEPS = [
  { title: "Pick a captain", text: "Five stars rated 84+. Choose one to build around." },
  { title: "Open 10 packs", text: "Tap any slot for five candidates. Pick one, no rerolls." },
  { title: "Save your XI", text: "Chase rating and chemistry, then share the squad." },
];

const FACTS = [
  { label: "Packs", value: 11 },
  { label: "Cards a pack", value: 5 },
  { label: "Walkout", value: "90+" },
];

const FACE_UP = [false, false, false];

/**
 * No draft in progress: the mode's start screen. A feature panel (title, the three steps, the
 * volt start key) beside the menu's card fan on pitch markings and three facts. Below lg the
 * panel comes first and the art follows, smaller.
 */
export default function StartScreen({ onStart, pending, error }: StartScreenProps) {
  return (
    <section className="grid items-center gap-8 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:py-10">
      <HudPanel feature tone="volt" pad="lg">
        <p className="hud-label text-brand-bright">Draft mode</p>
        <h1 className="mt-3 display-game text-5xl leading-[0.9] text-fg sm:text-6xl">
          Build from packs,
          <br />
          <span className="text-volt">not wishlists</span>
        </h1>
        <p className="mt-4 max-w-md text-dim">
          Every slot offers five players drawn on the server. Stars are rare, 90+ cards walk out.
        </p>

        <ol className="mt-6 space-y-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center bg-surface-3 font-display text-lg leading-none font-bold text-fg italic shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:6px] chamfer"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="display-game text-lg leading-tight text-fg">{step.title}</p>
                <p className="mt-0.5 text-sm text-dim">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {error && (
          <div className="mt-6">
            <FormAlert message={error} />
          </div>
        )}

        <GameButton
          size="xl"
          onClick={onStart}
          disabled={pending}
          className="mt-7 w-full sm:w-auto"
        >
          <PlayIcon aria-hidden />
          {pending ? "Starting…" : "Start draft"}
        </GameButton>
      </HudPanel>

      <div className="relative">
        <PitchMarkings className="pointer-events-none absolute inset-x-0 top-[12%] h-[70%] w-full" />
        <HeroFan
          faceDown={FACE_UP}
          className="relative mx-auto w-full max-w-[18rem] drop-shadow-[0_0_28px_rgb(247_201_72/0.22)] sm:max-w-[24rem] lg:max-w-[30rem]"
        />
        <div className="relative mx-auto mt-4 grid max-w-md grid-cols-3 gap-4 text-center">
          {FACTS.map((fact) => (
            <StatReadout
              key={fact.label}
              label={fact.label}
              value={fact.value}
              size="sm"
              tone={fact.label === "Walkout" ? "gold" : "fg"}
              className="[&>p]:justify-center"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
