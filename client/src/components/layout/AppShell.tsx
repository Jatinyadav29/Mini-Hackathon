import AnimatedOutlet from "./AnimatedOutlet";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface AppShellProps {
  withFooter: boolean;
}

/** Page chrome for a group of routes: navbar on top, the route's page, optional footer. */
export default function AppShell({ withFooter }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg font-sans text-white antialiased">
      <div>
        <Navbar />
        <main className="flex-1">
          <AnimatedOutlet />
        </main>
      </div>
      {withFooter && <Footer />}
    </div>
  );
}
