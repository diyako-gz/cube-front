"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { dateTimeFa, n, toman } from "@/lib/format";
import { Group, faNum, slotsByDay, slotsOf, statusFa, weekdays } from "@/lib/groups";
import { GroupForm } from "@/components/groups/GroupForm";
import { Chip, Empty, SeatMeter, Stat, StatusChip } from "@/components/groups/ui";
import { Modal } from "@/components/Modal";
import { PlanGate } from "@/components/PlanGate";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import { Spot } from "@/components/Spot";

const FILTERS = ["all", "open", "draft", "closed", "archived"] as const;
type Filter = (typeof FILTERS)[number];

function ClassCard({ g }: { g: Group }) {
  const days = slotsByDay(slotsOf(g));
  const progress = g.sessionCount > 0 ? Math.min(100, Math.round((g.held / g.sessionCount) * 100)) : 0;
  return (
    <Spot href={`/classes/${g.id}`} className="flex h-full flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-black">{g.title}</h2>
          <p className="mt-0.5 truncate text-xs text-muted">{[g.language, g.mode === "online" ? "آنلاین" : "حضوری"].filter(Boolean).join(" · ")}</p>
        </div>
        <StatusChip status={g.status} />
      </div>

      <ul className="flex flex-wrap gap-1.5" aria-label="برنامه‌ی هفتگی">
        {days.slice(0, 4).map((d) => (
          <li key={d.day}><Chip tone="blue">{weekdays[d.day]} {d.times.map((t) => faNum(t.start)).join("، ")}</Chip></li>
        ))}
        {days.length > 4 && <li><Chip>+{n(days.length - 4)} روز</Chip></li>}
      </ul>

      <SeatMeter occupied={g.occupied} capacity={g.capacity} />
      <div>
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-muted">پیشرفت دوره</span>
          <span className="font-bold">{n(g.held)} از {n(g.sessionCount)} جلسه</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-lime" style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
        <span className="font-bold">{toman(g.fee)} <span className="font-normal text-muted">برای هر نفر</span></span>
        {g.nextSession ? <span className="text-muted">جلسه‌ی بعد: {dateTimeFa(g.nextSession)}</span> : <span className="text-muted">جلسه‌ی پیش‌رو ندارد</span>}
      </div>
      {g.registrationOpen && g.status === "open" && <p className="-mt-1 text-xs font-bold text-lime">● ثبت‌نام عمومی باز است</p>}
    </Spot>
  );
}

export default function Classes() {
  const [rows, setRows] = useState<Group[] | null>(null);
  const [error, setError] = useState("");
  const [create, setCreate] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const load = () => api<Group[]>("/classes").then(setRows).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, []);

  const all = rows ?? [];
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f, f === "all" ? all.length : all.filter((g) => g.status === f).length])) as Record<Filter, number>, [all]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter((g) => (filter === "all" || g.status === filter) && (!t || `${g.title} ${g.language}`.toLowerCase().includes(t)));
  }, [all, filter, q]);
  const paged = useShowMore(shown, `${filter}|${q}`);

  const members = all.filter((g) => g.status === "open" || g.status === "draft").reduce((a, g) => a + g.occupied, 0);
  const next = all.filter((g) => g.nextSession).sort((a, b) => (a.nextSession! < b.nextSession! ? -1 : 1))[0];

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">کلاس‌های عمومی</h1>
          <p className="mt-1 text-sm text-muted">کلاس‌های گروهی با چند جلسه در هفته، ثبت‌نام عمومی و مدیریت اعضا و پرداخت‌ها.</p>
        </div>
        <PlanGate feature="groups" mode="replace">
          <button className="btn-primary" onClick={() => setCreate(true)}>+ کلاس جدید</button>
        </PlanGate>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      {!rows && !error && <p role="status" className="text-sm text-muted">در حال دریافت کلاس‌ها…</p>}

      {rows && rows.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="کلاس‌ها" value={n(all.length)} hint={`${n(counts.open)} کلاس باز`} />
            <Stat label="اعضای کلاس‌های جاری" value={n(members)} />
            <Stat label="جلسه‌ی بعدی" value={next?.nextSession ? dateTimeFa(next.nextSession).split("،")[0] : "—"} hint={next?.title} />
            <Stat label="کلاس‌های بایگانی" value={n(counts.archived)} />
          </div>

          <div className="space-y-3">
            <input className="input" type="search" placeholder="جستجوی کلاس…" aria-label="جستجوی کلاس" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت">
              {FILTERS.map((f) => (
                <button
                  key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                  className={`min-h-[40px] rounded-full border px-4 text-sm font-bold transition-colors ${filter === f ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"}`}
                >
                  {f === "all" ? "همه" : statusFa[f]} <span className="text-xs opacity-70">{n(counts[f])}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {paged.visible.map((g) => <li key={g.id}><ClassCard g={g} /></li>)}
      </ul>
      <ShowMoreButton rest={paged.rest} onClick={paged.more} />

      {rows && rows.length === 0 && (
        <Empty
          title="هنوز کلاسی نساخته‌اید"
          text="یک کلاس گروهی بسازید، برنامه‌ی هفتگی‌اش را (هر تعداد جلسه با ساعت‌های مختلف) تنظیم کنید و لینک ثبت‌نام را برای زبان‌آموزها بفرستید."
          action={<PlanGate feature="groups" mode="replace"><button className="btn-primary" onClick={() => setCreate(true)}>ساخت اولین کلاس</button></PlanGate>}
        />
      )}
      {rows && rows.length > 0 && shown.length === 0 && <p className="py-8 text-center text-sm text-muted">کلاسی با این فیلتر پیدا نشد.</p>}

      {create && (
        <Modal title="کلاس جدید" wide onClose={() => setCreate(false)}>
          <GroupForm onSaved={() => { setCreate(false); load(); }} />
        </Modal>
      )}
    </main>
  );
}
