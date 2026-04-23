import { LocalCaseStore } from "@/lib/db/local-store";
import { SupabaseCaseStore } from "@/lib/db/supabase-store";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import type { CreateCaseInput, CreateGenerationInput, UpdateCaseInput } from "@/types/case";

export type CaseRepository = {
  listCases: (userId: string) => ReturnType<LocalCaseStore["listCases"]>;
  getCaseById: (id: string, userId: string) => ReturnType<LocalCaseStore["getCaseById"]>;
  createCase: (payload: CreateCaseInput) => ReturnType<LocalCaseStore["createCase"]>;
  updateCase: (
    id: string,
    userId: string,
    updates: UpdateCaseInput,
  ) => ReturnType<LocalCaseStore["updateCase"]>;
  deleteCase: (id: string, userId: string) => ReturnType<LocalCaseStore["deleteCase"]>;
  duplicateCase: (id: string, userId: string) => ReturnType<LocalCaseStore["duplicateCase"]>;
  createGeneration: (
    payload: CreateGenerationInput,
  ) => ReturnType<LocalCaseStore["createGeneration"]>;
};

function canFallBackToLocal(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /PGRST205|schema cache|relation .* does not exist|Missing Supabase admin config/i.test(
    error.message,
  );
}

class HybridCaseStore implements CaseRepository {
  private readonly localStore = new LocalCaseStore();
  private readonly supabaseStore: SupabaseCaseStore | null;
  private forceLocal = false;

  constructor() {
    this.supabaseStore = hasSupabaseAdminConfig() ? new SupabaseCaseStore() : null;
  }

  private async runWithFallback<T>(
    supabaseRun: () => Promise<T>,
    localRun: () => Promise<T>,
  ) {
    if (!this.supabaseStore || this.forceLocal) {
      return localRun();
    }

    try {
      return await supabaseRun();
    } catch (error) {
      if (!canFallBackToLocal(error)) {
        throw error;
      }

      this.forceLocal = true;
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          "Supabase unavailable for current schema. Falling back to local JSON store.",
        );
      }
      return localRun();
    }
  }

  async listCases(userId: string) {
    return this.runWithFallback(
      () => this.supabaseStore!.listCases(userId),
      () => this.localStore.listCases(userId),
    );
  }

  async getCaseById(id: string, userId: string) {
    return this.runWithFallback(
      () => this.supabaseStore!.getCaseById(id, userId),
      () => this.localStore.getCaseById(id, userId),
    );
  }

  async createCase(payload: CreateCaseInput) {
    return this.runWithFallback(
      () => this.supabaseStore!.createCase(payload),
      () => this.localStore.createCase(payload),
    );
  }

  async updateCase(id: string, userId: string, updates: UpdateCaseInput) {
    return this.runWithFallback(
      () => this.supabaseStore!.updateCase(id, userId, updates),
      () => this.localStore.updateCase(id, userId, updates),
    );
  }

  async deleteCase(id: string, userId: string) {
    return this.runWithFallback(
      () => this.supabaseStore!.deleteCase(id, userId),
      () => this.localStore.deleteCase(id, userId),
    );
  }

  async duplicateCase(id: string, userId: string) {
    return this.runWithFallback(
      () => this.supabaseStore!.duplicateCase(id, userId),
      () => this.localStore.duplicateCase(id, userId),
    );
  }

  async createGeneration(payload: CreateGenerationInput) {
    return this.runWithFallback(
      () => this.supabaseStore!.createGeneration(payload),
      () => this.localStore.createGeneration(payload),
    );
  }
}

let repositoryInstance: CaseRepository | null = null;

export function getCaseRepository(): CaseRepository {
  if (!repositoryInstance) {
    repositoryInstance = new HybridCaseStore();
  }

  return repositoryInstance;
}
