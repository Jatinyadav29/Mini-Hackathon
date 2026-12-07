import { Badge } from "@/components/ui/badge";
import { HudPanel } from "@/components/ui/HudPanel";
import { STACK_GROUPS } from "../about";

/** "Under the hood": the stack as chips, one row per group. */
export default function StackPanel() {
  return (
    <HudPanel title="Under the hood" titleAs="h2" className="h-full">
      <dl className="space-y-4">
        {STACK_GROUPS.map((group) => (
          <div key={group.title} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
            <dt className="hud-label text-dim">{group.title}</dt>
            <dd className="mt-2.5">
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <Badge variant="outline">{item}</Badge>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </HudPanel>
  );
}
