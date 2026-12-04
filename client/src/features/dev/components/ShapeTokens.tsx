import { RADII, SHADOWS } from "../designTokens";
import { useTokenValues } from "../hooks/useTokenValues";

/** Radii and shadows/glows. */
const ShapeTokens = () => {
  const values = useTokenValues(RADII.map((r) => `radius-${r}`));
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h3 className="mb-3 text-title text-fg">Radii</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {RADII.map((r) => (
            <figure key={r} className="space-y-2">
              <div
                className="h-20 border border-line-strong bg-surface-2"
                style={{ borderRadius: `var(--radius-${r})` }}
              />
              <figcaption className="text-caption text-dim">
                <code className="text-fg">rounded-{r}</code> · {values[`radius-${r}`]}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-title text-fg">Shadows and glows</h3>
        <div className="grid grid-cols-2 gap-5 rounded-panel bg-bg p-5 sm:grid-cols-3">
          {SHADOWS.map((s) => (
            <figure key={s} className="space-y-2">
              <div
                className="h-16 rounded-panel bg-surface-2"
                style={{ boxShadow: `var(--shadow-${s})` }}
              />
              <figcaption className="text-caption text-dim">
                <code className="text-fg">shadow-{s}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShapeTokens;
