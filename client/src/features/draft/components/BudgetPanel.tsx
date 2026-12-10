import { Meter } from "@/components/ui/Meter";
import { HudPanel } from "@/components/ui/HudPanel";
import { StatReadout } from "@/components/ui/StatReadout";
import ToggleGroup from "@/features/players/components/ToggleGroup";
import { BUDGET_TIERS, budgetTier, budgetTone, fitsTier, perOpenSlot } from "../budget";

interface BudgetPanelProps {
  cap: number;
  cost: number;
  /** Empty slots left, for the per-slot hint. */
  open: number;
  onCapChange: (cap: number) => void;
  className?: string;
}

const coins = (value: number) => value.toLocaleString();

/**
 * The Budget build's coin HUD: spent against the cap as a meter (volt, gold past 85%), coins left
 * and what that leaves per open slot, and a tier rail. Tiers the picks no longer fit are disabled.
 */
export default function BudgetPanel({ cap, cost, open, onCapChange, className }: BudgetPanelProps) {
  const left = cap - cost;
  const perSlot = perOpenSlot(left, open);
  const tier = budgetTier(cap);

  return (
    <HudPanel
      title="Budget"
      titleAs="h2"
      tone="gold"
      meta={tier?.name}
      aria-label="Budget"
      className={className}
    >
      <Meter
        label="Spent"
        value={cost}
        max={cap}
        tone={budgetTone(cost, cap)}
        valueText={
          <>
            {coins(cost)}
            <span className="text-dim"> / {coins(cap)}</span>
          </>
        }
        ariaValueText={`${coins(cost)} of ${coins(cap)} coins`}
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatReadout
          label="Left"
          value={<span data-testid="budget-left">{coins(left)}</span>}
          unit="coins"
          tone="gold"
          size="sm"
        />
        <StatReadout
          label="Per open slot"
          value={perSlot === null ? "--" : coins(perSlot)}
          unit={perSlot === null ? undefined : "avg"}
          size="sm"
        />
      </div>
      <div className="mt-4 border-t border-line pt-4">
        <p className="mb-2 hud-label text-dim">Tier</p>
        <ToggleGroup
          label="Budget tier"
          value={cap}
          onChange={onCapChange}
          options={BUDGET_TIERS.map((t) => {
            const fits = fitsTier(cost, t.cap);
            return {
              value: t.cap,
              label: `${t.name} ${coins(t.cap)}`,
              disabled: !fits,
              title: fits ? undefined : "Your players cost more than this",
            };
          })}
        />
      </div>
    </HudPanel>
  );
}
