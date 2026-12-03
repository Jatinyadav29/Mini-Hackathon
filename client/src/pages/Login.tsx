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
    <div className="relative min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white flex items-center justify-center p-4 sm:p-6 overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/11400.jpg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#000000]/10 via-[#000000]/40 to-[#000000]/80" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-[#ebebeb00] border border-white/40 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl my-6">
        <div className="relative h-44 sm:h-42 justify-center overflow-hidden  flex items-end p-6">
          <div className="relative text-center z-10 space-y-1">
            <span className="text-md font-['Kodchasan'] font-bold text-blue-100 uppercase tracking-widest  py-1 rounded-full ">
              Welcome Back
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight pt-1">
              Manager Login
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {authError ? (
                <span className="text-red-400 font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Incorrect email or password. Please try again.
                </span>
              ) : (
                "Enter your registered account credentials to start drafting."
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-['Kodchasan'] font-semibold text-zinc-300 block">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 pointer-events-none" />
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
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/80 border border-white/40 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-600 transition"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-red-400 font-medium pl-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-['Kodchasan'] font-semibold text-zinc-300 block">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 pointer-events-none" />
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
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/80 border border-white/40 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-600 transition"
                />
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-400 font-medium pl-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl transition active:scale-95 cursor-pointer flex items-center justify-center gap-2 mt-4 shadow-lg shadow-blue-600/30"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-white/50 text-xs text-zinc-400 flex items-center justify-center gap-2">
            <span>Don't have an account?</span>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="font-['Kodchasan'] font-bold text-blue-500 hover:underline cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
