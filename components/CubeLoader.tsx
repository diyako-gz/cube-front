
"use client";

import "./CubeLoader.css";

type CubeLoaderProps = {
  text?: string;
  fullScreen?: boolean;
};

export default function CubeLoader({
  text = "در حال آماده‌سازی",
  fullScreen = true,
}: CubeLoaderProps) {
  return (
    <div
      className={`cube-loader ${
        fullScreen ? "cube-loader--screen" : ""
      }`}
      role="status"
      aria-label={text}
    >
      <div className="cube-loader__content">
        <div className="cube-loader__mark">
          <div className="cube-loader__ring" />

          <svg
            className="cube-loader__icon"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M32 7 55 20 32 33 9 20 32 7Z"
              className="cube-top"
            />
            <path
              d="M9 25 28.5 36.2V58L9 47V25Z"
              className="cube-left"
            />
            <path
              d="M55 25 35.5 36.2V58L55 47V25Z"
              className="cube-right"
            />
          </svg>
        </div>

        <div className="cube-loader__brand">
          CUBE<span>.</span>
        </div>

        <div className="cube-loader__status">
          <span className="cube-loader__indicator" />
          <span>{text}</span>
        </div>

        <div className="cube-loader__line">
          <span />
        </div>
      </div>
    </div>
  );
}
