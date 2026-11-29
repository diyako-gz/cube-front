import { API, ApiError } from "./api";
export interface IntakeField { id: string; label: string; type: "text" | "textarea" | "number" | "select"; enabled: boolean; required: boolean; options?: string[] }
export interface IntakeForm { slug: string; enabled: boolean; title: string; intro: string; retentionDays: number; allowPhotos: boolean; fields: IntakeField[] }
export type IntakeStatus = "new" | "needs_info" | "approved" | "rejected";
export interface Intake { id: string; athleteId?: string; status: IntakeStatus; name: string; phone: string; answers: Record<string,string>; fields: IntakeField[]; photoCount: number; photoConsent: boolean; consentAt: string; allowPhotos: boolean; retentionDays: number; createdAt: string; updatedAt: string; expiresAt?: string; coachNote: string; revision: number; lockAt?: string }
export interface IntakePage { items: Intake[]; total: number; newCount: number; page: number; pages: number }
export const intakeStatuses: Record<IntakeStatus,string> = {new:"جدید",needs_info:"نیاز به اطلاعات بیشتر",approved:"تأییدشده",rejected:"ردشده"};
// Public form calls deliberately do not read or send the current user's login token.
export async function publicIntakeApi<T>(path: string, body?: unknown): Promise<T> {
 let res: Response;
 try { res=await fetch(API+path,{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",referrerPolicy:"no-referrer"}); }
 catch {throw new Error("ارتباط با سرور برقرار نشد؛ دوباره تلاش کنید");}
 const data=await res.json().catch(()=>null);if(!res.ok)throw new ApiError(data?.error??"درخواست انجام نشد",res.status);return data as T;
}
export async function readIntakePhotos(files: FileList | null): Promise<string[]> {
 const list=Array.from(files??[]);if(list.length>3)throw new Error("حداکثر ۳ عکس انتخاب کنید");
 return Promise.all(list.map(f=>new Promise<string>((resolve,reject)=>{
  if(!["image/jpeg","image/png"].includes(f.type)||f.size>1024*1024){reject(new Error("هر عکس باید JPEG یا PNG و حداکثر ۱ مگابایت باشد"));return;}
  const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error("عکس خوانده نشد"));reader.readAsDataURL(f);
 })));
}
