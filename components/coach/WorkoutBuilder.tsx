"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { dateFa, n } from "@/lib/format";
import {
  DAYS,
  MUSCLES,
  fmtRest,
  itemFromExercise,
  itemMeta,
  rowsOf,
  ssName,
  todayIndex,
  uid,
  uniqueMuscles,
} from "@/lib/coach";
import type { Workout, WorkoutDay, WorkoutItem } from "@/lib/types";
import { Spot } from "@/components/Spot";
import { CopyDayModal } from "./CopyDayModal";
import { DayTabs, type DayMark } from "./DayTabs";
import { ExerciseMedia } from "./ExerciseMedia";
import { ExercisePicker } from "./ExercisePicker";
import {
  CopyIcon,
  DownIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
  UpIcon,
} from "./Icons";
import { MuscleMap } from "./MuscleMap";
import { SetLegend, SetRowsEditor } from "./SetRows";
import { SupersetBadge } from "./SupersetBadge";
import { toneOf } from "./tones";

/** Weekly workout program of one athlete: a day at a time, with pictures, muscles and supersets. */
export function WorkoutBuilder({ athleteId }: { athleteId: string }) {
  const [w, setW] = useState<Workout | null>(null);
  const [err, setErr] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notify, setNotify] = useState(true);
  const today = useMemo(todayIndex, []);
  const [day, setDay] = useState(today);
  const [picker, setPicker] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    api<Workout>(`/athletes/${athleteId}/workout`)
      .then(setW)
      .catch((e: Error) => setErr(e.message));
  }, [athleteId]);

  // leaving the page with unsaved changes would silently lose a long program
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const edit = (fn: (p: Workout) => Workout) => {
    setW((p) => (p ? fn(p) : p));
    setDirty(true);
    setSaved(false);
  };
  const patchDay = (i: number, fn: (d: WorkoutDay) => WorkoutDay) =>
    edit((p) => ({ ...p, days: p.days.map((d, k) => (k === i ? fn(d) : d)) }));
  const patchItem = (idx: number, patch: Partial<WorkoutItem>) =>
    patchDay(day, (d) => ({
      ...d,
      items: d.items.map((it, k) => (k === idx ? { ...it, ...patch } : it)),
    }));

  const move = (idx: number, dir: -1 | 1) =>
    patchDay(day, (d) => {
      const j = idx + dir;
      if (j < 0 || j >= d.items.length) return d;
      const items = [...d.items];
      [items[idx], items[j]] = [items[j], items[idx]];
      items[0] = { ...items[0], linkPrev: false }; // the first movement has nothing above it to link to
      return { ...d, items };
    });

  const remove = (idx: number) =>
    patchDay(day, (d) => {
      const gone = d.items[idx];
      const items = d.items.filter((_, k) => k !== idx);
      // if the head of a superset is removed, the next movement becomes the new head
      if (!gone.linkPrev && items[idx])
        items[idx] = { ...items[idx], linkPrev: false };
      return { ...d, items };
    });

  const copyTo = (targets: number[]) =>
    edit((p) => {
      const src = p.days[day];
      return {
        ...p,
        days: p.days.map((d, k) =>
          targets.includes(k)
            ? {
                ...d,
                title: src.title,
                rest: src.rest,
                items: src.items.map((it) => ({ ...it, id: uid() })),
              }
            : d,
        ),
      };
    });

  const save = async () => {
    if (!w) return;
    setSaving(true);
    setErr("");
    try {
      const r = await api<Workout>(`/athletes/${athleteId}/workout`, {
        method: "PUT",
        body: {
          title: w.title,
          goal: w.goal,
          notes: w.notes,
          days: w.days,
          notify,
        },
      });
      setW(r);
      setDirty(false);
      setSaved(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  if (!w)
    return err ? (
      <p className="text-rose">{err}</p>
    ) : (
      <p className="py-10 text-center text-sm text-muted">در حال بارگذاری…</p>
    );

  const d = w.days[day];
  const meta = itemMeta(d.items);
  const marks: DayMark[] = w.days.map((x) =>
    x.rest ? "rest" : x.items.length ? "full" : "empty",
  );
  const totalSets = d.items.reduce((a, it) => a + (it.sets || 0), 0);
  const groups = new Set(meta.filter((m) => m.group >= 0).map((m) => m.group))
    .size;
  const muscles = uniqueMuscles(d.items);

  return (
    <div className="space-y-5">
      <div className="glass sticky top-2 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="text-sm">
          {dirty ? (
            <span className="text-amber">تغییرات ذخیره نشده است</span>
          ) : saved ? (
            <span className="text-lime">ذخیره شد</span>
          ) : (
            <span className="text-muted">
              {w.updatedAt
                ? `آخرین ویرایش: ${dateFa(w.updatedAt)}`
                : "هنوز برنامه‌ای ثبت نشده است"}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-fg/70">
            <input
              type="checkbox"
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
            />
            به ورزشکار اطلاع بده
          </label>
          <button
            className="btn-primary"
            disabled={!dirty || saving}
            onClick={save}
          >
            {saving ? "در حال ذخیره…" : "ذخیره‌ی برنامه"}
          </button>
        </div>
      </div>
      {err && (
        <p role="alert" className="text-sm text-rose">
          {err}
        </p>
      )}

      <Spot className="grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="wk-title">
            نام برنامه
          </label>
          <input
            id="wk-title"
            className="input"
            maxLength={80}
            placeholder="مثلاً حجم‌دهی، فاز ۱"
            value={w.title}
            onChange={(e) => edit((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        <div>
          <label className="label" htmlFor="wk-goal">
            هدف
          </label>
          <input
            id="wk-goal"
            className="input"
            maxLength={120}
            placeholder="مثلاً افزایش حجم و قدرت"
            value={w.goal}
            onChange={(e) => edit((p) => ({ ...p, goal: e.target.value }))}
          />
        </div>
      </Spot>

      <DayTabs value={day} onChange={setDay} marks={marks} today={today} />

      <section key={day} className="animate-fade space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[12rem] flex-1">
            <label className="label" htmlFor="day-title">
              عنوان {DAYS[day]}
            </label>
            <input
              id="day-title"
              className="input"
              maxLength={60}
              placeholder="مثلاً سینه و پشت بازو"
              value={d.title}
              onChange={(e) =>
                patchDay(day, (x) => ({ ...x, title: e.target.value }))
              }
            />
          </div>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={d.rest}
              onChange={(e) =>
                patchDay(day, (x) => ({ ...x, rest: e.target.checked }))
              }
            />
            روز استراحت
          </label>
          <button
            className="btn-ghost btn-sm mb-0.5"
            disabled={d.items.length === 0 && !d.rest}
            onClick={() => setCopying(true)}
          >
            <CopyIcon />
            کپی به روز دیگر
          </button>
        </div>

        {d.rest ? (
          <Spot className="px-6 py-14 text-center">
            <p className="text-lg font-bold">{DAYS[day]} روز استراحت است</p>
            <p className="mt-1 text-sm text-muted">
              ورزشکار این روز را «استراحت» می‌بیند. حرکت‌هایی که قبلاً نوشته‌اید
              پاک نمی‌شوند.
            </p>
          </Spot>
        ) : (
          <>
            {d.items.length > 0 && (
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel/40 px-4 py-3">
                {muscles.length > 0 && (
                  <MuscleMap
                    primary={muscles}
                    view="both"
                    className="h-24"
                    label={`عضله‌های این روز: ${muscles.join("، ")}`}
                  />
                )}
                <p className="text-xs leading-6 text-muted">
                  {n(d.items.length)} حرکت، {n(totalSets)} ست
                  {groups > 0 && `، ${n(groups)} گروه سوپرست`}
                  {muscles.length > 0 && (
                    <>
                      <br />
                      عضله‌های این روز:{" "}
                      <span className="text-neon">{muscles.join("، ")}</span>
                    </>
                  )}
                </p>
              </div>
            )}
            <SetLegend
              kinds={d.items.flatMap((x) => rowsOf(x).map((r) => r.kind))}
            />

            {d.items.length === 0 && (
              <Spot className="px-6 py-14 text-center">
                <p className="text-lg font-bold">
                  برای {DAYS[day]} هنوز حرکتی نیست
                </p>
                <p className="mt-1 text-sm text-muted">
                  حرکت‌ها را از کتابخانه‌ی خودتان اضافه کنید.
                </p>
                <button
                  className="btn-primary mt-6"
                  onClick={() => setPicker(true)}
                >
                  <PlusIcon />
                  افزودن حرکت
                </button>
              </Spot>
            )}

            <ul className="space-y-0">
              {d.items.map((it, i) => {
                const m = meta[i];
                const inSS = m.group >= 0;
                const tone = inSS ? toneOf(m.group) : null;
                const lastOfGroup = !inSS || m.pos === m.size - 1;
                return (
                  <li key={it.id}>
                    {i > 0 && (
                      <div className="flex justify-center py-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            patchItem(i, { linkPrev: !it.linkPrev })
                          }
                          aria-pressed={it.linkPrev}
                          title={
                            it.linkPrev
                              ? "جدا کردن از حرکت بالا"
                              : "پشت‌سرهم و بدون استراحت با حرکت بالا (سوپرست)"
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-all ${
                            it.linkPrev && tone
                              ? `${tone.chip} ring-1`
                              : "border border-dashed border-line text-muted hover:border-neon/50 hover:text-neon"
                          }`}
                        >
                          <LinkIcon className="h-3.5 w-3.5" />
                          {it.linkPrev
                            ? `سوپرست با حرکت بالا — جدا کن`
                            : "سوپرست با حرکت بالا"}
                        </button>
                      </div>
                    )}
                    <div
                      className={`relative rounded-2xl border p-4 ps-5 transition-colors ${tone ? tone.box : "border-line bg-panel/60"}`}
                    >
                      {tone && (
                        <span
                          aria-hidden
                          className={`absolute inset-y-3 start-1.5 w-1 rounded-full ${tone.bar}`}
                        />
                      )}
                      <div className="flex gap-4">
                        <ExerciseMedia
                          url={it.mediaUrl}
                          name={it.name}
                          zoom
                          muscle={it.muscle}
                          secondary={it.secondary}
                          howTo={it.howTo}
                        />
                        <div className="min-w-0 flex-1 space-y-3">
                          <div className="flex items-start gap-2">
                            <input
                              aria-label="نام حرکت"
                              className="input min-w-0 flex-1 font-bold"
                              maxLength={80}
                              value={it.name}
                              onChange={(e) =>
                                patchItem(i, { name: e.target.value })
                              }
                            />
                            <div className="flex shrink-0 gap-1">
                              <button
                                type="button"
                                className="btn-ghost btn-sm !px-2"
                                aria-label="بالا"
                                disabled={i === 0}
                                onClick={() => move(i, -1)}
                              >
                                <UpIcon />
                              </button>
                              <button
                                type="button"
                                className="btn-ghost btn-sm !px-2"
                                aria-label="پایین"
                                disabled={i === d.items.length - 1}
                                onClick={() => move(i, 1)}
                              >
                                <DownIcon />
                              </button>
                              <button
                                type="button"
                                className="btn-danger btn-sm !px-2"
                                aria-label="حذف حرکت"
                                onClick={() => remove(i)}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label="عضله‌ی هدف"
                              className="input !w-auto !py-1 text-xs"
                              value={it.muscle}
                              onChange={(e) =>
                                patchItem(i, { muscle: e.target.value })
                              }
                            >
                              <option value="">عضله‌ی هدف</option>
                              {it.muscle && !MUSCLES.includes(it.muscle) && (
                                <option value={it.muscle}>{it.muscle}</option>
                              )}
                              {MUSCLES.map((x) => (
                                <option key={x} value={x}>
                                  {x}
                                </option>
                              ))}
                            </select>
                            {inSS && (
                              <SupersetBadge
                                group={m.group}
                                letter={m.letter}
                                pos={m.pos}
                                size={m.size}
                              />
                            )}
                          </div>

                          <SetRowsEditor
                            item={it}
                            onChange={(pt) => patchItem(i, pt)}
                          />

                          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto]">
                            <div>
                              <label className="label">
                                {lastOfGroup && inSS
                                  ? "استراحت بعد از دور (ثانیه)"
                                  : "استراحت (ثانیه)"}
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={900}
                                step={15}
                                className="input"
                                disabled={!lastOfGroup}
                                placeholder={lastOfGroup ? "" : "بدون استراحت"}
                                value={lastOfGroup ? it.restSec : ""}
                                onChange={(e) =>
                                  patchItem(i, {
                                    restSec: Number(e.target.value),
                                  })
                                }
                              />
                            </div>
                            <label
                              className="flex items-center gap-2 pb-2 text-sm"
                              title="برای حرکت‌های تک‌دست و تک‌پا؛ همه‌ی ست‌ها برای سمت چپ و راست جدا انجام می‌شود"
                            >
                              <input
                                type="checkbox"
                                checked={!!it.perSide}
                                onChange={(e) =>
                                  patchItem(i, { perSide: e.target.checked })
                                }
                              />
                              هر طرف جدا (چپ و راست)
                            </label>
                          </div>

                          <input
                            aria-label="نکته برای ورزشکار"
                            className="input"
                            maxLength={300}
                            placeholder="نکته برای ورزشکار (اختیاری)"
                            value={it.note}
                            onChange={(e) =>
                              patchItem(i, { note: e.target.value })
                            }
                          />

                          <details className="text-sm">
                            <summary className="cursor-pointer text-xs text-muted hover:text-neon">
                              نحوه‌ی انجام حرکت
                            </summary>
                            <textarea
                              rows={3}
                              maxLength={1200}
                              className="input mt-2"
                              value={it.howTo}
                              onChange={(e) =>
                                patchItem(i, { howTo: e.target.value })
                              }
                              placeholder="توضیح نحوه‌ی انجام که ورزشکار کنار عکس می‌بیند"
                            />
                          </details>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {d.items.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <button className="btn-ghost" onClick={() => setPicker(true)}>
                  <PlusIcon />
                  افزودن حرکت
                </button>
                {d.items.length > 1 && (
                  <p className="text-xs text-muted">
                    برای ساختن {ssName(2)}، بین دو حرکت روی «سوپرست با حرکت
                    بالا» بزنید.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <Spot className="p-5">
        <label className="label" htmlFor="wk-notes">
          توصیه‌های کلی برنامه
        </label>
        <textarea
          id="wk-notes"
          rows={3}
          maxLength={1500}
          className="input"
          placeholder="گرم کردن، خواب، پیشرفت وزنه‌ها…"
          value={w.notes}
          onChange={(e) => edit((p) => ({ ...p, notes: e.target.value }))}
        />
      </Spot>

      {picker && (
        <ExercisePicker
          onClose={() => setPicker(false)}
          onAdd={(e) =>
            patchDay(day, (x) => ({
              ...x,
              rest: false,
              items: [...x.items, itemFromExercise(e)],
            }))
          }
        />
      )}
      {copying && (
        <CopyDayModal
          from={day}
          onCopy={copyTo}
          onClose={() => setCopying(false)}
        />
      )}
    </div>
  );
}
