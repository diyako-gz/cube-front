import { Shell } from "@/components/Shell";
import { PlanBanner } from "@/components/PlanBanner";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell role="teacher">
      <PlanBanner />
      {children}
    </Shell>
  );
}
