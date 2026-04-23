import Link from "next/link";

import { CaseCard } from "@/components/dashboard/case-card";
import { EmptyDashboardState } from "@/components/dashboard/empty-dashboard-state";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { listCasesForCurrentUser } from "@/lib/cases";

export default async function DashboardPage() {
  const cases = await listCasesForCurrentUser();

  return (
    <DashboardShell>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#25295F]">Case Dashboard</h1>
        </div>
        <Button asChild>
          <Link href="/cases/new">Create Case</Link>
        </Button>
      </section>

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#D9DBE8] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-[#777DA8]">Total cases</p>
          <p className="mt-2 text-2xl font-semibold text-[#2A2E66]">{cases.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D9DBE8] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-[#777DA8]">Generated</p>
          <p className="mt-2 text-2xl font-semibold text-[#2A2E66]">
            {cases.filter((item) => item.status === "generated").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D9DBE8] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-[#777DA8]">Edited</p>
          <p className="mt-2 text-2xl font-semibold text-[#2A2E66]">
            {cases.filter((item) => item.status === "edited").length}
          </p>
        </div>
      </section>

      {cases.length === 0 ? (
        <EmptyDashboardState />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cases.map((caseItem) => (
            <CaseCard key={caseItem.id} caseItem={caseItem} />
          ))}
        </section>
      )}
    </DashboardShell>
  );
}
