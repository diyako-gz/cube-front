import { Shell } from "@/components/Shell";
import { PlanBanner } from "@/components/PlanBanner";

export default function CoachLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell role="coach">
      <PlanBanner />
      {children}
    </Shell>
  );
}
