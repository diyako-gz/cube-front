"use client";
import { CardSetupNote } from "@/components/CardSetupNote";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, recordPayment } from "@/lib/api";
import { DAYS } from "@/lib/coach";
import { dateLongFa, n, timeFa, toman } from "@/lib/format";
import { jalaliMonth } from "@/lib/jalali";
import { cumulativeSeries } from "@/lib/income";
import { useMe } from "@/components/Shell";
import { AreaChart } from "@/components/AreaChart";
import { Beads } from "@/components/Beads";
import CubeLoader from "@/components/CubeLoader";
import { CountUp } from "@/components/CountUp";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { RequestsPanel } from "@/components/RequestsPanel";
import { Ring } from "@/components/Ring";
import { SessionRow } from "@/components/SessionRow";
import { Spot } from "@/components/Spot";
import { StatusBadge } from "@/components/StatusBadge";
import { TransfersPanel } from "@/components/TransfersPanel";
import { LinkIcon } from "@/components/coach/Icons";
import type { CoachOverview, Dashboard, IncomeReport, Student } from "@/lib/types";

export default function CoachDashboardPage() {
  const me = useMe();
  const [d, setD] = useState<Dashboard | null>(null);
  const [o, setO] = useState<CoachOverview | null>(null);
  const [inc, setInc] = useState<IncomeReport | null>(null);
  const [err, setErr] = useState("");
  const month = useMemo(() => jalaliMonth(0), []);
  const reportsOpen = me.plan?.reports !== false; // the income report is part of the subscription

  const load = useCallback(() => {
    api<Dashboard>("/dashboard").then(setD).catch((e: Error) => setErr(e.message));
    api<CoachOverview>("/coach/overview").then(setO).catch((e: Error) => setErr(e.message));
    if (reportsOpen) {
      api<IncomeReport>(`/reports/income?from=${encodeURIComponent(month.from.toISOString())}&to=${encodeURIComponent(month.to.toISOString())}`)
        .then(setInc).catch(() => {});
    }
  }, [month]);
  useEffect(load, [load]);

  const pay = async (s: Student) => {
    if (!confirm(`پرداخت ${toman(s.price)} از ${s.name} ثبت شود؟`)) return;
    try { if (await recordPayment(s.id, {})) load(); }
    catch (e) { alert(e instanceof Error ? e.message : "خطا"); }
  };

  const series = useMemo(() => (inc ? cumulativeSeries(inc, month.days, true) : []), [inc, month]);

  // athletes that still lack a program, one row per athlete
  const gaps = useMemo(() => {
    if (!o) return [];
    const map = new Map<string, { id: string; name: string; workout: boolean; meal: boolean }>();
    o.noWorkout.forEach((a) => map.set(a.id, { id: a.id, name: a.name, workout: true, meal: false }));
    o.noMeal.forEach((a) => map.set(a.id, { ...(map.get(a.id) ?? { id: a.id, name: a.name, workout: false }), meal: true }));
    return Array.from(map.values());
  }, [o]);

  if (err) return <p className="text-rose">{err}</p>;
  if (!d || !o) return <CubeLoader fullScreen={false} text="در حال بارگذاری " />;

  const todayLabel = dateLongFa(new Date().toISOString());
  const sessionsToday = [...d.pendingSessions, ...d.upcomingSessions].filter((s) => dateLongFa(s.startsAt) === todayLabel).length;
  const paidPct = d.students ? d.paid / d.students : 0;
  const planPct = o.athletes ? o.withWorkout / o.athletes : 0;

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Spot className="dashboard-hero flex flex-col justify-between p-8 sm:p-10">
          <div>
            <p className="text-sm text-muted">{todayLabel}</p>
            <h1 className="h-page mt-3 text-4xl leading-tight sm:text-5xl">{me.name}، سلام</h1>
            <p className="mt-4 max-w-md leading-8 text-fg/70">
              {o.todayList.length > 0 ? `امروز ${n(o.todayList.length)} ورزشکار تمرین دارند` : "امروز برای هیچ ورزشکاری تمرین ثبت نشده است"}
              {sessionsToday > 0 && ` و ${n(sessionsToday)} جلسه‌ی حضوری در برنامه‌ی شماست`}.
              {gaps.length > 0 && ` ${n(gaps.length)} ورزشکار هنوز برنامه‌ی کامل ندارند.`}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/coach/athletes" className="btn-primary">ورزشکاران</Link>
            <Link href="/coach/library" className="btn-ghost">کتابخانه‌ی حرکت‌ها</Link>
            <Link href="/coach/schedule" className="btn-ghost">افزودن جلسه</Link>
          </div>
        </Spot>

        {!reportsOpen ? (
          <Spot className="dashboard-income p-6">
            <p className="text-sm text-muted">شهریه‌ی دریافتی {month.label}</p>
            <p className="mt-3 text-sm leading-7 text-fg/70">گزارش درآمد با اشتراک فعال می‌شود.</p>
            <Link href="/plans" className="btn-ghost mt-4 inline-flex">مشاهده‌ی اشتراک‌ها</Link>
          </Spot>
        ) : (
        <Spot className="dashboard-income p-6">
          <p className="text-sm text-muted">شهریه‌ی دریافتی {month.label}</p>
          <p className="glow mt-2 text-3xl font-black">{inc ? <CountUp value={inc.total} format={toman} /> : "…"}</p>
          <div className="mt-4"><AreaChart values={series.map((p) => p.total)} interactive={false} /></div>
        </Spot>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Spot className="metric-card metric-students spot-lift p-5">
          <p className="glow text-4xl font-black"><CountUp value={o.athletes} format={n} /></p>
          <p className="mt-1 text-sm text-muted">ورزشکار</p>
        </Spot>
        <Spot className="metric-card metric-paid spot-lift flex items-center gap-4 p-5">
          <Ring value={paidPct} size={68} stroke={7}><span className="text-sm font-black">{n(Math.round(paidPct * 100))}٪</span></Ring>
          <div>
            <p className="text-sm font-bold">شهریه‌ی پرداخت‌شده</p>
            <p className="mt-1 text-xs text-muted">{n(d.paid)} از {n(d.students)}</p>
          </div>
        </Spot>
        <Spot className="metric-card metric-unpaid spot-lift p-5">
          <p className="text-4xl font-black text-rose"><CountUp value={d.unpaid} format={n} /></p>
          <p className="mt-1 text-sm text-muted">منتظر پرداخت</p>
          {d.outstanding > 0 && <p className="mt-1 text-xs text-fg/60">{toman(d.outstanding)}</p>}
        </Spot>
        <Spot className="metric-card metric-sessions spot-lift flex items-center gap-4 p-5">
          <Ring value={planPct} size={68} stroke={7}><span className="text-sm font-black">{n(Math.round(planPct * 100))}٪</span></Ring>
          <div>
            <p className="text-sm font-bold">دارای برنامه‌ی تمرین</p>
            <p className="mt-1 text-xs text-muted">{n(o.withWorkout)} از {n(o.athletes)}، غذایی {n(o.withMeal)}</p>
          </div>
        </Spot>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="h-sec">تمرین امروز ({DAYS[o.today]})</h2>
          {o.athletes === 0 && <Link href="/coach/athletes" className="text-xs text-neon hover:underline">افزودن اولین ورزشکار</Link>}
        </div>
        {o.todayList.length === 0 ? (
          <Spot className="p-6 text-sm text-muted">
            {o.athletes === 0 ? "با افزودن ورزشکار و نوشتن برنامه‌اش، تمرین‌های امروز اینجا دیده می‌شود." : "برای امروز تمرینی ثبت نشده یا همه در روز استراحت‌اند."}
          </Spot>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {o.todayList.map((t) => (
              <li key={t.athleteId}>
                <Spot href={`/coach/athletes/${t.athleteId}?tab=workout`} className="spot-lift block p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-bold">{t.name}</p>
                    {t.supersets > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pink/15 px-2 py-0.5 text-xs font-bold text-pink ring-1 ring-pink/40" title="این روز سوپرست دارد">
                        <LinkIcon className="h-3 w-3" />{n(t.supersets)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-fg/80">{t.title || "تمرین امروز"}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.muscles.map((m) => <span key={m} className="rounded-full bg-neon/10 px-2 py-0.5 text-xs text-neon">{m}</span>)}
                  </div>
                  <p className="mt-3 text-xs text-muted">{n(t.exercises)} حرکت</p>
                </Spot>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CardSetupNote />
      <TransfersPanel onChange={load} />
      <RequestsPanel onChange={load} />

      {d.pendingSessions.length > 0 && (
        <section className="rounded-3xl border border-amber/30 bg-amber/[0.04] p-6">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 animate-pulseGlow rounded-full bg-amber" style={{ boxShadow: "0 0 12px rgb(var(--amber))" }} />
            <h2 className="font-bold text-amber">جلسه‌هایی که منتظر ثبت‌اند</h2>
          </div>
          <p className="mt-1 text-xs text-muted">با ثبت «برگزار شد»، یک جلسه از بسته‌ی ورزشکار کم می‌شود.</p>
          <ul className="mt-3">{d.pendingSessions.map((s) => <SessionRow key={s.id} s={s} onChange={load} dateLabel={dateLongFa(s.startsAt)} />)}</ul>
        </section>
      )}

      <FeedbackPanel />

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="h-sec mb-3">نیاز به برنامه</h2>
          {gaps.length === 0 ? (
            <Spot className="p-6 text-sm text-muted">{o.athletes === 0 ? "هنوز ورزشکاری ثبت نشده است." : "همه‌ی ورزشکاران برنامه‌ی تمرین و غذایی دارند."}</Spot>
          ) : (
            <ul className="space-y-3">
              {gaps.slice(0, 6).map((g) => (
                <li key={g.id}>
                  <Spot className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <Link href={`/coach/athletes/${g.id}`} className="font-bold hover:text-neon">{g.name}</Link>
                    <span className="flex gap-2">
                      {g.workout && <Link href={`/coach/athletes/${g.id}?tab=workout`} className="btn-ghost btn-sm">نوشتن برنامه‌ی تمرین</Link>}
                      {g.meal && <Link href={`/coach/athletes/${g.id}?tab=meals`} className="btn-ghost btn-sm">نوشتن برنامه‌ی غذایی</Link>}
                    </span>
                  </Spot>
                </li>
              ))}
              {gaps.length > 6 && <li className="text-center text-xs text-muted">و {n(gaps.length - 6)} ورزشکار دیگر</li>}
            </ul>
          )}
          {o.stale.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-2 text-xs font-bold text-amber">برنامه‌ی بیش از ۴ هفته قدیمی</h3>
              <ul className="space-y-2">
                {o.stale.slice(0, 4).map((a) => (
                  <li key={a.id}><Link href={`/coach/athletes/${a.id}?tab=workout`} className="text-sm text-fg/80 hover:text-neon">{a.name}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <h2 className="h-sec mb-3">شهریه و پیگیری</h2>
          {d.needsAttention.length === 0 ? (
            <Spot className="p-6 text-sm text-muted">همه‌چیز مرتب است.</Spot>
          ) : (
            <ul className="space-y-3">
              {d.needsAttention.map((s) => (
                <li key={s.id}>
                  <Spot className="spot-lift flex items-center gap-4 p-4">
                    <Ring value={s.sessionsTotal ? s.sessionsHeld / s.sessionsTotal : 0} size={56} stroke={6}><span className="text-sm font-black">{n(s.sessionsLeft)}</span></Ring>
                    <div className="min-w-0 flex-1">
                      <Link href={`/coach/athletes/${s.id}?tab=payments`} className="block truncate font-bold hover:text-neon">{s.name}</Link>
                      <div className="mt-1.5 flex items-center gap-2"><StatusBadge status={s.paymentStatus} /><Beads total={s.sessionsTotal} left={s.sessionsLeft} /></div>
                    </div>
                    <button onClick={() => pay(s)} className="btn-neon btn-sm">ثبت پرداخت</button>
                  </Spot>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section>
        <h2 className="h-sec mb-3">جلسه‌های پیش رو</h2>
        {d.upcomingSessions.length === 0 ? (
          <Spot className="p-6 text-sm text-muted">جلسه‌ای در پیش نیست. از «جلسه‌ها» جلسه اضافه کنید.</Spot>
        ) : (
          <ul className="timeline">
            {d.upcomingSessions.map((s) => (
              <li key={s.id} className="py-1.5">
                <Spot className="spot-lift flex items-center justify-between gap-3 px-5 py-4">
                  <span className="font-bold">{s.studentName}</span>
                  <span className="text-sm text-muted">{dateLongFa(s.startsAt)}، {timeFa(s.startsAt)}</span>
                </Spot>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
