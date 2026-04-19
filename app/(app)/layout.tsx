import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { SignOutButton } from "@/components/SignOutButton";
import { getMostRecentUpload } from "@/lib/upload-log";

const navItems = [
  { href: "/", label: "Calendar" },
  { href: "/today", label: "Today" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/admin", label: "Admin" },
];

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();
  const lastUpload = await getMostRecentUpload();
  const lastUpdatedLabel = lastUpload
    ? new Date(lastUpload.uploadedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "never";

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-stone-200/70 bg-white/70 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="/"
                className="group inline-flex items-center gap-2 focus:outline-none"
              >
                <span
                  aria-hidden
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-amber-400 text-white shadow-sm shadow-rose-200"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
                    <path d="M4 16h16" />
                    <path d="M10 11V7" />
                    <path d="M14 11V7" />
                    <path d="M10 5.5a2 2 0 1 1 4 0c0 1-1 1-1 1.5" />
                  </svg>
                </span>
                <span className="font-display text-lg font-semibold tracking-tight text-stone-900 group-hover:text-stone-700">
                  Birthday Calendar
                </span>
              </Link>
              <nav
                aria-label="Primary"
                className="flex flex-wrap items-center gap-1 text-sm"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full px-3 py-1.5 text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        {children}
      </main>
      <footer className="border-t border-stone-200/70 bg-white/40 text-xs text-stone-500">
        <div className="mx-auto max-w-5xl px-4 py-4">
          Last updated {lastUpdatedLabel}
        </div>
      </footer>
    </div>
  );
}
