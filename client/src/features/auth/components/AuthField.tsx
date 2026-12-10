import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type AuthFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  icon: LucideIcon;
  /** Message under the field; also marks the input invalid. */
  error?: string;
  /** Extra content under the input (the password strength meter). */
  hint?: ReactNode;
};

/**
 * One form row on the sign-in screen: a HUD label, a sunken input with a leading icon and the
 * field's error. Password fields get a show/hide toggle. Spread react-hook-form's `register()`
 * into it: the ref and handlers pass straight through to the input.
 */
export default function AuthField({
  label,
  icon: Icon,
  error,
  hint,
  type,
  className,
  ...inputProps
}: AuthFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor={id} className="block hud-label text-dim">
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-dim"
        />
        <Input
          id={id}
          type={isPassword && revealed ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          // An address, not prose: don't underline or "correct" it.
          spellCheck={type === "email" ? false : undefined}
          className={cn("h-12 pl-10 text-base md:text-base", isPassword && "pr-12")}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-control text-dim transition-colors duration-(--dur-fast) outline-none hover:text-fg focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            {revealed ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
          </button>
        )}
      </div>
      {hint}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
