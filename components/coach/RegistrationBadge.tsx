"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useVisibleRefresh } from "@/lib/useVisibleRefresh";
import { n } from "@/lib/format";
export function RegistrationBadge(){
 const [count,setCount]=useState(0);const load=useCallback(()=>{api<{newCount:number}>("/coach/intakes?status=new").then(d=>setCount(d.newCount)).catch(()=>{});},[]);
 useEffect(load,[load]);useVisibleRefresh(load);
 return count?<span aria-label={`${n(count)} درخواست جدید`} className="mr-1 inline-flex min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[10px] leading-4 text-white">{n(count)}</span>:null;
}
