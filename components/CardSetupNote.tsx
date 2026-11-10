"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/components/Shell";

/**
 * Students can only pay card to card once the teacher/coach has saved a card number.
 * Until then the option is disabled for them, so tell the owner on the dashboard.
 */
export function CardSetupNote() {
  const me = useMe();
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    api<{ card?: { configured: boolean } }>("/settings")
      .then((s) => setMissing(!!s.card && !s.card.configured))
      .catch(() => {});
  }, []);

  if (!missing) return null;
  const who = me.role === "coach" ? "ورزشکاران" : "زبان‌آموزان";
  return (
    <section role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/30 bg-amber/[0.06] px-5 py-4">
      <p className="text-sm leading-7 text-amber">
        شماره کارت شما ثبت نشده است؛ تا آن را وارد نکنید، {who} گزینه‌ی پرداخت کارت‌به‌کارت را نمی‌توانند استفاده کنند.
      </p>
      <Link href="/settings" className="btn-ghost btn-sm shrink-0">ثبت شماره کارت</Link>
    </section>
  );
}
