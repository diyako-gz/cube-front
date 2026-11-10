"use client";
import { useEffect, useState } from "react";
import { mediaSrc } from "@/lib/coach";
import { slugsOf } from "@/lib/muscles";
import { Modal } from "@/components/Modal";
import { DumbbellIcon } from "./Icons";
import { MuscleMap } from "./MuscleMap";

const SIZES = { sm: "h-14 w-14", md: "h-24 w-24 sm:h-28 sm:w-28", lg: "aspect-[4/3] w-full" } as const;
const MAP_PAD = { sm: "p-1", md: "p-2", lg: "p-3" } as const;

/**
 * What an exercise looks like in lists. When the muscle is known, the thumbnail is the muscle map
 * (clean and the same for every exercise); the picture or gif of how it is done is one tap away.
 */
export function ExerciseMedia({
  url, name, size = "md", zoom = false, muscle, secondary, howTo,
}: { url: string; name: string; size?: keyof typeof SIZES; zoom?: boolean; muscle?: string; secondary?: string; howTo?: string }) {
  const [bad, setBad] = useState(false);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"map" | "how">("map");
  useEffect(() => setBad(false), [url]);

  const hasMap = slugsOf(muscle).length > 0;
  const hasPic = !!url && !bad;
  const box = `${SIZES[size]} relative shrink-0 overflow-hidden rounded-xl border border-line bg-fg/[0.04]`;

  const thumb = hasMap ? (
    <div className={`absolute inset-0 ${MAP_PAD[size]}`}>
      <MuscleMap fill primary={muscle} secondary={secondary} view={size === "lg" ? "both" : "auto"} />
    </div>
  ) : hasPic ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={mediaSrc(url)} alt={name} loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover" />
  ) : null;

  if (!thumb) {
    return (
      <div className={`${box} grid place-items-center text-muted`} role="img" aria-label={`${name}، بدون تصویر`}>
        <DumbbellIcon className={size === "sm" ? "h-6 w-6" : "h-9 w-9"} />
      </div>
    );
  }
  if (!zoom) return <div className={box}>{thumb}</div>;

  // with a muscle map the sheet always has two tabs; "how it is done" says "coming soon" until a picture exists
  const showTabs = hasMap;
  const current = showTabs ? tab : "how";
  return (
    <>
      <button
        type="button" onClick={() => { setTab("map"); setOpen(true); }} aria-label={`جزئیات ${name}`}
        className={`${box} transition-all duration-300 hover:border-neon/60 hover:shadow-[0_0_20px_-4px_rgb(var(--neon)/.55)]`}
      >
        {thumb}
      </button>
      {open && (
        <Modal title={name} onClose={() => setOpen(false)}>
          <div className="space-y-4">
            {showTabs && (
              <div role="tablist" className="glass grid grid-cols-2 rounded-full p-1 text-sm">
                {([["map", "عضله‌ها"], ["how", "نحوه‌ی انجام"]] as const).map(([id, label]) => (
                  <button
                    key={id} role="tab" aria-selected={current === id} onClick={() => setTab(id)}
                    className={`rounded-full px-3 py-1.5 transition-colors ${current === id ? "bg-neon/15 font-bold text-neon" : "text-fg/65"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {current === "map" ? (
              <div className="flex flex-col items-center gap-3 py-2">
                <MuscleMap primary={muscle} secondary={secondary} view="both" className="h-[52vh] max-h-[26rem]" legend />
                <p className="text-center text-sm leading-7">
                  <span className="text-neon">هدف: {muscle}</span>
                  {secondary && <span className="text-muted"> — کمکی: {secondary}</span>}
                </p>
              </div>
            ) : hasPic ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaSrc(url)} alt={name} className="max-h-[65vh] w-full rounded-xl object-contain" />
            ) : (
              <div className="space-y-4">
                <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line bg-fg/[0.03] px-6 py-12 text-center">
                  <DumbbellIcon className="h-10 w-10 text-muted" />
                  <p className="font-bold">به‌زودی</p>
                  <p className="text-xs leading-6 text-muted">گیف نحوه‌ی انجام این حرکت به‌زودی اضافه می‌شود.</p>
                </div>
                {howTo && (
                  <div>
                    <p className="label">توضیح نحوه‌ی انجام</p>
                    <p className="whitespace-pre-line text-sm leading-8 text-fg/85">{howTo}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
