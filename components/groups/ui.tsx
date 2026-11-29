"use client";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { n } from "@/lib/format";
import { Tone, statusFa, statusTone } from "@/lib/groups";

const TONES: Record<Tone, string> = {
  green: "bg-lime/15 text-lime ring-lime/30",
  amber: "bg-amber/15 text-amber ring-amber/30",
  rose: "bg-rose/15 text-rose ring-rose/30",
  blue: "bg-neon/10 text-neon ring-neon/30",
  gray: "bg-panel/70 text-fg/65 ring-line",
};

export function Chip({ tone = "gray", children, className = "" }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${TONES[tone]} ${className}`}>{children}</span>;
}

export const StatusChip = ({ status }: { status: string }) => <Chip tone={statusTone[status] ?? "gray"}>{statusFa[status] ?? status}</Chip>;

/** "۵ از ۱۰ نفر" with a bar; turns amber when nearly full and rose when full. */
export function SeatMeter({ occupied, capacity, label = "نفر" }: { occupied: number; capacity: number; label?: string }) {
  const pct = capacity > 0 ? Math.min(100, Math.round((occupied / capacity) * 100)) : 0;
  const tone = pct >= 100 ? "bg-rose" : pct >= 80 ? "bg-amber" : "bg-neon";
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-muted">ظرفیت</span>
        <span className="font-bold">{n(occupied)} از {n(capacity)} {label}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: Tone }) {
  return (
    <div className="rounded-2xl border border-line bg-panel/60 p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-xl font-black ${tone === "rose" ? "text-rose" : tone === "green" ? "text-lime" : tone === "amber" ? "text-amber" : ""}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-neon/15 font-black text-neon ring-1 ring-neon/30">
      {name.trim().charAt(0) || "؟"}
    </span>
  );
}

/** Card with an optional title row. */
export function Card({ title, hint, action, children, className = "" }: { title?: string; hint?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-panel/60 p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-black">{title}</h2>}
            {hint && <p className="mt-1 text-xs leading-6 text-muted">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-black">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm leading-7 text-muted">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Copies text; the label flips to "کپی شد ✓" for a moment. */
export function CopyButton({ text, label = "کپی", className = "btn-ghost" }: { text: string | (() => string); label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button" className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch { /* the text is on screen: it can be copied by hand */ }
      }}
    >
      {done ? "کپی شد ✓" : label}
    </button>
  );
}

/** Pill switch (a checkbox underneath, so it works with the keyboard and screen readers). */
export function Switch({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex min-h-[44px] items-start justify-between gap-4 ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block font-bold">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-6 text-muted">{hint}</span>}
      </span>
      <span className="relative mt-1 inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span aria-hidden="true" className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-neon peer-focus-visible:ring-2 peer-focus-visible:ring-neon/60" />
        <span aria-hidden="true" className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all end-[1.35rem] peer-checked:end-0.5" />
      </span>
    </label>
  );
}

/** A row of exclusive choices as pill buttons. */
export function Segmented<T extends string>({ value, onChange, items, label, disabled }: { value: T; onChange: (v: T) => void; items: { id: T; label: string }[]; label: string; disabled?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((i) => (
        <button
          key={i.id} type="button" role="radio" aria-checked={value === i.id} disabled={disabled} onClick={() => onChange(i.id)}
          className={`min-h-[40px] rounded-full border px-4 text-sm font-bold transition-colors ${value === i.id ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"}`}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

/** Replaces window.prompt(): a small dialog with one field. */
export function PromptModal({
  title, label, initial = "", hint, numeric, quick, submitLabel = "ثبت", onSubmit, onClose,
}: {
  title: string; label: string; initial?: string; hint?: string; numeric?: boolean; quick?: { label: string; value: string }[];
  submitLabel?: string; onSubmit: (value: string) => void | Promise<void>; onClose: () => void;
}) {
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit(v); } finally { setBusy(false); } }}
      >
        <div>
          <label className="label" htmlFor="prompt-field">{label}</label>
          <input
            id="prompt-field" className="input" autoFocus value={v} onChange={(e) => setV(e.target.value)}
            type={numeric ? "number" : "text"} inputMode={numeric ? "numeric" : undefined} min={numeric ? 0 : undefined}
          />
          {hint && <p className="mt-2 text-xs leading-6 text-muted">{hint}</p>}
        </div>
        {quick && quick.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {quick.map((q) => <button key={q.label} type="button" className="btn-ghost btn-sm" onClick={() => setV(q.value)}>{q.label}</button>)}
          </div>
        )}
        <div className="flex gap-3">
          <button className="btn-primary flex-1 justify-center" disabled={busy || v === ""}>{busy ? "در حال ثبت…" : submitLabel}</button>
          <button type="button" className="btn-ghost" onClick={onClose}>انصراف</button>
        </div>
      </form>
    </Modal>
  );
}
