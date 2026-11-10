"use client";
import { useMemo, useState } from "react";
import { n } from "@/lib/format";
import { DAYS, fmtRest, itemMeta, ssName, uniqueMuscles } from "@/lib/coach";
import type { Workout } from "@/lib/types";
import { Spot } from "@/components/Spot";
import { DayTabs, type DayMark } from "./DayTabs";
import { ExerciseMedia } from "./ExerciseMedia";
import { MuscleMap } from "./MuscleMap";
import { SetRowsView } from "./SetRows";
import { SupersetBadge } from "./SupersetBadge";
import { toneOf } from "./tones";

/** Read-only workout program (what the athlete sees). */
export function WorkoutView({ workout, today }: { workout: Workout; today: number }) {
  const [day, setDay] = useState(today);
  const d = workout.days[day];
  const meta = useMemo(() => itemMeta(d.items), [d]);
  const marks: DayMark[] = workout.days.map((x) => (x.rest ? "rest" : x.items.length ? "full" : "empty"));
  const muscles = uniqueMuscles(d.items);

  return (
    <div className="space-y-5">
      {(workout.title || workout.goal) && (
        <div>
          {workout.title && <h2 className="text-xl font-black">{workout.title}</h2>}
          {workout.goal && <p className="mt-1 text-sm text-muted">هدف: {workout.goal}</p>}
        </div>
      )}
      <DayTabs value={day} onChange={setDay} marks={marks} today={today} />

      <section key={day} className="animate-fade space-y-4">
        <div>
          <h3 className="text-lg font-bold">{d.title || DAYS[day]}</h3>
          {muscles.length > 0 && !d.rest && (
            <div className="mt-3 flex items-center gap-4 rounded-2xl border border-line bg-panel/40 px-4 py-3">
              <MuscleMap primary={muscles} view="both" className="h-24" label={`عضله‌های امروز: ${muscles.join("، ")}`} />
              <p className="text-xs leading-6 text-muted">عضله‌های هدف این روز:<br /><span className="text-neon">{muscles.join("، ")}</span></p>
            </div>
          )}
        </div>

        {d.rest ? (
          <Spot className="px-6 py-14 text-center"><p className="text-lg font-bold">امروز استراحت است</p><p className="mt-1 text-sm text-muted">ریکاوری هم بخشی از برنامه است.</p></Spot>
        ) : d.items.length === 0 ? (
          <Spot className="px-6 py-14 text-center text-sm text-muted">برای این روز هنوز حرکتی ثبت نشده است.</Spot>
        ) : (
          <ul className="space-y-3">
            {d.items.map((it, i) => {
              const m = meta[i];
              const inSS = m.group >= 0;
              const tone = inSS ? toneOf(m.group) : null;
              const last = !inSS || m.pos === m.size - 1;
              return (
                <li key={it.id}>
                  <div className={`relative rounded-2xl border p-4 ps-5 ${tone ? tone.box : "border-line bg-panel/60"}`}>
                    {tone && <span aria-hidden className={`absolute inset-y-3 start-1.5 w-1 rounded-full ${tone.bar}`} />}
                    <div className="flex gap-4">
                      <ExerciseMedia url={it.mediaUrl} name={it.name} zoom muscle={it.muscle} secondary={it.secondary} howTo={it.howTo} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold">{it.name}</h4>
                          {inSS && <SupersetBadge group={m.group} letter={m.letter} pos={m.pos} size={m.size} />}
                        </div>
                        {it.muscle && <p className="mt-1 text-xs text-neon">{it.muscle}</p>}
                        {it.setRows && it.setRows.length > 0 ? (
                          <SetRowsView item={it} />
                        ) : (
                          <p className="mt-2 text-sm">
                            <b>{n(it.sets)}</b> ست × <b>{it.reps || "—"}</b> تکرار
                            {it.load && <span className="text-fg/70"> — {it.load}</span>}
                            {it.perSide && <span className="text-neon"> — هر طرف جدا</span>}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-muted">
                          {last ? `${inSS ? `استراحت بعد از ${ssName(m.size)}` : "استراحت"}: ${fmtRest(it.restSec)}` : "بدون استراحت، حرکت بعدی را شروع کن"}
                        </p>
                        {it.note && <p className="mt-2 rounded-lg bg-fg/[0.05] px-3 py-2 text-xs leading-6">{it.note}</p>}
                        {it.howTo && (
                          <details className="mt-2">
                            <summary className="cursor-pointer text-xs text-muted hover:text-neon">نحوه‌ی انجام</summary>
                            <p className="mt-1.5 whitespace-pre-line text-xs leading-7 text-fg/80">{it.howTo}</p>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {workout.notes && (
        <Spot className="p-5"><p className="label">توصیه‌های مربی</p><p className="whitespace-pre-line text-sm leading-8 text-fg/80">{workout.notes}</p></Spot>
      )}
    </div>
  );
}
