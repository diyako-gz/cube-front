"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { dateFa, n } from "@/lib/format";
import { DAYS, DEFAULT_MEALS, MEAL_NAMES, todayIndex, uid } from "@/lib/coach";
import type { Meal, MealDay, MealPlan } from "@/lib/types";
import { Spot } from "@/components/Spot";
import { CopyDayModal } from "./CopyDayModal";
import { DayTabs, type DayMark } from "./DayTabs";
import { CopyIcon, DownIcon, PlusIcon, TrashIcon, UpIcon } from "./Icons";

const blankMeal = (name = ""): Meal => ({ id: uid(), name, time: "", foods: "", kcal: 0, note: "" });

/** Weekly meal plan of one athlete: daily targets plus the meals of each day. */
export function MealBuilder({ athleteId }: { athleteId: string }) {
  const [m, setM] = useState<MealPlan | null>(null);
  const [err, setErr] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notify, setNotify] = useState(true);
  const today = useMemo(todayIndex, []);
  const [day, setDay] = useState(today);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    api<MealPlan>(`/athletes/${athleteId}/meals`).then(setM).catch((e: Error) => setErr(e.message));
  }, [athleteId]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const edit = (fn: (p: MealPlan) => MealPlan) => { setM((p) => (p ? fn(p) : p)); setDirty(true); setSaved(false); };
  const patchDay = (i: number, fn: (d: MealDay) => MealDay) => edit((p) => ({ ...p, days: p.days.map((d, k) => (k === i ? fn(d) : d)) }));
  const patchMeal = (idx: number, patch: Partial<Meal>) => patchDay(day, (d) => ({ ...d, meals: d.meals.map((x, k) => (k === idx ? { ...x, ...patch } : x)) }));
  const move = (idx: number, dir: -1 | 1) =>
    patchDay(day, (d) => {
      const j = idx + dir;
      if (j < 0 || j >= d.meals.length) return d;
      const meals = [...d.meals];
      [meals[idx], meals[j]] = [meals[j], meals[idx]];
      return { ...d, meals };
    });
  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));

  const save = async () => {
    if (!m) return;
    setSaving(true); setErr("");
    try {
      const r = await api<MealPlan>(`/athletes/${athleteId}/meals`, {
        method: "PUT",
        body: { title: m.title, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, water: m.water, notes: m.notes, days: m.days, notify },
      });
      setM(r); setDirty(false); setSaved(true);
    } catch (e) { setErr(e instanceof Error ? e.message : "خطا"); }
    finally { setSaving(false); }
  };

  if (!m) return err ? <p className="text-rose">{err}</p> : <p className="py-10 text-center text-sm text-muted">در حال بارگذاری…</p>;

  const d = m.days[day];
  const dayKcal = d.meals.reduce((a, x) => a + (x.kcal || 0), 0);
  const marks: DayMark[] = m.days.map((x) => (x.meals.length ? "full" : "empty"));
  const pct = m.kcal > 0 ? Math.min(dayKcal / m.kcal, 1.3) : 0;
  const near = m.kcal > 0 && Math.abs(dayKcal - m.kcal) <= m.kcal * 0.1;

  const targets: { k: "kcal" | "protein" | "carbs" | "fat"; label: string; unit: string }[] = [
    { k: "kcal", label: "کالری روزانه", unit: "کیلوکالری" },
    { k: "protein", label: "پروتئین", unit: "گرم" },
    { k: "carbs", label: "کربوهیدرات", unit: "گرم" },
    { k: "fat", label: "چربی", unit: "گرم" },
  ];

  return (
    <div className="space-y-5">
      <div className="glass sticky top-2 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="text-sm">
          {dirty ? <span className="text-amber">تغییرات ذخیره نشده است</span>
            : saved ? <span className="text-lime">ذخیره شد</span>
            : <span className="text-muted">{m.updatedAt ? `آخرین ویرایش: ${dateFa(m.updatedAt)}` : "هنوز برنامه‌ی غذایی ثبت نشده است"}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-fg/70"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />به ورزشکار اطلاع بده</label>
          <button className="btn-primary" disabled={!dirty || saving} onClick={save}>{saving ? "در حال ذخیره…" : "ذخیره‌ی برنامه"}</button>
        </div>
      </div>
      {err && <p role="alert" className="text-sm text-rose">{err}</p>}

      <Spot className="space-y-4 p-5">
        <div>
          <label className="label" htmlFor="ml-title">نام برنامه‌ی غذایی</label>
          <input id="ml-title" className="input" maxLength={80} placeholder="مثلاً رژیم حجم‌دهی" value={m.title} onChange={(e) => edit((p) => ({ ...p, title: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {targets.map((t) => (
            <div key={t.k}>
              <label className="label">{t.label} <span className="opacity-60">({t.unit})</span></label>
              <input type="number" min={0} className="input" value={m[t.k] || ""} onChange={(e) => edit((p) => ({ ...p, [t.k]: num(e.target.value) }))} />
            </div>
          ))}
          <div>
            <label className="label">آب روزانه</label>
            <input className="input" maxLength={30} placeholder="۳ لیتر" value={m.water} onChange={(e) => edit((p) => ({ ...p, water: e.target.value }))} />
          </div>
        </div>
      </Spot>

      <DayTabs value={day} onChange={setDay} marks={marks} today={today} />

      <section key={day} className="animate-fade space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-[14rem] flex-1">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>جمع کالری وعده‌های {DAYS[day]}</span>
              <span className={m.kcal > 0 ? (near ? "text-lime" : "text-amber") : ""}>{n(dayKcal)}{m.kcal > 0 && ` از ${n(m.kcal)}`}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fg/[0.08]">
              <div className={`h-full rounded-full transition-all duration-500 ${near ? "bg-lime" : "bg-gradient-to-l from-neon to-violet"}`} style={{ width: `${Math.min(pct, 1) * 100}%` }} />
            </div>
          </div>
          <button className="btn-ghost btn-sm" disabled={d.meals.length === 0} onClick={() => setCopying(true)}><CopyIcon />کپی به روز دیگر</button>
        </div>

        {d.meals.length === 0 && (
          <Spot className="px-6 py-12 text-center">
            <p className="text-lg font-bold">برای {DAYS[day]} وعده‌ای ثبت نشده است</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button className="btn-primary" onClick={() => patchDay(day, (x) => ({ ...x, meals: DEFAULT_MEALS.map(blankMeal) }))}>شروع با صبحانه، ناهار، میان‌وعده و شام</button>
              <button className="btn-ghost" onClick={() => patchDay(day, (x) => ({ ...x, meals: [blankMeal()] }))}><PlusIcon />یک وعده‌ی خالی</button>
            </div>
          </Spot>
        )}

        <ul className="space-y-3">
          {d.meals.map((x, i) => (
            <li key={x.id}>
              <div className="rounded-2xl border border-line bg-panel/60 p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_8rem_8rem_auto]">
                  <div>
                    <label className="label">وعده</label>
                    <input list="meal-names" className="input font-bold" maxLength={40} value={x.name} onChange={(e) => patchMeal(i, { name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">ساعت</label>
                    <input type="time" dir="ltr" className="input" value={x.time} onChange={(e) => patchMeal(i, { time: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">کالری</label>
                    <input type="number" min={0} max={10000} className="input" value={x.kcal || ""} onChange={(e) => patchMeal(i, { kcal: num(e.target.value) })} />
                  </div>
                  <div className="flex items-end gap-1">
                    <button type="button" className="btn-ghost btn-sm !px-2" aria-label="بالا" disabled={i === 0} onClick={() => move(i, -1)}><UpIcon /></button>
                    <button type="button" className="btn-ghost btn-sm !px-2" aria-label="پایین" disabled={i === d.meals.length - 1} onClick={() => move(i, 1)}><DownIcon /></button>
                    <button type="button" className="btn-danger btn-sm !px-2" aria-label="حذف وعده" onClick={() => patchDay(day, (dd) => ({ ...dd, meals: dd.meals.filter((_, k) => k !== i) }))}><TrashIcon /></button>
                  </div>
                </div>
                <div className="mt-3">
                  <label className="label">چه چیزی بخورد؟</label>
                  <textarea rows={3} maxLength={800} className="input" placeholder={"هر خوراکی در یک خط\nمثلاً: ۳ عدد تخم‌مرغ آب‌پز\n۲ برش نان سنگک"} value={x.foods} onChange={(e) => patchMeal(i, { foods: e.target.value })} />
                </div>
                <input aria-label="نکته" className="input mt-3" maxLength={300} placeholder="نکته (اختیاری)، مثلاً جایگزین‌های مجاز" value={x.note} onChange={(e) => patchMeal(i, { note: e.target.value })} />
              </div>
            </li>
          ))}
        </ul>
        <datalist id="meal-names">{MEAL_NAMES.map((x) => <option key={x} value={x} />)}</datalist>

        {d.meals.length > 0 && <button className="btn-ghost" onClick={() => patchDay(day, (x) => ({ ...x, meals: [...x.meals, blankMeal()] }))}><PlusIcon />افزودن وعده</button>}
      </section>

      <Spot className="p-5">
        <label className="label" htmlFor="ml-notes">توصیه‌های کلی تغذیه</label>
        <textarea id="ml-notes" rows={3} maxLength={1500} className="input" placeholder="مکمل‌ها، آب، خوراکی‌های ممنوع، وعده‌ی آزاد…" value={m.notes} onChange={(e) => edit((p) => ({ ...p, notes: e.target.value }))} />
      </Spot>

      {copying && (
        <CopyDayModal
          from={day} onClose={() => setCopying(false)}
          onCopy={(targets) => edit((p) => ({ ...p, days: p.days.map((x, k) => (targets.includes(k) ? { ...x, meals: p.days[day].meals.map((ml) => ({ ...ml, id: uid() })) } : x)) }))}
        />
      )}
    </div>
  );
}
