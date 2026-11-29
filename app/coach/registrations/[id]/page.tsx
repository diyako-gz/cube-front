"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Student } from "@/lib/types";
import { Intake, intakeStatuses } from "@/lib/intake";
import { dateTimeFa } from "@/lib/format";
import { IntakeDetails } from "@/components/coach/IntakeDetails";
import { StudentForm } from "@/components/StudentForm";

export default function RegistrationDetail(){
 const {id}=useParams<{id:string}>();const [r,setR]=useState<Intake|null>(null);const [error,setError]=useState("");const [note,setNote]=useState("");const [approving,setApproving]=useState(false);const [busy,setBusy]=useState(false);
 const [created,setCreated]=useState<{student:Student;password:string}|null>(null);const [copied,setCopied]=useState(false);
 const load=useCallback(()=>api<Intake>(`/coach/intakes/${id}`).then(d=>{setR(d);setNote(d.coachNote);setError("");}).catch(e=>setError(e.message)),[id]);useEffect(()=>{void load();},[load]);
 const decide=async(status:"needs_info"|"rejected")=>{if(!r)return;if(!note.trim()){setError("توضیحی برای متقاضی بنویسید");return;}setBusy(true);setError("");try{await api(`/coach/intakes/${id}/decision`,{method:"POST",body:{status,note,revision:r.revision}});setApproving(false);await load();}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 if(created)return <section className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-neon/40 bg-panel p-8"><h1 className="h-page text-3xl">ورزشکار ساخته شد</h1><p className="leading-8">اطلاعات اولیه در پروفایل حفظ شده است. اطلاعات ورود زیر را به‌صورت خصوصی به ورزشکار بدهید؛ پیام خودکار حاوی رمز ارسال نمی‌شود.</p><dl className="space-y-4"><div><dt className="label">نام کاربری</dt><dd dir="ltr">{created.student.username}</dd></div>{created.password ? <div><dt className="label">رمز انتخاب‌شده</dt><dd dir="ltr" className="break-all">{created.password}</dd></div> : <p className="text-amber">این حساب در تأیید قبلی ساخته شده بود؛ رمز قبلی تغییر نکرد. اگر آن را ندارید، از ویرایش پروفایل رمز جدید تعیین کنید.</p>}</dl><p className="text-sm text-muted">رمز فقط در همین صفحه نمایش داده می‌شود. پرداخت شهریه از همان مسیر فعلی حساب ورزشکار انجام می‌شود.</p><div className="flex flex-wrap gap-3"><button disabled={!created.password} className="btn-ghost" onClick={async()=>{try{await navigator.clipboard.writeText(`ورود: ${window.location.origin}/login\nنام کاربری: ${created.student.username}\nرمز: ${created.password}`);setCopied(true);}catch{setError("کپی خودکار ممکن نیست؛ متن را انتخاب کنید");}}}>{copied?"کپی شد":"کپی اطلاعات ورود"}</button><Link className="btn-neon" href={`/coach/athletes/${created.student.id}?tab=intake`}>پروفایل و تنظیم برنامه</Link></div>{error&&<p role="alert" className="text-rose">{error}</p>}</section>;
 return <div className="mx-auto max-w-4xl space-y-6"><Link className="text-muted" href="/coach/registrations">بازگشت به درخواست‌ها</Link>{error&&<p className="text-rose" role="alert">{error}</p>}{!r&&!error&&<p>در حال دریافت درخواست…</p>}{r&&<>
  <header><h1 className="h-page text-3xl">{r.name}</h1><p className="mt-3 text-muted">{intakeStatuses[r.status]} · {dateTimeFa(r.createdAt)}</p>{r.expiresAt&&<p className="mt-2 text-xs text-muted">حذف خودکار در {dateTimeFa(r.expiresAt)}</p>}</header>
  <div className="rounded-3xl border border-line bg-panel p-5 sm:p-8"><IntakeDetails intake={r}/></div>
  {r.status==="approved"&&r.athleteId?<Link className="btn-neon" href={`/coach/athletes/${r.athleteId}?tab=intake`}>دیدن پروفایل ورزشکار</Link>:r.status==="rejected"?<p className="rounded-2xl border border-line p-5 whitespace-pre-wrap">توضیح رد درخواست: {r.coachNote}</p>:<section className="space-y-4 rounded-3xl border border-line bg-panel p-5 sm:p-8">
   <h2 className="text-xl font-bold">تصمیم مربی</h2>{r.lockAt&&<p className="text-amber">تأیید قبلی کامل نشده است. پس از یک دقیقه با همان مشخصات دوباره تأیید کنید؛ حساب تکراری ساخته نمی‌شود.</p>}
   <label htmlFor="coach-note" className="label">پیام قابل مشاهده برای متقاضی</label><textarea id="coach-note" className="input" rows={3} maxLength={1500} value={note} onChange={e=>setNote(e.target.value)} placeholder="برای تکمیل اطلاعات، دقیقاً چه چیزی لازم است؟"/>
   <p className="text-xs text-muted">متقاضی پیام را در لینک پیگیری خصوصی خود می‌بیند؛ در صورت نیاز از شماره تماس او پیگیری کنید.</p>
   <div className="flex flex-wrap gap-3"><button disabled={busy} className="btn-neon" onClick={()=>setApproving(!approving)}>تأیید و ساخت ورزشکار</button><button disabled={busy||!!r.lockAt} className="btn-ghost" onClick={()=>decide("needs_info")}>نیاز به اطلاعات بیشتر</button><button disabled={busy||!!r.lockAt} className="btn-danger" onClick={()=>decide("rejected")}>رد درخواست</button></div>
   {approving&&<div className="border-t border-line pt-6"><h3 className="mb-4 font-bold">تکمیل حساب و بستهٔ ورزشکار</h3><StudentForm variant="coach" prefill={{name:r.name,phone:r.phone,language:r.answers.goal??""}} submitLabel="ثبت تأیید و ساخت ورزشکار" onDone={()=>{}} onCreate={async body=>{const student=await api<Student & {credentialsUnchanged?:boolean}>(`/coach/intakes/${id}/approve`,{method:"POST",body:{...body,revision:r.revision}});setCreated({student,password:student.credentialsUnchanged?"":body.password});}}/></div>}
  </section>}
 </>}</div>;
}
