"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { dateFa, n, toman } from "@/lib/format";
import type { Portal } from "@/lib/types";
import { Beads } from "@/components/Beads";
import { CountUp } from "@/components/CountUp";
import { useMe } from "@/components/Shell";
import { Ring } from "@/components/Ring";
import { Spot } from "@/components/Spot";
import { StatusBadge } from "@/components/StatusBadge";

/** "Waiting for approval" note shown while a card-to-card payment is submitted. */
export function PendingTransferNote({ p }: { p: Portal }) {
  const me = useMe();
  if (p.transfers.length === 0) return null;
  return (
    <p role="status" className="rounded-2xl border border-neon/30 bg-neon/10 px-5 py-4 text-sm leading-7">
      پرداخت کارت‌به‌کارت شما در انتظار تأیید {me.coachClient ? "مربی" : "معلم"} است. بعد از تأیید، اعلان می‌گیرید.
    </p>
  );
}

/**
 * The two cards of a student's profile: sessions left, and tuition with the card-to-card button.
 * Shared by the language student's profile and the athlete's panel so both pay the same way.
 */
export function PortalSummary({ p, onError }: { p: Portal; onError: (text: string) => void }) {
  const router = useRouter();
  const [payBusy, setPayBusy] = useState(false);
  const s = p.student;

  const payCard = async () => {
    setPayBusy(true);
    try {
      const r = await api<{ id: string }>("/portal/transfers", { method: "POST" });
      router.push(`/pay/${r.id}`);
    } catch (e) {
      onError(e instanceof Error ? e.message : "خطا");
      setPayBusy(false);
    }
  };

  let remaining = 0;
  if (s.lastPaidAt && s.nextDueAt) {
    const a = new Date(s.lastPaidAt).getTime(), b = new Date(s.nextDueAt).getTime();
    remaining = Math.min(1, Math.max(0, (b - Date.now()) / (b - a)));
  }
  const dueText =
    s.daysToDue === null ? "هنوز پرداختی ثبت نشده"
    : s.daysToDue < 0 ? `${n(-s.daysToDue)} روز از سررسید گذشته`
    : s.daysToDue === 0 ? "امروز سررسید است"
    : `${n(s.daysToDue)} روز تا پرداخت بعدی`;

  return (
        <section className="grid gap-6 md:grid-cols-2">
          <Spot className="flex flex-col items-center p-8 text-center">
            <Ring value={s.sessionsTotal ? s.sessionsHeld / s.sessionsTotal : 0} size={210} stroke={14}>
              <div>
                <p className="glow text-6xl font-black"><CountUp value={s.sessionsLeft} format={n} /></p>
                <p className="mt-1 text-xs text-muted">جلسه مانده</p>
              </div>
            </Ring>
            <p className="mt-5 text-sm text-fg/70">{n(s.sessionsHeld)} از {n(s.sessionsTotal)} جلسه برگزار شده</p>
            <div className="mt-4"><Beads total={s.sessionsTotal} left={s.sessionsLeft} size="lg" /></div>
            {s.sessionsTotal > 0 && s.sessionsLeft <= 1 && (
              <p className="mt-5 text-sm text-amber">بسته‌ی شما رو به پایان است. برای ادامه، شهریه را پرداخت کنید.</p>
            )}
          </Spot>

          <Spot className="flex flex-col items-center p-8 text-center">
            <Ring value={remaining} size={210} stroke={14}>
              <div>
                <p className="glow text-6xl font-black">{s.daysToDue !== null && s.daysToDue >= 0 ? <CountUp value={s.daysToDue} format={n} /> : "—"}</p>
                <p className="mt-1 text-xs text-muted">روز تا پرداخت بعدی</p>
              </div>
            </Ring>
            <p className="mt-5 font-bold">{dueText}</p>
            <div className="mt-3"><StatusBadge status={s.paymentStatus} /></div>
            <dl className="mt-6 grid w-full grid-cols-3 gap-3 border-t border-line pt-5 text-sm">
              <div><dt className="label">آخرین پرداخت</dt><dd className="font-medium">{dateFa(s.lastPaidAt)}</dd></div>
              <div><dt className="label">سررسید</dt><dd className="font-medium">{dateFa(s.nextDueAt)}</dd></div>
              <div><dt className="label">هر بسته</dt><dd className="font-medium">{toman(s.price)}</dd></div>
            </dl>
            {!s.payable && s.payableFrom && (
              <p className="mt-6 w-full rounded-xl border border-line bg-panel/50 px-4 py-3 text-sm leading-7 text-muted">
                پرداخت شهریه‌ی دوره‌ی بعد از روز آخرین جلسه‌ی دوره، یعنی <b className="text-fg">{dateFa(s.payableFrom)}</b>، فعال می‌شود.
              </p>
            )}
            {!s.payable && !s.payableFrom && (
              <p className="mt-6 w-full rounded-xl border border-line bg-panel/50 px-4 py-3 text-sm leading-7 text-muted">
                هنوز <b className="text-fg">{n(s.sessionsLeft)}</b> جلسه از این دوره باقی مانده و روز آخرین جلسه مشخص نیست؛ پرداخت از روز آخرین جلسه‌ی دوره فعال می‌شود.
              </p>
            )}
            {s.payable && p.cardEnabled && s.price > 0 && (
              <button onClick={payCard} disabled={payBusy} className="btn-primary mt-6 w-full py-3">
                پرداخت کارت‌به‌کارت {toman(s.price)}
              </button>
            )}
            {s.payable && s.price > 0 && (
              <button disabled className="btn-ghost mt-3 w-full cursor-not-allowed py-3 opacity-60">
                پرداخت آنلاین (به‌زودی)
              </button>
            )}
          </Spot>
        </section>
  );
}
