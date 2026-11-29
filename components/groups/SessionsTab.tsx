"use client";
import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { dateFa, n } from "@/lib/format";
import { GroupSession, faNum, localTehran, slotLine, slotsOf } from "@/lib/groups";
import { JalaliDateInput } from "@/components/JalaliDateInput";
import { Card, Chip, Empty } from "@/components/groups/ui";
import { SessionEditor } from "@/components/groups/SessionEditor";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import type { TabProps } from "@/components/groups/tabTypes";

type Preview = { sessions: GroupSession[]; conflicts: { startsAt: string; with: string; type: string }[]; previewToken: string };
const FILTERS = ["upcoming", "all", "held", "cancelled"] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_FA: Record<Filter, string> = { upcoming: "پیش‌رو", all: "همه", held: "برگزارشده", cancelled: "لغوشده" };

export function SessionsTab({ d, base, locked, busy, run, onEditClass }: TabProps & { onEditClass: () => void }) {
  const g = d.class;
  const [skip, setSkip] = useState<string[]>([]);
  const [skipDate, setSkipDate] = useState("");
  const [preview, setPreview] = useState<Preview>();
  const [allow, setAllow] = useState(false);
  const [filter, setFilter] = useState<Filter>(() => (d.sessions.some((s) => s.status === "scheduled") ? "upcoming" : "all"));

  const counts = useMemo(
    () => ({
      upcoming: d.sessions.filter((s) => s.status === "scheduled").length, all: d.sessions.length,
      held: d.sessions.filter((s) => s.status === "held").length, cancelled: d.sessions.filter((s) => s.status === "cancelled").length,
    }),
    [d.sessions],
  );
  const shown = useMemo(
    () => d.sessions.filter((s) => (filter === "all" ? true : filter === "upcoming" ? s.status === "scheduled" : s.status === filter)),
    [d.sessions, filter],
  );
  const paged = useShowMore(shown, filter);
  const conflictAt = new Set((preview?.conflicts ?? []).map((c) => c.startsAt));
  const slots = slotsOf(g);

  return (
    <div className="space-y-5">
      <Card
        title="ساخت جلسه‌ها از برنامه‌ی هفتگی"
        hint="جلسه‌ها از تاریخ شروع کلاس و طبق برنامه‌ی هفتگی ساخته می‌شوند. اول پیش‌نمایش را ببینید و بعد تأیید کنید."
        action={<button type="button" className="btn-ghost btn-sm" disabled={locked} onClick={onEditClass}>ویرایش برنامه</button>}
      >
        <div className="mb-4 flex flex-wrap gap-2" aria-label="برنامه‌ی هفتگی">
          {slots.map((s, i) => <Chip key={i} tone="blue">{slotLine(s)}</Chip>)}
        </div>

        <fieldset disabled={locked || busy} className="space-y-4">
          <div>
            <label className="label" htmlFor="skip-date">تاریخ‌های تعطیل (در این روزها جلسه‌ای ساخته نمی‌شود)</label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1"><JalaliDateInput id="skip-date" value={skipDate} onChange={setSkipDate} placeholder="یک روز تعطیل را انتخاب کنید" /></div>
              <button type="button" className="btn-ghost" disabled={!skipDate} onClick={() => { setSkip([...new Set([...skip, skipDate])]); setSkipDate(""); setPreview(undefined); }}>افزودن</button>
            </div>
            {skip.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skip.map((s) => (
                  <button key={s} type="button" className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line bg-panel/60 px-3 text-xs hover:border-rose/50" onClick={() => { setSkip(skip.filter((x) => x !== s)); setPreview(undefined); }}>
                    {dateFa(`${s}T12:00:00+03:30`)} <span aria-hidden="true" className="text-rose">×</span><span className="sr-only">حذف</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="btn-primary" onClick={() => run(async () => setPreview(await api<Preview>(`${base}/generate`, { method: "POST", body: { skip } })))}>پیش‌نمایش جلسه‌ها</button>
        </fieldset>

        {preview && (
          <div className="mt-5 space-y-3 rounded-2xl border border-neon/30 bg-neon/5 p-4">
            <p className="font-black">{n(preview.sessions.length)} جلسه · {preview.conflicts.length ? <span className="text-amber">{n(preview.conflicts.length)} تداخل زمانی</span> : <span className="text-lime">بدون تداخل</span>}</p>
            <ul className="max-h-72 space-y-1.5 overflow-auto pe-1 text-sm">
              {preview.sessions.map((s) => {
                const t = localTehran(s.startsAt);
                return (
                  <li key={s.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-1.5 ${conflictAt.has(s.startsAt) ? "bg-amber/15" : "bg-bg/40"}`}>
                    <span>{dateFa(s.startsAt)}</span>
                    <span className="text-xs text-muted">{faNum(t.slice(11, 16))} · {n(s.durationMin)} دقیقه{conflictAt.has(s.startsAt) ? " · تداخل" : ""}</span>
                  </li>
                );
              })}
            </ul>
            {preview.conflicts.length > 0 && (
              <>
                <ul className="space-y-1 text-xs text-amber">{preview.conflicts.map((c, i) => <li key={i}>تداخل با «{c.with}»: {dateFa(c.startsAt)}</li>)}</ul>
                <label className="flex min-h-[44px] items-center gap-3 text-sm"><input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} />با وجود تداخل، جلسه‌ها ثبت شوند</label>
              </>
            )}
            <button
              type="button" className="btn-primary" disabled={locked || busy || (preview.conflicts.length > 0 && !allow)}
              onClick={() => run(async () => { await api(`${base}/generate`, { method: "POST", body: { skip, commit: true, previewToken: preview.previewToken, allowConflicts: allow } }); setPreview(undefined); })}
            >
              تأیید و ساخت جلسه‌ها
            </button>
          </div>
        )}
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر جلسه‌ها">
          {FILTERS.map((f) => (
            <button
              key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-bold transition-colors ${filter === f ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"}`}
            >
              {FILTER_FA[f]} <span className="text-xs opacity-70">{n(counts[f])}</span>
            </button>
          ))}
        </div>
        {d.sessions.length === 0 && <Empty title="هنوز جلسه‌ای ساخته نشده" text="از کادر بالا جلسه‌ها را بسازید." />}
        <ul className="space-y-3">
          {paged.visible.map((s) => <li key={`${s.id}:${s.revision}`}><SessionEditor session={s} members={d.members} onSaved={() => run(async () => undefined)} locked={locked} /></li>)}
        </ul>
        <ShowMoreButton rest={paged.rest} onClick={paged.more} />
      </div>
    </div>
  );
}
