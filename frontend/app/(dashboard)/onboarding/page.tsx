import { TopBar } from "@/components/layout/TopBar";
import { getLeads } from "@/lib/data";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { OnboardingBoard } from "./OnboardingBoard";

export default async function OnboardingPage() {
  const [leads, dict, locale] = await Promise.all([getLeads(), getDictionary(), getLocale()]);
  const t = dict.onboarding;

  // Only the total here: the approved / rejected counts live in the board's stats row, which
  // also reflects the decisions taken on the page, so the header cannot fall behind it.
  return (
    <>
      <TopBar title={t.title} subtitle={t.subtitle.replace("{total}", String(leads.length))} />
      <main className="flex-1 overflow-y-auto p-6 bg-background">
        <OnboardingBoard leads={leads} locale={locale} />
      </main>
    </>
  );
}
