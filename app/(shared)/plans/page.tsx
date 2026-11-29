"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/components/Shell";
import { Spot } from "@/components/Spot";
import { dateFa, n } from "@/lib/format";
import type { PlanInvoice } from "@/lib/types";

const DURATIONS = [
  { months: 1, key: "1" as const, label: "۱ ماهه" },
  { months: 2, key: "2" as const, label: "۲ ماهه" },
  { months: 3, key: "3" as const, label: "۳ ماهه" },
];
const TIER = { free: "رایگان", trial: "دوره‌ی آزمایشی", pro: "اشتراک فعال" } as const;
const PAID_PERKS = ["شاگرد نامحدود", "پرتال شاگرد", "برنامه‌ی تمرینی و غذایی", "کتابخانه‌ی حرکت‌ها", "گزارش درآمد"];

const money = (x: number) => `${n(x)} تومان`;
const cardGroups = (c: string) => c.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");

/** Plans: 1 / 2 / 3 months, priced separately for teachers and coaches. Pay online (instant card-to-card) or by hand. */
export default function PlansPage() {
  const me = useMe();
  const p = me.plan;
  const [months, setMonths] = useState(3);
  const [copied, setCopied] = useState("");
  const [invoice, setInvoice] = useState<PlanInvoice | null>(null);
  const [busy, setBusy] = useState(false);
  const [payErr, setPayErr] = useState("");

  // while an invoice waits for the transfer, ask for its state every few seconds
  const waiting = invoice?.status === "pending";
  useEffect(() => {
    if (!invoice || !waiting) return;
    const t = setInterval(() => {
      api<PlanInvoice>(`/plan/invoices/${invoice.id}`).then(setInvoice).catch(() => {});
    }, 5000);
    return () => clearInterval(t);
  }, [invoice, waiting]);
  // paid: reload so the new plan shows everywhere
  const paid = invoice?.status === "paid";
  useEffect(() => {
    if (!paid) return;
    const t = setTimeout(() => window.location.assign("/plans"), 2500);
    return () => clearTimeout(t);
  }, [paid]);

  if (!p) return <p className="text-muted">این صفحه مخصوص مربی‌ها و معلم‌هاست.</p>;

  const who = me.role === "coach" ? "مربی‌ها" : "معلم‌ها";
  const prices = p.prices ?? { "1": 0, "2": 0, "3": 0 };
  const monthly = prices["1"];
  const perMonth = (key: "1" | "2" | "3", m: number) => (prices[key] > 0 ? Math.round(prices[key] / m) : 0);
  const bestKey = DURATIONS.filter((d) => d.months > 1 && prices[d.key] > 0)
    .sort((a, b) => perMonth(a.key, a.months) - perMonth(b.key, b.months))[0]?.key;
  const chosen = DURATIONS.find((d) => d.months === months) ?? DURATIONS[2];
  const amount = prices[chosen.key];
  const freeMax = p.freeMaxStudents ?? 5;

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* the number is on screen: it can be copied by hand */
    }
  };

  const startPay = async () => {
    setBusy(true); setPayErr("");
    try {
      setInvoice(await api<PlanInvoice>("/plan/checkout", { method: "POST", body: { months } }));
    } catch (e) {
      setPayErr(e instanceof Error ? e.message : "خطا");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-black">پلن‌ها</h1>
        <p className="text-sm leading-7 text-muted">قیمت‌های زیر مخصوص {who} است. با اشتراک، شاگرد نامحدود و همه‌ی امکانات باز می‌شود.</p>
        <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
          <span className={`rounded-full px-3 py-1 font-black ring-1 ${p.tier === "free" ? "bg-panel/60 text-fg/70 ring-line" : "bg-lime/15 text-lime ring-lime/30"}`}>
            {TIER[p.tier]}
          </span>
          {p.endsAt && <span className="text-muted">تا {dateFa(p.endsAt)} ({n(p.daysLeft)} روز دیگر)</span>}
        </div>
      </div>

      <div role="radiogroup" aria-label="مدت اشتراک" className="grid gap-3 sm:grid-cols-3">
        {DURATIONS.map((d) => {
          const price = prices[d.key];
          const pm = perMonth(d.key, d.months);
          const save = d.months > 1 && monthly > 0 && pm > 0 ? Math.round((1 - pm / monthly) * 100) : 0;
          const on = months === d.months;
          return (
            <button
              key={d.key} type="button" role="radio" aria-checked={on} onClick={() => setMonths(d.months)}
              className={`relative flex min-h-[132px] flex-col items-center justify-center gap-1 rounded-2xl border p-5 text-center transition-all ${
                on ? "border-neon/70 bg-neon/10 shadow-[0_0_24px_-8px_rgb(var(--neon)/.6)]" : "border-line bg-panel/60 hover:border-neon/40"
              }`}
            >
              {bestKey === d.key && (
                <span className="absolute -top-2.5 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-black text-bg rtl:translate-x-1/2">
                  به‌صرفه‌ترین
                </span>
              )}
              <span className="text-sm text-muted">{d.label}</span>
              <span className="text-xl font-black">{price > 0 ? money(price) : "استعلام قیمت"}</span>
              {d.months > 1 && pm > 0 && <span className="text-xs text-fg/70">ماهی {money(pm)}</span>}
              {save > 0 && <span className="text-xs font-bold text-lime">{n(save)}٪ ارزان‌تر از ماهانه</span>}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Spot className="p-5">
          <p className="font-black">رایگان</p>
          <ul className="mt-3 space-y-2 text-sm text-fg/80">
            {[`تا ${n(freeMax)} شاگرد`, "ثبت جلسه و حضور و غیاب", "پیگیری شهریه و دوره‌ها"].map((x) => (
              <li key={x} className="flex items-center gap-2"><span className="text-muted" aria-hidden="true">✓</span>{x}</li>
            ))}
          </ul>
        </Spot>
        <Spot className="p-5">
          <p className="font-black text-neon">اشتراک</p>
          <p className="mt-1 text-xs text-muted">همه‌ی امکانات رایگان، به‌علاوه:</p>
          <ul className="mt-3 space-y-2 text-sm text-fg/80">
            {PAID_PERKS.map((x) => (
              <li key={x} className="flex items-center gap-2"><span className="text-lime" aria-hidden="true">✓</span>{x}</li>
            ))}
          </ul>
        </Spot>
      </div>

      {p.onlinePay && (
        <Spot className="space-y-4 p-5 sm:p-6">
          <h2 className="text-lg font-black">پرداخت آنلاین اشتراک {chosen.label}</h2>

          {!invoice && (
            <>
              <p className="text-sm leading-7 text-fg/85">
                مبلغ را کارت‌به‌کارت می‌کنید و بعد از شناسایی پرداخت، اشتراک خودکار و فوری فعال می‌شود.
              </p>
              <button type="button" className="btn-primary w-full justify-center sm:w-auto" disabled={busy || !(amount > 0)} onClick={startPay}>
                {busy ? "در حال ساخت فاکتور…" : amount > 0 ? `پرداخت ${money(amount)}` : "قیمت این پلن هنوز تنظیم نشده"}
              </button>
            </>
          )}

          {invoice && invoice.status === "pending" && (
            <div className="space-y-4">
              {invoice.mode === "sandbox" && (
                <p className="rounded-lg bg-amber/10 px-3 py-2 text-xs font-bold text-amber">حالت آزمایشی: پرداخت واقعی انجام نمی‌شود.</p>
              )}
              <div className="rounded-2xl border border-neon/40 bg-neon/5 p-4">
                <p className="text-xs text-muted">مبلغ دقیق برای واریز (ریال)</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <p dir="ltr" className="text-start text-2xl font-black tracking-wide">{n(invoice.finalRial)}</p>
                  <button type="button" className="btn-ghost" onClick={() => copy("amount", String(invoice.finalRial))}>
                    {copied === "amount" ? "کپی شد ✓" : "کپی مبلغ"}
                  </button>
                </div>
                <p className="mt-2 text-xs leading-6 text-amber">
                  حتماً دقیقاً همین مبلغ را با تمام ارقام (ریال) واریز کنید. پرداخت شما از روی همین مبلغ شناسایی می‌شود.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted">شماره‌ی کارت مقصد</p>
                  <p dir="ltr" className="select-all text-start text-lg font-black tracking-wider">{cardGroups(invoice.card)}</p>
                </div>
                <button type="button" className="btn-ghost" onClick={() => copy("card", invoice.card.replace(/\D/g, ""))}>
                  {copied === "card" ? "کپی شد ✓" : "کپی شماره‌ی کارت"}
                </button>
              </div>
              <p className="flex items-center gap-2 text-sm text-fg/80" role="status">
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-neon" aria-hidden="true" />
                در انتظار پرداخت… بعد از واریز، این صفحه خودش به‌روز می‌شود.
              </p>
              {invoice.payLink && (
                <a href={invoice.payLink} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex">
                  باز کردن صفحه‌ی پرداخت
                </a>
              )}
            </div>
          )}

          {invoice && invoice.status === "paid" && (
            <p role="status" className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-3 text-sm font-bold text-lime">
              پرداخت تأیید شد و اشتراک شما فعال شد. در حال به‌روزرسانی…
            </p>
          )}

          {invoice && (invoice.status === "expired" || invoice.status === "canceled") && (
            <div className="space-y-3">
              <p className="text-sm text-amber">این فاکتور منقضی شده است. اگر پرداخت کرده‌اید با پشتیبانی تماس بگیرید، وگرنه فاکتور تازه بسازید.</p>
              <button type="button" className="btn-primary" disabled={busy} onClick={() => { setInvoice(null); startPay(); }}>
                ساخت فاکتور تازه
              </button>
            </div>
          )}

          {payErr && <p role="alert" className="text-sm text-rose">{payErr}</p>}
        </Spot>
      )}

      <Spot className="space-y-4 p-5 sm:p-6">
        <h2 className="text-lg font-black">{p.onlinePay ? "روش دیگر: پرداخت کارت‌به‌کارت دستی" : `نحوه‌ی خرید اشتراک ${chosen.label}`}</h2>
        <ol className="space-y-3 text-sm leading-7 text-fg/85">
          <li>۱. مدت اشتراک را بالا انتخاب کنید{amount > 0 ? <>؛ مبلغ <b className="text-fg">{money(amount)}</b> است.</> : "."}</li>
          <li>۲. {p.payCard ? "مبلغ را به این کارت واریز کنید:" : "برای دریافت شماره‌ی کارت با پشتیبانی تماس بگیرید."}</li>
        </ol>
        {p.payCard && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel/60 px-4 py-3">
            <div className="min-w-0">
              <p dir="ltr" className="select-all text-start text-lg font-black tracking-wider">{cardGroups(p.payCard.number)}</p>
              {p.payCard.holder && <p className="mt-0.5 text-xs text-muted">به نام {p.payCard.holder}</p>}
            </div>
            <button type="button" className="btn-ghost" onClick={() => copy("manual", p.payCard!.number.replace(/\D/g, ""))}>
              {copied === "manual" ? "کپی شد ✓" : "کپی شماره‌ی کارت"}
            </button>
          </div>
        )}
        <p className="text-sm leading-7 text-fg/85">
          ۳. تصویر رسید را برای پشتیبانی بفرستید
          {p.contact ? <>: <span dir="ltr" className="font-bold text-neon">{p.contact}</span></> : "."} بعد از تأیید، اشتراک شما فعال می‌شود.
        </p>
        <p className="border-t border-line pt-4 text-xs leading-6 text-muted">
          روزهای اشتراک بعد از باقی‌مانده‌ی دوره‌ی آزمایشی یا اشتراک فعلی شما اضافه می‌شوند. با تمام شدن اشتراک، اطلاعات شما پاک یا پنهان نمی‌شود.
        </p>
      </Spot>
    </div>
  );
}
