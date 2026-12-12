import Link from "next/link";
import { Bell, CalendarDays } from "lucide-react";
import { dictionaryFor, getLocale } from "@/lib/i18n/server";
import { fmtDate } from "@/lib/i18n/format";
import { NOW, incidentCounts } from "@/lib/seed";
import { getSession } from "@/lib/auth";
import { MobileNav } from "@/components/layout/MobileNav";

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export async function TopBar({ title, subtitle }: TopBarProps) {
  const [locale, session] = await Promise.all([getLocale(), getSession()]);
  const common = dictionaryFor(locale).common;
  // The seed is a fixed snapshot, so the date is labelled as sample data rather than shown as "today".
  const demoDate = common.sampleDataAsOf.replace("{date}", fmtDate(NOW.toISOString(), locale));

  return (
    <header className="h-14 shrink-0 flex items-center justify-between gap-3 px-4 md:px-6 bg-card border-b border-border">
      <div className="flex items-center min-w-0">
        {/* Menu button for small screens; it renders nothing visible from md up. */}
        {session && <MobileNav userEmail={session.email} role={session.role} incidentBadge={incidentCounts().unresolved} />}
        <div className="min-w-0">
          <h1 className="text-base font-semibold text-foreground leading-tight truncate">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="w-3.5 h-3.5" />
          <span>{demoDate}</span>
        </div>
        {/* /incidents is allowed for both roles, so the bell always leads somewhere real. */}
        <Link
          href="/incidents"
          aria-label={common.openIncidents}
          title={common.openIncidents}
          className="relative p-1.5 rounded-md hover:bg-muted transition-colors"
        >
          <Bell className="w-4 h-4 text-muted-foreground" />
          {incidentCounts().unresolved > 0 && (
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-destructive" />
          )}
        </Link>
      </div>
    </header>
  );
}
