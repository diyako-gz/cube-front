"use client";
import { useEffect, useState } from "react";
import { api, apiUpload, API } from "@/lib/api";
import { dateFa, n, toman } from "@/lib/format";
import { GroupSession, Receipt, endTime, faNum, localTehran } from "@/lib/groups";
import { Card, Chip, CopyButton, StatusChip } from "@/components/groups/ui";

export async function publicGroupApi<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(API + path, {
    method: body === undefined ? "GET" : "POST", headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "خطای ارتباط");
  return data;
}

type Data = {
  name: string; classTitle: string; status: string; fee: number; paid: number; due: number; canPay: boolean;
  card?: string; holder?: string; location?: string; receipts: Receipt[]; sessions?: GroupSession[];
};

const cardGroups = (c: string) => c.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");

/** A member's page: status, what is owed, how to pay (card + receipt), and the sessions. Private link or logged-in student. */
export function RegistrationPayment({ path, authenticated = false }: { path: string; authenticated?: boolean }) {
  const [d, setD] = useState<Data>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [amount, setAmount] = useState("");
  const [file, setFile] = useState<File>();

  const load = () => (authenticated ? api<Data>(path) : publicGroupApi<Data>(path)).then(setD).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!d) return <p role={error ? "alert" : "status"} className="text-sm text-muted">{error || "در حال دریافت…"}</p>;

  const pct = d.fee > 0 ? Math.min(100, Math.round((d.paid / d.fee) * 100)) : 100;
  const waiting = d.receipts.some((r) => r.status === "submitted");
  const isUrl = /^https?:\/\//i.test(d.location ?? "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true); setError("");
    try {
      const f = new FormData();
      f.set("amount", amount);
      f.set("receipt", file);
      if (authenticated) await apiUpload(`${path}/receipt`, f);
      else {
        const r = await fetch(`${API}${path}/receipt`, { method: "POST", body: f });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
      }
      await load();
      setAmount(""); setFile(undefined);
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-black">{d.classTitle}</h2>
          <p className="mt-1 text-sm text-muted">{d.name}</p>
        </div>
        <StatusChip status={d.status} />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
        {[["شهریه", d.fee, ""], ["پرداخت‌شده", d.paid, "text-lime"], ["مانده", d.due, d.due > 0 ? "text-amber" : "text-lime"]].map(([label, v, tone]) => (
          <div key={label as string} className="rounded-2xl border border-line bg-panel/60 p-3">
            <p className="text-xs text-muted">{label}</p>
            <p className={`mt-1 text-sm font-black sm:text-base ${tone}`}>{n(v as number)}</p>
            <p className="text-[10px] text-muted">ریال</p>
          </div>
        ))}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="درصد پرداخت"><div className="h-full rounded-full bg-lime" style={{ width: `${pct}%` }} /></div>

      {d.location && (
        <Card title="محل یا لینک جلسه">
          {isUrl ? <a className="break-all text-neon underline" dir="ltr" href={d.location} target="_blank" rel="noopener noreferrer">{d.location}</a> : <p className="break-words leading-7">{d.location}</p>}
        </Card>
      )}

      {d.canPay && (
        <Card title="پرداخت شهریه" hint="کارت‌به‌کارت کنید و عکس رسید را بفرستید. پرداخت بعد از تأیید معلم ثبت می‌شود.">
          <form className="space-y-4" onSubmit={submit}>
            {d.card && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon/30 bg-neon/5 p-4">
                <div className="min-w-0">
                  <p className="text-xs text-muted">شماره‌ی کارت مقصد</p>
                  <p dir="ltr" className="select-all text-start text-lg font-black tracking-wider">{cardGroups(d.card)}</p>
                  {d.holder && <p className="mt-0.5 text-xs text-muted">به نام {d.holder}</p>}
                </div>
                <CopyButton text={d.card.replace(/\D/g, "")} label="کپی شماره‌ی کارت" />
              </div>
            )}
            <div>
              <label className="label" htmlFor="pay-amount">مبلغ واریزی (ریال)</label>
              <input id="pay-amount" className="input" type="number" inputMode="numeric" required min={1} max={d.due} value={amount} onChange={(e) => setAmount(e.target.value)} />
              <div className="mt-2"><button type="button" className="btn-ghost btn-sm" onClick={() => setAmount(String(d.due))}>کل مانده ({toman(d.due)})</button></div>
            </div>
            <div>
              <label className="label" htmlFor="pay-file">عکس رسید (حداکثر ۸ مگابایت)</label>
              <label htmlFor="pay-file" className="flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-line px-4 text-center text-sm text-fg/75 hover:border-neon/50">
                {file ? <span className="break-all font-bold text-neon">{file.name}</span> : "برای انتخاب عکس رسید لمس کنید"}
              </label>
              <input id="pay-file" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" required onChange={(e) => setFile(e.target.files?.[0])} />
            </div>
            <button className="btn-primary w-full justify-center" disabled={busy || waiting}>{busy ? "در حال ارسال…" : waiting ? "رسید قبلی در حال بررسی است" : "ارسال رسید"}</button>
          </form>
        </Card>
      )}
      {!d.canPay && d.due > 0 && <p className="rounded-xl border border-line bg-panel/60 p-3 text-sm leading-7 text-muted">پرداخت در وضعیت فعلی فعال نیست؛ با معلم هماهنگ کنید.</p>}
      {!d.canPay && d.due === 0 && d.fee > 0 && <p className="rounded-xl border border-lime/30 bg-lime/10 p-3 text-sm font-bold text-lime">شهریه‌ی شما تسویه شده است ✓</p>}

      {d.receipts.length > 0 && (
        <Card title="رسیدهای شما">
          <ul className="divide-y divide-line">
            {d.receipts.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-bold">{toman(r.amount)}</span>
                <StatusChip status={r.status} />
                {r.note && <span className="w-full text-xs leading-6 text-muted">{r.note}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {d.sessions && d.sessions.length > 0 && (
        <Card title="جلسه‌های کلاس">
          <ul className="space-y-2">
            {d.sessions.map((s) => {
              const t = localTehran(s.startsAt).slice(11, 16);
              return (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg/40 px-3 py-2 text-sm">
                  <span className="font-bold">{dateFa(s.startsAt)}</span>
                  <span className="text-xs text-muted">{faNum(t)} تا {faNum(endTime(t, s.durationMin))}</span>
                  <StatusChip status={s.status} />
                  {s.notes && <span className="w-full text-xs leading-6 text-muted">{s.notes}</span>}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      <button type="button" className="btn-ghost" onClick={load}>تازه‌سازی وضعیت</button>
      {d.status === "pending" && <Chip tone="amber">درخواست شما در انتظار تأیید معلم است</Chip>}
    </section>
  );
}
