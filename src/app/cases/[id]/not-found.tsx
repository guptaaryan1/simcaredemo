import Link from "next/link";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";

export default function CaseNotFound() {
  return (
    <DashboardShell>
      <div className="rounded-3xl border border-[#D9DBE8] bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-[#25295F]">Case not found</h1>
        <p className="mt-2 text-sm text-[#646A96]">
          This case may have been deleted or does not belong to the demo user context.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </DashboardShell>
  );
}
