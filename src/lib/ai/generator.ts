import OpenAI from "openai";
import type { z } from "zod";

import { getOpenAiModel, requireOpenAiApiKey } from "@/lib/env";
import {
  caseProgressionSchema,
  generatedCaseSchema,
  type CaseInput,
  type GeneratedCase,
} from "@/lib/schemas/case";
import {
  buildCaseGenerationUserPrompt,
  buildRegenerationPrompt,
  CASE_GENERATION_SYSTEM_PROMPT,
} from "@/lib/ai/prompt";

const generatedCaseJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "caseTitle",
    "patientProfile",
    "presentingProblem",
    "backgroundHistory",
    "likelyBehaviorsDuringSession",
    "emotionalTone",
    "redFlags",
    "learningGoals",
    "suggestedRubric",
    "debriefQuestions",
    "firstPatientOpeningLine",
    "progression",
  ],
  properties: {
    caseTitle: { type: "string" },
    patientProfile: {
      type: "object",
      additionalProperties: false,
      required: ["age", "genderIdentity", "contextSummary", "strengths", "stressors"],
      properties: {
        age: { type: "number" },
        genderIdentity: { type: ["string", "null"] },
        contextSummary: { type: "string" },
        strengths: {
          type: "array",
          items: { type: "string" },
        },
        stressors: {
          type: "array",
          items: { type: "string" },
        },
      },
    },
    presentingProblem: { type: "string" },
    backgroundHistory: { type: "string" },
    likelyBehaviorsDuringSession: {
      type: "array",
      items: { type: "string" },
    },
    emotionalTone: { type: "string" },
    redFlags: {
      type: "array",
      items: { type: "string" },
    },
    learningGoals: {
      type: "array",
      items: { type: "string" },
    },
    suggestedRubric: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterion", "whatToObserve", "excellent", "adequate", "needsSupport"],
        properties: {
          criterion: { type: "string" },
          whatToObserve: { type: "string" },
          excellent: { type: "string" },
          adequate: { type: "string" },
          needsSupport: { type: "string" },
        },
      },
    },
    debriefQuestions: {
      type: "array",
      items: { type: "string" },
    },
    firstPatientOpeningLine: { type: "string" },
    progression: {
      anyOf: [
        { type: "null" },
        {
          type: "object",
          additionalProperties: false,
          required: ["ifTraineeDoesWell", "ifTraineeDoesPoorly"],
          properties: {
            ifTraineeDoesWell: { type: "string" },
            ifTraineeDoesPoorly: { type: "string" },
          },
        },
      ],
    },
  },
} as const;

const debriefQuestionsJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["debriefQuestions"],
  properties: {
    debriefQuestions: {
      type: "array",
      items: { type: "string" },
    },
  },
} as const;

const rubricJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["suggestedRubric"],
  properties: {
    suggestedRubric: generatedCaseJsonSchema.properties.suggestedRubric,
  },
} as const;

const openingLineJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["firstPatientOpeningLine"],
  properties: {
    firstPatientOpeningLine: { type: "string" },
  },
} as const;

const sectionValidators = {
  debriefQuestions: generatedCaseSchema.pick({ debriefQuestions: true }),
  suggestedRubric: generatedCaseSchema.pick({ suggestedRubric: true }),
  firstPatientOpeningLine: generatedCaseSchema.pick({ firstPatientOpeningLine: true }),
} as const;

const sectionSchemas = {
  debriefQuestions: debriefQuestionsJsonSchema,
  suggestedRubric: rubricJsonSchema,
  firstPatientOpeningLine: openingLineJsonSchema,
} as const;

type RegeneratableSection = keyof typeof sectionValidators;

type StructuredOutputOptions = {
  model: string;
  prompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
};

function getOpenAiClient() {
  return new OpenAI({ apiKey: requireOpenAiApiKey() });
}

function extractContent(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (typeof item === "object" && item && "text" in item) {
          const text = (item as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }

        return "";
      })
      .join("\n");
  }

  return "";
}

function parseJsonOrThrow(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("The AI response was not valid JSON.");
  }
}

async function requestStructuredOutput(options: StructuredOutputOptions) {
  const client = getOpenAiClient();

  const completion = await client.chat.completions.create({
    model: options.model,
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: CASE_GENERATION_SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: options.prompt,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: options.schemaName,
        strict: true,
        schema: options.schema,
      },
    },
  });

  const raw = extractContent(completion.choices[0]?.message?.content);

  if (!raw) {
    throw new Error("The AI response was empty.");
  }

  return parseJsonOrThrow(raw);
}

function validateWithSchema<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  payload: unknown,
): z.infer<TSchema> {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(`Generated data failed validation: ${parsed.error.message}`);
  }

  return parsed.data;
}

export async function generateCaseFromInput(input: CaseInput) {
  const model = getOpenAiModel();
  const startedAt = performance.now();

  const raw = await requestStructuredOutput({
    model,
    prompt: buildCaseGenerationUserPrompt(input),
    schemaName: "simcare_training_case",
    schema: generatedCaseJsonSchema,
  });

  const output = validateWithSchema(generatedCaseSchema, raw);

  if (output.progression) {
    output.progression = validateWithSchema(caseProgressionSchema, output.progression);
  }

  return {
    output,
    model,
    latencyMs: Math.round(performance.now() - startedAt),
  };
}

export async function regenerateCaseSection(
  section: RegeneratableSection,
  input: CaseInput,
  generated: GeneratedCase,
) {
  const model = getOpenAiModel();
  const startedAt = performance.now();

  const raw = await requestStructuredOutput({
    model,
    prompt: buildRegenerationPrompt(section, input, generated),
    schemaName: `simcare_${section}_regeneration`,
    schema: sectionSchemas[section],
  });

  const validated = validateWithSchema(sectionValidators[section], raw);

  return {
    patch: validated,
    model,
    latencyMs: Math.round(performance.now() - startedAt),
  };
}
