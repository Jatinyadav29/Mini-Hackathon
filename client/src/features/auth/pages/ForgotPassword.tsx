import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, MailCheckIcon, MailIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import StatusView from "@/components/feedback/StatusView";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError } from "@/lib/api";
import { EMAIL_PATTERN } from "../authForm";
import AuthField from "../components/AuthField";
import { useForgotPassword } from "../hooks/useForgotPassword";

interface ForgotFormValues {
  email: string;
}

/** `/forgot-password`: asks for the email, then says a link is on its way (whether or not it is). */
export default function ForgotPassword() {
  const forgot = useForgotPassword();
  // Sign in passes along what was typed there.
  const typed = (useLocation().state as { email?: unknown } | null)?.email;
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotFormValues>({
    mode: "onTouched",
    defaultValues: { email: typeof typed === "string" ? typed : "" },
  });

  const onSubmit = ({ email }: ForgotFormValues) => forgot.mutate(email.trim());

  if (forgot.isSuccess) {
    return (
      <div className="space-y-5">
        <StatusView
          tone="empty"
          icon={MailCheckIcon}
          size="inline"
          className="py-4"
          title="Check your inbox"
          description={
            <>
              If an account uses <span className="text-fg">{getValues("email").trim()}</span>, a
              reset link is on its way. It works for 1 hour. Not there? Check spam.
            </>
          }
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <GameButton asChild size="md" variant="secondary" className="flex-1">
            <Link to="/login">
              <ArrowLeftIcon aria-hidden /> Sign in
            </Link>
          </GameButton>
          <GameButton
            size="md"
            variant="secondary"
            className="flex-1"
            onClick={() => forgot.reset()}
          >
            Use another email
          </GameButton>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={forgot.isPending}
      className="space-y-5"
    >
      <FormAlert message={forgot.error ? getApiError(forgot.error).message : null} />
      <AuthField
        label="Email"
        icon={MailIcon}
        type="email"
        autoComplete="username"
        required
        placeholder="manager@example.com"
        error={errors.email?.message}
        {...register("email", {
          required: "Email is required",
          pattern: { value: EMAIL_PATTERN, message: "Enter a valid email address" },
        })}
      />
      <GameButton type="submit" size="lg" className="mt-2 w-full" disabled={forgot.isPending}>
        {forgot.isPending ? "Sending…" : "Send reset link"}
        <ArrowRightIcon aria-hidden />
      </GameButton>
      <p className="text-center text-sm text-dim">
        Remembered it?{" "}
        <Link to="/login" className="font-medium text-brand-bright hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
