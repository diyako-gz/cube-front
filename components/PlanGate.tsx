"use client";
import { useMe } from "@/components/Shell";
import { UpgradeCard } from "@/components/UpgradeCard";

const TEXT = {
  groups: "ساخت و مدیریت کلاس عمومی با اشتراک یا دورهٔ آزمایشی فعال می‌شود. کلاس‌ها، اعضا و سوابق قبلی همچنان قابل مشاهده‌اند.",
  programs:
    "ساخت و ویرایش برنامه‌ی تمرینی، برنامه‌ی غذایی و کتابخانه‌ی حرکت‌ها با اشتراک فعال می‌شود. برنامه‌هایی که قبلاً نوشته‌اید دیده می‌شوند و پاک نمی‌شوند.",
  reports: "گزارش درآمد با اشتراک فعال می‌شود. پیگیری شهریه و ثبت پرداخت‌ها همچنان رایگان است.",
} as const;

/**
 * Wraps a part of the app that needs a trial/subscription.
 *  - mode "dim" (default): shows the upgrade card, and the content below it read-only (greyed, not clickable)
 *  - mode "replace": shows only the upgrade card (for pages that have nothing to show without the data)
 * The server enforces the same rule; this only explains it.
 */
export function PlanGate({ feature, mode = "dim", children }: { feature: keyof typeof TEXT; mode?: "dim" | "replace"; children: React.ReactNode }) {
  const me = useMe();
  const locked = !!me.plan && !me.plan[feature];
  if (!locked) return <>{children}</>;
  if (mode === "replace") return <UpgradeCard>{TEXT[feature]}</UpgradeCard>;
  return (
    <div className="space-y-4">
      <UpgradeCard>{TEXT[feature]}</UpgradeCard>
      <div aria-hidden="true" {...({ inert: "" } as object)} className="pointer-events-none select-none opacity-50">
        {children}
      </div>
    </div>
  );
}
