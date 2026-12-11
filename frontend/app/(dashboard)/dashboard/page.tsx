import { Suspense } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { KpiCard } from "@/components/ui/KpiCard";
import { OccupancyTrendChart } from "@/components/charts/OccupancyTrendChart";
import { RevenueByPropertyChart } from "@/components/charts/RevenueByPropertyChart";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  BarChart3, Users, AlertTriangle, CheckSquare,
  FileCheck, UserCheck, Camera, LogOut, Banknote, UserPlus, Gauge,
} from "lucide-react";
import {
  getKpiHistory, getIncidents, getTenants, getPayments,
  getActivityFeed, getRooms, getLeads,
} from "@/lib/data";
import { revenue_by_property, occupancySnapshot, incidentCounts } from "@/lib/seed";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { fmtCurrency, fmtRelativeTime } from "@/lib/i18n/format";
import { enActivityMessage } from "@/lib/i18n/seed-en";

const iconMap: Record<string, React.ElementType> = {
  FileCheck, UserCheck, Camera, AlertTriangle, Banknote, CheckCircle: CheckSquare, LogOut, UserPlus,
};

function ChartSkeleton() {
  return <div className="h-[200px] bg-muted animate-pulse rounded-lg" />;
}

export default async function DashboardPage() {
  const [kpi_history, incidents, tenants, payments, activity_feed, rooms, leads, dict, locale] = await Promise.all([
    getKpiHistory(),
    getIncidents(),
    getTenants(),
    getPayments(),
    getActivityFeed(),
    getRooms(),
    getLeads(),
    getDictionary(),
    getLocale(),
  ]);
  const d = dict.dashboard;

  const latest = kpi_history[kpi_history.length - 1];
  // The occupancy delta reads "vs previous month", so its baseline is the first point of the
  // 30-day series (2026-03-26), one month before the latest (2026-04-24). The old `length - 8`
  // point was only a week back.
  const monthAgo = kpi_history[0] ?? latest;
  const occupancy = occupancySnapshot(rooms);
  // Percentage points, not a relative change, so the card labels it "pts".
  const occupancyDelta = Math.round((occupancy.rate - monthAgo.occupancy_rate) * 10) / 10;
  const incidentsNow = incidentCounts(incidents);
  const pendingPayments = payments.filter((p) => p.status === "Pendiente" || p.status === "Vencido").length;
  const activeTenantsCount = tenants.filter((t) => t.status === "Active").length;
  const checkoutTenantsCount = tenants.filter((t) => t.status === "Checkout").length;
  // Revenue comes from the same monthly totals the "Revenue by property" chart draws, so the KPI
  // and the chart next to it cannot disagree: this month (Apr) against the previous one (Mar).
  const monthTotal = (m?: { prop001: number; prop002: number }) => (m ? m.prop001 + m.prop002 : 0);
  const revenueMonthly = monthTotal(revenue_by_property[revenue_by_property.length - 1]);
  const prevMonthRevenue = monthTotal(revenue_by_property[revenue_by_property.length - 2]);
  const revenueDelta = prevMonthRevenue ? Math.round(((revenueMonthly - prevMonthRevenue) / prevMonthRevenue) * 100) : 0;
  // The same leads and scores the onboarding board shows, so the average can be checked against it.
  const avgLeadScore = leads.length ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length) : 0;
  const leadsInReview = leads.filter((l) => l.status === "Revisión Manual").length;
  const trendOf = (delta: number) => (delta > 0 ? "up" : delta < 0 ? "down" : "neutral");

  return (
    <>
      <TopBar title={d.title} subtitle={d.subtitle} />
      <main className="flex-1 overflow-y-auto p-6 bg-background">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
          <KpiCard
            label={d.kpiOccupancy}
            value={`${occupancy.rate}%`}
            icon={BarChart3}
            delta={occupancyDelta}
            deltaUnit={` ${d.pointsUnit}`}
            trend={trendOf(occupancyDelta)}
            sub={d.kpiOccupancySub.replace("{occupied}", String(occupancy.occupied)).replace("{total}", String(occupancy.total))}
            deltaSuffix={dict.common.vsPrevMonth}
          />
          <KpiCard
            label={d.kpiRevenue}
            value={fmtCurrency(revenueMonthly, locale)}
            icon={Banknote}
            delta={revenueDelta}
            trend={trendOf(revenueDelta)}
            iconColor="#0d9488"
            sub={(pendingPayments !== 1 ? d.paymentsPendingPlural : d.paymentsPending).replace("{count}", String(pendingPayments))}
            deltaSuffix={dict.common.vsPrevMonth}
          />
          <KpiCard
            label={d.kpiOpenIncidents}
            value={String(incidentsNow.unresolved)}
            icon={AlertTriangle}
            iconColor="#f59e0b"
            sub={d.kpiIncidentsSub.replace("{open}", String(incidentsNow.open)).replace("{inProcess}", String(incidentsNow.inProcess))}
          />
          <KpiCard
            label={d.kpiActiveTenants}
            value={String(activeTenantsCount)}
            icon={Users}
            iconColor="#6366f1"
            sub={d.kpiActiveTenantsSub.replace("{count}", String(checkoutTenantsCount))}
          />
          <KpiCard
            label={d.kpiLeadScore}
            value={String(avgLeadScore)}
            unit="/ 100"
            icon={Gauge}
            iconColor="#0ea5e9"
            sub={d.kpiLeadScoreSub.replace("{count}", String(leads.length)).replace("{review}", String(leadsInReview))}
          />
        </div>

        {/* Charts + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Occupancy Chart */}
          <Card className="p-5 shadow-none border border-border col-span-1">
            <h3 className="text-sm font-semibold text-foreground mb-1">{d.occupancyTrend}</h3>
            <p className="text-xs text-muted-foreground mb-4">{d.occupancyTrendSub}</p>
            <Suspense fallback={<ChartSkeleton />}>
              <OccupancyTrendChart data={kpi_history} />
            </Suspense>
          </Card>

          {/* Revenue Chart */}
          <Card className="p-5 shadow-none border border-border col-span-1">
            <h3 className="text-sm font-semibold text-foreground mb-1">{d.revenueByProperty}</h3>
            <p className="text-xs text-muted-foreground mb-4">{d.revenueByPropertySub}</p>
            <Suspense fallback={<ChartSkeleton />}>
              <RevenueByPropertyChart data={revenue_by_property} />
            </Suspense>
          </Card>

          {/* Activity Feed */}
          <Card className="p-5 shadow-none border border-border col-span-1">
            <h3 className="text-sm font-semibold text-foreground mb-1">{d.recentActivity}</h3>
            <p className="text-xs text-muted-foreground mb-4">{d.recentActivitySub}</p>
            <div className="space-y-3">
              {activity_feed.map((item, i) => {
                const Icon = iconMap[item.icon] ?? CheckSquare;
                return (
                  <div key={item.id}>
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 p-1.5 rounded-md bg-muted shrink-0">
                        <Icon className="w-3 h-3 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-foreground leading-snug">{enActivityMessage(item, locale)}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{fmtRelativeTime(item.timestamp, locale)}</p>
                      </div>
                    </div>
                    {i < activity_feed.length - 1 && <Separator className="mt-3" />}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
