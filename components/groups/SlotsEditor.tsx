"use client";
import { n } from "@/lib/format";
import { Slot, endTime, faNum, slotProblems, weekOrder, weekdays } from "@/lib/groups";

const DURATIONS = [30, 45, 60, 75, 90, 105, 120, 150, 180, 240];
const MAX_SLOTS = 14;

/**
 * The weekly timetable of a class: any number of sessions per week, each with its own day, start time and
 * length. Two sessions on the same day are fine as long as they do not overlap.
 */
export function SlotsEditor({ value, onChange }: { value: Slot[]; onChange: (s: Slot[]) => void }) {
  const problems = slotProblems(value);
  const perDay = (d: number) => value.filter((s) => s.day === d).length;
  const totalMin = value.reduce((a, s) => a + s.durationMin, 0);

  const add = (day: number) => {
    const last = value[value.length - 1];
    onChange([...value, { day, start: last?.start ?? "17:00", durationMin: last?.durationMin ?? 60 }]);
  };
  const patch = (i: number, p: Partial<Slot>) => onChange(value.map((s, idx) => (idx === i ? { ...s, ...p } : s)));
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-4">
      <div>
        <p className="label">برای افزودن جلسه، روز هفته را لمس کنید</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="افزودن جلسه‌ی هفتگی">
          {weekOrder.map((d) => (
            <button
              key={d} type="button" disabled={value.length >= MAX_SLOTS} onClick={() => add(d)}
              className={`relative min-h-[44px] rounded-xl border px-4 text-sm font-bold transition-colors disabled:opacity-50 ${
                perDay(d) ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/75 hover:border-neon/40"
              }`}
            >
              {weekdays[d]}
              {perDay(d) > 0 && (
                <span className="absolute -top-2 start-1 grid h-5 min-w-5 place-items-center rounded-full bg-neon px-1 text-[11px] font-black text-bg">{n(perDay(d))}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {value.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">هنوز جلسه‌ای در برنامه‌ی هفتگی نیست. یک روز را انتخاب کنید.</p>}

      <ul className="space-y-3">
        {value.map((s, i) => (
          <li key={i} className="rounded-2xl border border-line bg-bg/40 p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-black">جلسه‌ی {n(i + 1)} در هفته</span>
              <button type="button" className="btn-danger btn-sm" onClick={() => remove(i)} aria-label={`حذف جلسه‌ی ${n(i + 1)}`}>حذف</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor={`slot-day-${i}`}>روز</label>
                <select id={`slot-day-${i}`} className="input" value={s.day} onChange={(e) => patch(i, { day: Number(e.target.value) })}>
                  {weekOrder.map((d) => <option key={d} value={d}>{weekdays[d]}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor={`slot-start-${i}`}>ساعت شروع</label>
                <input id={`slot-start-${i}`} type="time" className="input" dir="ltr" required value={s.start} onChange={(e) => patch(i, { start: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor={`slot-dur-${i}`}>مدت جلسه</label>
                <select id={`slot-dur-${i}`} className="input" value={s.durationMin} onChange={(e) => patch(i, { durationMin: Number(e.target.value) })}>
                  {[...new Set([...DURATIONS, s.durationMin])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{n(m)} دقیقه</option>)}
                </select>
              </div>
            </div>
            {/^\d{2}:\d{2}$/.test(s.start) && (
              <p className="mt-2 text-xs text-muted">{weekdays[s.day]} از {faNum(s.start)} تا {faNum(endTime(s.start, s.durationMin))}</p>
            )}
          </li>
        ))}
      </ul>

      {problems.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
      {value.length > 0 && problems.length === 0 && (
        <p className="text-sm text-fg/70">{n(value.length)} جلسه در هفته، جمعاً حدود {n(Math.round((totalMin / 60) * 10) / 10)} ساعت در هفته.</p>
      )}
    </div>
  );
}
