"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { dateFa, n } from "@/lib/format";
import { useMe } from "@/components/Shell";
import { Spot } from "@/components/Spot";
import type { AdminUser } from "@/lib/types";

const TIER = { free: "رایگان", trial: "آزمایشی", pro: "اشتراک" } as const;
const ROLE = { teacher: "معلم", coach: "مربی" } as const;
const QUICK = [30, 60, 90];

/** Admin (ADMIN_USERNAMES): who uses CUBE, and activating subscriptions by hand. */
export default function AdminPage() {
  const me = useMe();
  const [rows, setRows] = useState<AdminUser[] | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [custom, setCustom] = useState<Record<string, string>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback((query: string) => {
    api<AdminUser[]>(`/admin/users?q=${encodeURIComponent(query)}`)
      .then((r) => { setRows(r); setErr(""); })
      .catch((e: Error) => setErr(e.message));
  }, []);

  useEffect(() => {
    if (!me.isAdmin) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => load(q.trim()), q ? 300 : 0);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [q, load, me.isAdmin]);

  if (!me.isAdmin) return <p className="text-muted">به این بخش دسترسی ندارید.</p>;

  const act = async (u: AdminUser, body: { days?: number; revoke?: boolean }) => {
    if (body.revoke && !confirm(`اشتراک و دوره‌ی آزمایشی «${u.name}» همین الان تمام شود؟`)) return;
    setBusy(u.id); setErr("");
    try {
      const r = await api<AdminUser>(`/admin/users/${u.id}/plan`, { method: "POST", body });
      setRows((p) => (p ?? []).map((x) => (x.id === r.id ? r : x)));
    } catch (e) { setErr(e instanceof Error ? e.message : "خطا"); }
    finally { setBusy(""); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">اشتراک‌ها</h1>
          <p className="mt-1 text-sm text-muted">{rows ? `${n(rows.length)} حساب مربی و معلم` : "در حال بارگذاری…"}</p>
        </div>
        <Link href="/settings" className="btn-ghost">تنظیمات</Link>
      </div>

      <input className="input" placeholder="جستجوی نام یا نام کاربری" value={q} onChange={(e) => setQ(e.target.value)} />
      {err && <p role="alert" className="text-sm text-rose">{err}</p>}

      <ul className="grid gap-3">
        {(rows ?? []).map((u) => {
          const days = Number(custom[u.id]);
          return (
            <li key={u.id}>
              <Spot className="space-y-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-black">{u.name}</p>
                    <p className="truncate text-xs text-muted" dir="ltr">@{u.username}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-panel/60 px-2.5 py-1 ring-1 ring-line">{ROLE[u.role as keyof typeof ROLE] ?? u.role}</span>
                    <span className={`rounded-full px-2.5 py-1 font-bold ring-1 ${u.plan.tier === "free" ? "bg-panel/60 text-fg/70 ring-line" : "bg-lime/15 text-lime ring-lime/30"}`}>
                      {TIER[u.plan.tier]}
                      {u.plan.endsAt ? ` تا ${dateFa(u.plan.endsAt)} (${n(u.plan.daysLeft)} روز)` : ""}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted">
                  {n(u.students)} شاگرد · ثبت‌نام {dateFa(u.createdAt)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK.map((d) => (
                    <button key={d} disabled={busy === u.id} onClick={() => act(u, { days: d })} className="btn-ghost btn-sm">
                      +{n(d)} روز
                    </button>
                  ))}
                  <input
                    type="number" min={1} max={3650} inputMode="numeric" placeholder="روز"
                    className="input !w-24 !py-1.5 text-center"
                    value={custom[u.id] ?? ""} onChange={(e) => setCustom((p) => ({ ...p, [u.id]: e.target.value }))}
                  />
                  <button disabled={busy === u.id || !(days >= 1)} onClick={() => act(u, { days })} className="btn-primary btn-sm">افزودن</button>
                  {u.plan.tier !== "free" && (
                    <button disabled={busy === u.id} onClick={() => act(u, { revoke: true })} className="btn-danger btn-sm">لغو</button>
                  )}
                </div>
              </Spot>
            </li>
          );
        })}
      </ul>
      {rows && rows.length === 0 && <p className="py-8 text-center text-sm text-muted">حسابی پیدا نشد.</p>}
    </div>
  );
}
