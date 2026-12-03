import { ModeToggle } from "./mode-toggle";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import { ChevronDown, LogOutIcon, UserRound } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { meService, signOutService } from "@/services/auth.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const css = `
@keyframes sisdur-header-in {
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes sisdur-header-line {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
.sisdur-header-in   { animation: sisdur-header-in 450ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-header-line { transform-origin: left center; animation: sisdur-header-line 900ms 200ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .sisdur-header-in, .sisdur-header-line { animation: none !important; }
}
`;

const avatarGradient =
  "bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 font-semibold text-white";

export default function AppHeader() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: meService,
  });

  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 h-16 w-full border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="flex h-full items-center justify-between">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-emerald-100 dark:bg-emerald-950" />
          <div className="flex items-center">
            <div className="mr-2 h-9 w-9 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-emerald-100 dark:bg-emerald-950" />
          </div>
        </div>
      </header>
    );
  }

  const user = data?.data;

  const initial = user?.pass_name
    ? user.pass_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const handleSignOut = async () => {
    try {
      await signOutService();

      queryClient.clear();
    } catch (error: any) {
      toast.error("Logout gagal", {
        description: error?.message || "Terjadi kesalahan saat logout",
      });
    } finally {
      queryClient.removeQueries({
        queryKey: ["me"],
      });

      navigate({
        to: "/auth/sign-in",
      });
    }
  };

  return (
    <header className="sisdur-header-in sticky top-0 z-50 h-16 w-full border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90">
      <style>{css}</style>

      <div
        aria-hidden="true"
        className="sisdur-header-line pointer-events-none absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-emerald-600 via-green-400 to-transparent"
      />

      <div className="flex h-full items-center justify-between">
        {/* Left */}
        <div className="flex items-center">
          <SidebarTrigger className="h-9 w-9 rounded-xl text-slate-600 transition-all duration-200 hover:scale-105 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 motion-reduce:transition-none motion-reduce:hover:transform-none dark:text-slate-400 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400" />
        </div>

        {/* Right */}
        <div className="flex items-center">
          {/* Theme */}
          <div className="mr-2">
            <ModeToggle />
          </div>

          {/* User Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="group h-11 rounded-xl px-2 transition-all duration-200 hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-emerald-500/40 motion-reduce:transition-none dark:hover:bg-emerald-950/40"
              >
                <div className="flex items-center">
                  <div className="relative mr-2">
                    <Avatar className="h-9 w-9 ring-2 ring-emerald-200 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none dark:ring-emerald-800">
                      <AvatarFallback className={avatarGradient}>
                        {initial}
                      </AvatarFallback>
                    </Avatar>

                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 flex h-2.5 w-2.5"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500 dark:border-slate-950" />
                    </span>
                  </div>

                  <div className="mr-1 hidden text-left sm:block">
                    <p className="max-w-[150px] truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {user?.pass_name || "User"}
                    </p>

                    <p className="max-w-[150px] truncate text-xs text-slate-500 dark:text-slate-400">
                      {user?.lv_user || "Pengguna"}
                    </p>
                  </div>

                  <ChevronDown
                    aria-hidden="true"
                    className="hidden h-4 w-4 text-slate-500 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none sm:block"
                  />
                </div>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-60 rounded-xl border-slate-200 bg-white/95 p-2 shadow-xl shadow-emerald-900/10 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 dark:shadow-black/20"
            >
              {/* User Info */}
              <div className="mb-2 flex items-center rounded-lg bg-gradient-to-br from-emerald-50 to-white p-3 dark:from-emerald-950/50 dark:to-slate-900">
                <Avatar className="mr-3 h-10 w-10 shrink-0">
                  <AvatarFallback className={avatarGradient}>
                    {initial}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {user?.pass_name || "User"}
                  </p>

                  <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
                    {user?.lv_user || "Pengguna"}
                  </p>
                </div>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-lg py-2.5 text-slate-600 transition-colors focus:bg-emerald-50 focus:text-emerald-700 dark:text-slate-300 dark:focus:bg-emerald-950/40 dark:focus:text-emerald-400"
                >
                  <Link to="/profile">
                    <UserRound className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer rounded-lg py-2.5 text-red-600 transition-colors focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-950/40 dark:focus:text-red-400"
                >
                  <LogOutIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
