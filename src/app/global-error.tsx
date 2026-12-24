"use client";

import { useEffect } from "react";
import { AlertCircle, Home, RefreshCw } from "lucide-react";

interface RootGlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootGlobalError({ error, reset }: RootGlobalErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("CareSync root error boundary:", error);
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
          <div className="w-full rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/50 dark:bg-slate-900">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 dark:border-red-900/50 dark:bg-red-950/60 dark:text-red-400">
              <AlertCircle className="size-6" aria-hidden="true" />
            </div>

            <h1 className="text-xl font-bold tracking-tight">
              Something went wrong
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              We couldn&apos;t load this page. Please try again or return to the
              CareSync home page.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>

              {/* Root fallback intentionally uses standard anchor navigation when layout context fails */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Home className="size-4" aria-hidden="true" />
                <span>Return Home</span>
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
