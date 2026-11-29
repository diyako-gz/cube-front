"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { n } from "@/lib/format";
import { Group, Slot, slotProblems, slotsOf } from "@/lib/groups";
import { JalaliDateInput } from "@/components/JalaliDateInput";
import { Card, Segmented, Switch } from "@/components/groups/ui";
import { SlotsEditor } from "@/components/groups/SlotsEditor";

const today = () => new Date().toISOString().slice(0, 10);

const blank = (): Partial<Group> => ({
  title: "",
  language: "",
  description: "",
  capacity: 10,
  fee: 0,
  startDate: today(),
  endDate: "",
  sessionCount: 12,
  mode: "online",
  location: "",
  status: "draft",
  registrationOpen: false,
});

/** Create or edit a group class: details, weekly timetable (any number of sessions), course dates, seats and fee, publishing. */
export function GroupForm({
  initial,
  onSaved,
}: {
  initial?: Group;
  onSaved: (g: Group) => void;
}) {
  const [v, setV] = useState<Partial<Group>>(initial ?? blank());
  const [slots, setSlots] = useState<Slot[]>(
    initial ? slotsOf(initial) : [{ day: 6, start: "17:00", durationMin: 60 }],
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Group>(k: K, value: Group[K]) =>
    setV((p) => ({ ...p, [k]: value }));

  const online = v.mode !== "in_person";
  const weeks =
    slots.length > 0 && v.sessionCount
      ? Math.ceil(v.sessionCount / slots.length)
      : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const problems = slotProblems(slots);
    if (slots.length === 0)
      return setError("حداقل یک جلسه در برنامه‌ی هفتگی لازم است");
    if (problems.length) return setError(problems[0]);
    setBusy(true);
    try {
      const body = { ...v, slots, endDate: v.endDate ?? "" };
      const g = await api<Group>(
        initial ? `/classes/${initial.id}` : "/classes",
        { method: initial ? "PUT" : "POST", body },
      );
      onSaved(g);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Card title="مشخصات کلاس">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="g-title">
              عنوان کلاس *
            </label>
            <input
              id="g-title"
              className="input"
              required
              minLength={2}
              maxLength={300}
              placeholder="مثلاً مکالمه‌ی انگلیسی سطح متوسط"
              value={v.title ?? ""}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="g-lang">
              زبان / سطح
            </label>
            <input
              id="g-lang"
              className="input"
              maxLength={200}
              placeholder="انگلیسی · B1"
              value={v.language ?? ""}
              onChange={(e) => set("language", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="g-desc">
              توضیحات (روی صفحه‌ی عمومی نمایش داده می‌شود)
            </label>
            <textarea
              id="g-desc"
              className="input"
              rows={4}
              maxLength={6000}
              value={v.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <p className="label">نوع کلاس</p>
            <Segmented
              label="نوع کلاس"
              value={(v.mode ?? "online") as "online" | "in_person"}
              onChange={(m) => set("mode", m)}
              items={[
                { id: "online", label: "آنلاین" },
                { id: "in_person", label: "حضوری" },
              ]}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="g-loc">
              {online ? "لینک جلسه‌ی آنلاین" : "آدرس محل کلاس"}
            </label>
            <input
              id="g-loc"
              className="input"
              dir={online ? "ltr" : "rtl"}
              maxLength={1000}
              placeholder={online ? "https://…" : "تهران، خیابان …"}
              value={v.location ?? ""}
              onChange={(e) => set("location", e.target.value)}
            />
            <p className="mt-2 text-xs leading-6 text-muted">
              فقط برای اعضای تأییدشده نمایش داده می‌شود، نه روی صفحه‌ی عمومی.
            </p>
          </div>
        </div>
      </Card>

      <Card
        title="برنامه‌ی هفتگی"
        hint="هر جلسه‌ی هفتگی روز، ساعت و مدت خودش را دارد؛ مثلاً شنبه ۱۷:۰۰ یک ساعته و سه‌شنبه ۱۸:۳۰ نود دقیقه‌ای."
      >
        <SlotsEditor value={slots} onChange={setSlots} />
      </Card>

      <Card title="زمان‌بندی دوره">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="g-start">
              تاریخ شروع *
            </label>
            <JalaliDateInput
              id="g-start"
              required
              value={v.startDate ?? ""}
              onChange={(d) => d && set("startDate", d)}
            />
          </div>
          {/* <div>
            <label className="label" htmlFor="g-count">تعداد کل جلسات *</label>
            <input id="g-count" className="input" type="number" inputMode="numeric" min={1} max={200} required value={v.sessionCount ?? 12} onChange={(e) => set("sessionCount", Number(e.target.value))} />
            {weeks > 0 && <p className="mt-2 text-xs text-muted">با {n(slots.length)} جلسه در هفته، حدود {n(weeks)} هفته طول می‌کشد.</p>}
          </div> */}
          <div>
            <label className="label" htmlFor="g-count">
              تعداد کل جلسات *
            </label>
            <input
              id="g-count"
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              max={200}
              required
              value={v.sessionCount === 0 ? "" : (v.sessionCount ?? 12)}
              onChange={(e) =>
                set(
                  "sessionCount",
                  e.target.value === "" ? 0 : Number(e.target.value),
                )
              }
            />
            {weeks > 0 && (
              <p className="mt-2 text-xs text-muted">
                با {n(slots.length)} جلسه در هفته، حدود {n(weeks)} هفته طول
                می‌کشد.
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="g-end">
              تاریخ پایان (اختیاری)
            </label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <JalaliDateInput
                  id="g-end"
                  value={v.endDate ?? ""}
                  onChange={(d) => set("endDate", d)}
                  placeholder="بدون تاریخ پایان"
                />
              </div>
              {v.endDate && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => set("endDate", "")}
                >
                  پاک کردن
                </button>
              )}
            </div>
            <p className="mt-2 text-xs leading-6 text-muted">
              اگر تاریخ پایان بگذارید، ساخت جلسه‌ها همان‌جا متوقف می‌شود، حتی
              اگر به تعداد کل نرسیده باشد.
            </p>
          </div>
        </div>
      </Card>

      <Card title="ظرفیت و شهریه">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="g-cap">
              ظرفیت (نفر) *
            </label>
            <input
              id="g-cap"
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              max={500}
              required
              value={v.capacity ?? 10}
              onChange={(e) => set("capacity", Number(e.target.value))}
            />
          </div>
          {/* <div>
            <label className="label" htmlFor="g-fee">شهریه‌ی هر نفر برای کل دوره (ریال)</label>
            <input id="g-fee" className="input" type="number" inputMode="numeric" min={0} required value={v.fee ?? 0} onChange={(e) => set("fee", Number(e.target.value))} />
            {(v.fee ?? 0) > 0 && <p className="mt-2 text-xs text-muted">برابر {n(Math.round((v.fee ?? 0) / 10))} تومان</p>}
          </div> */}
          <div>
            <label className="label" htmlFor="g-fee">
              شهریه‌ی هر نفر برای کل دوره (ریال)
            </label>

            <input
              id="g-fee"
              className="input"
              type="number"
              inputMode="numeric"
              min={0}
              required
              value={v.fee === 0 ? "" : v.fee}
              onChange={(e) =>
                set("fee", e.target.value === "" ? 0 : Number(e.target.value))
              }
            />

            {(v.fee ?? 0) > 0 && (
              <p className="mt-2 text-xs text-muted">
                برابر {n(Math.round((v.fee ?? 0) / 10))} تومان
              </p>
            )}
          </div>
        </div>
      </Card>

      <Card title="انتشار">
        <div className="space-y-4">
          <div>
            <p className="label">وضعیت کلاس</p>
            <Segmented
              label="وضعیت کلاس"
              value={
                (v.status ?? "draft") as
                  | "draft"
                  | "open"
                  | "closed"
                  | "archived"
              }
              onChange={(s) => set("status", s)}
              items={[
                { id: "draft", label: "پیش‌نویس" },
                { id: "open", label: "باز" },
                { id: "closed", label: "بسته" },
                { id: "archived", label: "بایگانی" },
              ]}
            />
          </div>
          <Switch
            checked={!!v.registrationOpen}
            onChange={(c) => set("registrationOpen", c)}
            label="ثبت‌نام عمومی فعال باشد"
            hint="لینک عمومی ثبت‌نام کار می‌کند. کلاس باید «باز» باشد، و با پر شدن ظرفیت ثبت‌نام خودکار بسته می‌شود."
          />
        </div>
      </Card>

      {initial && (
        <p className="rounded-xl bg-panel/60 p-3 text-xs leading-6 text-muted">
          تغییر برنامه، جلسه‌هایی را که قبلاً ساخته‌اید جابه‌جا نمی‌کند؛ برای
          برنامه‌ی جدید از تب «جلسات» دوباره بسازید. شهریه‌ی جدید فقط برای اعضای
          جدید اعمال می‌شود.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose"
        >
          {error}
        </p>
      )}
      <button className="btn-primary w-full justify-center" disabled={busy}>
        {busy ? "در حال ذخیره…" : initial ? "ذخیره‌ی تغییرات" : "ساخت کلاس"}
      </button>
    </form>
  );
}
