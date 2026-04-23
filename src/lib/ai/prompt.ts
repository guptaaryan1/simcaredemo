import type { CaseInput, GeneratedCase } from "@/lib/schemas/case";

export const PROMPT_VERSION = "v1.0.0";

export const CASE_GENERATION_SYSTEM_PROMPT = `You generate counseling training cases for graduate-level counselor education.
Return only JSON that matches the provided schema.

Quality requirements:
- Realistic, nuanced, and non-stereotyped patient presentation.
- Practical details a faculty member can use immediately in simulation.
- Avoid melodrama, sensationalism, cartoonish behavior, or diagnostic overstatement.
- Keep language clinically grounded and emotionally plausible.
- Include concrete red flags and observable behaviors.
- Rubric must be concise, behavior-based, and useful for scoring.
- Debrief questions should encourage reflection, ethics, and process awareness.
- Keep content appropriate for training and avoid explicit self-harm plans or graphic content.
- If cultural/family context is provided, integrate respectfully without stereotyping.
`;

export function buildCaseGenerationUserPrompt(input: CaseInput) {
  return `Create a counseling training case with this input:
- Patient age: ${input.patientAge}
- Patient gender identity: ${input.patientGenderIdentity ?? "Not specified"}
- Diagnosis theme / presenting issue: ${input.diagnosisTheme}
- Setting: ${input.setting}
- Difficulty level: ${input.difficultyLevel}
- Learning objective: ${input.learningObjective}
- Counselor experience level: ${input.counselorExperienceLevel}
- Cultural/family context: ${input.culturalFamilyContext ?? "None provided"}
- Constraints: ${input.scenarioConstraints ?? "None provided"}

Generate concise, faculty-friendly output that can be read quickly in a dashboard.
The opening line should sound natural and plausible.
If progression is not needed, set progression to null.`;
}

export function buildRegenerationPrompt(
  section: "debriefQuestions" | "suggestedRubric" | "firstPatientOpeningLine",
  input: CaseInput,
  generated: GeneratedCase,
) {
  const sectionInstruction =
    section === "debriefQuestions"
      ? "Regenerate ONLY debriefQuestions. Make them reflective, concrete, and varied."
      : section === "suggestedRubric"
        ? "Regenerate ONLY suggestedRubric. Keep it concise and behavior-based for faculty scoring."
        : "Regenerate ONLY firstPatientOpeningLine. Keep it natural and session-ready.";

  return `${sectionInstruction}

Case input:
${JSON.stringify(input, null, 2)}

Current generated case context:
${JSON.stringify(generated, null, 2)}

Maintain continuity with the case context.`;
}
