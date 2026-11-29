"use client";
import { use, useEffect, useState } from "react";
import { publicGroupApi, RegistrationPayment } from "@/components/groups/RegistrationPayment";
import { Card, Chip, CopyButton, SeatMeter } from "@/components/groups/ui";
import { Group, slotsByDay, slotsOf, weekdays, faNum, endTime } from "@/lib/groups";
import { dateFa, n, toman } from "@/lib/format";

type Public = Group & { seatsLeft: number; message: string };

/** The public page of a class: what it is, the weekly timetable, the fee, seats left and the sign-up form. */
export default function JoinClass({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const base = `/public/classes/${slug}`;
  const [g, setG] = useState<Public>();
  const [token, setToken] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", website: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const read = () => setToken(new URLSearchParams(location.hash.slice(1)).get("registration") ?? "");
    read();
    window.addEventListener("hashchange", read);
    publicGroupApi<Public>(base).then(setG).catch((e: Error) => setError(e.message));
    return () => window.removeEventListener("hashchange", read);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await publicGroupApi<{ token: string }>(`${base}/register`, form);
      location.hash = `registration=${r.token}`;
      setToken(r.token);
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };

  const days = g ? slotsByDay(slotsOf(g)) : [];

  return (
    <main dir="rtl" className="mx-auto max-w-2xl space-y-5 px-4 py-8 sm:py-12">
      <p className="text-lg font-black text-neon" dir="ltr">CUBE Class</p>
      {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      {!g && !error && <p role="status" className="text-sm text-muted">در حال دریافت کلاس…</p>}

      {token && (
        <>
          <Card title="پیگیری ثبت‌نام">
            <p className="text-sm leading-7 text-fg/80">این لینک مخصوص شماست. آن را نگه دارید و در اختیار دیگران نگذارید؛ هر کس آن را داشته باشد وضعیت و پرداخت شما را می‌بیند.</p>
            <div className="mt-3"><CopyButton text={() => location.href} label="کپی لینک پیگیری" className="btn-primary" /></div>
          </Card>
          <RegistrationPayment path={`/public/registrations/${token}`} />
        </>
      )}

      {g && !token && (
        <>
          <header className="space-y-3">
            <h1 className="text-3xl font-black leading-tight">{g.title}</h1>
            <div className="flex flex-wrap gap-2">
              {g.language && <Chip tone="blue">{g.language}</Chip>}
              <Chip>{g.mode === "online" ? "آنلاین" : "حضوری"}</Chip>
            </div>
            {g.description && <p className="whitespace-pre-wrap leading-8 text-fg/80">{g.description}</p>}
          </header>

          <Card title="برنامه‌ی هفتگی">
            <ul className="space-y-2">
              {days.map((d) => (
                <li key={d.day} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg/40 px-3 py-2">
                  <span className="font-black">{weekdays[d.day]}</span>
                  <span className="flex flex-wrap gap-2 text-sm">
                    {d.times.map((t, i) => <Chip key={i} tone="blue">{faNum(t.start)} تا {faNum(endTime(t.start, t.durationMin))}</Chip>)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">شروع از {dateFa(`${g.startDate}T12:00:00+03:30`)} · جمعاً {n(g.sessionCount)} جلسه</p>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-panel/60 p-4">
              <p className="text-xs text-muted">شهریه‌ی هر نفر برای کل دوره</p>
              <p className="mt-1 text-xl font-black">{toman(g.fee)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-panel/60 p-4"><SeatMeter occupied={Math.max(0, g.capacity - g.seatsLeft)} capacity={g.capacity} /><p className="mt-2 text-xs text-muted">{n(g.seatsLeft)} صندلی خالی</p></div>
          </div>

          {g.registrationOpen ? (
            <Card title="ثبت‌نام" hint="نام و موبایل شما فقط برای بررسی ثبت‌نام در اختیار معلم این کلاس قرار می‌گیرد.">
              <form className="space-y-4" onSubmit={submit}>
                <div><label className="label" htmlFor="r-name">نام و نام خانوادگی</label><input id="r-name" className="input" required autoComplete="name" maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><label className="label" htmlFor="r-phone">شماره‌ی موبایل</label><input id="r-phone" className="input" dir="ltr" required inputMode="tel" autoComplete="tel" placeholder="09…" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                <div hidden aria-hidden="true"><input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
                <button className="btn-primary w-full justify-center" disabled={busy}>{busy ? "در حال ارسال…" : "ارسال درخواست ثبت‌نام"}</button>
                <p className="text-xs leading-6 text-muted">بعد از ارسال، یک لینک خصوصی برای پیگیری و پرداخت شهریه می‌گیرید.</p>
              </form>
            </Card>
          ) : (
            <p className="rounded-2xl border border-amber/30 bg-amber/10 p-4 text-sm leading-7 text-amber">{g.message || "ثبت‌نام این کلاس فعلاً بسته است."}</p>
          )}
        </>
      )}
    </main>
  );
}
