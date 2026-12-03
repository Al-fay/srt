import {
  Home,
  FileText,
  StickyNote,
  Mailbox,
  PlaneTakeoffIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
} from "./ui/sidebar";
import { useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  NavGroup,
  NavLink,
  SidebarBrand,
  STEP,
  type GroupState,
} from "./sidebar-nav";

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
];

// const suratKeluarEksternalMenu = [
//   { title: "Pemberitahuan Penolakan", url: "/cab/surat-keluar/penolakan/" },
//   { title: "Surat Penghapusan Roya", url: "/cab/surat-keluar/hapus-roya/" },
//   { title: "Surat Permohonan Appraisal", url: "/cab/surat-keluar/appraisal/" },
//   { title: "Surat Panggilan Anggota", url: "/cab/surat-keluar/panggilan-agt/" },
//   { title: "Surat Keluar Lainnya", url: "/cab/surat-keluar/lainnya/" },
// ];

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

export default function AppSidebarCab() {
  const location = useLocation();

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

  const bind = (key: string): GroupState => ({
    open: openState[key] ?? false,
    onOpenChange: (value: any) =>
      setOpenState((prev) => ({
        ...prev,
        [key]: value,
      })),
  });

  const groupIndex = menu.length;
  const persetujuanIndex = groupIndex + 1;
  const disposisiIndex = persetujuanIndex + 1;
  const arsipStart = disposisiIndex + 1;

  return (
    <Sidebar>
      <SidebarBrand />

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
                  delay={index * STEP}
                />
              ))}

              <NavGroup
                icon={FileText}
                label="Buat Surat"
                state={bind(KEY.surat)}
                delay={groupIndex * STEP}
              >
                {/* <NavLink
                  to="/cab/permohonan-disposisi"
                  label="Permohonan Disposisi"
                  icon={Send}
                /> */}

                <NavLink
                  to="/surat-keluar/internal/create"
                  label="Surat Keluar Internal"
                  icon={StickyNote}
                />

                {/* <NavGroup
                  icon={Inbox}
                  label="Surat Keluar Eksternal"
                  state={bind(KEY.keluar)}
                >
                  {suratKeluarEksternalMenu.map((item) => (
                    <NavLink
                      key={item.title}
                      to={item.url}
                      label={item.title}
                    />
                  ))}
                </NavGroup>

                <NavLink to="/cab/surat-tugas" label="Surat Tugas" icon={Car} />

                <NavLink
                  to="/cab/surat-pengantar"
                  label="Surat Pengantar"
                  icon={Forward}
                /> */}
              </NavGroup>

              {/* <NavLink
                to="/cab/persetujuan-surat"
                label="Persetujuan Surat"
                icon={Verified}
                delay={persetujuanIndex * STEP}
              />

              <NavLink
                to="/cab/disposisi-surat"
                label="Disposisi Surat"
                icon={BellOffIcon}
                delay={disposisiIndex * STEP}
              /> */}

              {arsip.map((item, index) => (
                <NavLink
                  key={item.title}
                  to={item.url}
                  label={item.title}
                  icon={item.icon}
                  delay={(arsipStart + index) * STEP}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
