"use client";
import Link from "next/link";

/** "This needs a subscription" card. Pass link={false} where the reader cannot buy (a student). */
export function UpgradeCard({
  title = "این بخش با اشتراک فعال می‌شود",
  link = true,
  children,
}: {
  title?: string;
  link?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div role="note" className="flex flex-col gap-4 rounded-2xl border border-amber/30 bg-amber/10 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 shrink-0 text-amber" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="11" width="14" height="9" rx="2.5" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        <div className="min-w-0">
          <p className="font-black">{title}</p>
          <p className="mt-1 text-sm leading-7 text-fg/75">{children}</p>
        </div>
      </div>
      {link && (
        <Link href="/plans" className="btn-primary shrink-0 justify-center">
          مشاهده‌ی اشتراک‌ها
        </Link>
      )}
    </div>
  );
}
