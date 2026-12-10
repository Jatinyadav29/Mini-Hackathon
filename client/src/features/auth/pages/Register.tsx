import { useForm, useWatch } from "react-hook-form";
import { ArrowRightIcon, CheckCircle2Icon, LockIcon, MailIcon, UserIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError, getFieldErrors } from "@/lib/api";
import { EMAIL_PATTERN, NAME_MAX, PASSWORD_MIN } from "../authForm";
import GoogleSignIn from "../components/GoogleSignIn";
import AuthField from "../components/AuthField";
import FormAlert from "@/components/feedback/FormAlert";
import PasswordMeter from "../components/PasswordMeter";
import { useRegister } from "../hooks/useRegister";

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const FIELDS = ["name", "email", "password"] as const;
const isField = (key: string): key is (typeof FIELDS)[number] =>
  (FIELDS as readonly string[]).includes(key);

/** The Create account form, inside `AuthLayout`. */
export default function Register() {
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterFormValues>({ mode: "onTouched" });
  const password = useWatch({ control, name: "password" }) ?? "";

  // Success needs no handling here: PublicRoute redirects once the session is set.
  const onSubmit = ({ name, email, password }: RegisterFormValues) =>
    registerUser.mutate(
      { name, email, password },
      {
        onError: (error) => {
          const apiError = getApiError(error);
          if (apiError.code === "EMAIL_TAKEN") {
            setError("email", { message: apiError.message });
          }
          for (const [field, message] of Object.entries(getFieldErrors(apiError))) {
            if (isField(field)) setError(field, { message });
          }
        },
      },
    );

  // Shown above the form unless it was attached to a field.
  const apiError = registerUser.error ? getApiError(registerUser.error) : null;
  const formError =
    apiError &&
    apiError.code !== "EMAIL_TAKEN" &&
    Object.keys(getFieldErrors(apiError)).length === 0
      ? apiError.message
      : null;

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-busy={registerUser.isPending}
        className="space-y-5"
      >
        <FormAlert message={formError} />
        <AuthField
          label="Manager name"
          icon={UserIcon}
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register("name", {
            required: "Name is required",
            minLength: { value: 3, message: "Enter your full name" },
            maxLength: { value: NAME_MAX, message: `Use at most ${NAME_MAX} characters` },
          })}
        />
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
          autoComplete="new-password"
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
          disabled={registerUser.isPending}
        >
          {registerUser.isPending ? "Creating account…" : "Create account"}
          <ArrowRightIcon aria-hidden />
        </GameButton>
      </form>
      <GoogleSignIn />
    </>
  );
}
