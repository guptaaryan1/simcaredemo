import { z } from "zod";

import {
  COUNSELOR_EXPERIENCE_LEVELS,
  DIFFICULTY_LEVELS,
  REGENERATABLE_SECTIONS,
  SETTING_OPTIONS,
} from "@/lib/constants";

const emptyToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const normalized = value.trim();
  return normalized.length === 0 ? undefined : normalized;
};

export const difficultyLevelSchema = z.enum(DIFFICULTY_LEVELS);

export const caseInputSchema = z.object({
  patientAge: z.coerce.number().int().min(5).max(100),
  patientGenderIdentity: z.preprocess(
    emptyToUndefined,
    z.string().max(80, "Keep gender identity under 80 characters").optional(),
  ),
  diagnosisTheme: z
    .string()
    .trim()
    .min(3, "Diagnosis theme should be at least 3 characters")
    .max(140, "Diagnosis theme should stay under 140 characters"),
  setting: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .refine((value) => SETTING_OPTIONS.includes(value as (typeof SETTING_OPTIONS)[number]), {
      message: "Choose a valid setting",
    }),
  difficultyLevel: difficultyLevelSchema,
  learningObjective: z
    .string()
    .trim()
    .min(8, "Learning objective should be specific")
    .max(280, "Learning objective is too long"),
  counselorExperienceLevel: z
    .string()
    .trim()
    .refine(
      (value) =>
        COUNSELOR_EXPERIENCE_LEVELS.includes(
          value as (typeof COUNSELOR_EXPERIENCE_LEVELS)[number],
        ),
      {
        message: "Choose a valid counselor experience level",
      },
    ),
  culturalFamilyContext: z.preprocess(
    emptyToUndefined,
    z.string().max(600, "Context is too long").optional(),
  ),
  scenarioConstraints: z.preprocess(
    emptyToUndefined,
    z.string().max(600, "Constraints are too long").optional(),
  ),
});

export const patientProfileSchema = z.object({
  age: z.number().int().min(5).max(100),
  genderIdentity: z.string().max(80).optional().nullable(),
  contextSummary: z.string().min(10).max(320),
  strengths: z.array(z.string().min(2).max(120)).min(1).max(4),
  stressors: z.array(z.string().min(2).max(120)).min(2).max(6),
});

export const rubricItemSchema = z.object({
  criterion: z.string().min(3).max(140),
  whatToObserve: z.string().min(8).max(220),
  excellent: z.string().min(8).max(220),
  adequate: z.string().min(8).max(220),
  needsSupport: z.string().min(8).max(220),
});

export const caseProgressionSchema = z.object({
  ifTraineeDoesWell: z.string().min(8).max(360),
  ifTraineeDoesPoorly: z.string().min(8).max(360),
});

export const generatedCaseSchema = z.object({
  caseTitle: z.string().min(5).max(120),
  patientProfile: patientProfileSchema,
  presentingProblem: z.string().min(20).max(900),
  backgroundHistory: z.string().min(20).max(1400),
  likelyBehaviorsDuringSession: z.array(z.string().min(4).max(180)).min(3).max(8),
  emotionalTone: z.string().min(8).max(220),
  redFlags: z.array(z.string().min(4).max(180)).min(2).max(8),
  learningGoals: z.array(z.string().min(4).max(200)).min(3).max(6),
  suggestedRubric: z.array(rubricItemSchema).min(3).max(6),
  debriefQuestions: z.array(z.string().min(8).max(240)).min(4).max(8),
  firstPatientOpeningLine: z.string().min(8).max(220),
  progression: caseProgressionSchema.nullable().optional(),
});

export const caseStatusSchema = z.enum(["draft", "generated", "edited"]);

export const regenerateSectionSchema = z.object({
  section: z.enum(REGENERATABLE_SECTIONS),
});

export const updateCasePayloadSchema = z.object({
  title: z.string().trim().min(5).max(120),
  status: caseStatusSchema,
  input: caseInputSchema,
  generatedOutput: generatedCaseSchema,
});

export const createCasePayloadSchema = z.object({
  input: caseInputSchema,
  generatedOutput: generatedCaseSchema,
  title: z.string().trim().min(5).max(120),
});

export type CaseInput = z.infer<typeof caseInputSchema>;
export type GeneratedCase = z.infer<typeof generatedCaseSchema>;
export type CaseStatus = z.infer<typeof caseStatusSchema>;
export type UpdateCasePayload = z.infer<typeof updateCasePayloadSchema>;
export type RegenerateSectionPayload = z.infer<typeof regenerateSectionSchema>;
