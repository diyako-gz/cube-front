"use client";
import { useRef, useState } from "react";
import { api, apiUpload } from "@/lib/api";
import { MUSCLES } from "@/lib/coach";
import type { Exercise } from "@/lib/types";
import { ExerciseMedia } from "./ExerciseMedia";
import { ImageIcon } from "./Icons";
import { MuscleMap } from "./MuscleMap";
import { slugsOf } from "@/lib/muscles";

/** Create or edit one movement of the library: name, target muscle, picture/gif (upload or link), how it is done. */
export function ExerciseForm({
  initial, onSaved, submitLabel,
}: { initial?: Exercise; onSaved: (e: Exercise) => void; submitLabel?: string }) {
  const edit = !!initial;
  const [f, setF] = useState({
    name: initial?.name ?? "", muscle: initial?.muscle ?? "", secondary: initial?.secondary ?? "", equipment: initial?.equipment ?? "",
    mediaUrl: initial?.mediaUrl ?? "", howTo: initial?.howTo ?? "",
  });
  const [link, setLink] = useState(/^https?:\/\//.test(initial?.mediaUrl ?? "") ? initial!.mediaUrl : "");
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  const pick = async (file?: File) => {
    if (!file) return;
    setErr(""); setUp(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await apiUpload<{ mediaUrl: string }>("/exercises/media", form);
      set("mediaUrl", r.mediaUrl);
      setLink("");
    } catch (e) { setErr(e instanceof Error ? e.message : "آپلود انجام نشد"); }
    finally { setUp(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const saved = edit
        ? await api<Exercise>(`/exercises/${initial!.id}`, { method: "PUT", body: f })
        : await api<Exercise>("/exercises", { method: "POST", body: f });
      onSaved(saved);
    } catch (e2) { setErr(e2 instanceof Error ? e2.message : "خطا"); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ex-name">نام حرکت</label>
          <input id="ex-name" required minLength={2} className="input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلاً پرس سینه با هالتر" />
        </div>
        <div>
          <label className="label" htmlFor="ex-muscle">عضله‌ی هدف</label>
          <input id="ex-muscle" list="muscle-list" className="input" value={f.muscle} onChange={(e) => set("muscle", e.target.value)} placeholder="مثلاً سینه" />
          <datalist id="muscle-list">{MUSCLES.map((m) => <option key={m} value={m} />)}</datalist>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ex-sec">عضله‌های کمکی</label>
          <input id="ex-sec" className="input" maxLength={80} value={f.secondary} onChange={(e) => set("secondary", e.target.value)} placeholder="مثلاً شانه، پشت بازو" />
        </div>
        <div>
          <label className="label" htmlFor="ex-eq">وسیله</label>
          <input id="ex-eq" className="input" value={f.equipment} onChange={(e) => set("equipment", e.target.value)} placeholder="مثلاً هالتر" />
        </div>
      </div>

      {slugsOf(f.muscle).length > 0 && (
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel/50 px-4 py-3">
          <MuscleMap primary={f.muscle} secondary={f.secondary} view="both" className="h-28" />
          <p className="text-xs leading-6 text-muted">پیش‌نمایش نقشه‌ی عضله؛ همین تصویر در لیست حرکت‌ها و برنامه‌ی ورزشکار نشان داده می‌شود. عضله‌های کمکی را با ویرگول جدا کنید، مثلاً «شانه، پشت بازو».</p>
        </div>
      )}

      <div>
        <p className="label">عکس یا گیف نحوه‌ی انجام حرکت</p>
        <div className="flex items-start gap-4">
          <ExerciseMedia url={f.mediaUrl} name={f.name || "حرکت"} size="md" />
          <div className="min-w-0 flex-1 space-y-2">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            <button type="button" className="btn-ghost btn-sm" disabled={up} onClick={() => fileRef.current?.click()}>
              <ImageIcon className="h-4 w-4" />
              {up ? "در حال آپلود…" : f.mediaUrl ? "تعویض فایل" : "آپلود از گوشی یا کامپیوتر"}
            </button>
            <input
              className="input" dir="ltr" placeholder="یا لینک مستقیم عکس/گیف: https://…" value={link}
              onChange={(e) => { setLink(e.target.value); set("mediaUrl", e.target.value.trim()); }}
            />
            <p className="text-xs leading-6 text-muted">فرمت jpg، png، webp یا gif و حداکثر ۸ مگابایت.</p>
            {f.mediaUrl && (
              <button type="button" className="text-xs text-rose hover:underline" onClick={() => { set("mediaUrl", ""); setLink(""); }}>حذف تصویر</button>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="ex-how">نحوه‌ی انجام</label>
        <textarea id="ex-how" rows={4} maxLength={1200} className="input" value={f.howTo} onChange={(e) => set("howTo", e.target.value)} placeholder="وضعیت بدن، مسیر حرکت، نفس‌گیری، اشتباهات رایج…" />
      </div>
      {err && <p role="alert" className="text-sm text-rose">{err}</p>}
      <div className="flex justify-end">
        <button disabled={busy || up} className="btn-primary">{busy ? "در حال ذخیره…" : submitLabel ?? (edit ? "ذخیره‌ی تغییرات" : "افزودن به کتابخانه")}</button>
      </div>
    </form>
  );
}
