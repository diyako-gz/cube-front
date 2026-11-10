/**
 * Colors that tell supersets apart. Each group in a day gets the next tone.
 * Class names are written out in full so Tailwind can see them.
 */
export const TONES = [
  { bar: "bg-pink", chip: "bg-pink/15 text-pink ring-pink/40", box: "border-pink/40 bg-pink/[0.05]", text: "text-pink" },
  { bar: "bg-violet", chip: "bg-violet/15 text-violet ring-violet/40", box: "border-violet/40 bg-violet/[0.05]", text: "text-violet" },
  { bar: "bg-amber", chip: "bg-amber/15 text-amber ring-amber/40", box: "border-amber/40 bg-amber/[0.05]", text: "text-amber" },
  { bar: "bg-lime", chip: "bg-lime/15 text-lime ring-lime/40", box: "border-lime/40 bg-lime/[0.05]", text: "text-lime" },
  { bar: "bg-neon", chip: "bg-neon/15 text-neon ring-neon/40", box: "border-neon/40 bg-neon/[0.05]", text: "text-neon" },
] as const;

/** Badge colors of the set kinds (normal sets are neutral). */
export const SET_TONES: Record<string, string> = {
  "": "bg-fg/10 text-fg/80 ring-line",
  W: "bg-amber/15 text-amber ring-amber/40",
  D: "bg-violet/15 text-violet ring-violet/40",
  F: "bg-rose/15 text-rose ring-rose/40",
  T: "bg-neon/15 text-neon ring-neon/40",
  B: "bg-lime/15 text-lime ring-lime/40",
};

export const toneOf = (group: number) => TONES[group % TONES.length];
