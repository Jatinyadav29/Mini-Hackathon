import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { setCurrentUser } from "../Redux/Features/authSlice";
import { Mail, Lock, ArrowRight, ShieldAlert } from "lucide-react";

interface LoginFormValues {
  email: string;
  password: string;
}

export default function Login() {
  const [authError, setAuthError] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const users = useAppSelector((state) => state.auth.users);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ mode: "onChange" });

  const onSubmit = (data: LoginFormValues) => {
    const match = users.find(
      (user) => user.email === data.email && user.password === data.password,
    );
    if (match) {
      dispatch(setCurrentUser(match));
      setAuthError(false);
      navigate("/draft");
    } else {
      setAuthError(true);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#000000] p-4 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:p-6">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/11400.jpg"
          alt="Background"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#000000]/10 via-[#000000]/40 to-[#000000]/80" />
      </div>

      <div className="relative z-10 my-6 w-full max-w-md overflow-hidden rounded-3xl border border-white/40 bg-[#ebebeb00] shadow-2xl backdrop-blur-xl">
        <div className="relative flex h-44 items-end justify-center overflow-hidden p-6 sm:h-42">
          <div className="relative z-10 space-y-1 text-center">
            <span className="text-md rounded-full py-1 font-['Kodchasan'] font-bold tracking-widest text-blue-100 uppercase">
              Welcome Back
            </span>
            <h1 className="pt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Manager Login
            </h1>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="space-y-1.5">
            <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {authError ? (
                <span className="flex items-center gap-1.5 font-semibold text-red-400">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  Incorrect email or password. Please try again.
                </span>
              ) : (
                "Enter your registered account credentials to start drafting."
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-3 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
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
                  className="w-full rounded-2xl border border-white/40 bg-black/80 py-3 pr-4 pl-11 text-xs text-white transition focus:border-blue-600 focus:outline-none sm:text-sm"
                />
              </div>
              {errors.password && (
                <p className="pl-1 text-[11px] font-medium text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3.5 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 sm:text-sm"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 border-t border-white/50 pt-4 text-xs text-zinc-400">
            <span>Don't have an account?</span>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="cursor-pointer font-['Kodchasan'] font-bold text-blue-500 hover:underline"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
