import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelativeDate, toSentenceCase } from "@/lib/utils";
import type { TrainingCase } from "@/types/case";

type CaseCardProps = {
  caseItem: TrainingCase;
};

export function CaseCard({ caseItem }: CaseCardProps) {
  return (
    <Card className="transition-all hover:-translate-y-0.5 hover:shadow-[0_28px_45px_-30px_rgba(31,37,106,0.6)]">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <Badge variant={caseItem.status === "edited" ? "warning" : caseItem.status === "generated" ? "success" : "outline"}>
            {toSentenceCase(caseItem.status)}
          </Badge>
          <span className="text-xs text-[#7B80A9]">Updated {formatRelativeDate(caseItem.updatedAt)}</span>
        </div>
        <CardTitle className="line-clamp-2 text-lg">{caseItem.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm text-[#525684]">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#7D82AA]">Issue</p>
            <p className="line-clamp-2 font-medium text-[#2F3264]">{caseItem.input.diagnosisTheme}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-[#7D82AA]">Difficulty</p>
            <p className="font-medium text-[#2F3264]">{toSentenceCase(caseItem.input.difficultyLevel)}</p>
          </div>
        </div>
        <Link
          href={`/cases/${caseItem.id}`}
          className="inline-flex h-10 items-center rounded-full bg-[#ECECFA] px-4 text-sm font-semibold text-[#3D3FA0] transition-colors hover:bg-[#E2E3F8]"
        >
          Open Case
        </Link>
      </CardContent>
    </Card>
  );
}
