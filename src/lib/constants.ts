export const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

export const DIFFICULTY_LEVELS = ["beginner", "intermediate", "advanced"] as const;

export const SETTING_OPTIONS = [
  "Outpatient counseling clinic",
  "University counseling center",
  "Community mental health center",
  "Primary care behavioral health",
  "School-based counseling",
  "Telehealth visit",
] as const;

export const COUNSELOR_EXPERIENCE_LEVELS = [
  "Graduate trainee",
  "Early-career counselor",
  "Licensed counselor",
  "Supervisor-in-training",
] as const;

export const REGENERATABLE_SECTIONS = [
  "debriefQuestions",
  "suggestedRubric",
  "firstPatientOpeningLine",
] as const;

export const REGENERATABLE_SECTION_LABELS: Record<(typeof REGENERATABLE_SECTIONS)[number], string> = {
  debriefQuestions: "Debrief Questions",
  suggestedRubric: "Suggested Rubric",
  firstPatientOpeningLine: "Opening Line",
};
