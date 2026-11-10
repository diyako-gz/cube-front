"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { n } from "@/lib/format";
import { SET_KINDS, rowsOf, setKindInfo, withRows } from "@/lib/coach";
import type { SetKind, SetRow, WorkoutItem } from "@/lib/types";
import { PlusIcon } from "./Icons";
import { SET_TONES } from "./tones";

/** The round badge of a set: its number, or the letter of its kind (W, D, F, T, B). */
export function SetBadge({ kind, number }: { kind: SetKind; number: number }) {
  return (
    <span
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black ring-1 ${SET_TONES[kind]}`}
      title={setKindInfo(kind).fa}
      dir="ltr"
    >
      {kind || n(number)}
    </span>
  );
}

/** Numbers only the normal sets (1, 2, 3 …); the others show their letter. */
function numbering(rows: SetRow[]): number[] {
  let c = 0;
  return rows.map((r) => (r.kind === "" ? ++c : 0));
}

function KindMenu({ row, number, onPick, onRemove }: { row: SetRow; number: number; onPick: (k: SetKind) => void; onRemove: () => void }) {
  // sheet: bottom sheet (phones). Otherwise a popover placed with fixed coordinates, so no parent can clip or cover it.
  const [open, setOpen] = useState<null | { sheet: boolean; pos: React.CSSProperties }>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(null);

  const toggle = () => {
    if (open) return close();
    const sheet = window.matchMedia("(max-width: 639px)").matches; // phones get a bottom sheet
    const r = btn.current?.getBoundingClientRect();
    const W = 288;
    const pos: React.CSSProperties = {};
    if (r) {
      pos.left = Math.max(8, Math.min(r.right - W, window.innerWidth - W - 8)); // right edges line up (RTL), kept on screen
      const below = window.innerHeight - r.bottom - 16;
      const above = r.top - 16;
      if (below < 480 && above > below) { pos.bottom = window.innerHeight - r.top + 8; pos.maxHeight = above; }
      else { pos.top = r.bottom + 8; pos.maxHeight = below; } // never taller than the room it has; scrolls inside if needed
    }
    setOpen({ sheet, pos });
  };

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!open.sheet && !menuRef.current?.contains(t) && !btn.current?.contains(t)) close();
    };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const away = () => { if (!open.sheet) close(); }; // a fixed popover would drift away from its set
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    const prev = document.body.style.overflow;
    if (open.sheet) document.body.style.overflow = "hidden"; // keep the page still behind the sheet
    return () => {
      document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k);
      window.removeEventListener("scroll", away, true); window.removeEventListener("resize", away);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const items = (
    <>
      <ul role="menu" className="py-1">
        {SET_KINDS.map((k) => (
          <li key={k.kind || "normal"}>
            <button
              type="button" role="menuitem" onClick={() => { onPick(k.kind); close(); }}
              className={`flex min-h-[3rem] w-full items-center gap-3 px-4 py-2 text-start transition-colors hover:bg-fg/[0.07] active:bg-fg/[0.1] ${row.kind === k.kind ? "bg-fg/[0.06]" : ""}`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black ring-1 ${SET_TONES[k.kind]}`} dir="ltr">{k.code || "۱"}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-6">{k.fa}</span>
                <span className="block text-xs leading-5 text-muted">{k.en}</span>
              </span>
              {row.kind === k.kind && <span aria-hidden className="text-neon">✓</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="border-t border-line py-1">
        <button type="button" role="menuitem" onClick={() => { onRemove(); close(); }} className="flex min-h-[3rem] w-full items-center gap-3 px-4 py-2 text-start text-sm font-bold text-rose transition-colors hover:bg-rose/10">
          <span className="grid h-8 w-8 shrink-0 place-items-center text-base" aria-hidden>🗑️</span>
          حذف ست
        </button>
      </div>
    </>
  );

  return (
    <div className="relative">
      <button ref={btn} type="button" aria-haspopup="menu" aria-expanded={!!open} aria-label="نوع ست" onClick={toggle} className="rounded-full transition-transform hover:scale-105">
        <SetBadge kind={row.kind} number={number} />
      </button>

      {open && !open.sheet &&
        createPortal(
          <div ref={menuRef} dir="rtl" style={open.pos} className="fixed z-[100] w-72 overflow-y-auto rounded-2xl border border-line bg-panel shadow-2xl animate-pop">
            {items}
          </div>,
          document.body,
        )}

      {open?.sheet &&
        createPortal(
          <div className="fixed inset-0 z-[100]" dir="rtl">
            <div className="absolute inset-0 bg-black/60" onClick={close} aria-hidden />
            <div role="dialog" aria-label="نوع ست" className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] shadow-2xl animate-pop">
              <div className="sticky top-0 z-10 bg-panel px-4 pb-2 pt-3">
                <span className="mx-auto block h-1 w-10 rounded-full bg-fg/20" aria-hidden />
                <div className="mt-3 flex items-center justify-between">
                  <p className="font-black">نوع ست</p>
                  <button type="button" onClick={close} aria-label="بستن" className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-fg/10">✕</button>
                </div>
              </div>
              {items}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/** Editor: one row per set, with the kind of the set (tap the badge) and a way to delete it. */
export function SetRowsEditor({ item, onChange }: { item: WorkoutItem; onChange: (patch: Partial<WorkoutItem>) => void }) {
  const rows = rowsOf(item);
  const nums = numbering(rows);
  const commit = (next: SetRow[]) => onChange(withRows(next));
  const patch = (i: number, p: Partial<SetRow>) => commit(rows.map((r, k) => (k === i ? { ...r, ...p } : r)));
  const add = () => {
    const last = [...rows].reverse().find((r) => r.kind !== "W") ?? rows[rows.length - 1];
    commit([...rows, { kind: "", reps: last?.reps ?? "10", load: last?.load ?? "" }]);
  };

  return (
    <div>
      <div className="grid grid-cols-[2rem_1fr_1fr_1.5rem] items-center gap-2 px-1 pb-1 text-[11px] text-muted">
        <span>ست</span><span>تکرار</span><span>وزنه یا شدت</span><span />
      </div>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[2rem_1fr_1fr_1.5rem] items-center gap-2">
            <KindMenu row={r} number={nums[i]} onPick={(k) => patch(i, { kind: k })} onRemove={() => commit(rows.filter((_, k) => k !== i))} />
            <input aria-label={`تکرار ست ${i + 1}`} className="input !py-1.5" maxLength={20} placeholder="۱۰ یا ۸-۱۲" value={r.reps} onChange={(e) => patch(i, { reps: e.target.value })} />
            <input aria-label={`وزنه ست ${i + 1}`} className="input !py-1.5" maxLength={30} placeholder="۲۰ کیلو" value={r.load} onChange={(e) => patch(i, { load: e.target.value })} />
            <button type="button" aria-label={`حذف ست ${i + 1}`} onClick={() => commit(rows.filter((_, k) => k !== i))} className="text-muted transition-colors hover:text-rose">✕</button>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="rounded-xl border border-dashed border-line px-3 py-3 text-center text-xs text-muted">ستی ثبت نشده است.</p>}
      <button type="button" onClick={add} className="btn-ghost btn-sm mt-2"><PlusIcon />افزودن ست</button>
    </div>
  );
}

/** Which letters mean what, for the kinds that are used. */
export function SetLegend({ kinds }: { kinds: SetKind[] }) {
  const used = SET_KINDS.filter((k) => k.kind && kinds.includes(k.kind));
  if (used.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
      {used.map((k) => (
        <span key={k.kind} className="inline-flex items-center gap-1.5">
          <span className={`grid h-4 w-4 place-items-center rounded-full text-[9px] font-black ring-1 ${SET_TONES[k.kind]}`} dir="ltr">{k.code}</span>
          {k.fa}
        </span>
      ))}
    </p>
  );
}

/** Read-only sets of a movement (what the athlete sees). */
export function SetRowsView({ item }: { item: WorkoutItem }) {
  const rows = rowsOf(item);
  const nums = numbering(rows);
  return (
    <div className="mt-2">
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={i} className="flex items-center gap-3 text-sm">
            <SetBadge kind={r.kind} number={nums[i]} />
            <span><b>{r.reps || "—"}</b> تکرار</span>
            {r.load && <span className="text-fg/70">— {r.load}</span>}
          </li>
        ))}
      </ul>
      {item.perSide && <p className="mt-2 inline-block rounded-full bg-neon/10 px-2.5 py-0.5 text-xs text-neon ring-1 ring-neon/30">هر طرف جدا (چپ و راست)</p>}
      <SetLegend kinds={rows.map((r) => r.kind)} />
    </div>
  );
}
