import { useState } from "react";
import { Coins, PlayIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { StatReadout } from "@/components/ui/StatReadout";
import { playCue } from "@/features/sound/engine";
import HeroFan from "@/features/marketing/components/HeroFan";
import PitchMarkings from "@/features/marketing/components/PitchMarkings";
import { cn } from "@/lib/utils";
import { BUDGET_TIERS, type BudgetCap } from "../budget";

interface BudgetStartProps {
  onStart: (cap: BudgetCap) => void;
}

const FACTS = [
  { label: "Players", value: "11" },
  { label: "Cheapest", value: "~50" },
  { label: "Stars", value: "190" },
];

const FACE_UP = [false, false, false];

/**
 * Budget build before a tier is chosen: the three caps as a radio group (Standard preselected)
 * and the volt start key, beside the menu's card fan and three price facts.
 */
export default function BudgetStart({ onStart }: BudgetStartProps) {
  const [cap, setCap] = useState<BudgetCap>(900);

  return (
    <section className="grid items-center gap-8 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:py-10">
      <HudPanel feature tone="gold" pad="lg">
        <p className="hud-label text-brand-bright">Budget build</p>
        <h1 className="mt-3 display-game text-5xl leading-[0.9] text-fg sm:text-6xl">
          Eleven players,
          <br />
          <span className="text-rank-gold">one wallet</span>
        </h1>
        <p className="mt-4 max-w-md text-dim">
          Every player has a price. Pick a budget, then build the best XI it can buy.
        </p>

        <fieldset className="mt-6">
          <legend className="mb-2 hud-label text-dim">Budget</legend>
          <div className="grid gap-2">
            {BUDGET_TIERS.map((tier) => {
              const checked = tier.cap === cap;
              return (
                <label
                  key={tier.cap}
                  className={cn(
                    "relative isolate flex cursor-pointer items-center gap-3.5 px-4 py-3 outline-none has-focus-visible:ring-3 has-focus-visible:ring-ring/60",
                    checked ? "text-fg" : "text-dim hover:text-fg",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 -z-10 [--cut:10px] chamfer",
                      checked
                        ? "bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_0_0_1px_var(--rank-gold)]"
                        : "bg-sunken shadow-[inset_0_0_0_1px_var(--line)]",
                    )}
                  />
                  <input
                    type="radio"
                    name="budget-tier"
                    value={tier.cap}
                    checked={checked}
                    onChange={() => {
                      setCap(tier.cap);
                      playCue("tick");
                    }}
                    className="sr-only"
                  />
                  <Coins
                    aria-hidden
                    className={cn("size-5 shrink-0", checked ? "text-rank-gold" : "text-faint")}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block display-game text-xl leading-tight">{tier.name}</span>
                    <span className="block text-sm text-dim">{tier.line}</span>
                  </span>
                  <span className="font-display text-2xl leading-none font-bold text-rank-gold nums-tabular">
                    {tier.cap.toLocaleString()}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <GameButton size="xl" onClick={() => onStart(cap)} className="mt-7 w-full sm:w-auto">
          <PlayIcon aria-hidden />
          Start building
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
              unit={fact.label === "Players" ? undefined : "coins"}
              size="sm"
              tone={fact.label === "Stars" ? "gold" : "fg"}
              className="[&>p]:justify-center"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
