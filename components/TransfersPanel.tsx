// "use client";
// import { useCallback, useEffect, useState } from "react";
// import { api } from "@/lib/api";
// import { ReceiptImage } from "@/components/ReceiptImage";
// import { dateTimeFa, toman } from "@/lib/format";
// import type { Transfer } from "@/lib/types";
// import { useVocab } from "@/lib/vocab";

// /** Card-to-card payments waiting for the teacher to confirm. Renders nothing when there are none. */
// export function TransfersPanel({ onChange }: { onChange: () => void }) {
//   const v = useVocab();
//   const [list, setList] = useState<Transfer[]>([]);
//   const [busy, setBusy] = useState("");
//   const load = useCallback(() => { api<Transfer[]>("/transfers").then(setList).catch(() => {}); }, []);
//   useEffect(load, [load]);

//   const act = async (t: Transfer, kind: "approve" | "reject") => {
//     if (kind === "approve" && !confirm(`اول در برنامه‌ی بانک ببینید ${toman(t.amount)} از ${t.studentName} واقعاً به کارتتان واریز شده. پرداخت ثبت شود؟`)) return;
//     let note = "";
//     if (kind === "reject") {
//       const n = window.prompt(`دلیل رد (اختیاری؛ برای ${v.student} فرستاده می‌شود)`);
//       if (n === null) return;
//       note = n;
//     }
//     setBusy(t.id);
//     try { await api(`/transfers/${t.id}/${kind}`, { method: "POST", body: { note } }); load(); onChange(); }
//     catch (e) { alert(e instanceof Error ? e.message : "خطا"); load(); }
//     finally { setBusy(""); }
//   };

//   if (list.length === 0) return null;
//   return (
//     <section className="rounded-3xl border border-lime/30 bg-lime/[0.05] p-6">
//       <div className="flex items-center gap-3">
//         <span className="h-2.5 w-2.5 animate-pulseGlow rounded-full bg-lime" />
//         <h2 className="font-bold text-lime">پرداخت‌های کارت‌به‌کارت در انتظار تأیید</h2>
//       </div>
//       <ul className="mt-4 space-y-3">
//         {list.map((t) => (
//           <li key={t.id} className="rounded-2xl border border-line bg-panel/60 p-4">
//             <div className="flex flex-wrap items-center justify-between gap-3">
//               <div className="flex min-w-0 flex-1 gap-3">
//                 {t.hasReceipt && <ReceiptImage transferId={t.id} className="h-16 w-16 shrink-0" />}
//                 <div className="min-w-0 text-sm leading-7">
//                   <p className="font-bold"><span className="font-black text-lime">{toman(t.amount)}</span> پرداخت کننده : {t.studentName}</p>
//                   <p className="text-muted">
//                     ۴ رقم آخر کارت پرداخت‌کننده: <span dir="ltr" className="font-bold text-fg">{t.payerLast4}</span>
//                     {t.trackingNo && <> · شماره پیگیری: <span dir="ltr" className="font-bold text-fg">{t.trackingNo}</span></>}
//                   </p>
//                   {t.submittedAt && <p className="text-xs text-muted">{dateTimeFa(t.submittedAt)}</p>}
//                 </div>
//               </div>
//               <div className="flex gap-2">
//                 <button disabled={busy === t.id} onClick={() => act(t, "approve")} className="btn-primary btn-sm">تأیید دریافت</button>
//                 <button disabled={busy === t.id} onClick={() => act(t, "reject")} className="btn-danger btn-sm">رد</button>
//               </div>
//             </div>
//           </li>
//         ))}
//       </ul>
//     </section>
//   );
// }



"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ReceiptImage } from "@/components/ReceiptImage";
import { dateTimeFa, toman } from "@/lib/format";
import type { Transfer } from "@/lib/types";
import { useVocab } from "@/lib/vocab";

export function TransfersPanel({ onChange }: { onChange: () => void }) {
  const v = useVocab();
  const [list, setList] = useState<Transfer[]>([]);
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    api<Transfer[]>("/transfers").then(setList).catch(() => {});
  }, []);

  useEffect(load, [load]);

  const act = async (t: Transfer, kind: "approve" | "reject") => {
    if (
      kind === "approve" &&
      !confirm(
        `اول در برنامه‌ی بانک ببینید ${toman(t.amount)} از ${t.studentName} واقعاً به کارتتان واریز شده. پرداخت ثبت شود؟`
      )
    ) return;

    let note = "";

    if (kind === "reject") {
      const n = window.prompt(
        `دلیل رد (اختیاری؛ برای ${v.student} فرستاده می‌شود)`
      );
      if (n === null) return;
      note = n;
    }

    setBusy(t.id);

    try {
      await api(`/transfers/${t.id}/${kind}`, {
        method: "POST",
        body: { note },
      });
      load();
      onChange();
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا");
      load();
    } finally {
      setBusy("");
    }
  };

  if (list.length === 0) return null;

  return (
    <section className="rounded-3xl border border-lime/30 bg-lime/[0.05] p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-2 h-2.5 w-2.5 shrink-0 animate-pulseGlow rounded-full bg-lime" />
        <h2 className="text-sm font-bold leading-7 text-lime sm:text-base">
          پرداخت‌های کارت‌به‌کارت در انتظار تأیید
        </h2>
      </div>

      <ul className="mt-4 space-y-3">
        {list.map((t) => (
          <li
            key={t.id}
            className="min-w-0 rounded-2xl border border-line bg-panel/60 p-3 sm:p-4"
          >
            {/* اطلاعات و رسید */}
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex min-w-0 items-start gap-3">
                {t.hasReceipt && (
                  <ReceiptImage
                    transferId={t.id}
                    className="h-16 w-16 shrink-0"
                  />
                )}

                <div className="min-w-0 flex-1 space-y-2 text-sm leading-7">
                  {/* مبلغ و نام پرداخت‌کننده */}
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                    <span className="font-black text-lime">
                      {toman(t.amount)}
                    </span>
                    <span className="text-muted">پرداخت‌کننده:</span>
                    <span className="break-words font-bold text-fg">
                      {t.studentName}
                    </span>
                  </div>

                  {/* اطلاعات کارت و پیگیری */}
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-muted">
                    <span className="inline-flex flex-wrap items-center gap-1">
                      <span>۴ رقم آخر کارت:</span>
                      <b dir="ltr" className="text-fg">
                        {t.payerLast4}
                      </b>
                    </span>

                    {t.trackingNo && (
                      <span className="inline-flex flex-wrap items-center gap-1">
                        <span>شماره پیگیری:</span>
                        <b dir="ltr" className="text-fg">
                          {t.trackingNo}
                        </b>
                      </span>
                    )}
                  </div>

                  {/* تاریخ */}
                  {t.submittedAt && (
                    <p className="text-xs leading-6 text-muted">
                      {dateTimeFa(t.submittedAt)}
                    </p>
                  )}
                </div>
              </div>

              {/* دکمه‌ها */}
              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:shrink-0">
                <button
                  disabled={busy === t.id}
                  onClick={() => act(t, "approve")}
                  className="btn-primary btn-sm min-h-10 whitespace-nowrap"
                >
                  تأیید دریافت
                </button>

                <button
                  disabled={busy === t.id}
                  onClick={() => act(t, "reject")}
                  className="btn-danger btn-sm min-h-10 whitespace-nowrap"
                >
                  رد
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
