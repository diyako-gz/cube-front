"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { n, toman } from "@/lib/format";
import { Detail, slotLine, slotsOf } from "@/lib/groups";
import { useMe } from "@/components/Shell";
import { GroupForm } from "@/components/groups/GroupForm";
import { MembersTab, StudentOption } from "@/components/groups/MembersTab";
import { SessionsTab } from "@/components/groups/SessionsTab";
import { PaymentsTab } from "@/components/groups/PaymentsTab";
import { SharingTab } from "@/components/groups/SharingTab";
import { Chip, CopyButton, SeatMeter, Stat, StatusChip } from "@/components/groups/ui";
import { Modal } from "@/components/Modal";
import { Tabs } from "@/components/Tabs";

type TabId = "members" | "sessions" | "payments" | "sharing";

export default function ClassDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const me = useMe();
  const locked = !!me.plan && !me.plan.groups;
  const base = `/classes/${id}`;

  const [d, setD] = useState<Detail>();
  const [tab, setTab] = useState<TabId>("members");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const [notice, setNotice] = useState<{ note: string; link: string } | null>(null);
  const [students, setStudents] = useState<StudentOption[]>([]);

  const load = () => api<Detail>(base).then(setD).catch((e: Error) => setError(e.message));
  useEffect(() => {
    load();
    api<StudentOption[]>("/students/options").then(setStudents).catch(() => {});
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setError("");
    try { await fn(); await load(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  if (!d) return <p role="status" className="text-sm text-muted">{error || "در حال دریافت کلاس…"}</p>;
  const g = d.class;
  const pending = d.members.filter((m) => m.status === "pending").length;
  const publicLink = () => `${location.origin}/c/${g.publicSlug}`;
  const share = async (text: string, note = "کپی شد") => {
    setNotice({ note, link: text });
    try { await navigator.clipboard.writeText(text); } catch { /* shown in the banner */ }
  };
  const tabProps = { d, base, locked, busy, run, share, publicLink };

  return (
    <main className="space-y-5">
      <Link href="/classes" className="inline-flex min-h-[40px] items-center text-sm text-muted hover:text-fg">← همه‌ی کلاس‌ها</Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-black">{g.title}</h1>
            <p className="mt-1 text-sm text-muted">{[g.language, g.mode === "online" ? "آنلاین" : "حضوری"].filter(Boolean).join(" · ")}</p>
          </div>
          <StatusChip status={g.status} />
        </div>
        <div className="flex flex-wrap gap-2" aria-label="برنامه‌ی هفتگی">
          {slotsOf(g).map((s, i) => <Chip key={i} tone="blue">{slotLine(s)}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" disabled={locked} onClick={() => setEdit(true)}>ویرایش کلاس</button>
          <CopyButton text={publicLink} label="کپی لینک ثبت‌نام" />
          <button type="button" className="btn-ghost" onClick={load}>تازه‌سازی</button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-panel/60 p-4"><SeatMeter occupied={g.occupied} capacity={g.capacity} /></div>
        <Stat label="جلسه‌ها" value={`${n(g.held)} از ${n(g.sessionCount)}`} hint={`${n(d.summary.remainingSessions)} جلسه مانده`} />
        <Stat label="درآمد" value={toman(d.summary.revenue)} />
        <Stat label="میانگین حضور" value={`${n(Math.round(d.summary.attendanceRate))}٪`} />
      </div>

      {locked && <p className="rounded-xl border border-amber/30 bg-amber/10 p-3 text-sm leading-7 text-amber">اشتراک منقضی است؛ سوابق قابل مشاهده‌اند. برای تغییرات، اشتراک را تمدید کنید.</p>}
      {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      {notice && (
        <div role="status" className="space-y-2 rounded-xl border border-lime/30 bg-lime/10 p-3 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold text-lime">{notice.note}</p>
            <button type="button" className="text-xs text-muted" onClick={() => setNotice(null)}>بستن</button>
          </div>
          <input readOnly dir="ltr" className="input text-xs" value={notice.link} onFocus={(e) => e.target.select()} aria-label="لینک آماده‌ی کپی" />
        </div>
      )}

      <Tabs<TabId>
        value={tab} onChange={(t) => { setTab(t); load(); }}
        items={[
          { id: "members", label: pending ? `اعضا (${n(pending)} جدید)` : "اعضا" },
          { id: "sessions", label: "جلسه‌ها" },
          { id: "payments", label: "پرداخت‌ها" },
          { id: "sharing", label: "اشتراک‌گذاری" },
        ]}
      />

      {tab === "members" && <MembersTab {...tabProps} students={students} />}
      {tab === "sessions" && <SessionsTab {...tabProps} onEditClass={() => setEdit(true)} />}
      {tab === "payments" && <PaymentsTab {...tabProps} />}
      {tab === "sharing" && <SharingTab {...tabProps} />}

      {edit && (
        <Modal title="ویرایش کلاس" wide onClose={() => setEdit(false)}>
          <GroupForm initial={g} onSaved={() => { setEdit(false); load(); }} />
        </Modal>
      )}
    </main>
  );
}
