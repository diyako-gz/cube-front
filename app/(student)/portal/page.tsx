"use client";
import { StudentGroups } from "@/components/groups/GroupAgenda";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { jalaliMonth } from "@/lib/jalali";
import { dateFa, dateLongFa, dateTimeFa, n, timeFa, toman } from "@/lib/format";
import { MonthCalendar } from "@/components/MonthCalendar";
import { JalaliDateTimeInput } from "@/components/JalaliDateTimeInput";
import { ProgressPanel } from "@/components/ProgressPanel";
import { FeedbackCards } from "@/components/FeedbackCards";
import { Modal } from "@/components/Modal";
import { CoursesList, CurrentCourseSessions } from "@/components/CoursePanel";
import { PendingTransferNote, PortalSummary } from "@/components/PortalSummary";
import { useMe } from "@/components/Shell";
import { Spot } from "@/components/Spot";
import type { Portal, PortalOverview, Session, SessionRequest } from "@/lib/types";

const REQ_LABEL = { pending: "در انتظار پاسخ", approved: "تأیید شد", rejected: "رد شد" } as const;
const REQ_TONE = { pending: "text-amber", approved: "text-lime", rejected: "text-rose" } as const;
const NOTICE_HOURS = 12; // keep in sync with CANCEL_NOTICE_HOURS on the server

function RequestModal({
  session, type, onClose, onDone,
}: { session: Session; type: "cancel" | "reschedule"; onClose: () => void; onDone: () => void }) {
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const late = new Date(session.startsAt).getTime() - Date.now() < NOTICE_HOURS * 3600e3;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await api("/portal/requests", {
        method: "POST",
        body: { sessionId: session.id, type, note, proposedAt: type === "reschedule" ? new Date(when).toISOString() : undefined },
      });
      onDone();
    } catch (e2) { setErr(e2 instanceof Error ? e2.message : "خطا"); }
    finally { setBusy(false); }
  };

  return (
    <Modal title={type === "cancel" ? "درخواست لغو جلسه" : "درخواست جابه‌جایی جلسه"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="rounded-lg bg-neon/10 px-3 py-2 text-sm">جلسه‌ی {dateLongFa(session.startsAt)}، ساعت {timeFa(session.startsAt)}</p>
        {type === "reschedule" && (
          <div><label className="label" htmlFor="request-time">زمان پیشنهادی شما</label><JalaliDateTimeInput id="request-time" required value={when} onChange={setWhen} /></div>
        )}
        <div><label className="label">توضیح (اختیاری)</label><textarea rows={2} maxLength={500} className="input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        {late && (
          <p className="text-xs leading-6 text-amber">
            کمتر از {n(NOTICE_HOURS)} ساعت به کلاس مانده است؛ معلم ممکن است این جلسه را از بسته‌ی شما کم کند.
          </p>
        )}
        <p className="text-xs leading-6 text-muted">درخواست برای معلم فرستاده می‌شود و بعد از تأیید او اعمال خواهد شد.</p>
        {err && <p role="alert" className="text-sm text-rose">{err}</p>}
        <div className="flex justify-end"><button disabled={busy || (type === "reschedule" && !when)} className="btn-primary">ارسال درخواست</button></div>
      </form>
    </Modal>
  );
}

export default function PortalPage() {
  const me = useMe();
  const boss = me.coachClient ? "مربی" : "معلم";
  const [p, setP] = useState<Portal | null>(null);
  const [err, setErr] = useState("");
  const [req, setReq] = useState<{ session: Session; type: "cancel" | "reschedule" } | null>(null);

  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [ov, setOv] = useState<PortalOverview | null>(null);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [back, setBack] = useState(0); // 0 = this month, > 0 past, < 0 future
  const month = useMemo(() => jalaliMonth(back), [back]);
  // the bank sends the student back here with ?pay=success|failed|canceled
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const r = q.get("pay");
    if (!r) return;
    const ref = q.get("ref");
    setBanner(
      r === "success" ? { ok: true, text: `پرداخت با موفقیت انجام شد${ref ? ` (کد پیگیری ${ref})` : ""}. ممنون!` }
      : r === "canceled" ? { ok: false, text: "پرداخت لغو شد." }
      : { ok: false, text: "پرداخت انجام نشد یا تأیید نشد. اگر مبلغ از حسابتان کسر شده، با معلم تماس بگیرید." },
    );
    window.history.replaceState(null, "", "/portal");
  }, []);

  // online payment (Zarinpal) is temporarily disabled — see the "به‌زودی" button below

  const loadOv = useCallback(() => {
    api<PortalOverview>(`/portal/overview?from=${encodeURIComponent(month.from.toISOString())}&to=${encodeURIComponent(month.to.toISOString())}`)
      .then(setOv).catch(() => {});
  }, [month]);
  useEffect(loadOv, [loadOv]);

  const load = useCallback(() => { api<Portal>("/portal").then(setP).catch((e: Error) => setErr(e.message)); }, []);
  useEffect(load, [load]);

  // the teacher marks sessions from another device: refresh when the student comes back to this tab
  useEffect(() => {
    const h = () => { if (document.visibilityState === "visible") { load(); loadOv(); } };
    const timer = window.setInterval(h, 15000);
    document.addEventListener("visibilitychange", h);
    window.addEventListener("focus", h);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", h); window.removeEventListener("focus", h); };
  }, [load, loadOv]);

  if (err) return <p className="text-rose">{err}</p>;
  if (!p) return <p className="text-muted">در حال بارگذاری…</p>;
  const s = p.student;

  const pendingFor = (id: string) => p.requests.find((r: SessionRequest) => r.sessionId === id && r.status === "pending");
  const withNotes = p.recent.filter((x) => x.summary || x.homework || x.weak);
  const shownNotes = notesExpanded ? withNotes : withNotes.slice(0, 3);
  const hiddenNotes = withNotes.length - shownNotes.length;

  return (
    <div className="space-y-8">
 <StudentGroups/>
      <header>
        <p className="text-sm text-muted">{p.teacherName ? (me.coachClient ? `مربی: ${p.teacherName}` : `کلاس‌های ${p.teacherName}`) : "پروفایل شما"}</p>
        <h1 className="h-page mt-2 text-4xl sm:text-5xl">{s.name}</h1>
        {s.language && <p className="mt-2 text-fg/70">{s.language}</p>}
      </header>

      <PendingTransferNote p={p} />

      {banner && (
        <p role="status" className={`rounded-2xl border px-5 py-4 text-sm leading-7 ${banner.ok ? "border-lime/30 bg-lime/10 text-lime" : "border-rose/30 bg-rose/10 text-rose"}`}>
          {banner.text}
        </p>
      )}

      <FeedbackCards sessions={p.feedbackPending} onDone={load} />

      <PortalSummary p={p} onError={(text) => setBanner({ ok: false, text })} />

      {p.courses.length > 0 && (
        <section>
          <h2 className="h-sec mb-3">دوره‌های قبلی</h2>
          <CoursesList courses={p.courses} />
        </section>
      )}

      {ov && <ProgressPanel ov={ov} />}

      <section>
        <h2 className="h-sec mb-3">{me.coachClient ? "تقویم جلسه‌ها" : "تقویم کلاس‌ها"}</h2>
        <MonthCalendar month={month} sessions={ov?.calendar ?? []} onPrev={() => setBack(back + 1)} onNext={() => setBack(back - 1)} />
      </section>

      {withNotes.length > 0 && (
        <section>
          <h2 className="h-sec mb-3">یادداشت‌ها و تکلیف</h2>
          <ul className="space-y-3">
            {shownNotes.map((x) => (
              <li key={x.id}>
                <Spot className="p-6">
                  <p className="text-sm font-bold text-neon">{dateLongFa(x.startsAt)}</p>
                  <dl className="mt-3 space-y-3 text-sm leading-7">
                    {x.summary && <div><dt className="label">درس امروز</dt><dd className="whitespace-pre-wrap">{x.summary}</dd></div>}
                    {x.homework && <div><dt className="label">تکلیف</dt><dd className="whitespace-pre-wrap">{x.homework}</dd></div>}
                    {x.weak && <div><dt className="label">نقاط ضعف و نکته‌ها</dt><dd className="whitespace-pre-wrap">{x.weak}</dd></div>}
                  </dl>
                </Spot>
              </li>
            ))}
          </ul>
          {!notesExpanded && hiddenNotes > 0 && (
            <button onClick={() => setNotesExpanded(true)} className="mt-3 text-sm font-medium text-neon hover:underline">
              نمایش {n(hiddenNotes)} یادداشت دیگر
            </button>
          )}
          {notesExpanded && withNotes.length > 3 && (
            <button onClick={() => setNotesExpanded(false)} className="mt-3 text-sm font-medium text-muted hover:text-neon hover:underline">
              نمایش کمتر
            </button>
          )}
        </section>
      )}

      <section className="grid gap-8 lg:grid-cols-2">
        <CurrentCourseSessions student={s} sessions={p.sessions ?? []} requests={p.requests} onRequest={(session, type) => setReq({ session, type })} />

        <div>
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
        </div>
      </section>

      {p.requests.length > 0 && (
        <section>
          <h2 className="h-sec mb-3">درخواست‌های شما</h2>
          <ul className="space-y-3">
            {p.requests.map((r) => (
              <li key={r.id}>
                <Spot className="px-5 py-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      {r.type === "cancel" ? "لغو" : "جابه‌جایی"} جلسه‌ی {dateLongFa(r.sessionAt)}
                      {r.type === "reschedule" && r.proposedAt && <span className="font-normal text-muted"> ← {dateTimeFa(r.proposedAt)}</span>}
                    </span>
                    <span className={`font-medium ${REQ_TONE[r.status]}`}>{REQ_LABEL[r.status]}</span>
                  </div>
                  {r.teacherNote && <p className="mt-2 text-muted">پیام {boss}: {r.teacherNote}</p>}
                </Spot>
              </li>
            ))}
          </ul>
        </section>
      )}

      {req && (
        <RequestModal session={req.session} type={req.type} onClose={() => setReq(null)} onDone={() => { setReq(null); load(); loadOv(); }} />
      )}
    </div>
  );
}
