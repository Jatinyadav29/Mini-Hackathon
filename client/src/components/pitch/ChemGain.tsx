import { cn } from "@/lib/utils";

const gainClass = (gain: number) =>
  gain >= 3 ? "text-chem-3" : gain >= 1 ? "text-chem-2" : gain === 0 ? "text-dim" : "text-danger";

/** "+2 chem": how much squad chemistry a candidate would add in a slot (`chemistryGain`). */
export default function ChemGain({ gain, className }: { gain: number; className?: string }) {
  return (
    <span className={cn(gainClass(gain), className)}>
      {gain > 0 ? "+" : ""}
      {gain} chem
    </span>
  );
}
