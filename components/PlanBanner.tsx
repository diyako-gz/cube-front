"use client";
import Link from "next/link";
import { useMe } from "@/components/Shell";
import { n } from "@/lib/format";

/** One slim line above the pages of a teacher/coach: trial days left, or how full the free tier is. */
export function PlanBanner() {
  const me = useMe();
  const p = me.plan;
  if (!p || (p.tier === "pro" && p.daysLeft > 7)) return null;

  let text: string;
  let warn = false;
  if (p.tier === "trial") {
    text = `دوره‌ی آزمایشی: ${n(p.daysLeft)} روز دیگر`;
    warn = p.daysLeft <= 3;
  } else if (p.tier === "pro") {
    text = `اشتراک شما ${n(p.daysLeft)} روز دیگر تمام می‌شود`;
    warn = true;
  } else {
    text = `نسخه‌ی رایگان: ${n(p.students)} از ${n(p.maxStudents)} شاگرد`;
    warn = !p.canAddStudent;
  }
  return (
    <Link
      href="/plans"
      className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm transition-colors ${
        warn ? "border-amber/40 bg-amber/10 text-amber" : "border-line bg-panel/60 text-fg/75 hover:border-neon/30"
      }`}
    >
      <span className="min-w-0 truncate">{text}</span>
      <span className="shrink-0 font-bold text-neon">{p.tier === "free" ? "ارتقا" : "جزئیات"}</span>
    </Link>
  );
}
