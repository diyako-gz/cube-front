"use client";
import { useId } from "react";

interface CubeLoaderProps {
  text?: string;
  fullScreen?: boolean;
}

/** The CUBE mark itself, animated: its four facets settle into place one
 * after another, then the whole thing breathes gently while loading. */
export default function CubeLoader({ text = "در حال آماده‌سازی", fullScreen = true }: CubeLoaderProps) {
  const gid = useId().replace(/:/g, "");

  const content = (
    <div className="flex flex-col items-center gap-5">
      <div className="relative grid place-items-center">
        {/* halo behind the mark, in the active theme's own accent color */}
        <span
          aria-hidden
          className="absolute h-28 w-28 animate-pulseGlow rounded-full blur-2xl"
          style={{ background: "radial-gradient(circle, rgb(var(--neon) / .35), transparent 70%)" }}
        />
        <svg viewBox="0 0 512 512" className="cube-float relative h-20 w-20" role="img" aria-hidden>
          <defs>
            <linearGradient id={`teal-${gid}`} x1="125" y1="120" x2="390" y2="390" gradientUnits="userSpaceOnUse">
              <stop stopColor="#67E8F9" />
              <stop offset="1" stopColor="#0891B2" />
            </linearGradient>
          </defs>
          <path d="M126 185 L214 119 Q226 110 239 118 L274 138 L174 211 L174 292 L126 264 Z"
            fill={`url(#teal-${gid})`} className="cube-reveal" style={{ animationDelay: "0ms" }} />
          <path d="M287 146 L374 196 Q386 203 386 217 L386 253 L335 283 L335 223 L260 180 Z"
            fill="#64748B" className="cube-reveal" style={{ animationDelay: "90ms" }} />
          <path d="M126 291 L174 319 L174 349 L256 397 L309 366 L353 392 L270 440 Q257 447 244 439 L126 370 Q114 363 114 348 L114 298 Z"
            fill="#64748B" fillOpacity=".8" className="cube-reveal" style={{ animationDelay: "180ms" }} />
          <path d="M211 247 L256 221 L301 247 L301 299 L256 325 L211 299 Z"
            fill={`url(#teal-${gid})`} className="cube-reveal" style={{ animationDelay: "270ms" }} />
          <path d="M229 257L256 242L283 257V289L256 305L229 289Z"
            fill="#FFFFFF" fillOpacity=".12" className="cube-reveal" style={{ animationDelay: "360ms" }} />
          <path d="M256 221V242" stroke="#FFFFFF" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round"
            className="cube-reveal" style={{ animationDelay: "360ms" }} />
        </svg>
      </div>

      <p className="h-page text-2xl tracking-wide">
        CUBE<span className="text-neon"></span>
      </p>

      <div className="flex flex-col items-center gap-2">
        <p className="text-sm text-muted">{text}</p>
        <div className="h-1 w-28 overflow-hidden rounded-full bg-fg/10">
          <div className="shimmer h-full w-full rounded-full" />
        </div>
      </div>
    </div>
  );

  if (!fullScreen) {
    return (
      <div role="status" aria-label={text} className="flex items-center justify-center py-16">
        {content}
      </div>
    );
  }
  return (
    <div role="status" aria-label={text} className="fixed inset-0 z-[200] grid place-items-center bg-bg/80 backdrop-blur-sm">
      {content}
    </div>
  );
}