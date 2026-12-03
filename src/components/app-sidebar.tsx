import {
  Home,
  FileText,
  Inbox,
  ChevronRight,
  Users,
  Loader,
  Mailbox,
  BadgeCheck,
  PlaneTakeoffIcon,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { meService } from "@/services/auth.service";

const menu = [
  {
    title: "Beranda",
    url: "/",
    icon: Home,
  },
];

const arsip = [
  {
    title: "Arsip Surat Masuk",
    url: "/arsip-surat-masuk/",
    icon: Mailbox,
  },
  {
    title: "Arsip Surat Keluar",
    url: "/arsip-surat-keluar/",
    icon: PlaneTakeoffIcon,
  },
  {
    title: "List Otorisasi Surat",
    url: "/list-oto-surat",
    icon: BadgeCheck,
  },
];

// const suratTugasMenu = [
//   { title: "Surat Tugas", url: "/surat-tugas/umum" },
//   { title: "Surat Tugas (Driver)", url: "/surat-tugas/driver" },
// ];

// const suratSKMenu = [
//   { title: "SK Non Produk", url: "/surat-sk/non-produk" },
//   { title: "SK Produk", url: "/surat-sk/produk" },
// ];

const adminMenu = [
  { title: "Daftar Bagian", url: "/admin/sbagian" },
  { title: "Daftar Bagian Grup", url: "/admin/bagian" },
  { title: "Daftar User", url: "/admin/user" },
  { title: "Display", url: "/admin/display" },
];

const STORAGE_KEY = "sidebar-collapse-state";

function loadState(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveState(state: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const KEY = {
  surat: "surat",
  keluar: "surat-keluar",
  tugas: "surat-tugas",
  sk: "surat-sk",
  user: "admin",
};

const css = `
.sisdur-brand-bar {
  position: relative;
  display: flex;
  align-items: center;
  height: 4rem;
  padding: 0 1.5rem;
  overflow: hidden;
  border-bottom: 1px solid rgba(6, 78, 59, 0.3);
  background-color: #047857;
  background-image: linear-gradient(90deg, #065f46 0%, #047857 50%, #16a34a 100%);
}
.dark .sisdur-brand-bar {
  border-bottom-color: #022c22;
  background-color: #064e3b;
  background-image: linear-gradient(90deg, #022c22 0%, #064e3b 50%, #047857 100%);
}
.sisdur-brand-sheen {
  position: absolute;
  left: 0;
  top: 0;
  width: 25%;
  height: 100%;
  pointer-events: none;
  background-image: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
}
.sisdur-brand-link {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  border-radius: 0.5rem;
}
.sisdur-brand-link:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.7);
  outline-offset: 2px;
}
.sisdur-brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  margin-right: 0.75rem;
  border-radius: 0.75rem;
  background-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.25);
  transition: transform 300ms ease;
}
.sisdur-brand-link:hover .sisdur-brand-icon {
  transform: rotate(6deg) scale(1.1);
}
.sisdur-menu.sisdur-menu {
  gap: 0;
}
.sisdur-menu > * + * {
  margin-top: 0.25rem;
}
.sisdur-sub {
  margin-left: 1.25rem;
  padding-left: 0.5rem;
  border-left: 1px solid #a7f3d0;
}
.dark .sisdur-sub {
  border-left-color: #065f46;
}
.sisdur-nav.sisdur-nav {
  gap: 0;
  color: #334155;
  transition: background-color 200ms ease, color 200ms ease, transform 200ms ease;
}
.dark .sisdur-nav.sisdur-nav {
  color: #cbd5e1;
}
.sisdur-nav > svg:first-child {
  margin-right: 0.5rem;
}
.sisdur-nav.sisdur-nav:hover {
  background-color: #ecfdf5;
  color: #047857;
  transform: translateX(2px);
}
.dark .sisdur-nav.sisdur-nav:hover {
  background-color: #022c22;
  color: #6ee7b7;
}
.sisdur-nav.sisdur-nav:focus-visible {
  outline: 2px solid #10b981;
  outline-offset: -2px;
}
.sisdur-nav.sisdur-nav.sisdur-nav-active,
.sisdur-nav.sisdur-nav.sisdur-nav-active:hover {
  background-color: #d1fae5;
  background-image: linear-gradient(90deg, #d1fae5, #ecfdf5);
  color: #047857;
  font-weight: 600;
  box-shadow: inset 3px 0 0 #059669;
}
.dark .sisdur-nav.sisdur-nav.sisdur-nav-active,
.dark .sisdur-nav.sisdur-nav.sisdur-nav-active:hover {
  background-color: #064e3b;
  background-image: linear-gradient(90deg, #064e3b, #022c22);
  color: #6ee7b7;
  box-shadow: inset 3px 0 0 #34d399;
}
.sisdur-chevron {
  transition: transform 200ms ease;
}
.sisdur-nav[data-state="open"] > .sisdur-chevron {
  transform: rotate(90deg);
}
.sisdur-collapse {
  overflow: hidden;
}
@keyframes sisdur-brand-in {
  from { opacity: 0; transform: translateX(-12px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes sisdur-brand-pop {
  0%   { opacity: 0; transform: scale(0.6) rotate(-10deg); }
  70%  { opacity: 1; transform: scale(1.08) rotate(2deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
@keyframes sisdur-brand-sheen {
  0%        { transform: translateX(-150%) skewX(-20deg); }
  55%, 100% { transform: translateX(450%) skewX(-20deg); }
}
@keyframes sisdur-nav-in {
  from { opacity: 0; transform: translateX(-14px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes sisdur-collapse-down {
  from { height: 0; opacity: 0; }
  to   { height: var(--radix-collapsible-content-height); opacity: 1; }
}
@keyframes sisdur-collapse-up {
  from { height: var(--radix-collapsible-content-height); opacity: 1; }
  to   { height: 0; opacity: 0; }
}
.sisdur-brand-in    { animation: sisdur-brand-in 500ms 150ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-brand-pop   { animation: sisdur-brand-pop 600ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-brand-sheen { animation: sisdur-brand-sheen 8s ease-in-out infinite; }
.sisdur-nav-item    { animation: sisdur-nav-in 450ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-collapse[data-state="open"]   { animation: sisdur-collapse-down 220ms ease-out; }
.sisdur-collapse[data-state="closed"] { animation: sisdur-collapse-up 180ms ease-in; }
@media (prefers-reduced-motion: reduce) {
  .sisdur-brand-in, .sisdur-brand-pop, .sisdur-brand-sheen,
  .sisdur-nav-item, .sisdur-collapse { animation: none !important; }
  .sisdur-nav.sisdur-nav, .sisdur-chevron, .sisdur-brand-icon { transition: none; }
  .sisdur-nav.sisdur-nav:hover, .sisdur-brand-link:hover .sisdur-brand-icon { transform: none; }
}
`;

type GroupState = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
};

function NavLink({
  to,
  label,
  icon: Icon,
  delay,
}: {
  to: string;
  label: string;
  icon?: LucideIcon;
  delay?: number;
}) {
  const animated = delay !== undefined;

  return (
    <SidebarMenuItem
      className={animated ? "sisdur-nav-item" : undefined}
      style={animated ? { animationDelay: `${delay}ms` } : undefined}
    >
      <SidebarMenuButton asChild className="sisdur-nav">
        <Link to={to} activeProps={{ className: "sisdur-nav-active" }}>
          {Icon && <Icon />}
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavGroup({
  icon: Icon,
  label,
  state,
  delay,
  children,
}: {
  icon: LucideIcon;
  label: string;
  state: GroupState;
  delay?: number;
  children: ReactNode;
}) {
  const animated = delay !== undefined;

  return (
    <Collapsible open={state.open} onOpenChange={state.onOpenChange}>
      <SidebarMenuItem
        className={animated ? "sisdur-nav-item" : undefined}
        style={animated ? { animationDelay: `${delay}ms` } : undefined}
      >
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className="sisdur-nav">
            <Icon />
            <span>{label}</span>
            <ChevronRight
              className="sisdur-chevron ml-auto h-4 w-4"
              aria-hidden="true"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>

        <CollapsibleContent className="sisdur-collapse">
          <SidebarMenu className="sisdur-menu sisdur-sub">
            {children}
          </SidebarMenu>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export default function AppSidebar() {
  const location = useLocation();
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: meService,
  });
  const [openState, setOpenState] = useState<Record<string, boolean>>(() =>
    loadState(),
  );

  useEffect(() => {
    saveState(openState);
  }, [openState]);

  useEffect(() => {
    const path = location.pathname;

    setOpenState((prev) => {
      const next = { ...prev };

      if (path.startsWith("/surat")) next[KEY.surat] = true;
      if (path.startsWith("/surat-keluar")) next[KEY.keluar] = true;
      if (path.startsWith("/surat-tugas")) next[KEY.tugas] = true;
      if (path.startsWith("/surat-sk")) next[KEY.sk] = true;
      if (path.startsWith("/admin")) next[KEY.user] = true;

      return next;
    });
  }, [location.pathname]);

  const user = data?.data;

  const bind = (key: string): GroupState => ({
    open: openState[key] ?? false,
    onOpenChange: (value) =>
      setOpenState((prev) => ({
        ...prev,
        [key]: value,
      })),
  });

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="animate-spin text-emerald-600" />
      </div>
    );
  }

  const step = 50;
  const arsipStart = menu.length + 1;
  const adminStart = arsipStart + arsip.length;

  return (
    <Sidebar>
      <div className="sisdur-brand-bar">
        <style>{css}</style>

        <div aria-hidden="true" className="sisdur-brand-sheen" />

        <Link
          to="/"
          aria-label="SISDUR - Sistem Dokumen Persuratan, ke Dashboard"
          className="sisdur-brand-link"
        >
          <span className="sisdur-brand-pop">
            <span className="sisdur-brand-icon">
              <FileText className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
          </span>

          <span className="sisdur-brand-in min-w-0">
            <span className="block text-lg font-bold leading-tight tracking-tight text-white">
              SISDUR
            </span>
            <span className="block truncate text-xs font-medium text-emerald-50">
              Sistem Dokumen Persuratan
            </span>
          </span>
        </Link>
      </div>

      <SidebarContent className="bg-slate-50 text-sm dark:bg-slate-950">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="sisdur-menu">
              {menu.map((item, index) => (
                <NavLink
                  key={item.title}
                  to={item.url}
                  label={item.title}
                  icon={item.icon}
                  delay={index * step}
                />
              ))}

              <NavGroup
                icon={FileText}
                label="Buat Surat"
                state={bind(KEY.surat)}
                delay={menu.length * step}
              >
                <NavLink
                  to="/surat-keluar/internal/create"
                  label="Surat Keluar"
                  icon={Inbox}
                />

                {/* <NavGroup
                  icon={Car}
                  label="Surat Tugas"
                  state={bind(KEY.tugas)}
                >
                  {suratTugasMenu.map((item) => (
                    <NavLink
                      key={item.title}
                      to={item.url}
                      label={item.title}
                    />
                  ))}
                </NavGroup>

                <NavLink
                  to="/surat-pengantar"
                  label="Surat Pengantar"
                  icon={Send}
                />

                <NavGroup
                  icon={Inbox}
                  label="Surat Keputusan"
                  state={bind(KEY.sk)}
                >
                  {suratSKMenu.map((item) => (
                    <NavLink
                      key={item.title}
                      to={item.url}
                      label={item.title}
                    />
                  ))}
                </NavGroup>

                <NavLink
                  to="/pengumuman-libur/create"
                  label="Pengumuman Libur"
                  icon={BellOffIcon}
                />

                <NavLink to="/memo/create" label="Memo" icon={MemoryStick} /> */}
              </NavGroup>

              {arsip.map((item, index) => (
                <NavLink
                  key={item.title}
                  to={item.url}
                  label={item.title}
                  icon={item.icon}
                  delay={(arsipStart + index) * step}
                />
              ))}

              {user?.lv_user === "Pengelola" && (
                <NavGroup
                  icon={Users}
                  label="Admin"
                  state={bind(KEY.user)}
                  delay={adminStart * step}
                >
                  {adminMenu.map((item) => (
                    <NavLink
                      key={item.title}
                      to={item.url}
                      label={item.title}
                    />
                  ))}
                </NavGroup>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
