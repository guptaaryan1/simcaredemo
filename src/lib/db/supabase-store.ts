import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";

import { caseInputSchema, generatedCaseSchema } from "@/lib/schemas/case";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  CreateCaseInput,
  CreateGenerationInput,
  TrainingCase,
  UpdateCaseInput,
} from "@/types/case";

type CaseRow = {
  id: string;
  user_id: string;
  title: string;
  status: TrainingCase["status"];
  input_fields: unknown;
  generated_output: unknown;
  created_at: string;
  updated_at: string;
};

function mapCaseRow(row: CaseRow): TrainingCase {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    status: row.status,
    input: caseInputSchema.parse(row.input_fields),
    generatedOutput: generatedCaseSchema.parse(row.generated_output),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatSupabaseError(error: PostgrestError) {
  const details = [error.message, error.details, error.hint]
    .filter(Boolean)
    .join(" | ");

  return `Supabase query failed (${error.code ?? "unknown"}): ${details}`;
}

export class SupabaseCaseStore {
  private client: SupabaseClient;

  constructor() {
    this.client = createAdminClient();
  }

  async listCases(userId: string) {
    const { data, error } = await this.client
      .from("cases")
      .select(
        "id,user_id,title,status,input_fields,generated_output,created_at,updated_at",
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    return (data as CaseRow[]).map(mapCaseRow);
  }

  async getCaseById(id: string, userId: string) {
    const { data, error } = await this.client
      .from("cases")
      .select(
        "id,user_id,title,status,input_fields,generated_output,created_at,updated_at",
      )
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    if (!data) {
      return null;
    }

    return mapCaseRow(data as CaseRow);
  }

  async createCase(payload: CreateCaseInput) {
    const { data, error } = await this.client
      .from("cases")
      .insert({
        user_id: payload.userId,
        title: payload.title,
        status: payload.status,
        input_fields: payload.input,
        generated_output: payload.generatedOutput,
      })
      .select(
        "id,user_id,title,status,input_fields,generated_output,created_at,updated_at",
      )
      .single();

    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    return mapCaseRow(data as CaseRow);
  }

  async updateCase(id: string, userId: string, updates: UpdateCaseInput) {
    const { data, error } = await this.client
      .from("cases")
      .update({
        title: updates.title,
        status: updates.status,
        input_fields: updates.input,
        generated_output: updates.generatedOutput,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(
        "id,user_id,title,status,input_fields,generated_output,created_at,updated_at",
      )
      .maybeSingle();

    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    if (!data) {
      return null;
    }

    return mapCaseRow(data as CaseRow);
  }

  async deleteCase(id: string, userId: string) {
    const { error } = await this.client
      .from("cases")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    return true;
  }

  async duplicateCase(id: string, userId: string) {
    const source = await this.getCaseById(id, userId);

    if (!source) {
      return null;
    }

    return this.createCase({
      userId,
      title: `${source.title} (Copy)`,
      status: "draft",
      input: source.input,
      generatedOutput: source.generatedOutput,
    });
  }

  async createGeneration(payload: CreateGenerationInput) {
    const { error } = await this.client.from("case_generations").insert({
      case_id: payload.caseId,
      user_id: payload.userId,
      generation_type: payload.generationType,
      model: payload.model,
      prompt_version: payload.promptVersion,
      latency_ms: payload.latencyMs,
      error: payload.error ?? null,
    });

    if (error) {
      throw new Error(formatSupabaseError(error));
    }
  }
}
