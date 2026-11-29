"use client";
import { usePathname } from "next/navigation";
import { StudentGroups } from "@/components/groups/GroupAgenda";
import { useMe } from "@/components/Shell";
import { UpgradeCard } from "@/components/UpgradeCard";

/** Student side: the portal works only while the teacher/coach has a trial or a subscription. */
export function PortalGuard({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const pathname=usePathname();
  if(pathname.startsWith("/group-member/"))return <>{children}</>;
  if (me.role === "student" && me.portalActive === false) {
    return (
      <div className="mx-auto max-w-xl pt-6">
        <UpgradeCard title="پرتال فعلاً در دسترس نیست" link={false}>
          مربی یا معلم شما اشتراک فعال ندارد. از ایشان بخواهید اشتراک را تمدید کنند تا بتوانید جلسه‌ها، برنامه‌ها و پرداخت‌هایتان را اینجا ببینید.
        </UpgradeCard>
        {!me.coachClient && <StudentGroups/>}
      </div>
    );
  }
  return <>{children}</>;
}
