import type { CaseInput, CaseStatus, GeneratedCase } from "@/lib/schemas/case";

export type TrainingCase = {
  id: string;
  userId: string;
  title: string;
  status: CaseStatus;
  input: CaseInput;
  generatedOutput: GeneratedCase;
  createdAt: string;
  updatedAt: string;
};

export type TrainingCaseGeneration = {
  id: string;
  caseId: string;
  userId: string;
  generationType: "initial" | "regenerate_debriefQuestions" | "regenerate_suggestedRubric" | "regenerate_firstPatientOpeningLine";
  model: string;
  promptVersion: string;
  latencyMs: number;
  error: string | null;
  createdAt: string;
};

export type CreateCaseInput = {
  userId: string;
  title: string;
  status: CaseStatus;
  input: CaseInput;
  generatedOutput: GeneratedCase;
};

export type UpdateCaseInput = {
  title: string;
  status: CaseStatus;
  input: CaseInput;
  generatedOutput: GeneratedCase;
};

export type CreateGenerationInput = {
  caseId: string;
  userId: string;
  generationType: TrainingCaseGeneration["generationType"];
  model: string;
  promptVersion: string;
  latencyMs: number;
  error?: string | null;
};
