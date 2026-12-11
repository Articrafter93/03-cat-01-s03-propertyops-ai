"use client";

// Last-resort error page: it replaces the root layout when the app itself fails to render, so it
// brings its own <html> and <body> (and, with them, no i18n provider: it stays in English). It reports
// the error to error tracking and offers a way back.
import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen flex items-center justify-center bg-background px-6">
          <div className="w-full max-w-md text-center">
            <p className="text-xs font-semibold tracking-wide text-[#1a7070] uppercase mb-2">Something went wrong</p>
            <h1 className="text-xl font-semibold text-foreground mb-2">The page could not be displayed</h1>
            <p className="text-sm text-muted-foreground mb-6">Try again, or go back to the start.</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="px-4 py-2 rounded-md text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ background: "#1a7070" }}
              >
                Try again
              </button>
              <Link href="/" className="px-4 py-2 rounded-md text-sm font-medium border border-border text-foreground hover:bg-muted">
                Back to start
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
