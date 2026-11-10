"use client";
import { useId, useState } from "react";
import { api } from "@/lib/api";
import type { Student } from "@/lib/types";

export function StudentForm({ initial, onDone, variant = "teacher" }: { initial?: Student; onDone: () => void; variant?: "teacher" | "coach" }) {
  const coach = variant === "coach";
  const edit = !!initial;
  const formId = useId();
  const fieldId = (name: string) => `${formId}-${name}`;
  const [f, setF] = useState({
    name: initial?.name ?? "", username: initial?.username ?? "", password: "",
    phone: initial?.phone ?? "", language: initial?.language ?? "",
    notes: initial?.notes ?? "",
    packageSessions: String(initial?.packageSessions ?? 8),
    price: String(initial?.price ?? ""),
    cycleDays: String(initial?.cycleDays ?? 30),
    alreadyPaid: false,
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const up = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    if (f.password && new TextEncoder().encode(f.password).length > 72) {
      setErr("رمز عبور نباید بیشتر از ۷۲ بایت باشد؛ برای حروف فارسی از رمز کوتاه‌تر استفاده کنید.");
      setBusy(false);
      return;
    }
    const body = {
      name: f.name, username: f.username, password: f.password, phone: f.phone, language: f.language, notes: f.notes,
      packageSessions: Number(f.packageSessions), price: Number(f.price || 0), cycleDays: Number(f.cycleDays),
      alreadyPaid: f.alreadyPaid,
    };
    try {
      if (edit) await api(`/students/${initial!.id}`, { method: "PUT", body });
      else await api("/students", { method: "POST", body });
      onDone();
    } catch (e2) { setErr(e2 instanceof Error ? e2.message : "خطا"); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor={fieldId("name")}>نام و نام خانوادگی</label><input id={fieldId("name")} required minLength={2} className="input" value={f.name} onChange={(e) => up("name", e.target.value)} /></div>
        <div><label className="label" htmlFor={fieldId("language")}>{coach ? "هدف تمرینی" : "زبان یا درس"}</label><input id={fieldId("language")} className="input" placeholder={coach ? "مثلاً افزایش حجم" : "مثلاً انگلیسی"} value={f.language} onChange={(e) => up("language", e.target.value)} /></div>
        <div><label className="label" htmlFor={fieldId("phone")}>شماره تماس</label><input id={fieldId("phone")} className="input" dir="ltr" value={f.phone} onChange={(e) => up("phone", e.target.value)} /></div>
        <div><label className="label" htmlFor={fieldId("username")}>نام کاربری ورود</label><input id={fieldId("username")} required={!edit} minLength={3} disabled={edit} className="input" dir="ltr" value={f.username} onChange={(e) => up("username", e.target.value)} /></div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor={fieldId("password")}>{edit ? "رمز عبور جدید (اگر می‌خواهید عوض شود)" : "رمز عبور ورود"}</label>
          <input id={fieldId("password")} required={!edit} minLength={6} className="input" dir="ltr" type="text" value={f.password} onChange={(e) => up("password", e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
        <div><label className="label" htmlFor={fieldId("packageSessions")}>{coach ? "جلسه‌ی تمرین در هر بسته" : "جلسه در هر بسته"}</label><input id={fieldId("packageSessions")} required type="number" min={1} max={100} className="input" value={f.packageSessions} onChange={(e) => up("packageSessions", e.target.value)} /></div>
        <div><label className="label" htmlFor={fieldId("price")}>شهریه‌ی هر بسته (ریال)</label><input id={fieldId("price")} required type="number" min={0} className="input" value={f.price} onChange={(e) => up("price", e.target.value)} /></div>
        <div><label className="label" htmlFor={fieldId("cycleDays")}>هر چند روز پرداخت</label><input id={fieldId("cycleDays")} required type="number" min={1} max={365} className="input" value={f.cycleDays} onChange={(e) => up("cycleDays", e.target.value)} /></div>
      </div>

      <div><label className="label" htmlFor={fieldId("notes")}>یادداشت</label><textarea id={fieldId("notes")} className="input" rows={2} value={f.notes} onChange={(e) => up("notes", e.target.value)} /></div>

      {!edit && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.alreadyPaid} onChange={(e) => up("alreadyPaid", e.target.checked)} />
          شهریه‌ی این بسته را همین حالا پرداخت کرده است
        </label>
      )}
      {err && <p className="text-sm text-rose" role="alert">{err}</p>}
      <div className="flex justify-end">
        <button disabled={busy} className="btn-primary">{edit ? "ذخیره‌ی تغییرات" : coach ? "افزودن ورزشکار" : "افزودن زبان‌آموز"}</button>
      </div>
    </form>
  );
}
