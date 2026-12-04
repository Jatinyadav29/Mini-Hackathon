import { DURATIONS, EASINGS } from "../designTokens";
import { useTokenValues } from "../hooks/useTokenValues";
import { spring } from "@/lib/motion";

/**
 * Easing demos: hover a track and the puck slides with that curve
 * (transform only). Reduced motion: the puck doesn't move.
 */
const MotionTokens = () => {
  const values = useTokenValues(DURATIONS.map((d) => `dur-${d}`));
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h3 className="mb-3 text-title text-fg">Easings (hover a track)</h3>
        <div className="space-y-3">
          {EASINGS.map((e) => (
            <div
              key={e}
              className="group flex h-11 items-center gap-3 overflow-hidden rounded-control bg-surface px-1.5 ring-1 ring-line"
            >
              <div
                className="flex-1 transition-transform duration-(--dur-slower) group-hover:translate-x-[calc(100%-2rem)] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                style={{ transitionTimingFunction: `var(--ease-${e})` }}
              >
                <span className="block size-8 rounded-[8px] bg-brand shadow-glow" />
              </div>
              <code className="w-24 shrink-0 text-right text-caption text-dim">ease-{e}</code>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <h3 className="mb-3 text-title text-fg">Durations</h3>
          <ul className="grid grid-cols-2 gap-2 text-small">
            {DURATIONS.map((d) => (
              <li
                key={d}
                className="flex justify-between rounded-control bg-surface px-3 py-2 ring-1 ring-line"
              >
                <code className="text-fg">--dur-{d}</code>
                <span className="text-dim nums-tabular">{values[`dur-${d}`]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-title text-fg">Springs (lib/motion.ts)</h3>
          <ul className="grid grid-cols-2 gap-2 text-small">
            {Object.entries(spring).map(([name, s]) => (
              <li
                key={name}
                className="flex justify-between rounded-control bg-surface px-3 py-2 ring-1 ring-line"
              >
                <code className="text-fg">{name}</code>
                <span className="text-dim nums-tabular">
                  {s.stiffness} / {s.damping}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MotionTokens;
