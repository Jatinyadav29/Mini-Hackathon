import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import AppShell from "@/components/layout/AppShell";
import NotFound from "@/components/NotFound";
import PageFallback from "@/components/feedback/PageFallback";
import About from "@/features/marketing/pages/About";
import AuthLayout from "@/features/auth/components/AuthLayout";
import Login from "@/features/auth/pages/Login";
import Register from "@/features/auth/pages/Register";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";
import ResetPassword from "@/features/auth/pages/ResetPassword";
import VerifyEmail from "@/features/auth/pages/VerifyEmail";
import Draft from "@/features/draft/pages/Draft";
import Community from "@/features/community/pages/Community";
import Leaderboard from "@/features/community/pages/Leaderboard";
import Collection from "@/features/squads/pages/Collection";
import SquadViewer from "@/features/squads/pages/SquadViewer";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import ShareLinkRedirect from "./ShareLinkRedirect";

// Dev-only sheets. In a production build import.meta.env.DEV is the
// literal `false`, so these branches and their lazy chunks are dropped entirely.
const DesignSheet = import.meta.env.DEV
  ? lazy(() => import("@/features/dev/pages/DesignSheet"))
  : null;
const CardPlayground = import.meta.env.DEV
  ? lazy(() => import("@/features/dev/pages/CardPlayground"))
  : null;

// Draft mode and the landing pull in GSAP; load it with the page.
const DraftPlay = lazy(() => import("@/features/drafts/pages/DraftPlay"));
const Home = lazy(() => import("@/features/marketing/pages/Home"));
const MatchSetup = lazy(() => import("@/features/match/pages/MatchSetup"));
const MatchReport = lazy(() => import("@/features/match/pages/MatchReport"));

/** The route table. Which shell a route sits under decides whether it gets the footer. */
const AppRoutes = () => {
  return (
    <Routes>
      {DesignSheet && (
        <Route
          path="/dev/design"
          element={
            <Suspense fallback={null}>
              <DesignSheet />
            </Suspense>
          }
        />
      )}
      {CardPlayground && (
        <Route
          path="/dev/cards"
          element={
            <Suspense fallback={null}>
              <CardPlayground />
            </Suspense>
          }
        />
      )}

      <Route element={<AppShell withFooter />}>
        <Route
          path="/"
          element={
            <Suspense fallback={<div className="min-h-screen bg-bg" />}>
              <Home />
            </Suspense>
          }
        />
        {/* Public: share links must open signed out. The API decides who may see a squad. */}
        <Route path="/squad/:squadId" element={<SquadViewer />} />
        {/* Share links: the API's preview pages; these only run if a link reaches the SPA. */}
        <Route path="/s/:id" element={<ShareLinkRedirect to="squad" />} />
        <Route path="/m/:id" element={<ShareLinkRedirect to="match" />} />
        {/* Public too: browsing the feed needs no account; liking and commenting do. */}
        <Route path="/community" element={<Community />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        {/* Public: match reports are share links too. The API decides who may see one. */}
        <Route
          path="/match/:matchId"
          element={
            <Suspense fallback={<PageFallback />}>
              <MatchReport />
            </Suspense>
          }
        />
        {/* Linked from the footer, which signed-out visitors see too. */}
        <Route path="/about" element={<About />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/draft" element={<Draft />} />
          {/* Same screen, its own builder state (`state.budget`); key keeps the two apart. */}
          <Route path="/draft/budget" element={<Draft key="budget" mode="budget" />} />
          <Route
            path="/draft/play"
            element={
              <Suspense fallback={<PageFallback />}>
                <DraftPlay />
              </Suspense>
            }
          />
          <Route path="/collection" element={<Collection />} />
          <Route
            path="/match"
            element={
              <Suspense fallback={<PageFallback />}>
                <MatchSetup />
              </Suspense>
            }
          />
        </Route>
      </Route>

      <Route element={<AppShell withFooter={false} />}>
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Route>
        {/* Email links: open signed in or out (another device, another account). */}
        <Route element={<AuthLayout />}>
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
