import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { ArrowRightIcon, CheckCircle2Icon, LinkIcon, LockIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import StatusView from "@/components/feedback/StatusView";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError, getFieldErrors } from "@/lib/api";
import { PASSWORD_MIN } from "../authForm";
import AuthField from "../components/AuthField";
import PasswordMeter from "../components/PasswordMeter";
import { useLinkToken } from "../hooks/useLinkToken";
import { useResetPassword } from "../hooks/useResetPassword";

interface ResetFormValues {
  password: string;
  confirmPassword: string;
}

/** A dead link: missing, expired or already used. */
function BadLink({ title }: { title: string }) {
  return (
    <div className="space-y-5">
      <StatusView
        tone="error"
        icon={LinkIcon}
        size="inline"
        className="py-4"
        title={title}
        description="Reset links work once, for 1 hour. Ask for a new one."
      />
      <GameButton asChild size="lg" className="w-full">
        <Link to="/forgot-password">
          Send a new link <ArrowRightIcon aria-hidden />
        </Link>
      </GameButton>
    </div>
  );
}

/** `/reset-password?token=`: choose a new password, then straight into the app, signed in. */
export default function ResetPassword() {
  const token = useLinkToken();
  const navigate = useNavigate();
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    control,
    formState: { errors },
  } = useForm<ResetFormValues>({ mode: "onTouched" });
  const password = useWatch({ control, name: "password" }) ?? "";

  if (!token) return <BadLink title="This link is incomplete" />;

  const apiError = resetPassword.error ? getApiError(resetPassword.error) : null;
  if (apiError?.code === "EMAIL_TOKEN_INVALID") {
    return <BadLink title="This link has expired" />;
  }
  const fieldErrors = apiError ? getFieldErrors(apiError) : {};
  const formError = apiError && !fieldErrors.password ? apiError.message : null;

  const onSubmit = (data: ResetFormValues) =>
    resetPassword.mutate(
      { token, password: data.password },
      {
        onSuccess: () => navigate("/draft", { replace: true }),
        onError: (error) => {
          const message = getFieldErrors(getApiError(error)).password;
          if (message) setError("password", { message });
        },
      },
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={resetPassword.isPending}
      className="space-y-5"
    >
      <FormAlert message={formError} />
      <AuthField
        label="New password"
        icon={LockIcon}
        type="password"
        autoComplete="new-password"
        required
        placeholder={`At least ${PASSWORD_MIN} characters`}
        error={errors.password?.message}
        hint={<PasswordMeter password={password} />}
        {...register("password", {
          required: "Password is required",
          minLength: {
            value: PASSWORD_MIN,
            message: `Password must be at least ${PASSWORD_MIN} characters`,
          },
        })}
      />
      <AuthField
        label="Confirm password"
        icon={CheckCircle2Icon}
        type="password"
        autoComplete="new-password"
        required
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", {
          required: "Please confirm password",
          validate: (value) => value === getValues("password") || "Passwords do not match",
        })}
      />
      <GameButton
        type="submit"
        size="lg"
        className="mt-2 w-full"
        disabled={resetPassword.isPending}
      >
        {resetPassword.isPending ? "Saving…" : "Save and sign in"}
        <ArrowRightIcon aria-hidden />
      </GameButton>
    </form>
  );
}
