import { API } from "./api";
import type { Exercise, SetKind, SetRow, WorkoutItem } from "./types";

/** Iranian week: 0 = Saturday … 6 = Friday (same numbering as the server). */
export const DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

export const MUSCLES = [
  "سینه", "پشت", "شانه", "جلو بازو", "پشت بازو", "ساعد", "چهارسر ران", "همسترینگ", "سرینی",
  "ساق پا", "شکم", "کمر", "ذوزنقه", "داخل ران", "کل بدن", "کاردیو",
];

export const MEAL_NAMES = [
  "صبحانه", "میان‌وعده‌ی صبح", "ناهار", "میان‌وعده‌ی عصر", "پیش از تمرین", "بعد از تمرین", "شام", "میان‌وعده‌ی شب",
];

export const DEFAULT_MEALS = ["صبحانه", "ناهار", "میان‌وعده‌ی عصر", "شام"];

export function todayIndex(): number {
  const d = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Tehran" }).format(new Date());
  return ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(d);
}

/** An uploaded file is stored as "media/<name>"; a pasted link is already absolute. */
export function mediaSrc(u: string): string {
  if (!u) return "";
  return /^https?:\/\//i.test(u) ? u : `${API}/${u}`;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function itemFromExercise(e: Exercise): WorkoutItem {
  return {
    id: uid(), exerciseId: e.id, name: e.name, muscle: e.muscle, secondary: e.secondary, mediaUrl: e.mediaUrl, howTo: e.howTo,
    sets: 3, reps: "10", restSec: 60, load: "", note: "", linkPrev: false, perSide: false,
    setRows: [0, 1, 2].map(() => ({ kind: "" as SetKind, reps: "10", load: "" })),
  };
}

/** The kinds of set a coach can mark. "" is a normal working set. */
export const SET_KINDS: { kind: SetKind; code: string; en: string; fa: string }[] = [
  { kind: "", code: "", en: "Normal", fa: "ست عادی" },
  { kind: "W", code: "W", en: "Warm-up", fa: "ست گرم‌کردنی" },
  { kind: "D", code: "D", en: "Drop Set", fa: "ست کاهشی" },
  { kind: "F", code: "F", en: "Failure", fa: "ناتوانی عضلانی" },
  { kind: "T", code: "T", en: "Top Set", fa: "ست اصلی سنگین" },
  { kind: "B", code: "B", en: "Back-off Set", fa: "ست با وزنه‌ی کمتر پس از ست سنگین" },
];
export const setKindInfo = (k: SetKind) => SET_KINDS.find((x) => x.kind === k) ?? SET_KINDS[0];

/** The sets of a movement. Programs written before set types existed only have "sets × reps": expand those. */
export function rowsOf(it: Pick<WorkoutItem, "setRows" | "sets" | "reps" | "load">): SetRow[] {
  if (it.setRows && it.setRows.length > 0) return it.setRows;
  return Array.from({ length: Math.max(0, it.sets || 0) }, () => ({ kind: "" as SetKind, reps: it.reps, load: it.load }));
}

/** New set rows plus the summary fields that older screens read (working sets, first working set's reps/load). */
export function withRows(rows: SetRow[]): Pick<WorkoutItem, "setRows" | "sets" | "reps" | "load"> {
  const working = rows.filter((r) => r.kind !== "W");
  const first = working[0] ?? rows[0];
  return { setRows: rows, sets: working.length, reps: first?.reps ?? "", load: first?.load ?? "" };
}

export interface ItemMeta {
  group: number; // -1 when the movement is not part of a superset
  pos: number; // position inside the group (0-based)
  size: number; // movements in the group
  letter: string; // A, B, C … per group, in order of appearance
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Movements are grouped by `linkPrev`: an item with linkPrev = true belongs to the same
 * group as the item above it. Two movements make a superset, three a tri-set, more a giant set.
 */
export function itemMeta(items: WorkoutItem[]): ItemMeta[] {
  const out: ItemMeta[] = items.map(() => ({ group: -1, pos: 0, size: 1, letter: "" }));
  let g = -1;
  let i = 0;
  while (i < items.length) {
    let j = i + 1;
    while (j < items.length && items[j].linkPrev) j++;
    const size = j - i;
    if (size > 1) {
      g++;
      for (let k = i; k < j; k++) out[k] = { group: g, pos: k - i, size, letter: LETTERS[g % 26] };
    }
    i = j;
  }
  return out;
}

export const ssName = (size: number) => (size === 2 ? "سوپرست" : size === 3 ? "تری‌ست" : "جاینت‌ست");

export function fmtRest(sec: number): string {
  if (!sec) return "—";
  if (sec < 60) return `${sec} ثانیه`;
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return r ? `${m}:${String(r).padStart(2, "0")} دقیقه` : `${m} دقیقه`;
}

export function uniqueMuscles(items: { muscle: string }[]): string[] {
  const seen = new Set<string>();
  items.forEach((i) => i.muscle && seen.add(i.muscle));
  return Array.from(seen);
}
