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
      <header className="bg-[#000000]/80 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 py-4 font-['Outfit'] transition-all border-b-2 border-zinc-900/80">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/draft");
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img src="/Logo.png" alt="Logo" className="w-8 h-8" />
            <span className="font-['Outfit'] font-bold text-lg text-white tracking-tight">
              Squad Draft
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <NavLink
              to="/draft"
              className={({ isActive }) =>
                `text-md font-medium transition-all relative py-1 ${
                  isActive
                    ? "text-white font-semibold after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-10 after:h-1 after:bg-blue-500 after:rounded-full"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              Draft Pitch
            </NavLink>

            <NavLink
              to="/collection"
              className={({ isActive }) =>
                `text-md font-medium transition-all relative py-1 ${
                  isActive
                    ? "text-white font-semibold after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-10 after:h-1 after:bg-blue-500 after:rounded-full"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              Collection
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-md font-medium transition-all relative py-1 ${
                  isActive
                    ? "text-white font-semibold after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-10 after:h-1 after:bg-blue-500 after:rounded-full"
                    : "text-zinc-400 hover:text-zinc-200"
                }`
              }
            >
              About
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-xs text-zinc-300 font-medium tracking-wide">
                {currentUser?.name || currentUser?.username}
              </span>
            </div>

            <button
              onClick={() => setShowLogoutModal(true)}
              className="text-zinc-400 hover:text-red-400 transition cursor-pointer text-xs font-medium flex items-center gap-1.5 active:scale-95"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="text-zinc-300 hover:text-white p-1 transition cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-2 mt-2 space-y-4 border-t border-white/5">
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-md text-zinc-200 font-semibold">
                  {currentUser?.name || currentUser?.username}
                </span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                className="text-md text-red-400 font-medium flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <NavLink
                to="/draft"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `text-md font-medium transition ${
                    isActive
                      ? "text-blue-500 font-semibold"
                      : "text-zinc-400 hover:text-white"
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
                    isActive
                      ? "text-blue-500 font-semibold"
                      : "text-zinc-400 hover:text-white"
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
                    isActive
                      ? "text-blue-500 font-semibold"
                      : "text-zinc-400 hover:text-white"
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
        <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5 relative font-['Outfit']">
            <button
              onClick={() => setShowLogoutModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-white">
                Clear Squad Data & Logout?
              </h3>
              <p className="text-md text-zinc-400 leading-relaxed font-normal">
                Logging out will{" "}
                <strong className="text-red-400 font-semibold">
                  permanently delete
                </strong>{" "}
                all active pitch selections and saved squad collections.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 px-4 text-zinc-400 hover:text-white font-medium text-md transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-md rounded-xl transition cursor-pointer shadow-lg shadow-red-950/40 flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Yes, Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
