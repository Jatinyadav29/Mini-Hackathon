import { useRef } from "react";
import { useSession } from "@/features/auth/hooks/useSession";
import CardShowcase from "../components/CardShowcase";
import FinalCta from "../components/FinalCta";
import MenuHub from "../components/MenuHub";
import { useScrollReveal } from "../hooks/useScrollReveal";

/**
 * `/`: the main menu. Everyone lands on the menu hub (MenuHub). Signed-out visitors also get the
 * card showcase and a closing call to sign up below it; a signed-in player gets the hub only,
 * as a game screen. Lazy-loaded with GSAP.
 */
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { user, isPending } = useSession();
  useScrollReveal(rootRef);

  return (
    <div ref={rootRef} className="bg-stage font-ui text-fg">
      <MenuHub user={user ?? null} sessionPending={isPending} />
      {user === null && (
        <>
          <CardShowcase />
          <FinalCta />
        </>
      )}
    </div>
  );
}
