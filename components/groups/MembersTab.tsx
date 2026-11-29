"use client";
import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { n, toman } from "@/lib/format";
import { Member, statusFa } from "@/lib/groups";
import { Avatar, Card, Chip, Empty, PromptModal, StatusChip } from "@/components/groups/ui";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import type { TabProps } from "@/components/groups/tabTypes";

export type StudentOption = { id: string; name: string; phone?: string };
const STATUSES = ["all", "pending", "approved", "waitlist", "rejected", "withdrawn"] as const;
type Filter = (typeof STATUSES)[number];

const waLink = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return `https://wa.me/${d.startsWith("0") ? "98" + d.slice(1) : d}`;
};

type Dialog = { kind: "fee" | "pay"; m: Member } | null;

export function MembersTab({ d, base, locked, busy, run, share, publicLink, students }: TabProps & { students: StudentOption[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [form, setForm] = useState({ name: "", phone: "", student: "", fee: "", status: "approved" });

  const counts = useMemo(
    () => Object.fromEntries(STATUSES.map((s) => [s, s === "all" ? d.members.length : d.members.filter((m) => m.status === s).length])) as Record<Filter, number>,
    [d.members],
  );
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return d.members.filter((m) => (filter === "all" || m.status === filter) && (!t || `${m.name} ${m.phone}`.toLowerCase().includes(t)));
  }, [d.members, filter, q]);
  const paged = useShowMore(shown, `${filter}|${q}`);

  const setStatus = (m: Member, status: string) => run(() => api(`${base}/members/${m.id}`, { method: "PUT", body: { status } }));

  return (
    <div className="space-y-5">
      <Card
        title="افزودن عضو"
        hint="زبان‌آموز را خودتان اضافه کنید. لینک خصوصی پرداخت او کپی می‌شود تا برایش بفرستید."
        action={<button type="button" className="btn-ghost btn-sm" onClick={() => setAdding(!adding)} aria-expanded={adding}>{adding ? "بستن" : "+ عضو جدید"}</button>}
      >
        {adding && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                const r = await api<{ token: string }>(`${base}/members`, {
                  method: "POST",
                  body: { name: form.name, phone: form.phone, status: form.status, studentId: form.student, ...(form.fee !== "" ? { fee: +form.fee } : {}) },
                });
                await share(`${publicLink()}#registration=${r.token}`, `لینک خصوصی پرداخت «${form.name}» کپی شد`);
                setForm({ name: "", phone: "", student: "", fee: "", status: "approved" });
                setAdding(false);
              });
            }}
          >
            <fieldset disabled={locked || busy} className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="m-student">زبان‌آموز موجود (اختیاری)</label>
                <select
                  id="m-student" className="input" value={form.student}
                  onChange={(e) => {
                    const s = students.find((x) => x.id === e.target.value);
                    setForm({ ...form, student: e.target.value, ...(s ? { name: s.name, phone: s.phone ?? "" } : {}) });
                  }}
                >
                  <option value="">عضو جدید بدون حساب کاربری</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div><label className="label" htmlFor="m-name">نام و نام خانوادگی *</label><input id="m-name" required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><label className="label" htmlFor="m-phone">موبایل *</label><input id="m-phone" required dir="ltr" inputMode="tel" placeholder="09…" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><label className="label" htmlFor="m-fee">شهریه‌ی اختصاصی (ریال، اختیاری)</label><input id="m-fee" type="number" inputMode="numeric" min={0} className="input" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} /></div>
              <div>
                <label className="label" htmlFor="m-status">وضعیت</label>
                <select id="m-status" className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {["approved", "pending", "waitlist"].map((s) => <option key={s} value={s}>{statusFa[s]}</option>)}
                </select>
              </div>
              <button className="btn-primary sm:col-span-2 justify-center">افزودن عضو</button>
            </fieldset>
          </form>
        )}
      </Card>

      <div className="space-y-3">
        <input className="input" type="search" placeholder="جستجوی نام یا موبایل…" aria-label="جستجوی عضو" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت اعضا">
          {STATUSES.filter((s) => s === "all" || counts[s] > 0 || s === filter).map((s) => (
            <button
              key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-bold transition-colors ${filter === s ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"}`}
            >
              {s === "all" ? "همه" : statusFa[s]} <span className="text-xs opacity-70">{n(counts[s])}</span>
            </button>
          ))}
        </div>
      </div>

      {d.members.length === 0 && <Empty title="هنوز عضوی ندارید" text="لینک ثبت‌نام را از تب «اشتراک‌گذاری» برای زبان‌آموزها بفرستید یا خودتان عضو اضافه کنید." />}

      <ul className="space-y-3">
        {paged.visible.map((m) => (
          <li key={m.id}>
            <article className="rounded-2xl border border-line bg-panel/60 p-4">
              <div className="flex items-start gap-3">
                <Avatar name={m.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="truncate font-black">{m.name}</h3>
                    <StatusChip status={m.status} />
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <a className="text-neon" dir="ltr" href={`tel:${m.phone}`}>{m.phone}</a>
                    <a className="text-lime" href={waLink(m.phone)} target="_blank" rel="noopener noreferrer">واتساپ</a>
                  </p>
                </div>
              </div>

              {(m.status === "approved" || m.fee > 0) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <Chip>شهریه {toman(m.fee)}</Chip>
                  <Chip tone="green">پرداخت {toman(m.paid)}</Chip>
                  {m.due > 0 ? <Chip tone="amber">مانده {toman(m.due)}</Chip> : <Chip tone="green">تسویه‌شده ✓</Chip>}
                </div>
              )}

              <fieldset disabled={locked || busy} className="mt-4 flex flex-wrap gap-2">
                {(m.status === "pending" || m.status === "waitlist") && (
                  <>
                    <button type="button" className="btn-primary btn-sm" onClick={() => setStatus(m, "approved")}>{m.status === "waitlist" ? "ارتقا و تأیید" : "تأیید"}</button>
                    {m.status === "pending" && <button type="button" className="btn-ghost btn-sm" onClick={() => setStatus(m, "waitlist")}>لیست انتظار</button>}
                    <button type="button" className="btn-danger btn-sm" onClick={() => setStatus(m, "rejected")}>رد</button>
                  </>
                )}
                {m.status === "approved" && (
                  <>
                    <button type="button" className="btn-primary btn-sm" onClick={() => setDialog({ kind: "pay", m })}>ثبت پرداخت</button>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => setDialog({ kind: "fee", m })}>تغییر شهریه</button>
                  </>
                )}
                <button
                  type="button" className="btn-ghost btn-sm"
                  onClick={() => {
                    if (confirm("لینک خصوصی قبلی باطل شود و لینک پرداخت جدید ساخته شود؟")) {
                      run(async () => {
                        const r = await api<{ token: string }>(`${base}/members/${m.id}/token`, { method: "POST" });
                        await share(`${publicLink()}#registration=${r.token}`, `لینک خصوصی پرداخت «${m.name}» کپی شد`);
                      });
                    }
                  }}
                >
                  لینک خصوصی
                </button>
                <select aria-label={`وضعیت ${m.name}`} className="input !w-auto !py-1.5 text-sm" value={m.status} onChange={(e) => setStatus(m, e.target.value)}>
                  {["pending", "approved", "waitlist", "rejected", "withdrawn"].map((s) => <option key={s} value={s}>{statusFa[s]}</option>)}
                </select>
              </fieldset>
            </article>
          </li>
        ))}
      </ul>
      <ShowMoreButton rest={paged.rest} onClick={paged.more} />

      {dialog?.kind === "fee" && (
        <PromptModal
          title={`شهریه‌ی ${dialog.m.name}`} label="شهریه‌ی اختصاصی (ریال)" initial={String(dialog.m.fee)} numeric
          hint="فقط برای همین عضو اعمال می‌شود." onClose={() => setDialog(null)}
          onSubmit={async (v) => { await run(() => api(`${base}/members/${dialog.m.id}`, { method: "PUT", body: { fee: Number(v) } })); setDialog(null); }}
        />
      )}
      {dialog?.kind === "pay" && (
        <PromptModal
          title={`ثبت پرداخت ${dialog.m.name}`} label="مبلغ پرداخت (ریال)" initial={String(dialog.m.due)} numeric
          hint={`مانده‌ی فعلی: ${toman(dialog.m.due)}`} quick={[{ label: "کل مانده", value: String(dialog.m.due) }]} onClose={() => setDialog(null)}
          onSubmit={async (v) => {
            const key = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join("");
            await run(() => api(`${base}/members/${dialog.m.id}/payments`, { method: "POST", body: { amount: Number(v), key, note: "ثبت دستی معلم" } }));
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}
