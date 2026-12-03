import { ChevronRight, FileText, type LucideIcon } from "lucide-react";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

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

export type GroupState = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
};

export const STEP = 50;

export function SidebarBrand() {
  return (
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
  );
}

export function NavLink({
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

export function NavGroup({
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
