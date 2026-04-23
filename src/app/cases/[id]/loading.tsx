import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";

export default function CaseDetailLoading() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-12 w-[560px]" />
        <Skeleton className="h-[520px] w-full" />
      </div>
    </DashboardShell>
  );
}
