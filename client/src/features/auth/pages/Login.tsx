import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router";
import { ArrowRightIcon, LockIcon, MailIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError } from "@/lib/api";
import { EMAIL_PATTERN } from "../authForm";
import AuthField from "../components/AuthField";
import FormAlert from "@/components/feedback/FormAlert";
import { useLogin } from "../hooks/useLogin";
import { useOAuthError } from "../hooks/useOAuthError";
import GoogleSignIn from "../components/GoogleSignIn";

interface LoginFormValues {
  email: string;
  password: string;
}

/** The Sign in form, inside `AuthLayout`. */
export default function Login() {
  const login = useLogin();
  const oauthError = useOAuthError();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({ mode: "onTouched" });
  const email = useWatch({ control, name: "email" }) ?? "";

  // Success needs no handling here: PublicRoute redirects once the session is set.
  const onSubmit = (data: LoginFormValues) => login.mutate(data);

  const apiError = login.error ? getApiError(login.error) : null;
  const authError =
    apiError?.code === "INVALID_CREDENTIALS"
      ? "Incorrect email or password. Please try again."
      : apiError?.message;
  // A failed Google sign-in comes back here; a password attempt replaces its message.
  const alert = authError ?? (login.isIdle ? oauthError : null);

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-busy={login.isPending}
        className="space-y-5"
      >
        <FormAlert message={alert} />
        <AuthField
          label="Email"
          icon={MailIcon}
          type="email"
          autoComplete="email"
          placeholder="manager@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: { value: EMAIL_PATTERN, message: "Enter a valid email address" },
          })}
        />
        <AuthField
          label="Password"
          icon={LockIcon}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password", { required: "Password is required" })}
        />
        <p className="-mt-2 text-right text-sm">
          {/* Carries what was typed, so the reset form starts filled in. */}
          <Link
            to="/forgot-password"
            state={{ email: email.trim() }}
            className="font-medium text-brand-bright outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            Forgot password?
          </Link>
        </p>
        <GameButton type="submit" size="lg" className="mt-2 w-full" disabled={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
          <ArrowRightIcon aria-hidden />
        </GameButton>
      </form>
      <GoogleSignIn />
    </>
  );
}
