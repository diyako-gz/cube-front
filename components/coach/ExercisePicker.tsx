"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { n } from "@/lib/format";
import { MUSCLES } from "@/lib/coach";
import type { Exercise } from "@/lib/types";
import { Modal } from "@/components/Modal";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import { ExerciseForm } from "./ExerciseForm";
import { ExerciseMedia } from "./ExerciseMedia";
import { PlusIcon } from "./Icons";

/** Choose movements from the coach's library (or make a new one on the spot) and add them to the day. */
export function ExercisePicker({ onAdd, onClose }: { onAdd: (e: Exercise) => void; onClose: () => void }) {
  const [list, setList] = useState<Exercise[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState("");
  const [added, setAdded] = useState<Record<string, number>>({});
  const [creating, setCreating] = useState(false);
  const [seeding, setSeeding] = useState(false);
  // on a phone, focusing the search box would open the keyboard over the list straight away
  const [touch, setTouch] = useState(true);
  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);

  const load = useCallback(() => {
    api<Exercise[]>("/exercises").then(setList).catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  const total = Object.values(added).reduce((a, b) => a + b, 0);
  const add = (e: Exercise) => {
    onAdd(e);
    setAdded((p) => ({ ...p, [e.id]: (p[e.id] ?? 0) + 1 }));
  };

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (list ?? []).filter((e) => (!muscle || e.muscle === muscle) && (!t || `${e.name} ${e.muscle} ${e.equipment}`.toLowerCase().includes(t)));
  }, [list, q, muscle]);
  // long list: 40 at a time ("نمایش بیشتر"); back to the first 40 when the search or the muscle changes
  const { visible, rest, more } = useShowMore(shown, `${q}|${muscle}`);
  const muscles = useMemo(() => MUSCLES.filter((m) => (list ?? []).some((e) => e.muscle === m)), [list]);

  const seed = async () => {
    setSeeding(true);
    try { await api("/exercises/seed", { method: "POST" }); load(); }
    catch (e) { setErr(e instanceof Error ? e.message : "خطا"); }
    finally { setSeeding(false); }
  };

  if (creating) {
    return (
      <Modal title="حرکت جدید" onClose={() => setCreating(false)}>
        <ExerciseForm
          submitLabel="ذخیره و افزودن به روز"
          onSaved={(e) => { setList((p) => [...(p ?? []), e]); add(e); setCreating(false); }}
        />
      </Modal>
    );
  }

  return (
    <Modal title="افزودن حرکت به این روز" onClose={onClose} wide>
      <div className="space-y-4">
        {/* on a phone the search takes a full row; "new exercise" goes under it */}
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <input className="input min-w-0" placeholder="جستجوی حرکت یا عضله" value={q} onChange={(e) => setQ(e.target.value)} autoFocus={!touch} />
          <button className="btn-ghost justify-center" onClick={() => setCreating(true)}><PlusIcon />حرکت جدید</button>
        </div>
        {muscles.length > 0 && (
          <div className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["", ...muscles].map((m) => (
              <button
                key={m || "all"} onClick={() => setMuscle(m)}
                className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs transition-all ${muscle === m ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/65 hover:border-neon/30"}`}
              >
                {m || "همه"}
              </button>
            ))}
          </div>
        )}

        {err && <p role="alert" className="text-sm text-rose">{err}</p>}
        {!list && !err && <p className="py-8 text-center text-sm text-muted">در حال بارگذاری…</p>}
        {list && list.length === 0 && (
          <div className="rounded-2xl border border-line bg-panel/50 px-6 py-10 text-center">
            <p className="font-bold">کتابخانه‌ی حرکت‌ها خالی است</p>
            <p className="mt-1 text-sm text-muted">چند حرکت رایج را یک‌جا اضافه کنید و بعداً برای هرکدام عکس یا گیف بگذارید، یا حرکت خودتان را بسازید.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button className="btn-primary" disabled={seeding} onClick={seed}>{seeding ? "در حال افزودن…" : "افزودن حرکت‌های پیشنهادی"}</button>
              <button className="btn-ghost" onClick={() => setCreating(true)}>ساخت حرکت جدید</button>
            </div>
          </div>
        )}
        {list && list.length > 0 && shown.length === 0 && <p className="py-8 text-center text-sm text-muted">حرکتی با این جستجو پیدا نشد.</p>}

        {shown.length > 0 && (
          // minmax(0,1fr): a long name must shrink (and be cut with …), not widen the column past the dialog
          <ul className="grid max-h-[55vh] grid-cols-[minmax(0,1fr)] gap-3 overflow-y-auto overflow-x-hidden overscroll-contain sm:grid-cols-[repeat(2,minmax(0,1fr))]">
            {visible.map((e) => (
              <li key={e.id} className="min-w-0">
                <button
                  onClick={() => add(e)}
                  className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-line bg-panel/60 p-3 text-start transition-all duration-300 hover:border-neon/50 hover:shadow-[0_0_20px_-6px_rgb(var(--neon)/.5)]"
                >
                  <ExerciseMedia url={e.mediaUrl} name={e.name} size="sm" muscle={e.muscle} secondary={e.secondary} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{e.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">{[e.muscle && `هدف: ${e.muscle}`, e.equipment].filter(Boolean).join("، ") || "—"}</span>
                  </span>
                  {added[e.id] ? (
                    <span className="rounded-full bg-lime/15 px-2 py-0.5 text-xs font-bold text-lime ring-1 ring-lime/30">{n(added[e.id])}×</span>
                  ) : (
                    <PlusIcon className="h-5 w-5 text-neon" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
        <ShowMoreButton rest={rest} onClick={more} />

        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm text-muted">{total > 0 ? `${n(total)} حرکت به این روز اضافه شد` : "روی هر حرکت بزنید تا اضافه شود"}</span>
          <button className="btn-primary" onClick={onClose}>تمام</button>
        </div>
      </div>
    </Modal>
  );
}
