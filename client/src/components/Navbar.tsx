import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { logoutUser } from "../Redux/Features/authSlice";
import { clearAllSquadData } from "../Redux/Features/draftSlice";
import { LogOut, AlertTriangle, X, Menu } from "lucide-react";

export default function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.currentUser);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const handleConfirmLogout = () => {
    dispatch(clearAllSquadData());
    dispatch(logoutUser());
    setShowLogoutModal(false);
    setMobileMenuOpen(false);
    navigate("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-zinc-900/80 bg-[#000000]/80 px-4 py-4 font-['Outfit'] backdrop-blur-md transition-all sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/draft");
            }}
            className="group flex cursor-pointer items-center gap-2.5"
          >
            <img src="/Logo.png" alt="Logo" className="h-8 w-8" />
            <span className="font-['Outfit'] text-lg font-bold tracking-tight text-white">
              Squad Draft
            </span>
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            <NavLink
              to="/draft"
              className={({ isActive }) =>
                `text-md relative py-1 font-medium transition-all ${
                  isActive
                    ? "font-semibold text-white after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-blue-500 after:content-['']"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              Draft Pitch
            </NavLink>

            <NavLink
              to="/collection"
              className={({ isActive }) =>
                `text-md relative py-1 font-medium transition-all ${
                  isActive
                    ? "font-semibold text-white after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-blue-500 after:content-['']"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              Collection
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-md relative py-1 font-medium transition-all ${
                  isActive
                    ? "font-semibold text-white after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-blue-500 after:content-['']"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              About
            </NavLink>
          </nav>

          <div className="hidden items-center gap-6 md:flex">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
              <span className="text-xs font-medium tracking-wide text-zinc-300">
                {currentUser?.name || currentUser?.username}
              </span>
            </div>

            <button
              onClick={() => setShowLogoutModal(true)}
              className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-red-400 active:scale-95"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="cursor-pointer p-1 text-zinc-300 transition hover:text-white"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mt-2 space-y-4 border-t border-white/5 pt-4 pb-2 md:hidden">
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span className="text-md font-semibold text-zinc-200">
                  {currentUser?.name || currentUser?.username}
                </span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                className="text-md flex items-center gap-1 font-medium text-red-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <NavLink
                to="/draft"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `text-md font-medium transition ${
                    isActive ? "font-semibold text-blue-500" : "text-zinc-400 hover:text-white"
                  }`
                }
              >
                Draft Pitch
              </NavLink>

              <NavLink
                to="/collection"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `text-md font-medium transition ${
                    isActive ? "font-semibold text-blue-500" : "text-zinc-400 hover:text-white"
                  }`
                }
              >
                Collection Vault
              </NavLink>

              <NavLink
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `text-md font-medium transition ${
                    isActive ? "font-semibold text-blue-500" : "text-zinc-400 hover:text-white"
                  }`
                }
              >
                About The Project
              </NavLink>
            </div>
          </div>
        )}
      </header>

      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 font-['Outfit'] shadow-2xl">
            <button
              onClick={() => setShowLogoutModal(false)}
              className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-white">Clear Squad Data & Logout?</h3>
              <p className="text-md leading-relaxed font-normal text-zinc-400">
                Logging out will{" "}
                <strong className="font-semibold text-red-400">permanently delete</strong> all
                active pitch selections and saved squad collections.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="text-md flex-1 cursor-pointer px-4 py-2.5 font-medium text-zinc-400 transition hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="text-md flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 font-bold text-white shadow-lg shadow-red-950/40 transition hover:bg-red-500"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Yes, Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
