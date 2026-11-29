"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { n } from "@/lib/format";
import { IntakeField, IntakeForm } from "@/lib/intake";
import { Card, Chip, CopyButton, Switch } from "@/components/groups/ui";

/** Questions the server insists on: identity and health. They stay on and required. */
const FIXED = new Set(["name", "phone", "injuries", "conditions", "medications", "allergies"]);
const MAX_FIELDS = 40;
const TYPES: { id: IntakeField["type"]; label: string }[] = [
  { id: "text", label: "متن کوتاه" },
  { id: "textarea", label: "متن بلند" },
  { id: "number", label: "عدد" },
  { id: "select", label: "انتخابی" },
];
const TYPE_FA = Object.fromEntries(TYPES.map((t) => [t.id, t.label])) as Record<IntakeField["type"], string>;

const cleanOptions = (o: string[] = []) => [...new Set(o.map((x) => x.trim()).filter(Boolean))];

export default function IntakeSettings() {
  const [form, setForm] = useState<IntakeForm | null>(null);
  const [baseline, setBaseline] = useState("");
  const [saved, setSaved] = useState<{ slug: string; enabled: boolean } | null>(null);
  const [origin, setOrigin] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
    api<IntakeForm>("/coach/intake-form")
      .then((f) => { setForm(f); setBaseline(JSON.stringify(f)); if (f.enabled) setSaved({ slug: f.slug, enabled: true }); })
      .catch((e: Error) => setError(e.message));
  }, []);

  const dirty = !!form && JSON.stringify(form) !== baseline;
  const linkOf = (slug: string) => `${origin}/join/${slug}`;
  const patch = (p: Partial<IntakeForm>) => setForm((f) => (f ? { ...f, ...p } : f));
  const patchField = (id: string, p: Partial<IntakeField>) => setForm((f) => (f ? { ...f, fields: f.fields.map((q) => (q.id === id ? { ...q, ...p } : q)) } : f));
  const move = (i: number, d: -1 | 1) =>
    setForm((f) => {
      if (!f) return f;
      const j = i + d;
      if (j < 0 || j >= f.fields.length) return f;
      const fields = [...f.fields];
      [fields[i], fields[j]] = [fields[j], fields[i]];
      return { ...f, fields };
    });
  const addField = (type: IntakeField["type"]) =>
    setForm((f) =>
      f ? { ...f, fields: [...f.fields, { id: `custom_${Date.now().toString(36)}`, label: "پرسش جدید", type, enabled: true, required: false, options: type === "select" ? ["گزینه‌ی اول", "گزینه‌ی دوم"] : [] }] } : f,
    );

  const slugOk = !!form && /^[a-z0-9][a-z0-9_-]{2,49}$/.test(form.slug);
  const live = !!saved?.enabled;
  const slugChanged = !!form && !!saved && form.slug !== saved.slug;
  const message = (slug: string) => `برای ثبت‌نام و دریافت برنامه، این فرم را پر کنید:\n${linkOf(slug)}`;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(""); setNotice("");
    const fields = form.fields.map((q) => ({ ...q, options: q.type === "select" ? cleanOptions(q.options) : [] }));
    const bad = fields.find((q) => q.type === "select" && q.options.length < 2);
    if (bad) return setError(`پرسش «${bad.label}» حداقل دو گزینه‌ی متفاوت لازم دارد`);
    setBusy(true);
    try {
      const f = await api<IntakeForm>("/coach/intake-form", { method: "PUT", body: { ...form, fields } });
      setForm(f); setBaseline(JSON.stringify(f)); setSaved(f.enabled ? { slug: f.slug, enabled: true } : null);
      setNotice(f.enabled ? "تنظیمات ذخیره شد و فرم منتشر است" : "تنظیمات ذخیره شد؛ فرم غیرفعال است");
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };

  const enabledCount = useMemo(() => form?.fields.filter((q) => q.enabled).length ?? 0, [form]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/coach/registrations" className="inline-flex min-h-[40px] items-center text-sm text-muted hover:text-fg">← بازگشت به درخواست‌ها</Link>
        <h1 className="h-page mt-1 text-3xl">فرم ثبت‌نام اختصاصی من</h1>
        <p className="mt-2 text-sm leading-7 text-muted">لینک این فرم را برای ورزشکارهای جدید بفرستید؛ درخواست‌ها در بخش «درخواست‌ها» برای بررسی شما جمع می‌شوند.</p>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-lime/30 bg-lime/10 p-3 text-sm font-bold text-lime">{notice}</p>}
      {!form && !error && <p role="status" className="text-sm text-muted">در حال دریافت تنظیمات…</p>}

      {form && (
        <>
          <section aria-label="لینک عمومی" className={`space-y-4 rounded-3xl border p-5 sm:p-6 ${live ? "border-neon/40 bg-neon/5" : "border-line bg-panel/60"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-black">لینک عمومی ثبت‌نام</h2>
              {live ? <Chip tone="green">● منتشر است</Chip> : <Chip>غیرفعال</Chip>}
            </div>
            {saved ? (
              <>
                <div>
                  <label className="label" htmlFor="public-join-link">لینک فعلی</label>
                  <input id="public-join-link" className="input text-sm" readOnly dir="ltr" value={linkOf(saved.slug)} onFocus={(e) => e.target.select()} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <CopyButton text={linkOf(saved.slug)} label="کپی لینک" className="btn-primary" />
                  <CopyButton text={message(saved.slug)} label="کپی با متن آماده" />
                  <Link className="btn-ghost" target="_blank" rel="noreferrer" href={`/join/${saved.slug}`}>دیدن فرم</Link>
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <button type="button" className="btn-ghost" onClick={() => navigator.share({ title: form.title, text: message(saved.slug).split("\n")[0], url: linkOf(saved.slug) }).catch(() => {})}>اشتراک‌گذاری…</button>
                  )}
                </div>
                {slugChanged && <p className="rounded-lg bg-amber/10 p-3 text-xs leading-6 text-amber">آدرس را تغییر داده‌اید. بعد از ذخیره، لینک بالا دیگر فرم جدید باز نمی‌کند و لینک تازه فعال می‌شود.</p>}
              </>
            ) : (
              <p className="text-sm leading-7 text-muted">فرم هنوز منتشر نشده است. گزینه‌ی «پذیرش درخواست جدید» را روشن کنید و ذخیره کنید تا لینک ساخته شود.</p>
            )}
          </section>

          <form onSubmit={save} className="space-y-5">
            <Card title="انتشار">
              <div className="space-y-5">
                <Switch checked={form.enabled} onChange={(v) => patch({ enabled: v })} label="پذیرش درخواست جدید فعال باشد" hint="با خاموش کردن، لینک دیگر درخواست جدید نمی‌پذیرد؛ درخواست‌های قبلی و لینک‌های پیگیری می‌مانند." />
                <div>
                  <label className="label" htmlFor="form-slug">آدرس اختصاصی</label>
                  <input
                    id="form-slug" required pattern="[a-z0-9][a-z0-9_-]{2,49}" minLength={3} maxLength={50} className="input" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                    value={form.slug} onChange={(e) => patch({ slug: e.target.value.toLowerCase() })}
                  />
                  <p className={`mt-2 text-xs leading-6 ${slugOk || !form.slug ? "text-muted" : "text-rose"}`} dir="ltr" style={{ textAlign: "left" }}>
                    {slugOk ? linkOf(form.slug) : "۳ تا ۵۰ حرف انگلیسی کوچک، عدد، خط تیره یا زیرخط"}
                  </p>
                </div>
              </div>
            </Card>

            <Card title="محتوای فرم">
              <div className="space-y-4">
                <div><label className="label" htmlFor="form-title">عنوان فرم</label><input id="form-title" required maxLength={100} className="input" value={form.title} onChange={(e) => patch({ title: e.target.value })} /></div>
                <div>
                  <label className="label" htmlFor="form-intro">متن معرفی</label>
                  <textarea id="form-intro" maxLength={1500} className="input" rows={4} value={form.intro} onChange={(e) => patch({ intro: e.target.value })} />
                  <p className="mt-1 text-end text-xs text-muted">{n(form.intro.length)} / {n(1500)}</p>
                </div>
              </div>
            </Card>

            <Card title="حریم خصوصی و نگهداری" hint="از روز ارسال اولیه محاسبه می‌شود و شامل درخواست ردشده یا در انتظار تکمیل هم هست. تغییر این مقدار فقط برای درخواست‌های بعدی است. اطلاعات تأییدشده با حذف پروفایل پاک می‌شود.">
              <div className="space-y-5">
                <div>
                  <label className="label" htmlFor="retention-days">نگهداری درخواست‌های نهایی‌نشده (روز)</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input id="retention-days" type="number" inputMode="numeric" min={30} max={90} required className="input !w-28" value={form.retentionDays} onChange={(e) => patch({ retentionDays: Number(e.target.value) })} />
                    {[30, 60, 90].map((d) => (
                      <button key={d} type="button" aria-pressed={form.retentionDays === d} onClick={() => patch({ retentionDays: d })} className={`min-h-[40px] rounded-full border px-4 text-sm font-bold ${form.retentionDays === d ? "border-neon/60 bg-neon/10 text-neon" : "border-line text-fg/70 hover:border-neon/30"}`}>{n(d)} روز</button>
                    ))}
                  </div>
                </div>
                <Switch checked={form.allowPhotos} onChange={(v) => patch({ allowPhotos: v })} label="ارسال اختیاری عکس مجاز باشد" hint="عکس فقط با رضایت جداگانه‌ی ورزشکار ارسال می‌شود." />
              </div>
            </Card>

            <Card
              title={`پرسش‌های فرم · ${n(enabledCount)} فعال`}
              hint="ترتیب، عنوان و اجباری‌بودن پرسش‌های اختیاری را تنظیم کنید یا پرسش اختصاصی اضافه کنید. هویت و پرسش‌های سلامت برای حفظ اطلاعات لازم، فعال و اجباری می‌مانند. درخواست‌های قبلی نسخه‌ی فرم زمان ارسال را حفظ می‌کنند."
            >
              <ol className="space-y-3">
                {form.fields.map((q, i) => {
                  const fixed = FIXED.has(q.id);
                  const custom = q.id.startsWith("custom_");
                  return (
                    <li key={q.id}>
                      <fieldset className={`space-y-4 rounded-2xl border p-4 ${q.enabled ? "border-line bg-bg/40" : "border-dashed border-line opacity-70"}`}>
                        <legend className="sr-only">پرسش {n(i + 1)}</legend>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-panel font-black">{n(i + 1)}</span>
                            <Chip>{TYPE_FA[q.type]}</Chip>
                            {fixed ? <Chip tone="amber">الزامی، قابل تغییر نیست</Chip> : !q.enabled ? <Chip>پنهان</Chip> : q.required ? <Chip tone="green">اجباری</Chip> : <Chip tone="blue">اختیاری</Chip>}
                          </div>
                          <div className="flex gap-1.5">
                            <button type="button" className="btn-ghost btn-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`بالا بردن پرسش ${n(i + 1)}`}>▲</button>
                            <button type="button" className="btn-ghost btn-sm" disabled={i === form.fields.length - 1} onClick={() => move(i, 1)} aria-label={`پایین بردن پرسش ${n(i + 1)}`}>▼</button>
                            {custom && <button type="button" className="btn-danger btn-sm" onClick={() => setForm({ ...form, fields: form.fields.filter((f) => f.id !== q.id) })}>حذف</button>}
                          </div>
                        </div>
                        <div>
                          <label className="label" htmlFor={`field-label-${q.id}`}>عنوان پرسش</label>
                          <input id={`field-label-${q.id}`} required maxLength={160} className="input" value={q.label} onChange={(e) => patchField(q.id, { label: e.target.value })} />
                        </div>
                        {!fixed && (
                          <div className="grid gap-1 sm:grid-cols-2 sm:gap-6">
                            <Switch checked={q.enabled} onChange={(v) => patchField(q.id, { enabled: v })} label="نمایش در فرم" />
                            <Switch checked={q.required} disabled={!q.enabled} onChange={(v) => patchField(q.id, { required: v })} label="پاسخ اجباری" />
                          </div>
                        )}
                        {custom && (
                          <div>
                            <p className="label">نوع پاسخ</p>
                            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="نوع پاسخ">
                              {TYPES.map((t) => (
                                <button
                                  key={t.id} type="button" role="radio" aria-checked={q.type === t.id}
                                  onClick={() => patchField(q.id, { type: t.id, options: t.id === "select" ? (q.options?.length ? q.options : ["گزینه‌ی اول", "گزینه‌ی دوم"]) : [] })}
                                  className={`min-h-[40px] rounded-full border px-4 text-sm font-bold ${q.type === t.id ? "border-neon/60 bg-neon/10 text-neon" : "border-line text-fg/70 hover:border-neon/30"}`}
                                >
                                  {t.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        {q.type === "select" && (
                          <div>
                            <label className="label" htmlFor={`options-${q.id}`}>گزینه‌ها (هر گزینه در یک خط، حداقل دو گزینه)</label>
                            <textarea id={`options-${q.id}`} className="input" rows={4} value={(q.options ?? []).join("\n")} onChange={(e) => patchField(q.id, { options: e.target.value.split("\n") })} />
                          </div>
                        )}
                      </fieldset>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4 space-y-2">
                <p className="text-sm font-bold">افزودن پرسش اختصاصی{form.fields.length >= MAX_FIELDS ? " (به سقف ۴۰ پرسش رسیده‌اید)" : ""}</p>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((t) => <button key={t.id} type="button" disabled={form.fields.length >= MAX_FIELDS} className="btn-ghost btn-sm" onClick={() => addField(t.id)}>+ {t.label}</button>)}
                </div>
              </div>
            </Card>

            <div className="sticky bottom-24 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel/95 p-4 xl:bottom-4">
              <span className={`text-sm ${dirty ? "font-bold text-amber" : "text-muted"}`}>{dirty ? "تغییرات ذخیره‌نشده دارید" : "همه‌ی تغییرات ذخیره شده است"}</span>
              <button className="btn-neon" disabled={busy || !dirty}>{busy ? "در حال ذخیره…" : "ذخیره‌ی تنظیمات فرم"}</button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
