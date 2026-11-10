"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { api, tokenStore } from "@/lib/api";
import { homeFor } from "@/lib/home";
import type { Me } from "@/lib/types";
import CubeLoader from "@/components/CubeLoader";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    if (!tokenStore.get()) {
      router.replace("/login");
      return;
    }
    api<Me>("/me")
      .then((m) => router.replace(homeFor(m)))
      .catch(() => router.replace("/login"));
  }, [router]);
  return <CubeLoader fullScreen text="در حال آماده‌سازی CUBE" />;
}
