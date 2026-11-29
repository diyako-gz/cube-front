"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { applyBrand } from "@/lib/brand";
import { dateTimeFa, n } from "@/lib/format";
import { Intake, IntakeForm, intakeStatuses, publicIntakeApi, readIntakePhotos } from "@/lib/intake";

export default function JoinPage(){
 const {slug}=useParams<{slug:string}>();const [form,setForm]=useState<IntakeForm|null>(null);const [coach,setCoach]=useState("");
 const [record,setRecord]=useState<Intake|null>(null);const [token,setToken]=useState("");const [answers,setAnswers]=useState<Record<string,string>>({});
 const [photos,setPhotos]=useState<string[]>([]);const [photoConsent,setPhotoConsent]=useState(false);const [consent,setConsent]=useState(false);const [removePhotos,setRemovePhotos]=useState(false);
 const [website,setWebsite]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [link,setLink]=useState("");const [copied,setCopied]=useState(false);
 const track=useCallback(async(t:string)=>{const d=await publicIntakeApi<Intake>("/intake/track",{token:t});setRecord(d);setAnswers(d.answers);setConsent(false);setPhotos([]);setPhotoConsent(false);setRemovePhotos(false);},[]);
 useEffect(()=>{applyBrand("sport",false);let alive=true;const t=new URLSearchParams(window.location.hash.slice(1)).get("track")??"";setToken(t);if(t)setLink(window.location.href);
  (t?track(t):publicIntakeApi<{form:IntakeForm;coachName:string}>(`/join/${encodeURIComponent(slug)}`).then(d=>{if(alive){setForm(d.form);setCoach(d.coachName);}})).catch(e=>{if(alive)setError(e.message);}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};
 },[slug,track]);
 const refresh=async()=>{setError("");setBusy(true);try{await track(token);}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 const fields=record?.fields??form?.fields??[];const canEdit=(!token&&!!form)||record?.status==="needs_info";const allowPhotos=record?.allowPhotos??form?.allowPhotos??false;
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setError("");setBusy(true);try{
  const body={answers,consent,photoConsent,photos,website,removePhotos};
  if(record){await publicIntakeApi("/intake/supplement",{...body,token,revision:record.revision});await track(token);}
  else {const r=await publicIntakeApi<{token:string}>(`/join/${encodeURIComponent(slug)}`,body);const url=`${window.location.origin}/join/${encodeURIComponent(slug)}#track=${r.token}`;window.history.replaceState(null,"",url);setToken(r.token);setLink(url);await track(r.token);}
 }catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 return <main className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
  <header className="mb-8"><p className="mb-4 text-lg font-black text-neon" dir="ltr">CUBE Sport</p><h1 className="h-page text-3xl sm:text-4xl">{token?"پیگیری ثبت‌نام":form?.title??"ثبت‌نام ورزشکار"}</h1>{coach&&<p className="mt-3 text-muted">مربی: {coach}</p>}{!token&&<p className="mt-4 whitespace-pre-wrap leading-8 text-fg/75">{form?.intro}</p>}</header>
  {loading&&<p role="status">در حال دریافت فرم…</p>}
  {error&&<p className="mb-5 rounded-2xl border border-rose/30 p-4 text-rose" role="alert">{error}</p>}
  {token&&<section className="mb-6 space-y-4 rounded-3xl border border-neon/30 bg-panel p-6">
   <h2 className="font-bold">{record?intakeStatuses[record.status]:"لینک پیگیری شما"}</h2>
   <p className="text-sm leading-7">این لینک خصوصی را نگه دارید؛ هر کسی آن را داشته باشد می‌تواند اطلاعات درخواست را ببیند. حسابی هنگام ارسال فرم ساخته نمی‌شود.</p>
   {record?.coachNote&&<div className="whitespace-pre-wrap rounded-2xl border border-line p-4"><p className="label">پیام مربی</p>{record.coachNote}</div>}
   {record?.status==="approved"&&<p className="leading-7">ثبت‌نام تأیید شد. نام کاربری و رمز ورود را از مربی دریافت کنید و از <Link className="text-neon underline" href="/login">صفحه ورود</Link> وارد شوید. شهریه از بخش پرداخت معمول حساب شما انجام می‌شود.</p>}
   {record?.expiresAt&&<p className="text-sm text-muted">حذف خودکار درخواست در {dateTimeFa(record.expiresAt)}</p>}
   <label className="label" htmlFor="tracking-link">لینک خصوصی پیگیری</label><input id="tracking-link" className="input text-xs" dir="ltr" readOnly value={link} onFocus={e=>e.target.select()}/>
   <div className="flex flex-wrap gap-3"><button type="button" className="btn-ghost" disabled={busy} onClick={refresh}>تازه‌کردن وضعیت</button><button className="btn-neon" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(link);setCopied(true);}catch{setError("لینک را از کادر بالا انتخاب و کپی کنید");}}}>{copied?"کپی شد":"کپی لینک خصوصی"}</button></div>
  </section>}
  {canEdit&&<form onSubmit={submit} className="space-y-6 rounded-3xl border border-line bg-panel p-5 sm:p-8">
   {record&&<h2 className="text-xl font-bold">تکمیل اطلاعات برای مربی</h2>}
   <div className="grid gap-5 sm:grid-cols-2">{fields.filter(f=>f.enabled).map(f=><div key={f.id} className={f.type==="textarea"?"sm:col-span-2":""}>
    <label htmlFor={`join-${f.id}`} className="label">{f.label}{f.required?" *":" (اختیاری)"}</label>
    {f.type==="textarea"?<textarea id={`join-${f.id}`} className="input" rows={3} maxLength={2000} required={f.required} value={answers[f.id]??""} onChange={e=>setAnswers({...answers,[f.id]:e.target.value})}/>:f.type==="select"?<select id={`join-${f.id}`} className="input" required={f.required} value={answers[f.id]??""} onChange={e=>setAnswers({...answers,[f.id]:e.target.value})}><option value="">انتخاب کنید</option>{f.options?.map(o=><option key={o}>{o}</option>)}</select>:<input id={`join-${f.id}`} className="input" type={f.type==="number"?"number":f.id==="phone"?"tel":"text"} step={f.id==="weight"||f.id==="height"?"0.1":"1"} min={f.type==="number"?0:undefined} maxLength={f.id==="name"?100:2000} required={f.required} readOnly={!!record&&f.id==="phone"} autoComplete={f.id==="name"?"name":f.id==="phone"?"tel":"off"} value={answers[f.id]??""} onChange={e=>setAnswers({...answers,[f.id]:e.target.value})}/>}
   </div>)}</div>
   <div hidden aria-hidden="true"><label>وب‌سایت<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
   {allowPhotos&&<fieldset className="space-y-3 border-t border-line pt-5"><legend className="font-bold">عکس بدن — کاملاً اختیاری</legend><p className="text-sm leading-7 text-muted">بدون عکس هم می‌توانید درخواست بدهید. تا ۳ عکس JPEG یا PNG، هرکدام حداکثر ۱ مگابایت و ۸ مگاپیکسل. عکس‌ها عمومی نیستند و فقط مربی شما آن‌ها را می‌بیند.</p>
    <label className="flex items-start gap-3 text-sm leading-7"><input type="checkbox" checked={photoConsent} onChange={e=>{setPhotoConsent(e.target.checked);if(!e.target.checked)setPhotos([]);}} className="mt-2"/>با اختیار خودم، به مشاهده و نگهداری عکس‌ها توسط این مربی برای بررسی درخواست و برنامه‌ریزی ورزشم رضایت می‌دهم.</label>
    {photoConsent&&<div><label className="label" htmlFor="join-photos">انتخاب عکس اختیاری</label><input id="join-photos" type="file" accept="image/jpeg,image/png" multiple className="input" onChange={async e=>{try{setPhotos(await readIntakePhotos(e.target.files));setError("");}catch(err){setPhotos([]);e.target.value="";setError((err as Error).message);}}}/><p className="mt-2 text-xs text-muted">{n(photos.length)} عکس جدید انتخاب شده</p></div>}
    {!!record?.photoCount&&<label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={removePhotos} onChange={e=>setRemovePhotos(e.target.checked)}/>حذف عکس‌های قبلی ({n(record.photoCount)} عکس). انتخاب عکس جدید، مجموعه قبلی را جایگزین می‌کند.</label>}
   </fieldset>}
   <label className="flex items-start gap-3 border-t border-line pt-5 text-sm leading-7"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-2"/><span>با ثبت و مشاهدهٔ اطلاعات تماس و سلامت توسط این مربی برای بررسی ثبت‌نام و تنظیم برنامه موافقم. درخواست ردشده، بی‌پاسخ یا در انتظار تکمیل، {n(record?.retentionDays??form?.retentionDays??60)} روز پس از ارسال اولیه حذف می‌شود. پس از تأیید، اطلاعات در پروفایل ورزشکار می‌ماند و با حذف حساب پاک می‌شود.</span></label>
   <button className="btn-neon w-full" disabled={busy}>{busy?"در حال ارسال…":record?"ارسال اطلاعات تکمیلی":"ارسال درخواست ثبت‌نام"}</button>
  </form>}
 </main>;
}
