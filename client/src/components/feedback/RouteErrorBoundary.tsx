import { Component, type ErrorInfo, type ReactNode } from "react";
import { Bug, CloudDownload, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isChunkLoadError } from "@/lib/errorState";
import StatusView from "./StatusView";

interface RouteErrorBoundaryProps {
  children: ReactNode;
}

interface RouteErrorBoundaryState {
  error: unknown;
}

/**
 * Catches a page that throws while rendering, or a lazy page whose chunk fails to load,
 * so the navbar stays up and the visitor gets a way out. AppShell keys it by path:
 * navigating elsewhere gives the next page a fresh boundary.
 */
export default class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    // Sentry hooks in here later (Phase 4).
    console.error("Page crashed", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (error === null) return this.props.children;

    const reload = () => window.location.reload();
    if (isChunkLoadError(error)) {
      return (
        <StatusView
          tone="error"
          icon={CloudDownload}
          title="This page didn't load"
          description="The app may have been updated, or the connection dropped. Reloading fetches the latest version."
          actions={
            <Button variant="volt" onClick={reload}>
              <RotateCw aria-hidden /> Reload
            </Button>
          }
        />
      );
    }
    return (
      <StatusView
        tone="error"
        icon={Bug}
        title="This page hit a snag"
        description="Something broke while showing it. Reload to try again, or head back home."
        actions={
          <>
            <Button variant="volt" onClick={reload}>
              <RotateCw aria-hidden /> Reload
            </Button>
            <Button variant="outline" asChild>
              <a href="/">Go home</a>
            </Button>
          </>
        }
      />
    );
  }
}
