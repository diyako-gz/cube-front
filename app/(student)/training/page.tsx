"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { dateFa, toman } from "@/lib/format";
import CubeLoader from "@/components/CubeLoader";
import { PendingTransferNote, PortalSummary } from "@/components/PortalSummary";
import { Spot } from "@/components/Spot";
import { Tabs } from "@/components/Tabs";
import { FeedbackCards } from "@/components/FeedbackCards";
import { CoursesList, CurrentCourseSessions } from "@/components/CoursePanel";
import { MealView } from "@/components/coach/MealView";
import { WorkoutView } from "@/components/coach/WorkoutView";
import type { Portal, Training } from "@/lib/types";

type Tab = "workout" | "meals" | "payment";

/** The athlete's own panel: workout program, meal plan and tuition (card to card, same as a language student). */
export default function TrainingPage() {
  const [t, setT] = useState<Training | null>(null);
  const [p, setP] = useState<Portal | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("workout");
  const [banner, setBanner] = useState("");

  const loadPortal = useCallback(() => {
    api<Portal>("/portal").then(setP).catch((e: Error) => setErr(e.message));
  }, []);

  useEffect(() => {
    api<Training>("/portal/training").then(setT).catch((e: Error) => setErr(e.message));
    loadPortal();
    // coming back from the payment page: /training?tab=payment
    if (new URLSearchParams(window.location.search).get("tab") === "payment") setTab("payment");
  }, [loadPortal]);

  // the coach confirms the transfer from another device: refresh when the athlete returns to this tab
  useEffect(() => {
    const h = () => { if (document.visibilityState === "visible") loadPortal(); };
    const timer = window.setInterval(h, 15000);
    document.addEventListener("visibilitychange", h);
    window.addEventListener("focus", h);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", h); window.removeEventListener("focus", h); };
  }, [loadPortal]);

  if (err) return <p role="alert" className="text-rose">{err}</p>;
  if (!t || !p) return <CubeLoader fullScreen={false} text="در حال بارگذاری " />;

  const hasWorkout = t.workout.days.some((d) => d.items.length > 0 || d.rest);
  const hasMeals = t.meals.days.some((d) => d.meals.length > 0);
  const s = p.student;
  const owes = s.payable && s.price > 0 && (s.paymentStatus === "unpaid" || s.paymentStatus === "overdue" || s.paymentStatus === "due_soon");

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-muted">{t.coachName ? `مربی: ${t.coachName}` : "پنل ورزشکار"}</p>
        <h1 className="h-page mt-2 text-4xl sm:text-5xl">{s.name}</h1>
        {s.language && <p className="mt-2 text-fg/70">{s.language}</p>}
      </header>

      <PendingTransferNote p={p} />
      <CurrentCourseSessions student={s} sessions={p.sessions ?? []} />
      <Link href="/portal" className="inline-block text-sm text-neon">درخواست لغو یا جابه‌جایی جلسه در همین دوره</Link>
      <FeedbackCards sessions={p.feedbackPending} onDone={loadPortal} />
      {banner && <p role="alert" className="rounded-2xl border border-rose/30 bg-rose/10 px-5 py-4 text-sm leading-7 text-rose">{banner}</p>}

      {owes && tab !== "payment" && (
        <button
          onClick={() => setTab("payment")}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber/30 bg-amber/10 px-5 py-4 text-start text-sm leading-7 text-amber transition-colors hover:bg-amber/15"
        >
          <span>{s.paymentStatus === "overdue" ? "شهریه‌ات سررسید شده است." : "زمان پرداخت شهریه نزدیک است."} {toman(s.price)}</span>
          <span className="shrink-0 font-bold">پرداخت</span>
        </button>
      )}

      <Tabs<Tab>
        value={tab} onChange={setTab}
        items={[{ id: "workout", label: "برنامه‌ی تمرین" }, { id: "meals", label: "برنامه‌ی غذایی" }, { id: "payment", label: "شهریه" }]}
      />

      <div key={tab} className="animate-fade">
        {tab === "workout" &&
          (hasWorkout ? <WorkoutView workout={t.workout} today={t.today} /> : (
            <Spot className="px-6 py-14 text-center">
              <p className="text-lg font-bold">هنوز برنامه‌ی تمرینی برایت ثبت نشده است</p>
              <p className="mt-2 text-sm text-muted">وقتی مربی‌ات برنامه را بنویسد، اینجا می‌بینی و اعلان می‌گیری.</p>
            </Spot>
          ))}

        {tab === "meals" &&
          (hasMeals ? <MealView plan={t.meals} today={t.today} /> : (
            <Spot className="px-6 py-14 text-center">
              <p className="text-lg font-bold">هنوز برنامه‌ی غذایی برایت ثبت نشده است</p>
              <p className="mt-2 text-sm text-muted">وقتی مربی‌ات برنامه را بنویسد، اینجا می‌بینی و اعلان می‌گیری.</p>
            </Spot>
          ))}

        {tab === "payment" && (
          <div className="space-y-8">
            <PortalSummary p={p} onError={setBanner} />
            <section>
              <h2 className="h-sec mb-3">پرداخت‌های قبلی</h2>
              {p.payments.length === 0 ? (
                <Spot className="p-6 text-sm text-muted">هنوز پرداختی ثبت نشده است.</Spot>
              ) : (
                <ul className="space-y-3">
                  {p.payments.map((x) => (
                    <li key={x.id}>
                      <Spot className="flex items-center justify-between gap-3 px-5 py-4">
                        <span className="font-bold">{toman(x.amount)}</span>
                        <span className="flex items-center gap-4 text-sm text-muted">
                          {dateFa(x.paidAt)}
                          <Link href={`/receipt/${x.id}`} className="text-neon hover:underline">رسید</Link>
                        </span>
                      </Spot>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {p.courses.length > 0 && (
              <section>
                <h2 className="h-sec mb-3">دوره‌های قبلی</h2>
                <CoursesList courses={p.courses} />
              </section>
            )}
            <p className="text-center text-sm text-muted">
              جلسه‌های تمرین، تقویم و درخواست لغو یا جابه‌جایی را در <Link href="/portal" className="text-neon hover:underline">صفحه‌ی جلسه‌ها</Link> ببین.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
