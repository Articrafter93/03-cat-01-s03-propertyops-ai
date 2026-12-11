import Link from "next/link";
import { Building2, ArrowLeft } from "lucide-react";
import { getDictionary } from "@/lib/i18n/server";
import { getSession } from "@/lib/auth";

export async function generateMetadata() {
  const dict = await getDictionary();
  return { title: `${dict.notFound.title} — PropertyOps AI` };
}

// Without a session the proxy already sends every unknown path to /login, so this page is what a
// signed-in user sees for a mistyped URL or a record id that does not exist (notFound() in a page).
export default async function NotFound() {
  const [dict, session] = await Promise.all([getDictionary(), getSession()]);
  const t = dict.notFound;
  const home = session?.role === "technician" ? "/incidents" : "/dashboard";

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md text-center">
        <div
          className="mx-auto mb-6 flex items-center justify-center w-10 h-10 rounded-md"
          style={{ background: "#1a7070" }}
        >
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <p className="text-xs font-semibold tracking-wide text-[#1a7070] uppercase mb-2">404</p>
        <h1 className="text-xl font-semibold text-foreground mb-2">{t.title}</h1>
        <p className="text-sm text-muted-foreground mb-6">{t.body}</p>
        <Link
          href={session ? home : "/login"}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white transition-opacity hover:opacity-90"
          style={{ background: "#1a7070" }}
        >
          <ArrowLeft className="w-4 h-4" />
          {!session ? t.toSignIn : session.role === "technician" ? t.toIncidents : t.toDashboard}
        </Link>
      </div>
    </main>
  );
}
