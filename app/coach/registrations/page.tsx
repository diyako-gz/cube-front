"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { IntakePage, IntakeStatus, intakeStatuses } from "@/lib/intake";
import { dateTimeFa, n } from "@/lib/format";
import { useVisibleRefresh } from "@/lib/useVisibleRefresh";
export default function RegistrationsPage(){
 const [status,setStatus]=useState<IntakeStatus|"all">("new");const [page,setPage]=useState(1);const [data,setData]=useState<IntakePage|null>(null);const [error,setError]=useState("");
 const load=useCallback(()=>{api<IntakePage>(`/coach/intakes?status=${status}&page=${page}`).then(d=>{setData(d);setError("");}).catch(e=>setError(e.message));},[status,page]);useEffect(load,[load]);useVisibleRefresh(load);
 return <div className="space-y-7"><header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="h-page text-3xl sm:text-4xl">درخواست‌های ثبت‌نام</h1><p className="mt-3 text-muted">فرم‌های جدید را بخوانید و مسیر شروع ورزشکار را مشخص کنید.</p></div><Link className="btn-neon" href="/coach/registrations/settings">تنظیم فرم و لینک عمومی</Link></header>
  <div className="flex flex-wrap gap-2" aria-label="وضعیت درخواست‌ها">{(["new","needs_info","approved","rejected","all"] as const).map(s=><button key={s} className={status===s?"btn-neon":"btn-ghost"} aria-pressed={status===s} onClick={()=>{setStatus(s);setPage(1);setData(null);}}>{s==="all"?"همه":intakeStatuses[s]}{s==="new"&&!!data?.newCount&&<span className="mr-2 rounded-full bg-rose px-2 text-white">{n(data.newCount)}</span>}</button>)}</div>
  {error&&<p className="text-rose" role="alert">{error}</p>}{!data&&!error&&<p>در حال دریافت درخواست‌ها…</p>}
  {data&&data.items.length===0&&<div className="rounded-3xl border border-line bg-panel p-10 text-center text-muted">درخواستی در این بخش نیست. لینک فرم را از تنظیمات فعال و کپی کنید.</div>}
  <ul className="space-y-3">{data?.items.map(r=><li key={r.id}><Link href={`/coach/registrations/${r.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-panel p-5 hover:border-neon/50"><div><h2 className="font-bold">{r.name}</h2><p className="mt-2 text-sm text-muted" dir="ltr">{r.phone}</p></div><div className="text-sm"><span className={r.status==="new"?"text-rose":"text-neon"}>{intakeStatuses[r.status]}</span><p className="mt-2 text-xs text-muted">{dateTimeFa(r.createdAt)}</p></div><span className="text-sm text-neon">بررسی درخواست ←</span></Link></li>)}</ul>
  {data&&data.pages>1&&<div className="flex items-center justify-center gap-5"><button className="btn-ghost" disabled={page<=1} onClick={()=>setPage(page-1)}>قبلی</button><span>{n(page)} از {n(data.pages)}</span><button className="btn-ghost" disabled={page>=data.pages} onClick={()=>setPage(page+1)}>بعدی</button></div>}
 </div>;
}
