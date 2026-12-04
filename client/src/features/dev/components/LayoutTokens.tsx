import { BREAKPOINTS, Z_INDEX } from "../designTokens";
import { useTokenValues } from "../hooks/useTokenValues";

/** Spacing rhythm, breakpoints and the z-index scale. */
const LayoutTokens = () => {
  const values = useTokenValues([...Z_INDEX.map((z) => `z-${z}`), "space-gutter", "space-section"]);
  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div>
        <h3 className="mb-3 text-title text-fg">Spacing</h3>
        <ul className="space-y-2 text-small">
          <li className="rounded-control bg-surface px-3 py-2 ring-1 ring-line">
            <code className="text-fg">4px grid</code>
            <span className="block text-caption text-dim">Tailwind scale (p-1 = 4px)</span>
          </li>
          {(["space-gutter", "space-section"] as const).map((s) => (
            <li key={s} className="rounded-control bg-surface px-3 py-2 ring-1 ring-line">
              <code className="text-fg">--{s}</code>
              <span className="block text-caption text-dim">{values[s]}</span>
            </li>
          ))}
          <li className="rounded-control bg-surface px-3 py-2 ring-1 ring-line">
            <code className="text-fg">max-w-page</code>
            <span className="block text-caption text-dim">80rem / 1280px</span>
          </li>
        </ul>
      </div>
      <div>
        <h3 className="mb-3 text-title text-fg">Breakpoints</h3>
        <ul className="space-y-2 text-small">
          {BREAKPOINTS.map(([name, size]) => (
            <li
              key={name}
              className="flex justify-between rounded-control bg-surface px-3 py-2 ring-1 ring-line"
            >
              <code className="text-fg">{name}:</code>
              <span className="text-dim">{size}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-3 text-title text-fg">Z-index</h3>
        <ul className="space-y-2 text-small">
          {Z_INDEX.map((z) => (
            <li
              key={z}
              className="flex justify-between rounded-control bg-surface px-3 py-2 ring-1 ring-line"
            >
              <code className="text-fg">z-(--z-{z})</code>
              <span className="text-dim nums-tabular">{values[`z-${z}`]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default LayoutTokens;
