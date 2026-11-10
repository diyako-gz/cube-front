"use client";
import { useState } from "react";
import { n } from "@/lib/format";
import { DAYS } from "@/lib/coach";
import type { MealPlan } from "@/lib/types";
import { Spot } from "@/components/Spot";
import { DayTabs, type DayMark } from "./DayTabs";

/** Read-only meal plan (what the athlete sees). */
export function MealView({ plan, today }: { plan: MealPlan; today: number }) {
  const [day, setDay] = useState(today);
  const d = plan.days[day];
  const marks: DayMark[] = plan.days.map((x) => (x.meals.length ? "full" : "empty"));
  const dayKcal = d.meals.reduce((a, x) => a + (x.kcal || 0), 0);
  const macros = [
    { label: "کالری", v: plan.kcal, u: "" }, { label: "پروتئین", v: plan.protein, u: "گرم" },
    { label: "کربوهیدرات", v: plan.carbs, u: "گرم" }, { label: "چربی", v: plan.fat, u: "گرم" },
  ].filter((x) => x.v > 0);

  return (
    <div className="space-y-5">
      {plan.title && <h2 className="text-xl font-black">{plan.title}</h2>}
      {(macros.length > 0 || plan.water) && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {macros.map((x) => (
            <Spot key={x.label} className="p-4 text-center"><p className="text-2xl font-black">{n(x.v)}</p><p className="mt-1 text-xs text-muted">{x.label}{x.u && ` (${x.u})`}</p></Spot>
          ))}
          {plan.water && <Spot className="p-4 text-center"><p className="text-2xl font-black">{plan.water}</p><p className="mt-1 text-xs text-muted">آب روزانه</p></Spot>}
        </div>
      )}
      <DayTabs value={day} onChange={setDay} marks={marks} today={today} />
      <section key={day} className="animate-fade space-y-3">
        {d.meals.length === 0 ? (
          <Spot className="px-6 py-14 text-center text-sm text-muted">برای {DAYS[day]} وعده‌ای ثبت نشده است.</Spot>
        ) : (
          <>
            {dayKcal > 0 && <p className="text-xs text-muted">جمع کالری {DAYS[day]}: {n(dayKcal)}</p>}
            <ul className="space-y-3">
              {d.meals.map((x) => (
                <li key={x.id}>
                  <Spot className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-bold">{x.name}</h3>
                      <span className="flex items-center gap-3 text-xs text-muted">
                        {x.time && <span dir="ltr">{x.time}</span>}
                        {x.kcal > 0 && <span>{n(x.kcal)} کیلوکالری</span>}
                      </span>
                    </div>
                    {x.foods && <p className="mt-2 whitespace-pre-line text-sm leading-8 text-fg/85">{x.foods}</p>}
                    {x.note && <p className="mt-2 rounded-lg bg-fg/[0.05] px-3 py-2 text-xs leading-6">{x.note}</p>}
                  </Spot>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      {plan.notes && <Spot className="p-5"><p className="label">توصیه‌های مربی</p><p className="whitespace-pre-line text-sm leading-8 text-fg/80">{plan.notes}</p></Spot>}
    </div>
  );
}
