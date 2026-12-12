"use client";

import { useState } from "react";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, Check, X, Briefcase, TrendingUp, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDict } from "@/lib/i18n/client";
import { fmtRelativeTime } from "@/lib/i18n/format";
import type { Lead } from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";

// Rejected leads get their own column, so a rejection (from the seed or from a click) never makes a
// card vanish from the board.
const KANBAN_COLUMNS: { key: "new" | "review" | "approved" | "contract" | "rejected"; labelKey: "colNew" | "colReview" | "colApproved" | "colContract" | "decisionRejected"; color: string }[] = [
  { key: "new", labelKey: "colNew", color: "#f59e0b" },
  { key: "review", labelKey: "colReview", color: "#3b82f6" },
  { key: "approved", labelKey: "colApproved", color: "#10b981" },
  { key: "contract", labelKey: "colContract", color: "#1a7070" },
  { key: "rejected", labelKey: "decisionRejected", color: "#dc2626" },
];

type Decision = "approved" | "rejected" | null;
type Bucket = "new" | "review" | "approved" | "contract" | "rejected";
/** What a card shows: a decision taken here, one already in the seed, or nothing yet. */
type CardState = Decision | "contract";

/** Decisions the seed already records; a card that has one shows it and offers no buttons. */
function seedState(lead: Lead): CardState {
  if (lead.status === "Auto-Aprobado") return "approved";
  if (lead.status === "Contrato Enviado") return "contract";
  if (lead.status === "Rechazado") return "rejected";
  return null;
}

function bucketFor(lead: Lead, decision: Decision): Bucket {
  if (decision === "approved") return "approved";
  if (decision === "rejected") return "rejected";
  if (lead.status === "Auto-Aprobado") return "approved";
  if (lead.status === "Contrato Enviado") return "contract";
  if (lead.status === "Rechazado") return "rejected";
  return new Date(lead.created_at) > new Date("2026-04-24") ? "new" : "review";
}

export function OnboardingBoard({ leads, locale }: { leads: Lead[]; locale: Locale }) {
  const dict = useDict();
  const t = dict.onboarding;
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const buckets: Record<Bucket, Lead[]> = { new: [], review: [], approved: [], contract: [], rejected: [] };
  for (const lead of leads) {
    buckets[bucketFor(lead, decisions[lead.id] ?? null)].push(lead);
  }

  const allLeads = leads.length;
  const approvedCount = buckets.approved.length + buckets.contract.length;
  const underReviewCount = buckets.new.length + buckets.review.length;
  const rejectedCount = buckets.rejected.length;
  // Spanish needs the singular for 1 ("1 rechazado"); English keys may hold the same text twice.
  const count = (n: number, one: string, many: string) => (n === 1 ? one : many).replace("{n}", String(n));

  return (
    <>
      {/* Stats row (reflects manual decisions live) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6 text-sm text-muted-foreground">
        {/* Each separator travels with the item after it: a wrapped line never ends on a dangling dot and starts with it, like a bullet. */}
        <span className="font-medium text-foreground">{count(allLeads, t.statsTotalSingular, t.statsTotal)}</span>
        <span className="text-green-700"><span aria-hidden="true" className="mr-4 text-muted-foreground">·</span>{count(approvedCount, t.statsApprovedSingular, t.statsApproved)}</span>
        <span className="text-amber-700"><span aria-hidden="true" className="mr-4 text-muted-foreground">·</span>{count(underReviewCount, t.statsUnderReviewSingular, t.statsUnderReview)}</span>
        <span className="text-red-700"><span aria-hidden="true" className="mr-4 text-muted-foreground">·</span>{count(rejectedCount, t.statsRejectedSingular, t.statsRejected)}</span>
      </div>

      {/* Kanban */}
      {/* items-start: each column is as tall as its cards; with h-full the two rows of the 2-column
          layout were stretched to the viewport and left a large gap between them. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4 items-start">
        {KANBAN_COLUMNS.map((col) => {
          const colLeads = buckets[col.key];
          return (
            <div key={col.key} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                <span className="text-sm font-semibold text-foreground">{t[col.labelKey]}</span>
                <span className="ml-auto text-xs font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{colLeads.length}</span>
              </div>
              <div className="space-y-3">
                {colLeads.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <p className="text-xs text-muted-foreground">{t.emptyColumn}</p>
                  </div>
                )}
                {colLeads.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    locale={locale}
                    state={decisions[lead.id] ?? seedState(lead)}
                    onApprove={() => setDecisions((d) => ({ ...d, [lead.id]: "approved" }))}
                    onReject={() => setDecisions((d) => ({ ...d, [lead.id]: "rejected" }))}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function LeadCard({
  lead,
  locale,
  state,
  onApprove,
  onReject,
}: {
  lead: Lead;
  locale: Locale;
  state: CardState;
  onApprove: () => void;
  onReject: () => void;
}) {
  const dict = useDict();
  const t = dict.onboarding;
  const employment = dict.seedContent.employment;
  const pill =
    state === "approved"
      ? { classes: "bg-green-50 text-green-700 border-green-200", Icon: Check, label: t.decisionApproved }
      : state === "contract"
        ? { classes: "bg-teal-50 text-teal-700 border-teal-200", Icon: Send, label: t.decisionContract }
        : state === "rejected"
          ? { classes: "bg-red-50 text-red-700 border-red-200", Icon: X, label: t.decisionRejected }
          : null;

  return (
    <div className="bg-white rounded-lg border border-border p-4 space-y-3 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground leading-tight">{lead.full_name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{fmtRelativeTime(lead.created_at, locale)}</p>
        </div>
        <ScoreBadge score={lead.score} />
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Mail className="w-3 h-3" />
          <span className="truncate">{lead.email}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="w-3 h-3" />
          <span>{lead.phone}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Briefcase className="w-3 h-3" />
          <span>{employment[lead.employment] ?? lead.employment}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <TrendingUp className="w-3 h-3" />
          <span>{t.incomeRatio}: {lead.income_ratio}×</span>
        </div>
      </div>
      <Separator />
      {pill ? (
        <div className={cn("flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-md border", pill.classes)}>
          <pill.Icon className="w-3 h-3" />
          {pill.label}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
          >
            <Check className="w-3 h-3" /> {t.approve}
          </button>
          <button
            type="button"
            onClick={onReject}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
          >
            <X className="w-3 h-3" /> {t.reject}
          </button>
        </div>
      )}
    </div>
  );
}
