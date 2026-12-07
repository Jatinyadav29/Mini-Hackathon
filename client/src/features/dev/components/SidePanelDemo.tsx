import { HudPanel } from "@/components/ui/HudPanel";
import { Meter } from "@/components/ui/Meter";
import { StatReadout } from "@/components/ui/StatReadout";

/**
 * Side panel pattern (Squad builder v2): the squad stats HUD that sits beside
 * the pitch on lg+ and above it on mobile. Demo only.
 */
const SidePanelDemo = () => (
  <HudPanel title="Squad" meta="4-3-3" tone="volt" className="w-full">
    <div className="grid grid-cols-2 gap-4">
      <StatReadout label="OVR" value="86" delta={1} />
      <StatReadout label="Chemistry" value="31" unit="/ 33" tone="volt" />
    </div>
    <div className="mt-5 space-y-4 border-t border-line pt-5">
      <Meter label="Chemistry" value={31} max={33} tone="chem" segments={11} size="sm" />
      <Meter label="Complete" value={9} max={11} tone="volt" segments={11} size="sm" />
      <Meter label="Attack" value={88} max={99} valueText="88" tone="brand" size="sm" />
    </div>
  </HudPanel>
);

export default SidePanelDemo;
