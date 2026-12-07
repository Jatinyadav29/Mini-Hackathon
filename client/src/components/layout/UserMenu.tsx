import { useRef, useState } from "react";
import { Link } from "react-router";
import { CoinsIcon, LayersIcon, LogOutIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from "@/types/user";
import LogoutDialog from "./LogoutDialog";

const coinFormat = new Intl.NumberFormat("en-US");

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")
  ).toUpperCase();
}

/** The HUD bar's right side: coin readout and the avatar menu (squads, sign out). */
export default function UserMenu({ user }: { user: User }) {
  const [logoutOpen, setLogoutOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <span
        className="flex items-center gap-1.5 font-display text-lg leading-none font-bold text-rank-gold nums-tabular"
        title="Coins"
      >
        <CoinsIcon className="size-4" aria-hidden />
        <span className="sr-only">Coins: </span>
        {coinFormat.format(user.coins)}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          aria-label={`Account menu for ${user.name}`}
          className="grid size-9 cursor-pointer place-items-center overflow-hidden rounded-control bg-surface-3 font-display font-bold text-fg ring-1 ring-hud-edge transition-[filter] duration-(--dur-fast) outline-none hover:brightness-125 focus-visible:ring-2 focus-visible:ring-ring/60 aria-expanded:ring-hud-edge-strong"
        >
          {user.avatar ? (
            <img src={user.avatar} alt="" className="size-full object-cover" />
          ) : (
            <span aria-hidden>{initials(user.name) || "?"}</span>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-56 font-ui">
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="truncate text-small font-semibold text-fg">{user.name}</span>
            <span className="truncate text-caption font-normal text-dim">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/collection">
              <LayersIcon aria-hidden />
              My squads
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setLogoutOpen(true)}>
            <LogOutIcon aria-hidden />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} returnFocusRef={triggerRef} />
    </div>
  );
}
