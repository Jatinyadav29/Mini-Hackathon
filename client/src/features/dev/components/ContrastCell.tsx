import { contrastRatio, parseColor, wcagLevel, type WcagLevel } from "@/lib/contrast";
import { cn } from "@/lib/utils";

const LEVEL_STYLE: Record<WcagLevel, string> = {
  AAA: "text-success",
  AA: "text-success",
  "AA large": "text-warning",
  fail: "text-danger",
};

type ContrastCellProps = { text: string; fill: string; textVar: string; fillVar: string };

/** Sample text on a fill with its measured WCAG ratio. */
const ContrastCell = ({ text, fill, textVar, fillVar }: ContrastCellProps) => {
  const fg = parseColor(text);
  const bg = parseColor(fill);
  const ratio = fg && bg ? contrastRatio(fg, bg) : null;
  const level = ratio === null ? null : wcagLevel(ratio);

  return (
    <td className="p-1">
      <div
        className="flex items-center justify-between gap-2 rounded-control px-2.5 py-2 ring-1 ring-line"
        style={{ backgroundColor: `var(--${fillVar})` }}
      >
        <span className="text-small font-semibold" style={{ color: `var(--${textVar})` }}>
          Aa 88
        </span>
        <span className="rounded-chip bg-bg/80 px-1.5 py-0.5 text-caption nums-tabular">
          <span className="text-fg">{ratio === null ? "?" : ratio.toFixed(2)}</span>{" "}
          <span className={cn("font-semibold", level && LEVEL_STYLE[level])}>{level ?? "n/a"}</span>
        </span>
      </div>
    </td>
  );
};

export default ContrastCell;
