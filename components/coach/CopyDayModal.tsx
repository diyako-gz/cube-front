"use client";
import { useState } from "react";
import { DAYS } from "@/lib/coach";
import { Modal } from "@/components/Modal";

/** "Copy this day to…": pick the other days that should get the same content. */
export function CopyDayModal({ from, onCopy, onClose }: { from: number; onCopy: (targets: number[]) => void; onClose: () => void }) {
  const [sel, setSel] = useState<number[]>([]);
  const toggle = (d: number) => setSel((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  const others = DAYS.map((label, d) => ({ label, d })).filter((x) => x.d !== from);
  return (
    <Modal title={`کپی ${DAYS[from]} به روزهای دیگر`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm leading-7 text-muted">محتوای روزهای انتخاب‌شده با {DAYS[from]} جایگزین می‌شود.</p>
        <div className="flex flex-wrap gap-2">
          {others.map(({ label, d }) => (
            <button
              key={d} type="button" aria-pressed={sel.includes(d)} onClick={() => toggle(d)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-all ${sel.includes(d) ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex justify-between">
          <button type="button" className="btn-ghost btn-sm" onClick={() => setSel(others.map((x) => x.d))}>همه‌ی روزها</button>
          <button className="btn-primary" disabled={sel.length === 0} onClick={() => { onCopy(sel); onClose(); }}>کپی کن</button>
        </div>
      </div>
    </Modal>
  );
}
