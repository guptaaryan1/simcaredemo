export const DEFAULT_OPENAI_MODEL = "gpt-4.1-mini";

export function requireOpenAiApiKey() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Missing OPENAI_API_KEY. Add it to your environment before generating cases.",
    );
  }

  return apiKey;
}

export function getOpenAiModel() {
  return process.env.OPENAI_MODEL ?? DEFAULT_OPENAI_MODEL;
}
