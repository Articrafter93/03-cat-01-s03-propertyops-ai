import Link from "next/link";
import { Bell, CalendarDays } from "lucide-react";
import { dictionaryFor, getLocale } from "@/lib/i18n/server";
import { fmtDate } from "@/lib/i18n/format";
import { NOW } from "@/lib/seed";

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export async function TopBar({ title, subtitle }: TopBarProps) {
  const locale = await getLocale();
  const common = dictionaryFor(locale).common;
  // The seed is a fixed snapshot, so the date is labelled as sample data rather than shown as "today".
  const demoDate = common.sampleDataAsOf.replace("{date}", fmtDate(NOW.toISOString(), locale));

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-6 bg-card border-b border-border">
      <div>
        <h1 className="text-base font-semibold text-foreground leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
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
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-destructive" />
        </Link>
      </div>
    </header>
  );
}
