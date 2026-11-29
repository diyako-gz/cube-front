"use client";
import { api } from "@/lib/api";
import { n, toman } from "@/lib/format";
import { Card, CopyButton, Switch } from "@/components/groups/ui";
import { slotLine, slotsOf } from "@/lib/groups";
import type { TabProps } from "@/components/groups/tabTypes";

export function SharingTab({ d, base, locked, busy, run, publicLink }: TabProps) {
  const g = d.class;
  const link = publicLink();
  const seatsLeft = Math.max(0, g.capacity - g.occupied);
  const schedule = slotsOf(g).map(slotLine).join("\n");
  const full = [
    `📚 ثبت‌نام کلاس ${g.title}`,
    g.language && `🗣 ${g.language}`,
    g.description && `\n${g.description}`,
    `\n🗓 برنامه‌ی هفتگی:\n${schedule}`,
    `💰 شهریه: ${toman(g.fee)} برای کل دوره`,
    `👥 ظرفیت باقی‌مانده: ${n(seatsLeft)} نفر`,
    `\n👇 ثبت‌نام:\n${link}`,
  ].filter(Boolean).join("\n");
  const short = `ثبت‌نام کلاس ${g.title} · ${n(seatsLeft)} صندلی خالی\n${link}`;
  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  const open = g.registrationOpen && g.status === "open";

  return (
    <div className="space-y-5">
      <Card title="لینک عمومی ثبت‌نام" hint="این لینک فقط مشخصات کلاس را نشان می‌دهد؛ زبان‌آموز نام و موبایلش را می‌فرستد و شما تأیید می‌کنید.">
        <div className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${open ? "bg-lime/15 text-lime" : "bg-panel/70 text-fg/65"}`}>
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${open ? "bg-lime" : "bg-fg/40"}`} />
          {open ? "ثبت‌نام باز است" : g.registrationOpen ? "کلاس باز نیست؛ وضعیت را «باز» کنید" : "ثبت‌نام بسته است"}
        </div>
        <label className="label" htmlFor="class-link">لینک</label>
        <input id="class-link" readOnly dir="ltr" className="input text-sm" value={link} onFocus={(e) => e.target.select()} />
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={link} label="کپی لینک" className="btn-primary" />
          <a className="btn-ghost" href={link} target="_blank" rel="noopener noreferrer">دیدن صفحه‌ی عمومی</a>
          {canShare && <button type="button" className="btn-ghost" onClick={() => navigator.share({ title: g.title, text: short, url: link }).catch(() => {})}>اشتراک‌گذاری…</button>}
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <Switch
            checked={g.registrationOpen} disabled={locked || busy} label="ثبت‌نام عمومی فعال باشد"
            hint="با پر شدن ظرفیت، ثبت‌نام خودکار بسته می‌شود و فقط شما می‌توانید از لیست انتظار عضو بیاورید."
            onChange={(c) => run(() => api(base, { method: "PUT", body: { ...g, registrationOpen: c } }))}
          />
        </div>
      </Card>

      <Card title="متن آماده برای ارسال" hint="برای تلگرام، بله یا اینستاگرام کپی کنید.">
        <div className="space-y-4">
          <div>
            <p className="label">متن کوتاه</p>
            <pre className="whitespace-pre-wrap rounded-xl bg-bg/50 p-3 text-sm leading-7" dir="rtl">{short}</pre>
            <div className="mt-2"><CopyButton text={short} label="کپی متن کوتاه" /></div>
          </div>
          <div>
            <p className="label">متن کامل با برنامه و شهریه</p>
            <pre className="whitespace-pre-wrap rounded-xl bg-bg/50 p-3 text-sm leading-7" dir="rtl">{full}</pre>
            <div className="mt-2"><CopyButton text={full} label="کپی متن کامل" /></div>
          </div>
        </div>
      </Card>

      <Card title="حذف کلاس" hint="فقط کلاسی که هیچ عضوی ندارد حذف می‌شود. کلاسی که عضو دارد را بایگانی کنید.">
        <button
          type="button" className="btn-danger" disabled={locked || busy}
          onClick={() => { if (confirm("کلاس بدون عضو حذف شود؟")) run(async () => { await api(base, { method: "DELETE" }); location.href = "/classes"; }); }}
        >
          حذف کلاس بدون عضو
        </button>
      </Card>
    </div>
  );
}
