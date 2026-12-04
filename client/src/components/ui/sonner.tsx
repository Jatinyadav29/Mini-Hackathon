import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";

/**
 * App toaster. Dark only, so the theme is fixed (shadcn's version reads it
 * from next-themes, which we don't use). Mount once near the root.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-success" />,
        info: <InfoIcon className="size-4 text-brand-bright" />,
        warning: <TriangleAlertIcon className="size-4 text-warning" />,
        error: <OctagonXIcon className="size-4 text-danger" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--surface-2)",
          "--normal-text": "var(--fg)",
          "--normal-border": "var(--line-strong)",
          "--border-radius": "var(--radius-panel)",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-ui shadow-e3",
          description: "text-dim!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
