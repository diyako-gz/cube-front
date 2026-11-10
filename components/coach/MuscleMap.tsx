"use client";
import { useEffect, useRef, useState } from "react";
import { slugsOf, viewsFor } from "@/lib/muscles";
import { BODY } from "./bodyData";

/**
 * The body (front/back) is defined once per page in a hidden <svg>; every map only references it,
 * so a page with hundreds of exercises stays light.
 */
function ensureDefs() {
  if (typeof document === "undefined" || document.getElementById("mm-defs")) return;
  let inner = "";
  for (const side of ["front", "back"] as const) {
    for (const [slug, paths] of Object.entries(BODY[side])) {
      inner += `<g id="mm-${side}-${slug}">${(paths as readonly string[]).map((d) => `<path d="${d}"/>`).join("")}</g>`;
    }
    inner += `<path id="mm-${side}-border" vector-effect="non-scaling-stroke" d="${side === "front" ? BODY.borderFront : BODY.borderBack}"/>`;
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.id = "mm-defs";
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = `<defs>${inner}</defs>`;
  document.body.appendChild(svg);
}

const BASE = "rgb(var(--fg) / .12)";
const MINOR = "rgb(var(--fg) / .07)"; // head, hands, feet …
const PRIMARY = "rgb(var(--neon))";
const SECONDARY = "rgb(var(--neon) / .38)";
const MAJOR = new Set(["chest", "abs", "obliques", "biceps", "triceps", "neck", "trapezius", "deltoids", "adductors", "quadriceps", "tibialis", "calves", "forearm", "upper-back", "lower-back", "gluteal", "hamstring"]);

/**
 * Body diagram with the target muscles lit up (green) and the helping muscles softer.
 * `primary` / `secondary` take the app's Persian muscle names, e.g. "سینه" or "شانه، پشت بازو".
 * The size comes from the height of the box you put it in (`className`, e.g. "h-24").
 */
export function MuscleMap({
  primary, secondary, view = "auto", className = "h-40", legend = false, label, fill = false,
}: {
  primary?: string | string[]; secondary?: string | string[]; view?: "auto" | "both" | "front" | "back";
  className?: string; legend?: boolean; label?: string;
  fill?: boolean; // take the whole height of a parent that has a definite size (otherwise use className like "h-24")
}) {
  useEffect(ensureDefs, []);

  // A library page can hold hundreds of maps: draw one only when it is (nearly) on screen.
  const box = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (seen || !el) return;
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  const main = slugsOf(primary);
  const help = slugsOf(secondary).filter((s) => !main.includes(s));
  const sides: ("front" | "back")[] = view === "both" ? ["front", "back"] : view === "front" ? ["front"] : view === "back" ? ["back"] : viewsFor(main);
  const name = [Array.isArray(primary) ? primary.join("، ") : primary, secondary && `کمکی: ${Array.isArray(secondary) ? secondary.join("، ") : secondary}`].filter(Boolean).join(" — ");

  return (
    <figure ref={box} className={`m-0 flex-col items-center gap-2 ${fill ? "flex h-full w-full" : "inline-flex"}`} aria-label={label ?? (name ? `عضله‌ها: ${name}` : "نقشه‌ی عضله")} role="img">
      <div className={`flex items-center justify-center gap-2 ${fill ? "h-full min-h-0 w-full" : className}`}>
        {seen && sides.map((side) => (
          <svg key={side} viewBox={side === "front" ? BODY.frontVB : BODY.backVB} className="h-full max-w-full w-auto" aria-hidden>
            {Object.keys(BODY[side]).map((slug) => (
              <use
                key={slug} href={`#mm-${side}-${slug}`}
                style={{ fill: main.includes(slug) ? PRIMARY : help.includes(slug) ? SECONDARY : MAJOR.has(slug) ? BASE : MINOR, transition: "fill .3s" }}
              />
            ))}
            <use href={`#mm-${side}-border`} style={{ fill: "none", stroke: "rgb(var(--fg) / .3)", strokeWidth: 1.2 }} />
          </svg>
        ))}
      </div>
      {legend && (
        <figcaption className="flex items-center gap-4 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: PRIMARY }} />عضله‌ی هدف</span>
          {help.length > 0 && <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: SECONDARY }} />کمکی</span>}
        </figcaption>
      )}
    </figure>
  );
}
