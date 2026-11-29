export type Role = "teacher" | "coach" | "student";
export interface PlanInfo {
  groups: boolean;
  tier: "free" | "trial" | "pro"; endsAt: string | null; daysLeft: number;
  maxStudents: number; students: number; canAddStudent: boolean; // maxStudents 0 = unlimited
  portal: boolean; programs: boolean; reports: boolean;
  freeMaxStudents?: number; contact?: string;
  prices?: { "1": number; "2": number; "3": number }; // Toman, for this account's role; 0 = not set
  payCard?: { number: string; holder: string }; // the card a subscription is paid into
  onlinePay?: boolean; // instant card-to-card checkout (blupal) is available
}
export interface Me {
  id: string; name: string; username: string; role: Role;
  coachClient?: boolean; // a student whose trainer is a coach
  plan?: PlanInfo; // teachers/coaches: trial, subscription and what is unlocked
  isAdmin?: boolean; // may open /admin
  portalActive?: boolean; // students: false while their teacher/coach has no trial or subscription
}
export interface PlanInvoice {
  id: string; months: number; days: number; priceToman: number;
  finalRial: number; // the exact amount to transfer, in Rial
  card: string; payLink: string; mode: "live" | "sandbox";
  status: "pending" | "paid" | "expired" | "canceled"; expiresAt: string | null; paidAt: string | null;
}
export interface AdminUser { id: string; name: string; username: string; role: Role; createdAt: string; students: number; plan: PlanInfo }
export type PayStatus = "unpaid" | "paid" | "due_soon" | "overdue";
export interface Student {
  id: string; name: string; username: string; phone: string; language: string; notes: string;
  packageSessions: number; price: number; cycleDays: number;
  sessionsTotal: number; sessionsLeft: number; sessionsHeld: number; courseNo: number; courseStartedAt: string | null;
  lastPaidAt: string | null; nextDueAt: string | null;
  paymentStatus: PayStatus; daysToDue: number | null; createdAt: string;
  payable: boolean; payableFrom: string | null; // may the next period be paid now? / when payment opens
}
export type SessionStatus = "scheduled" | "held" | "absent" | "cancelled";
export interface Session {
	previousStartsAt?: string; rescheduledAt?: string;
  id: string; studentId: string; studentName: string; startsAt: string; durationMin: number; status: SessionStatus;
  isMakeup?: boolean; makeupFor?: string;
  summary?: string; homework?: string; weak?: string; notesAt?: string;
  rating?: "good" | "ok" | "bad" | ""; feedbackText?: string; feedbackAt?: string; // the student's opinion of the class
}
export interface SessionRequest {
  id: string; studentId: string; studentName: string; sessionId: string; sessionAt: string;
  type: "cancel" | "reschedule"; proposedAt: string | null; note: string; late: boolean;
  status: "pending" | "approved" | "rejected"; teacherNote: string; createdAt: string; resolvedAt: string | null;
}
export interface StudentsPage {
  items: Student[]; total: number; page: number; pages: number;
  counts: { all: number; pay: number; low: number };
}
export interface SettingsInfo {
  telegram: { enabled: boolean; linked: boolean; bot: string };
  push: { enabled: boolean };
  calendar: { url: string; webcal: string };
  hours?: { start: number; end: number; days: number[] }; // teachers only
  card?: { configured: boolean; masked: string; holder: string }; // teachers only
  payment?: { mode: string; configured: boolean; masked: string; sandbox: boolean }; // teachers only
}
export interface Receipt {
  payment: Payment; number: string; teacherName: string; packageSessions: number; nextDueAt: string | null;
  detailsUnavailable?: boolean; courseNo?: number;
}
export interface BadgeInfo { id: string; current: number; target: number; earned: boolean }
export interface PortalOverview {
  stats: { held: number; absent: number; rate: number; streak: number; bestStreak: number; firstAt: string | null };
  badges: BadgeInfo[];
  calendar: { startsAt: string; status: SessionStatus; durationMin: number }[];
}
export interface Slot { startsAt: string; endsAt: string }
export interface Transfer {
  id: string; studentId: string; studentName: string; amount: number; card: string; holder: string;
  status: "open" | "submitted" | "approving" | "approved" | "rejected" | "expired";
  expiresAt: string; createdAt: string; submittedAt: string | null; payerLast4: string; trackingNo: string;
  teacherNote: string; resolvedAt: string | null; hasReceipt: boolean;
}
export interface AuthConfig { registration: "open" | "invite" | "closed"; passwordReset: boolean }
export interface Payment { id: string; studentId: string; studentName: string; amount: number; paidAt: string; note: string }
export interface AppNotification { id: string; kind: string; title: string; body: string; read: boolean; createdAt: string }
export interface Dashboard {
  students: number; paid: number; dueSoon: number; unpaid: number; lowSessions: number; outstanding: number;
  needsAttention: Student[]; pendingSessions: Session[]; upcomingSessions: Session[];
}
export interface IncomeReport {
  total: number; count: number;
  daily: { day: string; amount: number }[];
  students: { name: string; amount: number; count: number }[];
}
export interface Course {
	 sessions?: Session[];
  id: string; studentId: string; no: number; packageSessions: number; price: number; cycleDays: number;
  sessionsTotal: number; sessionsHeld: number; paid: boolean; startedAt: string; endedAt: string;
  workout?: Workout; meals?: MealPlan; // the coach's programs of that course, when there were any
}
export interface Portal {
	 sessions: Session[];
  courses: Course[];
  student: Student; teacherName: string; upcoming: Session[]; recent: Session[]; payments: Payment[];
  requests: SessionRequest[]; paymentEnabled: boolean; cardEnabled: boolean; transfers: Transfer[]; feedbackPending: Session[];
}

// ---------------- coach area ----------------
export interface Exercise { id: string; name: string; muscle: string; secondary: string; equipment: string; mediaUrl: string; howTo: string; createdAt: string }
export type SetKind = "" | "W" | "D" | "F" | "T" | "B";
export interface SetRow { kind: SetKind; reps: string; load: string }
export interface WorkoutItem {
  setRows?: SetRow[]; // one row per set; absent on programs written before set types existed
  perSide?: boolean; // sets are done on each side (left and right)
  id: string; exerciseId?: string; name: string; muscle: string; secondary?: string; mediaUrl: string; howTo: string;
  sets: number; reps: string; restSec: number; load: string; note: string;
  linkPrev: boolean; // superset with the movement above
}
export interface WorkoutDay { day: number; title: string; rest: boolean; items: WorkoutItem[] }
export interface Workout { athleteId: string; title: string; goal: string; notes: string; days: WorkoutDay[]; updatedAt: string | null }
export interface Meal { id: string; name: string; time: string; foods: string; kcal: number; note: string }
export interface MealDay { day: number; meals: Meal[] }
export interface MealPlan {
  athleteId: string; title: string; kcal: number; protein: number; carbs: number; fat: number;
  water: string; notes: string; days: MealDay[]; updatedAt: string | null;
}
export interface AthleteRef { id: string; name: string; updatedAt?: string }
export interface TodayEntry { athleteId: string; name: string; title: string; exercises: number; muscles: string[]; supersets: number }
export interface CoachOverview {
  athletes: number; withWorkout: number; withMeal: number; exercises: number; today: number;
  todayList: TodayEntry[]; noWorkout: AthleteRef[]; noMeal: AthleteRef[]; stale: AthleteRef[];
}
export interface Training { coachName: string; workout: Workout; meals: MealPlan; today: number; isCoachClient: boolean }
