"use client";
import Link from "next/link";
import { useMe } from "@/components/Shell";
import { dateFa, n } from "@/lib/format";

const TIER = { free: "رایگان", trial: "دوره‌ی آزمایشی", pro: "اشتراک فعال" } as const;

/** "My subscription" (Settings): the plan and how many students are used. Prices and buying are on /plans. */
export function PlanCard() {
  const me = useMe();
  const p = me.plan;
  if (!p) return null;

  const limited = p.maxStudents > 0;
  const pct = limited ? Math.min(100, Math.round((p.students / p.maxStudents) * 100)) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1 text-sm font-black ring-1 ${
            p.tier === "free" ? "bg-panel/60 text-fg/70 ring-line" : "bg-lime/15 text-lime ring-lime/30"
          }`}
        >
          {TIER[p.tier]}
        </span>
        {p.endsAt && (
          <span className="text-sm text-muted">
            تا {dateFa(p.endsAt)} ({n(p.daysLeft)} روز دیگر)
          </span>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted">شاگردان</span>
          <span className="font-bold">{limited ? `${n(p.students)} از ${n(p.maxStudents)}` : `${n(p.students)} (نامحدود)`}</span>
        </div>
        {limited && (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full rounded-full ${p.canAddStudent ? "bg-neon" : "bg-amber"}`} style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      <Link href="/plans" className="btn-primary inline-flex">
        {p.tier === "pro" ? "تمدید و مشاهده‌ی پلن‌ها" : "مشاهده‌ی پلن‌ها و خرید"}
      </Link>
    </div>
  );
}
