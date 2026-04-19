import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { SignOutButton } from "@/components/SignOutButton";
import { getMostRecentUpload } from "@/lib/upload-log";

const navLinkClass =
  "rounded px-1 hover:text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();
  const lastUpload = await getMostRecentUpload();
  const lastUpdatedLabel = lastUpload
    ? new Date(lastUpload.uploadedAt).toLocaleString()
    : "Never";

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/"
                className="font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400"
              >
                Birthday Calendar
              </Link>
              <nav
                aria-label="Primary"
                className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-600"
              >
                <Link href="/" className={navLinkClass}>
                  Calendar
                </Link>
                <Link href="/today" className={navLinkClass}>
                  Today
                </Link>
                <Link href="/upcoming" className={navLinkClass}>
                  Upcoming
                </Link>
                <Link href="/admin" className={navLinkClass}>
                  Admin
                </Link>
              </nav>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-zinc-200 bg-zinc-50 text-xs text-zinc-600">
        <div className="mx-auto max-w-5xl px-4 py-3">
          Last updated: {lastUpdatedLabel}
        </div>
      </footer>
    </div>
  );
}
