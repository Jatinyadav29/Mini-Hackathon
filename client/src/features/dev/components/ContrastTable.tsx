import { CONTRAST_PAIRS, CONTRAST_TEXT, SURFACES } from "../designTokens";
import { useTokenValues } from "../hooks/useTokenValues";
import ContrastCell from "./ContrastCell";

const SURFACE_NAMES = SURFACES.map((s) => s.name);

/** Measured contrast of every text colour on every surface, plus text-on-fill pairs. */
const ContrastTable = () => {
  const pairVars = CONTRAST_PAIRS.flatMap(([text, fill]) => [text, fill]);
  const values = useTokenValues([...CONTRAST_TEXT, ...SURFACE_NAMES, ...pairVars]);

  return (
    <div className="space-y-8">
      <div className="overflow-x-auto rounded-panel bg-surface p-2 ring-1 ring-line">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="p-2 text-caption font-semibold text-dim">Text \ surface</th>
              {SURFACE_NAMES.map((s) => (
                <th key={s} className="p-2 text-caption font-semibold text-dim">
                  --{s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTRAST_TEXT.map((t) => (
              <tr key={t}>
                <th className="p-2 text-small font-semibold whitespace-nowrap text-fg">--{t}</th>
                {SURFACE_NAMES.map((s) => (
                  <ContrastCell key={s} text={values[t]} fill={values[s]} textVar={t} fillVar={s} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-panel bg-surface p-2 ring-1 ring-line">
        <table className="w-full min-w-[480px] border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="p-2 text-caption font-semibold text-dim">Text on fill</th>
              <th className="p-2 text-caption font-semibold text-dim">Pair</th>
              <th className="p-2 text-caption font-semibold text-dim">Result</th>
            </tr>
          </thead>
          <tbody>
            {CONTRAST_PAIRS.map(([text, fill, label]) => (
              <tr key={label}>
                <th className="p-2 text-small font-semibold whitespace-nowrap text-fg">{label}</th>
                <td className="p-2 text-caption text-dim">
                  <code>
                    --{text} on --{fill}
                  </code>
                </td>
                <ContrastCell
                  text={values[text]}
                  fill={values[fill]}
                  textVar={text}
                  fillVar={fill}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContrastTable;
