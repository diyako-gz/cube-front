"use client";
import { useEffect, useState } from "react";
import { API, tokenStore } from "@/lib/api";
import type { Intake } from "@/lib/intake";
import { dateTimeFa, n } from "@/lib/format";

function PrivatePhoto({id,index}:{id:string;index:number}) {
 const [url,setUrl]=useState("");const [error,setError]=useState("");
 useEffect(()=>{let disposed=false;let objectURL="";const controller=new AbortController();
  fetch(`${API}/coach/intakes/${id}/photos/${index}`,{headers:{Authorization:`Bearer ${tokenStore.get()}`},cache:"no-store",signal:controller.signal})
   .then(async r=>{if(!r.ok)throw new Error("دریافت عکس انجام نشد");return r.blob();})
   .then(b=>{if(!disposed){objectURL=URL.createObjectURL(b);setUrl(objectURL);}})
   .catch(e=>{if(!disposed)setError(e.message);});
  return()=>{disposed=true;controller.abort();if(objectURL)URL.revokeObjectURL(objectURL);};
 },[id,index]);
 return error?<p role="alert" className="text-rose">{error}</p>:url?<img src={url} alt={`عکس داوطلبانه ${n(index+1)}`} className="max-h-96 w-full rounded-2xl object-contain bg-black/20"/>:<p className="text-muted">در حال دریافت عکس…</p>;
}
export function IntakeDetails({intake}:{intake:Intake}) {
 const [photos,setPhotos]=useState(false);
 return <section className="space-y-5">
  <dl className="grid gap-4 sm:grid-cols-2">{intake.fields.filter(f=>f.enabled).map(f=><div key={f.id} className={f.type==="textarea"?"sm:col-span-2":""}><dt className="label">{f.label}</dt><dd className="whitespace-pre-wrap break-words leading-7">{intake.answers[f.id]||"پاسخی ثبت نشده"}</dd></div>)}</dl>
  <p className="text-xs text-muted">ارسال با رضایت در {dateTimeFa(intake.consentAt)}؛ این اطلاعات اظهارات ورزشکار است.</p>
  {intake.photoCount>0&&<div className="border-t border-line pt-4"><button type="button" className="btn-ghost" onClick={()=>setPhotos(!photos)}>{photos?"پنهان کردن عکس‌ها":`نمایش ${n(intake.photoCount)} عکس خصوصی`}</button><p className="my-3 text-xs text-muted">با رضایت جداگانه ارسال شده؛ فقط برای بررسی و برنامه‌ریزی همین ورزشکار.</p>{photos&&<div className="grid gap-4 sm:grid-cols-2">{Array.from({length:intake.photoCount},(_,i)=><PrivatePhoto key={i} id={intake.id} index={i}/>)}</div>}</div>}
 </section>;
}
export function IntakeHealthNotice({intake,kind}:{intake:Intake|null;kind:"workout"|"meals"}) {
 if(!intake)return <p className="mb-4 rounded-2xl border border-amber/30 bg-amber/5 p-4 text-sm text-amber">اطلاعات اولیه ثبت نشده؛ پیش از تنظیم برنامه، وضعیت سلامت و حساسیت‌های ورزشکار را بررسی کنید.</p>;
 const keys=kind==="workout"?["injuries","conditions","medications"]:["allergies","avoidedFoods","conditions","medications"];
 return <aside className="mb-4 rounded-2xl border border-amber/40 bg-amber/5 p-4" aria-label={kind==="workout"?"اطلاعات آسیب و سلامت":"اطلاعات آلرژی و تغذیه"}>
  <h2 className="mb-2 font-bold text-amber">{kind==="workout"?"پیش از تنظیم تمرین: آسیب و سلامت":"پیش از تنظیم غذا: آلرژی و محدودیت‌ها"}</h2>
  <dl className="space-y-2 text-sm">{keys.map(k=><div key={k}><dt className="inline text-muted">{intake.fields.find(f=>f.id===k)?.label??k}: </dt><dd className="inline whitespace-pre-wrap break-words">{intake.answers[k]||"اعلام نشده"}</dd></div>)}</dl>
 </aside>;
}
