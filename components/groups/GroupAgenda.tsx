"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useMe } from "@/components/Shell";
import { api } from "@/lib/api";
import { dateFa, toman } from "@/lib/format";
import { GroupSession, endTime, faNum, localTehran, statusFa } from "@/lib/groups";
import { Chip, StatusChip } from "@/components/groups/ui";
import { ShowMoreButton, useShowMore } from "@/components/ShowMore";

const timeRange = (s: GroupSession) => {
  const t = localTehran(s.startsAt).slice(11, 16);
  return `${faNum(t)} تا ${faNum(endTime(t, s.durationMin))}`;
};

/** Teacher: the sessions of the group classes in the next two weeks (or on one day of the schedule). */
export function GroupAgenda({ day }: { day?: string }) {
  const me = useMe();
  const [rows, setRows] = useState<GroupSession[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (me.role !== "teacher") return;
    const from = day ? new Date(`${day}T00:00:00+03:30`) : new Date();
    const to = new Date(from.getTime() + (day ? 1 : 14) * 86400000);
    api<GroupSession[]>(`/class-calendar?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`).then(setRows).catch((e: Error) => setError(e.message));
  }, [day]); // eslint-disable-line react-hooks/exhaustive-deps

  const p = useShowMore(rows, day ?? "agenda");
  if (me.role !== "teacher") return null;

  return (
    <section className="space-y-3 rounded-2xl border border-line bg-panel/60 p-4 sm:p-5">
      <h2 className="font-black">جلسه‌های کلاس عمومی{day ? "" : " · دو هفته‌ی آینده"}</h2>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <ul className="space-y-2">
        {p.visible.map((s) => (
          <li key={s.id}>
            <Link href={`/classes/${s.classId}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg/40 px-3 py-2.5 transition-colors hover:border-neon/40">
              <span className="min-w-0">
                <span className="block truncate font-bold">{s.title}</span>
                <span className="block text-xs text-muted">{dateFa(s.startsAt)} · {timeRange(s)}</span>
              </span>
              <StatusChip status={s.status} />
            </Link>
          </li>
        ))}
      </ul>
      {!rows.length && !error && <p className="text-sm text-muted">جلسه‌ای در این بازه نیست.</p>}
      <ShowMoreButton rest={p.rest} onClick={p.more} />
    </section>
  );
}

/** Student: my group classes, what is owed, and my sessions. */
export function StudentGroups() {
  const [rows, setRows] = useState<{ memberId: string; title: string; status: string; due: number; sessions: GroupSession[] }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api<typeof rows>("/group-portal").then(setRows).catch((e: Error) => setError(e.message)); }, []);
  if (!rows.length && !error) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-black">کلاس‌های عمومی من</h2>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      {rows.map((g) => (
        <article key={g.memberId} className="space-y-4 rounded-2xl border border-line bg-panel/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-black">{g.title}</h3>
            <StatusChip status={g.status} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {g.due > 0 ? <Chip tone="amber">مانده‌ی شهریه {toman(g.due)}</Chip> : <Chip tone="green">شهریه تسویه است ✓</Chip>}
            <Link className="btn-primary" href={`/group-member/${g.memberId}`}>پرداخت شهریه و پیگیری</Link>
          </div>
          <StudentSessions sessions={g.sessions} />
        </article>
      ))}
    </section>
  );
}

function StudentSessions({ sessions }: { sessions: GroupSession[] }) {
  const p = useShowMore(sessions, "student");
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {p.visible.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg/40 px-3 py-2 text-sm">
            <span className="font-bold">{dateFa(s.startsAt)}</span>
            <span className="text-xs text-muted">{timeRange(s)}</span>
            <span className="flex items-center gap-2">
              {s.attendance?.[0] && <Chip tone={s.attendance[0].status === "present" ? "green" : s.attendance[0].status === "absent" ? "rose" : "amber"}>{statusFa[s.attendance[0].status]}</Chip>}
              <StatusChip status={s.status} />
            </span>
          </li>
        ))}
      </ul>
      <ShowMoreButton rest={p.rest} onClick={p.more} />
    </div>
  );
}
