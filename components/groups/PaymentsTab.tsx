"use client";
import { useState } from "react";
import { api, download } from "@/lib/api";
import { dateTimeFa, n, toman } from "@/lib/format";
import { Receipt } from "@/lib/groups";
import { Card, Chip, Empty, PromptModal, Stat, StatusChip } from "@/components/groups/ui";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";
import type { TabProps } from "@/components/groups/tabTypes";

export function PaymentsTab({ d, base, locked, busy, run }: TabProps) {
  const [reject, setReject] = useState<Receipt | null>(null);
  const active = d.members.filter((m) => m.status === "approved");
  const expected = active.reduce((a, m) => a + m.fee, 0);
  const received = active.reduce((a, m) => a + m.paid, 0);
  const due = active.reduce((a, m) => a + m.due, 0);
  const owing = [...active].sort((a, b) => b.due - a.due);
  const receipts = [...d.receipts].sort((a, b) => Number(b.status === "submitted") - Number(a.status === "submitted"));
  const pending = receipts.filter((r) => r.status === "submitted").length;
  const memberName = (id: string) => d.members.find((m) => m.id === id)?.name ?? "—";

  const members = useShowMore(owing, "owing");
  const rec = useShowMore(receipts, "receipts");
  const pays = useShowMore(d.payments, "payments");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="شهریه‌ی کل اعضای تأییدشده" value={toman(expected)} />
        <Stat label="دریافتی" value={toman(received)} tone="green" />
        <Stat label="مانده" value={toman(due)} tone={due > 0 ? "amber" : "green"} />
      </div>

      <Card title={`رسیدهای شهریه${pending ? ` · ${n(pending)} منتظر بررسی` : ""}`} hint="رسید را ببینید و تأیید کنید؛ پرداخت بعد از تأیید شما ثبت می‌شود.">
        {receipts.length === 0 && <Empty title="هنوز رسیدی نیامده" />}
        <ul className="space-y-3">
          {rec.visible.map((r) => (
            <li key={r.id} className={`rounded-2xl border p-4 ${r.status === "submitted" ? "border-amber/40 bg-amber/5" : "border-line bg-bg/40"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-black">{memberName(r.memberId)}</p>
                <StatusChip status={r.status} />
              </div>
              <p className="mt-1 text-sm">{toman(r.amount)}</p>
              {r.note && <p className="mt-1 text-xs leading-6 text-muted">{r.note}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost btn-sm" onClick={() => run(() => download(`${base}/receipts/${r.id}/image`, "receipt"))}>مشاهده‌ی رسید</button>
                {r.status === "submitted" && (
                  <fieldset disabled={locked || busy} className="contents">
                    <button type="button" className="btn-primary btn-sm" onClick={() => run(() => api(`${base}/receipts/${r.id}/decision`, { method: "POST", body: { approve: true } }))}>تأیید پرداخت</button>
                    <button type="button" className="btn-danger btn-sm" onClick={() => setReject(r)}>رد</button>
                  </fieldset>
                )}
              </div>
            </li>
          ))}
        </ul>
        <ShowMoreButton rest={rec.rest} onClick={rec.more} />
      </Card>

      <Card title="مانده‌ی اعضا">
        {owing.length === 0 && <Empty title="عضو تأییدشده‌ای نیست" />}
        <ul className="space-y-3">
          {members.visible.map((m) => {
            const pct = m.fee > 0 ? Math.min(100, Math.round((m.paid / m.fee) * 100)) : 100;
            return (
              <li key={m.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">{m.name}</span>
                  {m.due > 0 ? <Chip tone="amber">{toman(m.due)} مانده</Chip> : <Chip tone="green">تسویه‌شده ✓</Chip>}
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${m.due > 0 ? "bg-amber" : "bg-lime"}`} style={{ width: `${pct}%` }} /></div>
              </li>
            );
          })}
        </ul>
        <ShowMoreButton rest={members.rest} onClick={members.more} />
      </Card>

      <Card title="پرداخت‌های ثبت‌شده">
        {d.payments.length === 0 && <Empty title="هنوز پرداختی ثبت نشده" />}
        <ul className="divide-y divide-line">
          {pays.visible.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span className="font-bold">{p.studentName}</span>
              <span className="text-muted">{dateTimeFa(p.paidAt)}</span>
              <span className="font-black text-lime">{toman(p.amount)}</span>
            </li>
          ))}
        </ul>
        <ShowMoreButton rest={pays.rest} onClick={pays.more} />
      </Card>

      {reject && (
        <PromptModal
          title="رد رسید" label="دلیل رد (برای زبان‌آموز نمایش داده می‌شود)" submitLabel="رد رسید" onClose={() => setReject(null)}
          onSubmit={async (note) => { await run(() => api(`${base}/receipts/${reject.id}/decision`, { method: "POST", body: { approve: false, note } })); setReject(null); }}
        />
      )}
    </div>
  );
}
