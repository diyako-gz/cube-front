import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CUBE",
    short_name: "CUBE",
    description: "مدیریت زبان‌آموزان، جلسه‌ها، شهریه و درآمد",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "fa",
    background_color: "#151b23",
    theme_color: "#151b23",
    icons: [
      { src: "/icons/cube-mark.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icons/cube-mark.svg", sizes: "512x512", type: "image/svg+xml" },
      { src: "/icons/cube-mark.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
