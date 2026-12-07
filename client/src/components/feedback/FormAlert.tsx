import { ShieldAlertIcon } from "lucide-react";

interface FormAlertProps {
  message: string | null | undefined;
}

/**
 * A form-level error (wrong password, server down) as a HUD notification: a danger rail down the
 * left edge on a sunken strip. Announced when it appears. Renders nothing without a message.
 */
export default function FormAlert({ message }: FormAlertProps) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="relative flex items-start gap-2.5 overflow-hidden rounded-control bg-sunken py-3 pr-3.5 pl-4 text-sm text-fg shadow-e1"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-0.75 bg-danger" />
      <ShieldAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-danger" />
      <span>{message}</span>
    </div>
  );
}
