import { Crown, Layers, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StartScreenProps {
  onStart: () => void;
  pending: boolean;
  error?: string | null;
}

const STEPS = [
  {
    icon: Crown,
    title: "Pick a captain",
    text: "Five stars rated 84+. Choose one to build around.",
  },
  {
    icon: Layers,
    title: "Open 10 packs",
    text: "Tap any slot for five candidates. Pick one, no rerolls.",
  },
  {
    icon: Trophy,
    title: "Save your XI",
    text: "Chase rating and chemistry, then share the squad.",
  },
];

/** No draft in progress: what draft mode is, and the one button to press. */
export default function StartScreen({ onStart, pending, error }: StartScreenProps) {
  return (
    <section className="mx-auto max-w-3xl space-y-8 py-10 text-center sm:py-16">
      <div className="space-y-3">
        <p className="font-num text-xs font-bold tracking-[0.3em] text-brand-bright uppercase">
          Draft mode
        </p>
        <h1 className="font-num text-4xl font-bold text-fg sm:text-5xl">
          Build from packs, not wishlists
        </h1>
        <p className="mx-auto max-w-xl text-dim">
          Every slot offers five players drawn on the server. Stars are rare, 90+ cards walk out.
        </p>
      </div>
      <ol className="grid gap-3 text-left sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="space-y-2 rounded-panel border border-line bg-surface p-4">
            <Icon className="size-5 text-brand-bright" aria-hidden />
            <p className="font-semibold text-fg">
              {i + 1}. {title}
            </p>
            <p className="text-sm text-dim">{text}</p>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      <Button variant="volt" size="lg" onClick={onStart} disabled={pending}>
        {pending ? "Starting…" : "Start draft"}
      </Button>
    </section>
  );
}
