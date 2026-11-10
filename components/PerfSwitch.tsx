"use client";
import { useEffect, useState } from "react";
import { getPerfPref, setPerfPref, weakDevice, type PerfPref } from "@/lib/perf";

const OPTIONS: { id: PerfPref; label: string; hint: string }[] = [
  { id: "auto", label: "خودکار", hint: "اگر گوشی ضعیف تشخیص داده شود، حالت کم‌مصرف خودش روشن می‌شود." },
  { id: "lite", label: "روشن", hint: "بدون پس‌زمینه‌ی متحرک و بدون محو پشت کادرها." },
  { id: "full", label: "خاموش", hint: "ظاهر کامل، همیشه." },
];

/** The manual switch for low-power mode (Settings). */
export function PerfSwitch() {
  const [pref, setPref] = useState<PerfPref>("auto");
  const [weak, setWeak] = useState(false);
  useEffect(() => {
    setPref(getPerfPref());
    setWeak(weakDevice());
  }, []);

  const choose = (p: PerfPref) => {
    setPref(p);
    setPerfPref(p);
  };
  const current = OPTIONS.find((o) => o.id === pref);

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="حالت کم‌مصرف" className="grid grid-cols-3 gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={pref === o.id}
            onClick={() => choose(o.id)}
            className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold transition-colors ${
              pref === o.id ? "border-neon/60 bg-neon/10 text-neon" : "border-line bg-panel/50 text-fg/70 hover:border-neon/30"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="text-xs leading-6 text-muted">
        {current?.hint}
        {pref === "auto" && (weak ? " الان فعال است (گوشی شما ضعیف تشخیص داده شد)." : " الان غیرفعال است.")}
      </p>
    </div>
  );
}
