/** Muscle names used in the app (Persian) → the parts of the body model they light up. */
const ALL = ["chest", "abs", "obliques", "biceps", "triceps", "deltoids", "forearm", "quadriceps", "adductors", "calves", "upper-back", "lower-back", "trapezius", "hamstring", "gluteal"];

const SLUGS: Record<string, string[]> = {
  "سینه": ["chest"],
  "پشت": ["upper-back"],
  "زیربغل (لت)": ["upper-back"],
  "زیربغل": ["upper-back"],
  "پشت میانی": ["upper-back"],
  "کمر": ["lower-back"],
  "ذوزنقه": ["trapezius"],
  "شانه": ["deltoids"],
  "جلو بازو": ["biceps"],
  "پشت بازو": ["triceps"],
  "ساعد": ["forearm"],
  "چهارسر ران": ["quadriceps"],
  "همسترینگ": ["hamstring"],
  "سرینی": ["gluteal"],
  "کناره‌ی ران": ["gluteal"],
  "داخل ران": ["adductors"],
  "ساق پا": ["calves"],
  "شکم": ["abs", "obliques"],
  "گردن": ["neck"],
  "کاردیو": ["quadriceps", "hamstring", "gluteal", "calves", "abs"],
  "کل بدن": ALL,
};

/** "شانه، پشت بازو" or ["شانه", "سینه"] → ["deltoids", "triceps"] … (unknown names are ignored). */
export function slugsOf(names: string | string[] | undefined): string[] {
  const list = (Array.isArray(names) ? names : [names ?? ""]).flatMap((s) => s.split(/[،,/]/)).map((s) => s.trim()).filter(Boolean);
  const out = new Set<string>();
  for (const name of list) (SLUGS[name] ?? []).forEach((s) => out.add(s));
  return Array.from(out);
}

/** The side of the body that shows a muscle best. */
const BEST_VIEW: Record<string, "front" | "back"> = {
  chest: "front", abs: "front", obliques: "front", biceps: "front", quadriceps: "front", adductors: "front",
  deltoids: "front", forearm: "front", neck: "front",
  "upper-back": "back", "lower-back": "back", trapezius: "back", hamstring: "back", gluteal: "back", triceps: "back", calves: "back",
};
export function viewsFor(slugs: string[]): ("front" | "back")[] {
  const v = new Set(slugs.map((s) => BEST_VIEW[s] ?? "front"));
  if (v.size === 0) return ["front", "back"];
  return (["front", "back"] as const).filter((x) => v.has(x));
}
