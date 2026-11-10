import { n } from "@/lib/format";
import { ssName } from "@/lib/coach";
import { toneOf } from "./tones";
import { LinkIcon } from "./Icons";

/** The sign for a movement that belongs to a superset: "سوپرست A۱" in the color of its group. */
export function SupersetBadge({ group, letter, pos, size }: { group: number; letter: string; pos: number; size: number }) {
  const t = toneOf(group);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ring-1 ${t.chip}`}
      title={`${ssName(size)}: ${n(size)} حرکت پشت‌سرهم، بدون استراحت بین آن‌ها`}
    >
      <LinkIcon className="h-3 w-3" />
      <span>{ssName(size)}</span>
      <span dir="ltr">{letter}{pos + 1}</span>
    </span>
  );
}
