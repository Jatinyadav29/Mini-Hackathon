import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAppDispatch } from "@/app/hooks";
import { registerUser } from "../Redux/Features/authSlice";
import { User, Mail, Lock, CheckCircle2, ArrowRight } from "lucide-react";
import type { User as AppUser } from "@/types";

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Lives outside the component so the React Compiler lint doesn't read
// `Date.now()` as an impure call during render (it only runs on submit).
const createUser = ({ name, email, password }: RegisterFormValues): AppUser => ({
  id: Date.now().toString(),
  name,
  email,
  password,
});

export default function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormValues>({ mode: "onChange" });

  const onSubmit = (data: RegisterFormValues) => {
    dispatch(registerUser(createUser(data)));
    navigate("/draft");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#000000] p-4 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:p-6">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/19432.jpeg"
          alt="Background"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#000000]/10 via-[#000000]/40 to-[#000000]/80" />
      </div>

      <div className="relative z-10 my-6 w-full max-w-md overflow-hidden rounded-3xl border border-white/40 bg-[#ebebeb00] shadow-2xl backdrop-blur-xl">
        <div className="relative flex h-42 items-end justify-center overflow-hidden p-6 sm:h-42">
          <div className="relative z-10 space-y-1 text-center">
            <span className="text-md rounded-full py-1 font-['Kodchasan'] font-bold tracking-widest text-blue-100 uppercase">
              New Setup
            </span>
            <h1 className="pt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Create Account
            </h1>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Enter your details to start drafting custom line-ups.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <div className="space-y-1">
              <label className="block font-['Kodchasan'] text-xs font-semibold text-zinc-300">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-500" />
                <input
                  {...register("name", {
                    required: "Name is required",
                    minLength: { value: 3, message: "Enter full name" },
                  })}
                  type="text"
                  placeholder="Manager Name"
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-2.5 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
                />
              </div>
              {errors.name && (
                <p className="pl-1 text-[11px] font-medium text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block font-['Kodchasan'] text-xs font-semibold text-zinc-300">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-500" />
                <input
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  type="email"
                  placeholder="manager@example.com"
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-2.5 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
                />
              </div>
              {errors.email && (
                <p className="pl-1 text-[11px] font-medium text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block font-['Kodchasan'] text-xs font-semibold text-zinc-300">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-500" />
                <input
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-2.5 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
                />
              </div>
              {errors.password && (
                <p className="pl-1 text-[11px] font-medium text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block font-['Kodchasan'] text-xs font-semibold text-zinc-300">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <CheckCircle2 className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-500" />
                <input
                  {...register("confirmPassword", {
                    required: "Please confirm password",
                    validate: (value) =>
                      value === getValues("password") || "Passwords do not match",
                  })}
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-2.5 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
                />
              </div>
              {errors.confirmPassword && (
                <p className="pl-1 text-[11px] font-medium text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3.5 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 sm:text-sm"
            >
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 border-t border-white/50 pt-4 text-xs text-zinc-400">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="cursor-pointer font-['Kodchasan'] font-bold text-blue-500 hover:underline"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
