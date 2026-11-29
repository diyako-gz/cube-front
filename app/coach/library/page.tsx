"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { n } from "@/lib/format";
import { MUSCLES } from "@/lib/coach";
import type { Exercise } from "@/lib/types";
import { Modal } from "@/components/Modal";
import { Spot } from "@/components/Spot";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import { PlanGate } from "@/components/PlanGate";
import { ExerciseForm } from "@/components/coach/ExerciseForm";
import { ExerciseMedia } from "@/components/coach/ExerciseMedia";
import { PlusIcon, TrashIcon } from "@/components/coach/Icons";

export default function LibraryPage() {
  return (
    <PlanGate feature="programs">
      <LibraryContent />
    </PlanGate>
  );
}

function LibraryContent() {
  const [list, setList] = useState<Exercise[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState("");
  const [editing, setEditing] = useState<Exercise | "new" | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(() => {
    api<Exercise[]>("/exercises").then((r) => { setList(r); setErr(""); }).catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (list ?? []).filter((e) => (!muscle || e.muscle === muscle) && (!t || `${e.name} ${e.muscle} ${e.equipment}`.toLowerCase().includes(t)));
  }, [list, q, muscle]);
  const { visible, rest, more } = useShowMore(shown, `${q}|${muscle}`);
  const muscles = useMemo(() => {
    const present = new Set((list ?? []).map((e) => e.muscle).filter(Boolean));
    return [...MUSCLES.filter((m) => present.has(m)), ...Array.from(present).filter((m) => !MUSCLES.includes(m))];
  }, [list]);

  const seed = async () => {
    setSeeding(true);
    try { await api("/exercises/seed", { method: "POST" }); load(); }
    catch (e) { setErr(e instanceof Error ? e.message : "خطا"); }
    finally { setSeeding(false); }
  };
  const remove = async (e: Exercise) => {
    if (!confirm(`«${e.name}» از کتابخانه حذف شود؟ برنامه‌هایی که قبلاً با این حرکت نوشته‌اید تغییری نمی‌کنند.`)) return;
    try { await api(`/exercises/${e.id}`, { method: "DELETE" }); load(); }
    catch (e2) { alert(e2 instanceof Error ? e2.message : "خطا"); }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-page text-4xl">کتابخانه‌ی حرکت‌ها</h1>
          <p className="mt-2 text-sm text-muted">
            {list ? `${n(list.length)} حرکت` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          {list && list.length > 0 && <button className="btn-ghost" disabled={seeding} onClick={seed}>{seeding ? "در حال افزودن…" : "افزودن حرکت‌های پیشنهادی"}</button>}
          <button className="btn-primary" onClick={() => setEditing("new")}><PlusIcon />حرکت جدید</button>
        </div>
      </header>

      {list && list.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 pb-1">
            {["", ...muscles].map((m) => (
              <button
                key={m || "all"} onClick={() => setMuscle(m)}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition-all duration-300 ${muscle === m ? "border-neon/60 bg-neon/10 text-neon shadow-[0_0_20px_-4px_rgb(var(--neon)/.55)]" : "border-line bg-panel/50 text-fg/65 hover:border-neon/30"}`}
              >
                {m || "همه"}
              </button>
            ))}
          </div>
          <input className="input w-full sm:w-64" placeholder="جستجوی حرکت یا وسیله" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}

      {err && <p role="alert" className="text-rose">{err}</p>}
      {!list && !err && <p className="text-muted">در حال بارگذاری…</p>}

      {list && list.length === 0 && (
        <Spot className="px-6 py-16 text-center">
          <p className="text-lg font-bold">کتابخانه‌ی شما خالی است</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
            حرکت‌ها را یک بار با عکس یا گیف و توضیح بسازید، بعد در برنامه‌ی هر ورزشکار با یک کلیک اضافه‌شان کنید.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button className="btn-primary" disabled={seeding} onClick={seed}>{seeding ? "در حال افزودن…" : "افزودن حرکت‌های پیشنهادی"}</button>
            <button className="btn-ghost" onClick={() => setEditing("new")}>ساخت اولین حرکت</button>
          </div>
        </Spot>
      )}
      {list && list.length > 0 && shown.length === 0 && <p className="py-10 text-center text-sm text-muted">حرکتی پیدا نشد.</p>}

      {shown.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((e) => (
            <li key={e.id}>
              <Spot className="flex h-full flex-col gap-4 p-4">
                <ExerciseMedia url={e.mediaUrl} name={e.name} size="lg" zoom muscle={e.muscle} secondary={e.secondary} howTo={e.howTo} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{e.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {e.muscle && <span className="rounded-full bg-neon/10 px-2 py-0.5 text-neon" title="عضله‌ی هدف">هدف: {e.muscle}</span>}
                    {e.equipment && <span className="text-muted">{e.equipment}</span>}
                  </div>
                  {e.secondary && <p className="mt-2 text-xs text-muted">کمکی: {e.secondary}</p>}
                  {e.howTo && <p className="mt-3 line-clamp-3 text-xs leading-6 text-fg/70">{e.howTo}</p>}
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost btn-sm flex-1" onClick={() => setEditing(e)}>ویرایش</button>
                  <button className="btn-danger btn-sm !px-2.5" aria-label={`حذف ${e.name}`} onClick={() => remove(e)}><TrashIcon /></button>
                </div>
              </Spot>
            </li>
          ))}
        </ul>
      )}
      <ShowMoreButton rest={rest} onClick={more} />

      {editing && (
        <Modal title={editing === "new" ? "حرکت جدید" : "ویرایش حرکت"} onClose={() => setEditing(null)}>
          <ExerciseForm initial={editing === "new" ? undefined : editing} onSaved={() => { setEditing(null); load(); }} />
        </Modal>
      )}
    </div>
  );
}
