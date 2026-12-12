"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, UserCheck, Home, AlertTriangle,
  LogOut, Camera, Activity, ChevronRight, Building2, Wrench, ShieldCheck, FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/auth/actions";
import type { UserRole } from "@/lib/roles";
import { useDict } from "@/lib/i18n/client";
import { LocaleToggle } from "@/components/LocaleToggle";

type NavItem = { href: string; labelKey: keyof ReturnType<typeof useDict>["nav"]; icon: React.ComponentType<{ className?: string }>; countsIncidents?: true };

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/onboarding", labelKey: "onboarding", icon: UserCheck },
  { href: "/tenants", labelKey: "tenants", icon: Users },
  { href: "/rooms", labelKey: "rooms", icon: Home },
  { href: "/incidents", labelKey: "incidents", icon: AlertTriangle, countsIncidents: true },
  { href: "/checkout", labelKey: "checkout", icon: LogOut },
  { href: "/inspections", labelKey: "inspections", icon: Camera },
  { href: "/automations", labelKey: "automations", icon: Activity },
];

const TECHNICIAN_NAV: NavItem[] = [
  { href: "/incidents", labelKey: "myIncidents", icon: AlertTriangle },
];

interface SidebarContentProps {
  userEmail?: string;
  role?: UserRole;
  /** Unresolved incidents from the seed (open + in progress); 0 hides the badge. */
  incidentBadge?: number;
  /** Called when a nav link is followed, so the mobile sheet can close itself. */
  onNavigate?: () => void;
}

// Desktop (md and up): the fixed sidebar. Below md it is hidden and MobileNav opens the same
// SidebarContent in a sheet, so both menus come from one source and cannot drift apart.
export function Sidebar({ userEmail, role, incidentBadge }: { userEmail?: string; role?: UserRole; incidentBadge?: number }) {
  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 h-full" style={{ background: "var(--sidebar)", borderRight: "1px solid var(--sidebar-border)" }}>
      <SidebarContent userEmail={userEmail} role={role} incidentBadge={incidentBadge} />
    </aside>
  );
}

export function SidebarContent({ userEmail, role, incidentBadge = 0, onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const dict = useDict();
  const navItems = role === 'technician' ? TECHNICIAN_NAV : ADMIN_NAV;
  const RoleIcon = role === 'technician' ? Wrench : ShieldCheck;
  const roleLabel = role === 'technician' ? dict.roles.technician : dict.roles.admin;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center justify-center w-8 h-8 rounded-md" style={{ background: "var(--sidebar-primary)" }}>
          <Building2 className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="text-sm font-bold tracking-tight" style={{ color: "var(--sidebar-foreground)" }}>
            PropertyOps
          </span>
          <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: "var(--sidebar-primary)", color: "var(--sidebar)" }}>
            AI
          </span>
        </div>
      </div>

      {/* Role badge */}
      <div className="mx-3 mt-3 mb-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-sidebar-accent border border-sidebar-border">
        <RoleIcon className="w-3 h-3 shrink-0" style={{ color: role === 'technician' ? '#a78bfa' : '#2aada0' }} />
        <span className="text-[10px] font-medium text-sidebar-foreground truncate">{roleLabel}</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, labelKey, icon: Icon, countsIncidents }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          const label = dict.nav[labelKey];
          const badge = countsIncidents ? incidentBadge : 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors group",
                isActive ? "text-white" : "hover:text-white"
              )}
              style={
                isActive
                  ? { background: "var(--sidebar-accent)", borderLeft: "3px solid var(--sidebar-primary)", paddingLeft: "calc(0.75rem - 3px)", color: "white" }
                  : { color: "var(--sidebar-foreground)", borderLeft: "3px solid transparent", paddingLeft: "calc(0.75rem - 3px)" }
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {badge > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#dc2626", color: "white" }}>
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer with locale toggle + logout */}
      <div className="px-4 py-4 border-t space-y-3" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--sidebar-primary)", color: "var(--sidebar)" }}>
            {userEmail ? userEmail[0].toUpperCase() : "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: "var(--sidebar-foreground)" }}>{roleLabel}</p>
            <p className="text-[10px] truncate" style={{ color: "var(--sidebar-foreground)", opacity: 0.6 }}>{userEmail ?? "propertyops.demo"}</p>
          </div>
        </div>
        <LocaleToggle tone="dark" />
        <Link
          href="/privacy"
          onClick={onNavigate}
          className="flex items-center gap-1.5 px-2 text-[10px] underline underline-offset-2 hover:text-white"
          style={{ color: "var(--sidebar-foreground)" }}
        >
          <FileText className="w-3 h-3" />
          {dict.nav.privacy}
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors hover:opacity-80"
            style={{ background: "rgba(42,173,160,0.15)", color: "#5eead4" }}
          >
            <LogOut className="w-3 h-3" />
            {dict.nav.signOut}
          </button>
        </form>
      </div>
    </div>
  );
}
