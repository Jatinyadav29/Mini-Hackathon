import { RotateCcw, ShieldAlert, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/api";
import { errorTitle } from "@/lib/errorState";
import StatusView from "./StatusView";

interface ApiErrorViewProps {
  error: unknown;
  onRetry: () => void;
  size?: "page" | "inline";
}

/** The error state for a failed query: what went wrong and a retry. */
export default function ApiErrorView({ error, onRetry, size }: ApiErrorViewProps) {
  const apiError = getApiError(error);
  return (
    <StatusView
      tone="error"
      size={size}
      icon={apiError.code === "NETWORK_ERROR" ? WifiOff : ShieldAlert}
      title={errorTitle(apiError)}
      description={apiError.message}
      actions={
        <Button variant="outline" size={size === "inline" ? "sm" : "default"} onClick={onRetry}>
          <RotateCcw aria-hidden /> Try again
        </Button>
      }
    />
  );
}
