import { notFound } from "next/navigation";

import { generateCaseFromInput, regenerateCaseSection } from "@/lib/ai/generator";
import { PROMPT_VERSION } from "@/lib/ai/prompt";
import { getCurrentUserId } from "@/lib/auth";
import { getCaseRepository } from "@/lib/db/repository";
import {
  caseInputSchema,
  regenerateSectionSchema,
  updateCasePayloadSchema,
  type CaseInput,
  type RegenerateSectionPayload,
  type UpdateCasePayload,
} from "@/lib/schemas/case";

export async function listCasesForCurrentUser() {
  const repository = getCaseRepository();
  return repository.listCases(getCurrentUserId());
}

export async function getCaseForCurrentUserOrNull(id: string) {
  const repository = getCaseRepository();
  return repository.getCaseById(id, getCurrentUserId());
}

export async function getCaseForCurrentUserOr404(id: string) {
  const item = await getCaseForCurrentUserOrNull(id);

  if (!item) {
    notFound();
  }

  return item;
}

export async function createCaseForCurrentUser(input: unknown) {
  const parsedInput = caseInputSchema.parse(input);
  const repository = getCaseRepository();
  const userId = getCurrentUserId();

  const generation = await generateCaseFromInput(parsedInput);
  const createdCase = await repository.createCase({
    userId,
    title: generation.output.caseTitle,
    status: "generated",
    input: parsedInput,
    generatedOutput: generation.output,
  });

  await repository.createGeneration({
    caseId: createdCase.id,
    userId,
    generationType: "initial",
    model: generation.model,
    promptVersion: PROMPT_VERSION,
    latencyMs: generation.latencyMs,
  });

  return createdCase;
}

export async function updateCaseForCurrentUser(id: string, payload: unknown) {
  const parsedPayload = updateCasePayloadSchema.parse(payload);
  const repository = getCaseRepository();

  return repository.updateCase(id, getCurrentUserId(), parsedPayload);
}

export async function deleteCaseForCurrentUser(id: string) {
  const repository = getCaseRepository();
  return repository.deleteCase(id, getCurrentUserId());
}

export async function duplicateCaseForCurrentUser(id: string) {
  const repository = getCaseRepository();
  return repository.duplicateCase(id, getCurrentUserId());
}

export async function regenerateSectionForCurrentUser(
  id: string,
  payload: unknown,
) {
  const parsedPayload: RegenerateSectionPayload = regenerateSectionSchema.parse(payload);
  const repository = getCaseRepository();
  const userId = getCurrentUserId();
  const existingCase = await repository.getCaseById(id, userId);

  if (!existingCase) {
    return null;
  }

  const generation = await regenerateCaseSection(
    parsedPayload.section,
    existingCase.input,
    existingCase.generatedOutput,
  );

  const updatedOutput = {
    ...existingCase.generatedOutput,
    ...generation.patch,
  };

  const updates: UpdateCasePayload = {
    title: existingCase.title,
    status: "edited",
    input: existingCase.input,
    generatedOutput: updatedOutput,
  };

  const updatedCase = await repository.updateCase(id, userId, updates);

  if (!updatedCase) {
    return null;
  }

  await repository.createGeneration({
    caseId: id,
    userId,
    generationType: `regenerate_${parsedPayload.section}`,
    model: generation.model,
    promptVersion: PROMPT_VERSION,
    latencyMs: generation.latencyMs,
  });

  return updatedCase;
}

export function parseCaseInputFromFormData(formData: FormData): CaseInput {
  return caseInputSchema.parse({
    patientAge: formData.get("patientAge"),
    patientGenderIdentity: formData.get("patientGenderIdentity"),
    diagnosisTheme: formData.get("diagnosisTheme"),
    setting: formData.get("setting"),
    difficultyLevel: formData.get("difficultyLevel"),
    learningObjective: formData.get("learningObjective"),
    counselorExperienceLevel: formData.get("counselorExperienceLevel"),
    culturalFamilyContext: formData.get("culturalFamilyContext"),
    scenarioConstraints: formData.get("scenarioConstraints"),
  });
}
