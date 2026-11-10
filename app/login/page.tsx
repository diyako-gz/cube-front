"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, tokenStore } from "@/lib/api";
import { Beads } from "@/components/Beads";
import { Spot } from "@/components/Spot";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs } from "@/components/Tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { applyBrand, storedBrand } from "@/lib/brand";
import { homeFor } from "@/lib/home";
import type { AuthConfig, Me } from "@/lib/types";

type Mode = "login" | "register" | "forgot" | "reset";
type StaffRole = "teacher" | "coach";

// ---------- rotating feature showcase (desktop) ----------
const DURATION = 4800;
const WEEK_DEMO: [string, number][] = [
  ["ش", 2],
  ["ی", 0],
  ["د", 1],
  ["س", 2],
  ["چ", 0],
  ["پ", 1],
  ["ج", 0],
];

const FEATURES: { title: string; text: string; visual: React.ReactNode }[] = [
  {
    title: "یادآوری در تلگرام",
    text: "جلسه و شهریه خودکار به معلم و زبان‌آموز یادآوری می‌شود؛ بدون اینکه کسی سایت را باز کند.",
    visual: (
      <div className="space-y-2">
        <div className="w-fit max-w-[90%] rounded-2xl rounded-ss-md bg-neon/15 px-4 py-2.5 text-sm">
          🔔 یادآوری: جلسه‌ی فردا ساعت ۱۸:۰۰
        </div>
        <div className="w-fit max-w-[90%] rounded-2xl rounded-ss-md border border-line bg-panel/60 px-4 py-2.5 text-sm text-fg/80">
          شهریه‌ی شما ۳ روز دیگر سررسید می‌شود.
        </div>
      </div>
    ),
  },
  {
    title: "جلسه‌ها خودکار کم می‌شوند",
    text: "با هر «برگزار شد»، یک مهره روشن می‌شود و یک جلسه از بسته کم می‌شود. حساب‌وکتاب دستی لازم نیست.",
    visual: (
      <div className="flex flex-col items-start gap-3">
        <Beads total={8} left={3} size="lg" />
        <span className="text-sm text-muted">۳ جلسه مانده از ۸ جلسه</span>
      </div>
    ),
  },
  {
    title: "پرداخت و رسید",
    text: "وضعیت شهریه هر زبان‌آموز مشخص است و برای هر پرداخت یک رسید قابل چاپ و ذخیره به‌صورت PDF ساخته می‌شود.",
    visual: (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">رسید پرداخت شهریه</span>
          <StatusBadge status="paid" />
        </div>
        <p className="text-2xl font-black">۱۲٬۰۰۰٬۰۰۰ ریال</p>
      </div>
    ),
  },
  {
    title: "کلاس‌ها در تقویم گوشی",
    text: "یک لینک خصوصی بگیرید تا کلاس‌ها در گوگل‌کلندر یا تقویم گوشی هم دیده شوند و خودشان به‌روز شوند.",
    visual: (
      <div className="grid grid-cols-7 gap-1.5">
        {WEEK_DEMO.map(([d, n], i) => (
          <div
            key={i}
            className={`flex flex-col items-center gap-1.5 rounded-xl border py-2.5 ${i === 3 ? "border-neon/60 bg-neon/10" : "border-line bg-panel/50"}`}
          >
            <span className="text-xs text-muted">{d}</span>
            <span className="flex h-1.5 gap-0.5">
              {Array.from({ length: n }, (_, k) => (
                <span key={k} className="h-1.5 w-1.5 rounded-full bg-violet" />
              ))}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "یادداشت و تکلیف",
    text: "بعد از هر کلاس، درس، تکلیف و نقاط ضعف را بنویسید؛ زبان‌آموز همه را در پروفایل خودش می‌بیند.",
    visual: (
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="label">تکلیف</dt>
          <dd>تمرین صفحه‌ی ۴۲ و ۱۰ لغت جدید</dd>
        </div>
        <div>
          <dt className="label">نکته</dt>
          <dd>تلفظ حرف th را بیشتر تمرین کن</dd>
        </div>
      </dl>
    ),
  },
];

const COACH_FEATURES: { title: string; text: string; visual: React.ReactNode }[] = [
  {
    title: "برنامه‌ی تمرینی هر ورزشکار",
    text: "برای هر روز هفته حرکت‌ها را با ست، تکرار و استراحت بنویسید؛ هر حرکت یک عکس یا گیف و عضله‌ی هدف دارد.",
    visual: (
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between rounded-xl border border-line bg-panel/60 px-3 py-2.5">
          <span className="font-bold">پرس سینه با هالتر</span>
          <span className="rounded-full bg-neon/10 px-2 py-0.5 text-xs text-neon">سینه</span>
        </div>
        <p className="text-xs text-muted">۴ ست × ۱۰ تکرار، استراحت ۹۰ ثانیه</p>
      </div>
    ),
  },
  {
    title: "سوپرست با یک علامت",
    text: "حرکت‌هایی که پشت سر هم و بدون استراحت انجام می‌شوند با یک نوار رنگی و برچسب A۱ و A۲ مشخص می‌شوند.",
    visual: (
      <div className="space-y-1.5 text-sm">
        {["جلو بازو دمبل", "پشت بازو سیم‌کش"].map((x, i) => (
          <div key={x} className="flex items-center gap-3 rounded-xl border border-pink/40 bg-pink/[0.06] px-3 py-2.5">
            <span className="rounded-md bg-pink/15 px-1.5 py-0.5 text-xs font-black text-pink" dir="ltr">A{i + 1}</span>
            <span className="font-medium">{x}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "برنامه‌ی غذایی",
    text: "کالری و درشت‌مغذی‌های روزانه را تعیین کنید و وعده‌های هر روز را بنویسید.",
    visual: (
      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        {[["۲۴۰۰", "کالری"], ["۱۸۰", "پروتئین"], ["۲۶۰", "کربوهیدرات"]].map(([v, k]) => (
          <div key={k} className="rounded-xl border border-line bg-panel/60 py-3">
            <dd className="text-lg font-black">{v}</dd>
            <dt className="text-xs text-muted">{k}</dt>
          </div>
        ))}
      </dl>
    ),
  },
  {
    title: "شهریه و جلسه‌ها",
    text: "وضعیت شهریه هر ورزشکار، کارت‌به‌کارت، رسید و جلسه‌های باقی‌مانده بسته؛ همه در یک‌جا.",
    visual: (
      <div className="flex flex-col items-start gap-3">
        <Beads total={12} left={5} size="lg" />
        <StatusBadge status="paid" />
      </div>
    ),
  },
];

function FeatureShowcase({ role = "teacher" }: { role?: StaffRole }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [epoch, setEpoch] = useState(0); // restarts the progress bar after a pause
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (paused || still) return;
    const t = setTimeout(
      () => setI((x) => (x + 1) % (role === "coach" ? COACH_FEATURES : FEATURES).length),
      DURATION,
    );
    return () => clearTimeout(t);
  }, [i, paused, still, epoch, role]);
  useEffect(() => setI(0), [role]);

  const list = role === "coach" ? COACH_FEATURES : FEATURES;
  const f = list[i % list.length];
  return (
    <div
      className="mt-10 hidden max-w-md lg:block"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setEpoch((e) => e + 1);
      }}
    >
      <Spot className="p-6">
        <p className="text-xs text-muted">چه امکاناتی دارد؟</p>
        <div
          key={i}
          className="animate-rise mt-4 min-h-[13.5rem]"
          aria-live="polite"
        >
          <div className="rounded-2xl border border-line bg-panel/50 p-4">
            {f.visual}
          </div>
          <h3 className="mt-5 text-lg font-black">{f.title}</h3>
          <p className="mt-1.5 text-sm leading-7 text-fg/70">{f.text}</p>
        </div>

        <div className="mt-5 flex gap-2" role="tablist" aria-label="ویژگی‌ها">
          {list.map((x, k) => (
            <button
              key={x.title}
              role="tab"
              aria-selected={k === i}
              aria-label={x.title}
              onClick={() => {
                setI(k);
                setEpoch((e) => e + 1);
              }}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-fg/10 transition-colors hover:bg-fg/20"
            >
              {k === i && (
                <span
                  key={`${i}-${epoch}`}
                  className={`block h-full rounded-full bg-gradient-to-l from-neon to-violet ${paused || still ? "" : "growx"}`}
                  style={
                    paused || still
                      ? undefined
                      : {
                          animationDuration: `${DURATION}ms`,
                          animationTimingFunction: "linear",
                        }
                  }
                />
              )}
              {k < i && <span className="block h-full rounded-full bg-fg/30" />}
            </button>
          ))}
        </div>
      </Spot>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [role, setRole] = useState<StaffRole>("teacher"); // asked when creating an account
  const [cfg, setCfg] = useState<AuthConfig>({
    registration: "closed",
    passwordReset: false,
  });
  const [f, setF] = useState({
    name: "",
    username: "",
    password: "",
    inviteCode: "",
    code: "",
  });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<AuthConfig>("/auth/config")
      .then(setCfg)
      .catch(() => {});
  }, []);

  // creating a coach account previews the sport look; otherwise keep whatever this device used last
  useEffect(() => {
  if (mode === "login" || mode === "register") {
    applyBrand(role === "coach" ? "sport" : null);
  } else {
    applyBrand(storedBrand());
  }
}, [mode, role]);

  const go = (m: Mode) => {
    setMode(m);
    setErr("");
    setInfo("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfo("");
    setBusy(true);
    try {
      if (mode === "forgot") {
        const r = await api<{ message: string }>("/auth/forgot", {
          method: "POST",
          body: { username: f.username },
        });
        setInfo(r.message);
        setMode("reset");
        return;
      }
      if (mode === "reset") {
        await api("/auth/reset", {
          method: "POST",
          body: { username: f.username, code: f.code, password: f.password },
        });
        setMode("login");
        setF({ ...f, password: "", code: "" });
        setInfo("رمز عبور عوض شد. حالا وارد شوید.");
        return;
      }
      const r = await api<{ token: string; user: Me }>(
        mode === "login" ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body:
            mode === "login"
              ? { username: f.username, password: f.password }
              : {
                  role,
                  name: f.name,
                  username: f.username,
                  password: f.password,
                  inviteCode: f.inviteCode,
                },
        },
      );
      tokenStore.set(r.token);
      router.replace(homeFor(r.user)); // the stored role of the account decides the dashboard
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "خطا");
    } finally {
      setBusy(false);
    }
  };

  const canRegister = cfg.registration !== "closed";
  const tabs = canRegister
    ? [
        { id: "login" as const, label: "ورود" },
        { id: "register" as const, label: "ساخت حساب" },
      ]
    : null;
  const title =
    mode === "forgot"
      ? "بازیابی رمز عبور"
      : mode === "reset"
        ? "رمز جدید"
        : null;
  const submitLabel = {
    login: "ورود به دفتر",
    register: "ساخت حساب",
    forgot: "ارسال کد",
    reset: "تغییر رمز عبور",
  }[mode];

  return (
    <div className="flex min-h-[100dvh] flex-col cube-pattern">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <img
            src="/icons/cube-mark.svg"
            alt="CUBE"
            width={36}
            height={36}
            className="h-9 w-9"
          />
          <span className="text-lg font-black tracking-tight">CUBE</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <section className="animate-rise">
            {/* <h1 className="h-page text-4xl leading-[1.3] sm:text-5xl lg:text-6xl">
              {mode === "register" && role === "coach" ? (
                <>
                  ورزشکارانتان،
                  <br />
                  منظم و در مسیر.
                </>
              ) : (
                <>
                  کلاس‌هایتان،
                  <br />
                  مرتب و روشن.
                </>
              )}
            </h1>
            <p className="mt-5 max-w-md leading-9 text-fg/70">
              {mode === "register" && role === "coach"
                ? "برنامه‌ی تمرین و تغذیه، جلسه‌ها و شهریه‌ی هر ورزشکار در یک‌جا. هر حرکت با عکس و عضله‌ی هدف، و سوپرست‌ها با یک نشانه."
                : "شهریه، جلسه‌ها و درآمد ماهانه در یک دفتر. هر جلسه که برگزار می‌شود، یک مهره روشن می‌شود و یادآوری‌ها خودکار می‌روند."}
            </p>
            <FeatureShowcase role={mode === "register" ? role : "teacher"} /> */}
            <h1 className="h-page text-4xl leading-[1.3] sm:text-5xl lg:text-6xl">
  {role === "coach" ? (
    <>
      ورزشکارانتان،
      <br />
      منظم و در مسیر.
    </>
  ) : (
    <>
      کلاس‌هایتان،
      <br />
      مرتب و روشن.
    </>
  )}
</h1>

<p className="mt-5 max-w-md leading-9 text-fg/70">
  {role === "coach"
    ? "برنامه‌ی تمرین و تغذیه، جلسه‌ها و شهریه‌ی هر ورزشکار در یک‌جا. همه‌چیز برای مدیریت حرفه‌ای تمرین‌ها."
    : "شهریه، جلسه‌ها و درآمد ماهانه در یک دفتر. هر جلسه، پرداخت‌ها و یادآوری‌ها را منظم مدیریت کنید."}
</p>

<FeatureShowcase role={role} />
          </section>

          <section className="animate-rise" style={{ animationDelay: ".12s" }}>
            <div className="login-shell mx-auto w-full max-w-md">
              <form
                onSubmit={submit}
                className="space-y-5 rounded-[22px] bg-panel/90 p-6 backdrop-blur-xl sm:p-8"
              >
                {(mode === "login" || mode === "register") && tabs ? (
                  <Tabs<"login" | "register">
                    value={mode}
                    onChange={go}
                    items={tabs}
                  />
                ) : (
                  <h2 className="text-xl font-black">{title ?? "ورود"}</h2>
                )}

                {(mode === "login" || mode === "register") && (
                    <fieldset className="animate-fade">
                    <legend className="label">کاربر کدام کیوب هستید؟ </legend>
                    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="نقش">
                      {(
                        [
                          { id: "teacher", title: "CUBE CLASS", hint: "کلاس، زبان‌آموز و شهریه" },
                          { id: "coach", title: "CUBE SPORT", hint: "برنامه‌ی تمرین و تغذیه" },
                        ] as { id: StaffRole; title: string; hint: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          role="radio"
                          aria-checked={role === r.id}
                          onClick={() => setRole(r.id)}
                          className={`rounded-xl border px-3 py-3 text-start transition-all duration-300 ${
                            role === r.id
                              ? "border-neon/60 bg-neon/10 shadow-[0_0_20px_-4px_rgb(var(--neon)/.55)]"
                              : "border-line bg-panel/50 hover:border-neon/30"
                          }`}
                        >
                          <span className={`block text-sm font-black ${role === r.id ? "text-neon" : ""}`}>{r.title}</span>
                          <span className="mt-0.5 block text-xs leading-5 text-muted">{r.hint}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {mode === "register" && (
                  <div className="animate-fade">
                    <label className="label" htmlFor="name">
                      نام شما
                    </label>
                    <input
                      id="name"
                      required
                      autoComplete="name"
                      className="input"
                      value={f.name}
                      onChange={(e) => setF({ ...f, name: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <label className="label" htmlFor="username">
                    نام کاربری
                  </label>
                  <input
                    id="username"
                    required
                    dir="ltr"
                    autoComplete="username"
                    className="input"
                    value={f.username}
                    onChange={(e) => setF({ ...f, username: e.target.value })}
                  />
                </div>

                {mode === "register" && cfg.registration === "invite" && (
                  <div className="animate-fade">
                    <label className="label" htmlFor="invite">
                      کد دعوت
                    </label>
                    <input
                      id="invite"
                      required
                      dir="ltr"
                      className="input"
                      value={f.inviteCode}
                      onChange={(e) =>
                        setF({ ...f, inviteCode: e.target.value })
                      }
                    />
                  </div>
                )}
                {mode === "reset" && (
                  <div className="animate-fade">
                    <label className="label" htmlFor="code">
                      کد ارسال‌شده در تلگرام
                    </label>
                    <input
                      id="code"
                      required
                      inputMode="numeric"
                      dir="ltr"
                      autoComplete="one-time-code"
                      className="input tracking-[0.3em]"
                      value={f.code}
                      onChange={(e) => setF({ ...f, code: e.target.value })}
                    />
                  </div>
                )}

                {mode !== "forgot" && (
                  <div>
                    <label className="label" htmlFor="password">
                      {mode === "reset" ? "رمز عبور جدید" : "رمز عبور"}
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        required
                        minLength={6}
                        dir="ltr"
                        type={show ? "text" : "password"}
                        autoComplete={
                          mode === "login" ? "current-password" : "new-password"
                        }
                        className="input pr-16"
                        value={f.password}
                        onChange={(e) =>
                          setF({ ...f, password: e.target.value })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:text-neon"
                      >
                        {show ? "پنهان" : "نمایش"}
                      </button>
                    </div>
                  </div>
                )}

                {info && (
                  <p
                    role="status"
                    className="animate-fade rounded-lg border border-lime/30 bg-lime/10 px-3 py-2 text-sm text-lime"
                  >
                    {info}
                  </p>
                )}
                {err && (
                  <p
                    role="alert"
                    className="animate-fade rounded-lg border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose"
                  >
                    {err}
                  </p>
                )}

                <button disabled={busy} className="btn-primary w-full py-3">
                  {busy && (
                    <span className="h-2 w-2 animate-pulseGlow rounded-full bg-onaccent" />
                  )}
                  {busy ? "لطفاً صبر کنید…" : submitLabel}
                </button>

                {mode === "login" && (
                  <div className="space-y-2 text-center text-xs leading-6 text-muted">
                    {cfg.passwordReset ? (
                      <div className="space-y-2 text-center text-xs leading-6 text-muted">
                        <button
                          type="button"
                          onClick={() => go("forgot")}
                          className="text-neon transition-colors hover:underline"
                        >
                          رمز عبور را فراموش کرده‌اید؟
                        </button>
                      </div>
                    ) : (
                      <p>بازیابی خودکار رمز فعال نیست؛ برای بازیابی با معلم، مربی یا مدیر سامانه تماس بگیرید.</p>
                    )}
                    <p>
                      زبان‌آموزان و ورزشکاران با نام کاربری و رمزی که معلم یا
                      مربی‌شان برایشان ساخته وارد می‌شوند. نقش حساب شما تعیین
                      می‌کند کدام داشبورد باز شود.
                    </p>
                  </div>
                )}
                {(mode === "forgot" || mode === "reset") && (
                  <div className="space-y-2 text-center text-xs leading-6 text-muted">
                    {mode === "forgot" && (
                      <p>
                        کد از طریق ربات تلگرامی که به حسابتان وصل کرده‌اید
                        فرستاده می‌شود.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => go("login")}
                      className="text-neon hover:underline"
                    >
                      بازگشت به ورود
                    </button>
                  </div>
                )}
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
