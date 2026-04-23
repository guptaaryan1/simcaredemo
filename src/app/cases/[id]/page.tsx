import { notFound } from "next/navigation";

import { CaseEditor } from "@/components/cases/case-editor";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getCaseForCurrentUserOrNull } from "@/lib/cases";

export default async function CaseDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const caseItem = await getCaseForCurrentUserOrNull(id);

  if (!caseItem) {
    notFound();
  }

  return (
    <DashboardShell>
      <CaseEditor initialCase={caseItem} />
    </DashboardShell>
  );
}
