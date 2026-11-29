"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { n, dateFa } from "@/lib/format";
import { GroupSession, Member, endTime, faNum, localTehran, statusFa, statusTone, weekdays } from "@/lib/groups";
import { JalaliDateTimeInput } from "@/components/JalaliDateTimeInput";
import { Chip, Segmented, StatusChip } from "@/components/groups/ui";

const ATT = ["present", "absent", "excused"] as const;

/** One session of the class: date and time, status, notes and the attendance sheet. */
export function SessionEditor({ session, members, onSaved, locked }: { session: GroupSession; members: Member[]; onSaved: () => void; locked: boolean }) {
  const [v, setV] = useState(session);
  const [at, setAt] = useState(localTehran(session.startsAt));
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [allow, setAllow] = useState(false);
  const people = members.filter((m) => m.status === "approved" || session.attendance?.some((x) => x.memberId === m.id));
  const [attendance, setAttendance] = useState<Record<string, string>>(
    Object.fromEntries(people.map((m) => [m.id, session.attendance?.find((x) => x.memberId === m.id)?.status ?? "present"])),
  );

  const time = localTehran(session.startsAt).slice(11, 16);
  const weekday = weekdays[new Date(localTehran(session.startsAt).slice(0, 10) + "T12:00:00").getDay()];
  const summary = people.length > 0 && session.attendance?.length ? `${n(session.attendance.filter((a) => a.status === "present").length)} از ${n(people.length)} حاضر` : "";

  const save = async (presence: boolean) => {
    setBusy(true); setError("");
    try {
      await api(`/classes/${session.classId}/sessions/${session.id}${presence ? "/attendance" : ""}`, {
        method: "PUT",
        body: presence
          ? { revision: session.revision, attendance: people.map((m) => ({ memberId: m.id, status: attendance[m.id] })) }
          : { ...v, startsAt: at + ":00+03:30", allowConflicts: allow },
      });
      onSaved();
      setOpen(false);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <article className={`rounded-2xl border bg-panel/60 ${open ? "border-neon/40" : "border-line"}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 p-4 text-start">
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-neon/10 text-center leading-tight text-neon ring-1 ring-neon/25">
            <span className="text-[11px]">{weekday}</span>
          </span>
          <span className="min-w-0">
            <span className="block font-black">{dateFa(session.startsAt)}</span>
            <span className="block text-xs text-muted">{faNum(time)} تا {faNum(endTime(time, session.durationMin))} · {n(session.durationMin)} دقیقه</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <StatusChip status={session.status} />
          {summary && <span className="text-[11px] text-muted">{summary}</span>}
        </span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-line p-4">
          <fieldset disabled={locked || busy} className="space-y-4">
            <legend className="mb-2 font-black">زمان و وضعیت</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="label">تاریخ و ساعت</label><JalaliDateTimeInput value={at} onChange={setAt} /></div>
              <div><label className="label" htmlFor={`dur-${session.id}`}>مدت (دقیقه)</label><input id={`dur-${session.id}`} type="number" inputMode="numeric" min={10} max={480} className="input" value={v.durationMin} onChange={(e) => setV({ ...v, durationMin: +e.target.value })} /></div>
            </div>
            <Segmented label="وضعیت جلسه" value={v.status as "scheduled" | "held" | "cancelled"} onChange={(s) => setV({ ...v, status: s })} items={(["scheduled", "held", "cancelled"] as const).map((s) => ({ id: s, label: statusFa[s] }))} />
            <div><label className="label" htmlFor={`note-${session.id}`}>یادداشت یا تکلیف جلسه</label><textarea id={`note-${session.id}`} rows={3} className="input" value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} /></div>
            <label className="flex min-h-[44px] items-center gap-3 text-sm"><input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} />اگر با جلسه‌ی دیگری تداخل دارد، تأیید می‌کنم</label>
            <button type="button" className="btn-primary" onClick={() => save(false)}>ذخیره‌ی زمان و وضعیت</button>
          </fieldset>

          <fieldset disabled={locked || busy} className="space-y-3 border-t border-line pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="font-black">حضور و غیاب</legend>
              <button type="button" className="btn-ghost btn-sm" onClick={() => setAttendance(Object.fromEntries(people.map((m) => [m.id, "present"])))}>همه حاضر</button>
            </div>
            {people.length === 0 && <p className="text-sm text-muted">هنوز عضو تأییدشده‌ای نیست.</p>}
            <ul className="space-y-2">
              {people.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-bg/40 px-3 py-2">
                  <span className="min-w-0 truncate font-bold">{m.name}</span>
                  <span className="flex gap-1.5" role="radiogroup" aria-label={`حضور ${m.name}`}>
                    {ATT.map((s) => {
                      const on = attendance[m.id] === s;
                      const tone = statusTone[s];
                      return (
                        <button
                          key={s} type="button" role="radio" aria-checked={on} onClick={() => setAttendance({ ...attendance, [m.id]: s })}
                          className={`min-h-[40px] rounded-full border px-3 text-xs font-bold transition-colors ${on ? (tone === "green" ? "border-lime/50 bg-lime/15 text-lime" : tone === "rose" ? "border-rose/50 bg-rose/15 text-rose" : "border-amber/50 bg-amber/15 text-amber") : "border-line text-fg/65 hover:border-neon/30"}`}
                        >
                          {statusFa[s]}
                        </button>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="btn-primary" disabled={session.status === "cancelled"} onClick={() => save(true)}>ثبت حضور و برگزاری جلسه</button>
          </fieldset>
          {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
          {locked && <Chip tone="amber">ویرایش با اشتراک فعال می‌شود</Chip>}
        </div>
      )}
    </article>
  );
}
