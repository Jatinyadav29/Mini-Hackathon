import VerifyEmailBanner from "@/features/auth/components/VerifyEmailBanner";
import { useSession } from "@/features/auth/hooks/useSession";
import { cn } from "@/lib/utils";
import AnimatedOutlet from "./AnimatedOutlet";
import BottomTabs from "./BottomTabs";
import Footer from "./Footer";
import HudBar from "./HudBar";

interface AppShellProps {
  withFooter: boolean;
}

/**
 * Page chrome for a group of routes: the HUD bar on top, the route's page, an
 * optional footer and, for a signed-in player on a phone, the bottom tab bar.
 */
export default function AppShell({ withFooter }: AppShellProps) {
  const { user } = useSession();

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col bg-bg font-sans text-white antialiased",
        // Room for the fixed tab bar (56px + home indicator) so nothing ends under it.
        user && "pb-[calc(3.5rem+max(0.5rem,env(safe-area-inset-bottom)))] md:pb-0",
      )}
    >
      <HudBar />
      <VerifyEmailBanner />
      <main className="flex-1">
        <AnimatedOutlet />
      </main>
      {withFooter && <Footer />}
      {user && <BottomTabs />}
    </div>
  );
}
