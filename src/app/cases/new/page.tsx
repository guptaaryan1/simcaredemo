import { NewCaseForm } from "@/components/cases/new-case-form";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function NewCasePage() {
  return (
    <DashboardShell>
      <section className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#25295F]">Create Case</h1>
        <p className="mt-1 text-sm text-[#646A96]">
          Generate a realistic counseling scenario for your voice-agent training flow.
        </p>
      </section>
      <NewCaseForm />
    </DashboardShell>
  );
}
