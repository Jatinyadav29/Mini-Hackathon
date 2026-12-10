import { HudPanel } from "@/components/ui/HudPanel";
import type { Match } from "@/types";
import { tickerLines } from "../match";
import TickerLineItem from "./TickerLineItem";

/** The match's goals and bookings with half time and full time, oldest first. */
export default function KeyEvents({ match }: { match: Match }) {
  const lines = tickerLines(match).filter(
    (line) =>
      line.kind === "goal" ||
      line.kind === "yellow" ||
      line.kind === "half" ||
      line.kind === "full",
  );
  return (
    <HudPanel title="Key moments" titleAs="h2" tone="volt">
      <ol className="grid gap-1.5" aria-label="Key moments">
        {lines.map((line) => (
          <li key={line.key}>
            <TickerLineItem line={line} match={match} />
          </li>
        ))}
      </ol>
    </HudPanel>
  );
}
