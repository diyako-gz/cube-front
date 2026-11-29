"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useVisibleRefresh } from "@/lib/useVisibleRefresh";
import { api, recordPayment } from "@/lib/api";
import { dateFa, dateLongFa, n, toman } from "@/lib/format";
import { Beads } from "@/components/Beads";
import CubeLoader from "@/components/CubeLoader";
import { CountUp } from "@/components/CountUp";
import { Modal } from "@/components/Modal";
import { Ring } from "@/components/Ring";
import { SessionRow } from "@/components/SessionRow";
import { Spot } from "@/components/Spot";
import { StatusBadge } from "@/components/StatusBadge";
import { StudentForm } from "@/components/StudentForm";
import { Tabs } from "@/components/Tabs";
import { CoursesList, RenewBanner, CurrentCourseSessions } from "@/components/CoursePanel";
import { MealBuilder } from "@/components/coach/MealBuilder";
import { WorkoutBuilder } from "@/components/coach/WorkoutBuilder";
import { PlanGate } from "@/components/PlanGate";
import type { Course, Payment, Session, Student } from "@/lib/types";

import type { Intake } from "@/lib/intake";
import { IntakeDetails, IntakeHealthNotice } from "@/components/coach/IntakeDetails";

interface Detail { student: Student; payments: Payment[]; sessions: Session[]; courses: Course[] }
type Tab = "intake" | "workout" | "meals" | "payments" | "sessions" | "courses" | "info";
const TABS: Tab[] = ["intake", "workout", "meals", "payments", "sessions", "courses", "info"];

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{k}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

export default function AthleteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  const [intake, setIntake] = useState<Intake | null>(null);
  const [intakeError, setIntakeError] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("workout");
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  // dashboard links look like /coach/athletes/<id>?tab=payments
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (t && TABS.includes(t)) setTab(t);
  }, []);

  const load = useCallback(() => {
    api<Detail>(`/students/${id}`).then(setD).catch((e: Error) => setErr(e.message));
  }, [id]);
  useEffect(load, [load]);
  useVisibleRefresh(load);
  useEffect(() => { setIntakeLoading(true); api<Intake | null>(`/athletes/${id}/intake`).then(v=>{setIntake(v);setIntakeError("");}).catch(e=>setIntakeError(e.message)).finally(()=>setIntakeLoading(false)); }, [id]);

  if (err) return <p className="text-rose">{err}</p>;
  if (!d) return <CubeLoader fullScreen={false} text="در حال بارگذاری " />;
  const s = d.student;
  const sessions = d.sessions;

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (await recordPayment(id, { amount: Number(amount || s.price), note })) { setPaying(false); setNote(""); load(); }
    } catch (e2) { alert(e2 instanceof Error ? e2.message : "خطا"); }
  };

  const remove = async () => {
    if (!confirm(`«${s.name}»، جلسه‌ها و برنامه‌هایش حذف شود؟ سابقه‌ی پرداخت‌ها در گزارش درآمد می‌ماند.`)) return;
    await api(`/students/${id}`, { method: "DELETE" });
    router.replace("/coach/athletes");
  };

  const openPay = () => { setAmount(String(s.price)); setPaying(true); };

  return (
    <div className="space-y-8">
      <div>
        <Link href="/coach/athletes" className="text-sm text-muted transition-colors hover:text-neon">بازگشت به ورزشکاران</Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="h-page text-4xl sm:text-5xl">{s.name}</h1>
            <p className="mt-2 text-sm text-muted">{[s.language, s.phone].filter(Boolean).join("، ") || "—"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-neon" onClick={openPay}>ثبت پرداخت</button>
            <button className="btn-ghost" onClick={() => setEditing(true)}>ویرایش</button>
            <button className="btn-danger" onClick={remove}>حذف</button>
          </div>
        </div>
      </div>

      <section className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        <Spot className="p-8 text-center lg:sticky lg:top-28">
          <Ring value={s.sessionsTotal ? s.sessionsHeld / s.sessionsTotal : 0} size={180} stroke={13}>
            <div>
              <p className="glow text-5xl font-black"><CountUp value={s.sessionsLeft} format={n} /></p>
              <p className="mt-1 text-xs text-muted">جلسه‌ی تمرین مانده</p>
            </div>
          </Ring>
          <p className="mt-5 text-sm text-fg/70">{n(s.sessionsHeld)} از {n(s.sessionsTotal)} جلسه برگزار شده</p>
          <div className="mt-4 flex justify-center"><Beads total={s.sessionsTotal} left={s.sessionsLeft} size="lg" /></div>
          <dl className="mt-7 space-y-3.5 border-t border-line pt-6 text-sm">
            <Row k="شهریه"><StatusBadge status={s.paymentStatus} /></Row>
            <Row k="آخرین پرداخت">{dateFa(s.lastPaidAt)}</Row>
            <Row k="سررسید بعدی">
              {dateFa(s.nextDueAt)}
              {s.daysToDue !== null && s.daysToDue >= 0 && <span className="text-xs text-muted"> ({n(s.daysToDue)} روز)</span>}
            </Row>
            <Row k="هر بسته">{toman(s.price)}</Row>
          </dl>
        </Spot>

        <div className="min-w-0 space-y-5">
          <RenewBanner s={s} onDone={load} />
                    {/* tab bar: plain flex row with its own horizontal scroll, not the grid-based Tabs
              component — six items are too many for that one to size correctly */}
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {([
              { id: "intake", label: "اطلاعات اولیه" },
              { id: "workout", label: "تمرین" },
              { id: "meals", label: "تغذیه" },
              { id: "payments", label: `شهریه (${n(d.payments.length)})` },
              { id: "sessions", label: `جلسه‌ها (${n(d.sessions.length)})` },
              { id: "courses", label: `دوره‌ها (${n(d.courses.length + 1)})` },
              { id: "info", label: "اطلاعات" },
            ] as { id: Tab; label: string }[]).map((t) => (
              <button
                key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
                  tab === t.id
                    ? "border-neon/60 bg-neon/10 font-bold text-neon shadow-[0_0_16px_-4px_rgb(var(--neon)/.6)]"
                    : "border-line bg-panel/50 text-fg/65 hover:border-neon/30"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div key={tab} className="animate-fade">
            {(tab === "workout" || tab === "meals" || tab === "intake") && intakeLoading && <p role="status">در حال خواندن اطلاعات اولیه…</p>}
            {(tab === "workout" || tab === "meals" || tab === "intake") && intakeError && <p role="alert" className="mb-4 text-rose">اطلاعات سلامت دریافت نشد: {intakeError}</p>}
            {tab === "intake" && !intakeLoading && !intakeError && <Spot className="p-6">{intake ? <IntakeDetails intake={intake}/> : <p className="text-muted">برای این ورزشکار فرم اولیه ثبت نشده است.</p>}</Spot>}
            {tab === "workout" && !intakeLoading && !intakeError && <><IntakeHealthNotice intake={intake} kind="workout"/><PlanGate feature="programs"><WorkoutBuilder athleteId={id} /></PlanGate></>}
            {tab === "meals" && !intakeLoading && !intakeError && <><IntakeHealthNotice intake={intake} kind="meals"/><PlanGate feature="programs"><MealBuilder athleteId={id} /></PlanGate></>}

            {tab === "payments" && (
              <div className="space-y-4">
                <Spot className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <p className="text-sm text-muted">وضعیت شهریه</p>
                    <div className="mt-2 flex items-center gap-3">
                      <StatusBadge status={s.paymentStatus} />
                      <span className="text-sm text-fg/70">
                        {s.nextDueAt && s.daysToDue !== null
                          ? s.daysToDue >= 0 ? `${n(s.daysToDue)} روز تا سررسید (${dateFa(s.nextDueAt)})` : `${n(-s.daysToDue)} روز از سررسید گذشته`
                          : "هنوز پرداختی ثبت نشده است"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-muted">{toman(s.price)} برای {n(s.packageSessions)} جلسه، هر {n(s.cycleDays)} روز</p>
                  </div>
                  <button className="btn-neon" onClick={openPay}>ثبت پرداخت</button>
                </Spot>
                {d.payments.length === 0 ? (
                  <Spot className="p-8 text-center text-sm text-muted">هنوز پرداختی ثبت نشده است. پرداخت کارت‌به‌کارت ورزشکار هم در داشبورد برای تأیید می‌آید.</Spot>
                ) : (
                  <ul className="space-y-3">
                    {d.payments.map((p) => (
                      <li key={p.id}>
                        <Spot className="flex items-center justify-between gap-4 px-6 py-4">
                          <div>
                            <p className="font-bold">{toman(p.amount)}</p>
                            {p.note && <p className="mt-0.5 text-xs text-muted">{p.note}</p>}
                          </div>
                          <span className="flex items-center gap-4 text-sm text-muted">
                            {dateFa(p.paidAt)}
                            <Link href={`/receipt/${p.id}`} className="text-neon hover:underline">رسید</Link>
                          </span>
                        </Spot>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === "sessions" && <CurrentCourseSessions student={s} sessions={sessions} onChange={load} />}

            {tab === "courses" && <div className="space-y-5"><CurrentCourseSessions student={s} sessions={sessions} onChange={load} /><CoursesList courses={d.courses} /></div>}

            {tab === "info" && (
              <Spot className="grid gap-6 p-8 sm:grid-cols-2">
                <div><p className="label">شماره تماس</p><p className="font-medium" dir="ltr">{s.phone || "—"}</p></div>
                <div><p className="label">نام کاربری ورود</p><p className="font-medium" dir="ltr">{s.username}</p></div>
                <div><p className="label">جلسه در هر بسته</p><p className="font-medium">{n(s.packageSessions)} جلسه</p></div>
                <div><p className="label">دوره‌ی پرداخت</p><p className="font-medium">هر {n(s.cycleDays)} روز</p></div>
                <div className="sm:col-span-2"><p className="label">هدف تمرینی</p><p className="font-medium">{s.language || "—"}</p></div>
                <div className="sm:col-span-2"><p className="label">یادداشت</p><p className="leading-8 text-fg/80">{s.notes || "—"}</p></div>
              </Spot>
            )}
          </div>
        </div>
      </section>

      {editing && (
        <Modal title="ویرایش ورزشکار" onClose={() => setEditing(false)}>
          <StudentForm variant="coach" initial={s} onDone={() => { setEditing(false); load(); }} />
        </Modal>
      )}
      {paying && (
        <Modal title="ثبت پرداخت شهریه" onClose={() => setPaying(false)}>
          <form onSubmit={submitPayment} className="space-y-4">
            <div><label className="label">مبلغ (ریال)</label><input required type="number" min={1} className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div><label className="label">توضیح (اختیاری)</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <p className="text-xs leading-6 text-muted">
              با ثبت پرداخت، سررسید بعدی {n(s.cycleDays)} روز جلوتر می‌رود و{" "}
              {s.lastPaidAt ? `${n(s.packageSessions)} جلسه به بسته اضافه می‌شود` : "بسته‌ی فعلی پرداخت‌شده حساب می‌شود"}.
            </p>
            <div className="flex justify-end"><button className="btn-neon">ثبت پرداخت</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
