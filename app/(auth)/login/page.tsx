import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";

function sanitizeNext(raw: string | undefined): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();
  const params = await searchParams;
  const nextPath = sanitizeNext(params.next);

  if (session.authenticated) {
    redirect(nextPath);
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="overflow-hidden rounded-2xl bg-white/90 shadow-xl ring-1 ring-stone-200 backdrop-blur">
          <div className="bg-gradient-to-br from-rose-100 via-white to-amber-50 px-6 pb-6 pt-8 text-center">
            <span
              aria-hidden
              className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-amber-400 text-white shadow-lg shadow-rose-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7"
              >
                <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
                <path d="M4 16h16" />
                <path d="M9 11V7" />
                <path d="M15 11V7" />
                <circle cx="9" cy="5" r="1" fill="currentColor" />
                <circle cx="15" cy="5" r="1" fill="currentColor" />
              </svg>
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">
              Birthday Calendar
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Sign in with the shared password to continue.
            </p>
          </div>
          <div className="px-6 pb-7 pt-5">
            <LoginForm nextPath={nextPath} />
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-stone-400">
          Employee birthdays · Internal only
        </p>
      </div>
    </div>
  );
}
