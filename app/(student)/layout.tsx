import { Shell } from "@/components/Shell";
import { PortalGuard } from "@/components/PortalGuard";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell role="student">
      <PortalGuard>{children}</PortalGuard>
    </Shell>
  );
}
