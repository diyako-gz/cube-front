// Types and helpers of the public (group) classes.

/** One weekly session of a class. day: 0 = Sunday … 6 = Saturday (like Date.getDay()). */
export type Slot = { day: number; start: string; durationMin: number };

export type Group = {
  id: string; title: string; language: string; description: string; capacity: number; fee: number;
  slots: Slot[];
  /** older single-time fields: still sent by the server, kept in step with slots */
  days: number[]; startTime: string; durationMin: number;
  startDate: string; endDate: string; sessionCount: number; mode: string; location: string; status: string;
  registrationOpen: boolean; publicSlug: string; revision: number; occupied: number; held: number; nextSession?: string;
};
export type Member = { id: string; name: string; phone: string; status: string; fee: number; paid: number; due: number; studentId?: string };
export type GroupSession = {
  id: string; classId: string; title: string; startsAt: string; durationMin: number; status: string; notes: string; revision: number;
  attendance: { memberId: string; status: string }[];
};
export type Receipt = { id: string; memberId: string; amount: number; status: string; note: string };
export type Detail = {
  class: Group; members: Member[]; sessions: GroupSession[]; receipts: Receipt[];
  payments: { id: string; studentName: string; amount: number; paidAt: string }[];
  summary: { revenue: number; attendanceRate: number; remainingSessions: number };
};

export const statusFa: Record<string, string> = {
  draft: "پیش‌نویس", open: "باز", closed: "بسته", archived: "بایگانی",
  pending: "منتظر تأیید", approved: "تأییدشده", waitlist: "لیست انتظار", rejected: "ردشده", withdrawn: "انصراف",
  scheduled: "برنامه‌ریزی‌شده", held: "برگزارشده", cancelled: "لغوشده",
  present: "حاضر", absent: "غایب", excused: "موجه", submitted: "منتظر بررسی",
};

export type Tone = "green" | "amber" | "rose" | "blue" | "gray";
export const statusTone: Record<string, Tone> = {
  open: "green", approved: "green", held: "green", present: "green",
  pending: "amber", waitlist: "amber", submitted: "amber", scheduled: "blue", excused: "amber",
  rejected: "rose", cancelled: "rose", absent: "rose", withdrawn: "gray", draft: "gray", closed: "gray", archived: "gray",
};

/** Index = Date.getDay(): 0 = Sunday … 6 = Saturday. */
export const weekdays = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
/** The Persian week starts on Saturday. */
export const weekOrder = [6, 0, 1, 2, 3, 4, 5];

export const localTehran = (s: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .format(new Date(s)).replace(" ", "T");

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
export const faNum = (s: string) => s.replace(/\d/g, (d) => faDigits[+d]);

/** "17:00" + 90 → "18:30" */
export function endTime(start: string, durationMin: number): string {
  const [h, m] = start.split(":").map(Number);
  const t = (h * 60 + m + durationMin) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** "شنبه ۱۷:۰۰ تا ۱۸:۰۰" */
export const slotLine = (s: Slot) => `${weekdays[s.day]} ${faNum(s.start)} تا ${faNum(endTime(s.start, s.durationMin))}`;

/** The weekly timetable of a class, also for older classes that only have the single-time fields. */
export function slotsOf(g: Pick<Group, "slots" | "days" | "startTime" | "durationMin">): Slot[] {
  const list = g.slots?.length ? g.slots : (g.days ?? []).map((day) => ({ day, start: g.startTime, durationMin: g.durationMin }));
  return [...list].sort((a, b) => weekOrder.indexOf(a.day) - weekOrder.indexOf(b.day) || a.start.localeCompare(b.start));
}

/** Sessions of the same weekday are merged: "شنبه ۱۷:۰۰، ۱۹:۰۰". */
export function slotsByDay(slots: Slot[]): { day: number; times: Slot[] }[] {
  const out: { day: number; times: Slot[] }[] = [];
  for (const s of slots) {
    const last = out[out.length - 1];
    if (last && last.day === s.day) last.times.push(s);
    else out.push({ day: s.day, times: [s] });
  }
  return out;
}

/** Two sessions of one weekday must not overlap; returns a message for each problem. */
export function slotProblems(slots: Slot[]): string[] {
  const out: string[] = [];
  const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  for (let i = 0; i < slots.length; i++) {
    if (!/^\d{2}:\d{2}$/.test(slots[i].start)) out.push("ساعت شروع همهٔ جلسه‌ها را وارد کنید");
    for (let j = i + 1; j < slots.length; j++) {
      const a = slots[i], b = slots[j];
      if (a.day !== b.day || !/^\d{2}:\d{2}$/.test(a.start) || !/^\d{2}:\d{2}$/.test(b.start)) continue;
      if (toMin(a.start) < toMin(b.start) + b.durationMin && toMin(b.start) < toMin(a.start) + a.durationMin) {
        out.push(`دو جلسهٔ ${weekdays[a.day]} هم‌پوشانی دارند`);
      }
    }
  }
  return [...new Set(out)];
}
