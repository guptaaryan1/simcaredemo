import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewCaseLoading() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(260px,1fr)]">
          <Skeleton className="h-[680px] w-full" />
          <Skeleton className="h-[260px] w-full" />
        </div>
      </div>
    </DashboardShell>
  );
}
