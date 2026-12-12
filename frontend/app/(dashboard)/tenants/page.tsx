import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getTenants, getRooms, getContracts } from "@/lib/data";
import { ExternalLink, Users } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { fmtDate } from "@/lib/i18n/format";

export default async function InquilinosPage() {
  const [tenants, rooms, contracts, dict, locale] = await Promise.all([getTenants(), getRooms(), getContracts(), getDictionary(), getLocale()]);
  const t = dict.tenants;
  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r]));
  const contractMap = Object.fromEntries(contracts.map((c) => [c.tenant_id, c]));

  return (
    <>
      <TopBar title={t.title} subtitle={t.subtitle.replace("{n}", String(tenants.length))} />
      <main className="flex-1 overflow-y-auto p-6 bg-background">
        <div className="bg-white rounded-lg border border-border shadow-none overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="text-xs font-semibold">{t.colName}</TableHead>
                <TableHead className="text-xs font-semibold">{t.colRoom}</TableHead>
                <TableHead className="text-xs font-semibold">{t.colContact}</TableHead>
                <TableHead className="text-xs font-semibold">{t.colContract}</TableHead>
                <TableHead className="text-xs font-semibold">{t.colStatus}</TableHead>
                <TableHead className="text-xs font-semibold">{t.colMoveIn}</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <Users className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">{t.empty}</p>
                    </div>
                  </td>
                </tr>
              )}
              {tenants.map((tenant) => {
                const room = roomMap[tenant.room_id];
                const contract = contractMap[tenant.id];
                return (
                  <TableRow key={tenant.id} className="hover:bg-muted/20">
                    <TableCell>
                      <div>
                        <Link href={`/tenants/${tenant.id}`} className="text-sm font-medium text-foreground rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                          {tenant.full_name}
                        </Link>
                        <p className="text-xs text-muted-foreground">{tenant.dni}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-foreground font-medium">{room?.number ?? "—"}</span>
                      {room && <p className="text-xs text-muted-foreground">{dict.seedContent.roomType[room.type] ?? room.type}</p>}
                    </TableCell>
                    <TableCell>
                      <p className="text-xs text-muted-foreground">{tenant.email}</p>
                      <p className="text-xs text-muted-foreground">{tenant.phone}</p>
                    </TableCell>
                    <TableCell>
                      {contract ? (
                        <div>
                          <p className="text-xs font-mono text-muted-foreground">{contract.id}</p>
                          <p className="text-xs text-muted-foreground">{t.until.replace("{date}", fmtDate(contract.end_date, locale))}</p>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell><StatusBadge status={tenant.status} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{fmtDate(tenant.move_in_date, locale)}</TableCell>
                    <TableCell>
                      <Link
                        href={`/tenants/${tenant.id}`}
                        aria-label={t.openFile.replace("{name}", tenant.full_name)}
                        title={t.openFile.replace("{name}", tenant.full_name)}
                        className="p-1.5 rounded-md hover:bg-muted inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </main>
    </>
  );
}
