// Low-power ("کم‌مصرف") mode: no animated background and no blur behind boxes.
// The choice is saved in localStorage ("auto" | "lite" | "full") and applied as <html data-perf="lite">;
// the CSS for it is in app/lowpower.css.

export type PerfPref = "auto" | "lite" | "full";
export const PERF_KEY = "daftar_perf";

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/** Does this look like a weak phone (or a data/battery saver)? Laptops and desktops are never flagged by size. */
export function weakDevice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const nav = navigator as Nav;
    if (nav.connection?.saveData) return true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    if (!window.matchMedia("(pointer: coarse)").matches) return false; // only touch devices
    if (nav.deviceMemory && nav.deviceMemory <= 4) return true;
    if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) return true;
  } catch {
    /* unknown → not weak */
  }
  return false;
}

export function getPerfPref(): PerfPref {
  try {
    const v = localStorage.getItem(PERF_KEY);
    if (v === "lite" || v === "full") return v;
  } catch {
    /* ignore */
  }
  return "auto";
}

/** Put the mode on <html>. Returns true when low-power is on. */
export function applyPerf(pref: PerfPref = getPerfPref()): boolean {
  const lite = pref === "lite" || (pref === "auto" && weakDevice());
  const root = document.documentElement;
  if (lite) root.setAttribute("data-perf", "lite");
  else root.removeAttribute("data-perf");
  return lite;
}

export function setPerfPref(pref: PerfPref): boolean {
  try {
    if (pref === "auto") localStorage.removeItem(PERF_KEY);
    else localStorage.setItem(PERF_KEY, pref);
  } catch {
    /* private mode: still applies for this visit */
  }
  return applyPerf(pref);
}

/**
 * Runs in <head> before the first paint, so a weak phone never flashes the heavy look.
 * Keep it in sync with weakDevice() / applyPerf() above.
 */
export const PERF_INIT_SCRIPT =
  "(function(){try{var p=localStorage.getItem('" + PERF_KEY + "');var n=navigator,m=function(q){return matchMedia(q).matches};" +
  "var weak=!!(n.connection&&n.connection.saveData)||m('(prefers-reduced-motion: reduce)')||" +
  "(m('(pointer: coarse)')&&!!((n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)));" +
  "if(p==='lite'||(p!=='full'&&weak))document.documentElement.setAttribute('data-perf','lite')}catch(e){}})()";
