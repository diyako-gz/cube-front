"use client";
import { DAYS } from "@/lib/coach";

export type DayMark = "full" | "rest" | "empty";

/** Seven day pills (Saturday first). `marks` says what each day holds; today is ringed. */
export function DayTabs({
  value, onChange, marks, today,
}: { value: number; onChange: (d: number) => void; marks: DayMark[]; today: number }) {
  return (
    <div role="tablist" aria-label="روزهای هفته" className="no-print -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {DAYS.map((label, i) => {
        const on = i === value;
        return (
          <button
            key={label} role="tab" aria-selected={on} onClick={() => onChange(i)}
            className={`relative whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition-all duration-300 ${
              on ? "border-neon/60 bg-neon/10 font-bold text-neon shadow-[0_0_20px_-4px_rgb(var(--neon)/.55)]" : "border-line bg-panel/50 text-fg/65 hover:border-neon/30"
            } ${marks[i] === "rest" ? "opacity-60" : ""}`}
          >
            {label}
            <span
              aria-hidden
              className={`ms-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                marks[i] === "full" ? "bg-lime" : marks[i] === "rest" ? "bg-amber" : "bg-fg/20"
              }`}
            />
            {i === today && <span className="ms-1.5 text-[10px] text-muted">امروز</span>}
          </button>
        );
      })}
    </div>
  );
}
