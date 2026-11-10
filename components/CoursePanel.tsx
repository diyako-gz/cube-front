"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { dateFa, dateLongFa, n, timeFa, toman } from "@/lib/format";
import type { Course, Student, Session, SessionRequest } from "@/lib/types";
import { SessionRow } from "@/components/SessionRow";
import { Modal } from "@/components/Modal";
import { useMe } from "@/components/Shell";
import { Spot } from "@/components/Spot";
import { vocabFor } from "@/lib/vocab";
import { todayIndex } from "@/lib/coach";
import { WorkoutView } from "@/components/coach/WorkoutView";
import { MealView } from "@/components/coach/MealView";

/** True when every session of the current course is used up. */
export const courseFinished = (s: Pick<Student, "sessionsTotal" | "sessionsLeft">) => s.sessionsTotal > 0 && s.sessionsLeft <= 0;

function RenewModal({ s, onClose, onDone }: { s: Student; onClose: () => void; onDone: () => void }) {
  const me = useMe();
  const v = vocabFor(me.role);
  const coach = me.role === "coach";
  const [f, setF] = useState({ packageSessions: String(s.packageSessions), price: String(s.price), cycleDays: String(s.cycleDays), paid: false, note: "", resetWorkout: true, resetMeals: true });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, val: string | boolean) => setF((p) => ({ ...p, [k]: val }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await api(`/students/${s.id}/renew`, {
        method: "POST",
        body: { packageSessions: Number(f.packageSessions), price: Number(f.price || 0), cycleDays: Number(f.cycleDays), paid: f.paid, note: f.note, resetWorkout: coach && f.resetWorkout, resetMeals: coach && f.resetMeals },
      });
      onDone();
    } catch (e2) { setErr(e2 instanceof Error ? e2.message : "خطا"); setBusy(false); }
  };

  return (
    <Modal title={`دوره‌ی جدید برای ${s.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm leading-7 text-muted">
          دوره‌ی {n(s.courseNo)} به «دوره‌های قبلی» می‌رود و شمارنده‌ی {v.sessions} از نو شروع می‌شود.
        </p>
        {coach && (
          <fieldset className="space-y-2 rounded-xl border border-line bg-panel/50 px-4 py-3">
            <legend className="px-1 text-sm font-bold">برنامه‌های دوره‌ی قبل</legend>
            <p className="text-xs leading-6 text-muted">
              هر کدام را که تیک بزنید، در بایگانی دوره‌ی {n(s.courseNo)} نگهداری و برای دوره‌ی جدید خالی می‌شود تا برنامه‌ی تازه بنویسید. تیک‌نخورده‌ها همان‌طور که هست به دوره‌ی جدید می‌رود.
            </p>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={f.resetWorkout} onChange={(e) => set("resetWorkout", e.target.checked)} />
              <span>برنامه‌ی تمرینی پاک و بایگانی شود</span>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={f.resetMeals} onChange={(e) => set("resetMeals", e.target.checked)} />
              <span>برنامه‌ی غذایی پاک و بایگانی شود</span>
            </label>
          </fieldset>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="rn-pkg">تعداد {v.sessions} این دوره</label>
            <input id="rn-pkg" required type="number" min={1} max={100} className="input" value={f.packageSessions} onChange={(e) => set("packageSessions", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="rn-days">طول دوره (روز)</label>
            <input id="rn-days" required type="number" min={1} max={365} className="input" value={f.cycleDays} onChange={(e) => set("cycleDays", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="rn-price">شهریه‌ی دوره (ریال)</label>
          <input id="rn-price" required type="number" min={0} className="input" value={f.price} onChange={(e) => set("price", e.target.value)} />
        </div>
        <label className="flex items-start gap-3 rounded-xl border border-line bg-panel/50 px-4 py-3 text-sm leading-7">
          <input type="checkbox" className="mt-2" checked={f.paid} onChange={(e) => set("paid", e.target.checked)} />
          <span>شهریه‌ی این دوره را همین حالا دریافت کرده‌ام<span className="block text-xs text-muted">اگر تیک نزنید، دوره «پرداخت نشده» شروع می‌شود و {v.student} می‌تواند خودش کارت‌به‌کارت پرداخت کند.</span></span>
        </label>
        {f.paid && (
          <div>
            <label className="label" htmlFor="rn-note">توضیح پرداخت (اختیاری)</label>
            <input id="rn-note" className="input" value={f.note} onChange={(e) => set("note", e.target.value)} />
          </div>
        )}
        {err && <p role="alert" className="text-sm text-rose">{err}</p>}
        <div className="flex justify-end">
          <button disabled={busy} className="btn-primary">{busy ? "در حال ثبت…" : "ثبت دوره‌ی جدید"}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Shown to the teacher/coach once the sessions of the current course are finished. */
export function RenewBanner({ s, onDone }: { s: Student; onDone: () => void }) {
  const v = vocabFor(useMe().role);
  const [open, setOpen] = useState(false);
  if (!courseFinished(s)) return null;
  return (
    <>
      <section role="status" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime/30 bg-lime/[0.06] px-6 py-5">
        <div>
          <p className="font-bold text-lime">دوره‌ی {n(s.courseNo)} {s.name} تمام شد</p>
          <p className="mt-1 text-sm leading-7 text-fg/70">همه‌ی {n(s.sessionsTotal)} {v.session} برگزار شده است. دوره‌ی بعد را تنظیم کنید تا شمارنده از نو شروع شود.</p>
        </div>
        <button className="btn-primary shrink-0" onClick={() => setOpen(true)}>دوره‌ی جدید</button>
      </section>
      {open && <RenewModal s={s} onClose={() => setOpen(false)} onDone={() => { setOpen(false); onDone(); }} />}
    </>
  );
}

/** Finished courses, newest first. */
export function CoursesList({ courses }: { courses: Course[] }) {
  const v = vocabFor(useMe().role);
  if (courses.length === 0) {
    return <Spot className="p-8 text-center text-sm text-muted">هنوز دوره‌ی تمام‌شده‌ای نیست. وقتی {v.sessions} یک دوره تمام شود و دوره‌ی بعد ثبت شود، دوره‌ی قبلی اینجا می‌آید.</Spot>;
  }
  return (
    <ul className="space-y-3">
      {courses.map((c) => (
        <li key={c.id}>
          <Spot className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div>
              <p className="font-bold">دوره‌ی {n(c.no)}</p>
              <p className="mt-0.5 text-xs text-muted">{dateFa(c.startedAt)} تا {dateFa(c.endedAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span>{n(c.sessionsHeld)} از {n(c.sessionsTotal)} {v.session}</span>
              <span className="text-fg/70">{toman(c.price)}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${c.paid ? "bg-lime/10 text-lime ring-lime/30" : "bg-amber/10 text-amber ring-amber/30"}`}>{c.paid ? "پرداخت‌شده" : "پرداخت‌نشده"}</span>
            </div>
          </Spot>
          {(c.workout || c.meals) && <details className="rounded-2xl border border-line px-5 py-3">
            <summary className="cursor-pointer text-sm text-neon">برنامه‌های دوره‌ی {n(c.no)}</summary>
            <div className="mt-4 space-y-8">
              {c.workout && <section className="space-y-3"><h3 className="h-sec">برنامه‌ی تمرینی</h3><WorkoutView workout={c.workout} today={todayIndex()} /></section>}
              {c.meals && <section className="space-y-3"><h3 className="h-sec">برنامه‌ی غذایی</h3><MealView plan={c.meals} today={todayIndex()} /></section>}
            </div>
          </details>}
          {!!c.sessions?.length && <details className="rounded-2xl border border-line px-5 py-3">
            <summary className="cursor-pointer text-sm text-neon">جلسه‌های دوره‌ی {n(c.no)} ({n(c.sessions.length)})</summary>
            <ul className="mt-3 space-y-2">{c.sessions.map((s) => <CourseSessionSummary key={s.id} s={s} />)}</ul>
          </details>}
        </li>
      ))}
    </ul>
  );
}

const SESSION_LABEL = { scheduled: "برنامه‌ریزی‌شده", held: "برگزار شد", absent: "غایب", cancelled: "لغو شد" };

function CourseSessionSummary({ s, children }: { s: Session; children?: React.ReactNode }) {
  return <li data-session-id={s.id} className="rounded-2xl border border-line bg-panel/50 px-5 py-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="font-bold">{dateLongFa(s.startsAt)}، ساعت {timeFa(s.startsAt)}</span>
      <span className={s.status === "cancelled" ? "text-amber" : "text-muted"}>{SESSION_LABEL[s.status]}</span>
    </div>
    <p className="mt-1 text-xs text-muted">{n(s.durationMin)} دقیقه{s.isMakeup ? " • جبرانی" : ""}</p>
    {s.previousStartsAt && <p className="mt-2 text-xs text-violet">جابه‌جا شده؛ زمان قبلی: {dateLongFa(s.previousStartsAt)}، {timeFa(s.previousStartsAt)}</p>}
    {s.status === "cancelled" && <p className="mt-2 text-xs text-amber">این جلسه در همین دوره باقی مانده است.</p>}
    {children}
  </li>;
}

export function CurrentCourseSessions({ student, sessions, onChange, requests = [], onRequest }: {
  student: Student; sessions: Session[]; onChange?: () => void; requests?: SessionRequest[];
  onRequest?: (session: Session, type: "cancel" | "reschedule") => void;
}) {
  const staff = useMe().role !== "student";
  return <section data-current-course={student.courseNo} className="space-y-3 rounded-3xl border border-neon/30 p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="h-sec">جلسه‌های دوره‌ی {n(student.courseNo)}</h2>
      <span className="text-xs text-neon">دوره‌ی جاری</span>
    </div>
    <p className="text-xs leading-6 text-muted">زمان و وضعیت فعلی جلسه‌ها؛ جلسه‌ی لغوشده یا جابه‌جاشده در همین دوره می‌ماند.</p>
    {sessions.length === 0 ? <p className="py-4 text-sm text-muted">هنوز جلسه‌ای برای این دوره ثبت نشده است.</p> :
      <ul className="space-y-2">{sessions.map(s => {
        if (staff && onChange) return <SessionRow key={s.id} s={s} onChange={onChange} dateLabel={dateLongFa(s.startsAt)} />;
        const pending = requests.find(r => r.sessionId === s.id && r.status === "pending");
        const future = new Date(s.startsAt).getTime() > Date.now();
        return <CourseSessionSummary key={s.id} s={s}>
          {pending ? <p className="mt-3 text-xs text-amber">درخواست {pending.type === "cancel" ? "لغو" : "جابه‌جایی"} در انتظار تأیید است.</p> : onRequest &&
            ((s.status === "scheduled" && future) || s.status === "cancelled") ?
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn-ghost btn-sm" onClick={() => onRequest(s, "reschedule")}>{s.status === "cancelled" ? "پیشنهاد زمان جدید" : "درخواست جابه‌جایی"}</button>
              {s.status === "scheduled" && <button className="btn-ghost btn-sm" onClick={() => onRequest(s, "cancel")}>درخواست لغو</button>}
            </div> : null}
        </CourseSessionSummary>;
      })}</ul>}
  </section>;
}
