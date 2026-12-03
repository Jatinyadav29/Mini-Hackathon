import { Outlet } from "react-router";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface AppShellProps {
  withFooter: boolean;
}

/** Page chrome for a group of routes: navbar on top, the route's page, optional footer. */
export default function AppShell({ withFooter }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#000000] font-sans text-white antialiased">
      <div>
        <Navbar />
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
      {withFooter && <Footer />}
    </div>
  );
}
