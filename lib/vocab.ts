import { useMe } from "@/components/Shell";

/** Words that change between a language teacher's office and a coach's gym. */
const WORDS = {
  teacher: {
    student: "زبان‌آموز", students: "زبان‌آموزان", session: "کلاس", sessions: "کلاس‌ها",
    schedule: "برنامه‌ی کلاس‌ها", scheduleEmpty: "اگر کلاسی دارید، همین‌جا اضافه‌اش کنید.",
    addFirst: "ابتدا یک زبان‌آموز اضافه کنید.", startTime: "شروع کلاس", goal: "زبان یا درس",
  },
  coach: {
    student: "ورزشکار", students: "ورزشکاران", session: "جلسه‌ی تمرین", sessions: "جلسه‌های تمرین",
    schedule: "برنامه‌ی جلسه‌ها", scheduleEmpty: "اگر جلسه‌ی تمرینی دارید، همین‌جا اضافه‌اش کنید.",
    addFirst: "ابتدا یک ورزشکار اضافه کنید.", startTime: "شروع جلسه", goal: "هدف تمرینی",
  },
} as const;

export type Vocab = { [K in keyof (typeof WORDS)["teacher"]]: string };

export function vocabFor(role: string): Vocab {
  return role === "coach" ? WORDS.coach : WORDS.teacher;
}

export function useVocab(): Vocab {
  return vocabFor(useMe().role);
}
