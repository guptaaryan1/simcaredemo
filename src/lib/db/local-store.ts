import { promises as fs } from "node:fs";
import path from "node:path";

import type {
  CreateCaseInput,
  CreateGenerationInput,
  TrainingCase,
  TrainingCaseGeneration,
  UpdateCaseInput,
} from "@/types/case";

const LOCAL_DB_PATH = path.join(process.cwd(), "db", "local-data.json");
const SAMPLE_DB_PATH = path.join(process.cwd(), "db", "sample-cases.json");

type LocalDatabase = {
  cases: TrainingCase[];
  generations: TrainingCaseGeneration[];
};

async function ensureLocalDb() {
  try {
    await fs.access(LOCAL_DB_PATH);
  } catch {
    try {
      const sampleContent = await fs.readFile(SAMPLE_DB_PATH, "utf-8");
      await fs.writeFile(LOCAL_DB_PATH, sampleContent, "utf-8");
    } catch {
      const blank: LocalDatabase = { cases: [], generations: [] };
      await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(blank, null, 2), "utf-8");
    }
  }
}

async function readLocalDb() {
  await ensureLocalDb();
  const content = await fs.readFile(LOCAL_DB_PATH, "utf-8");
  const parsed = JSON.parse(content) as LocalDatabase;

  return {
    cases: parsed.cases ?? [],
    generations: parsed.generations ?? [],
  };
}

async function writeLocalDb(db: LocalDatabase) {
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function createCaseId() {
  return globalThis.crypto.randomUUID();
}

function createGenerationId() {
  return globalThis.crypto.randomUUID();
}

export class LocalCaseStore {
  async listCases(userId: string) {
    const db = await readLocalDb();

    return db.cases
      .filter((item) => item.userId === userId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getCaseById(id: string, userId: string) {
    const db = await readLocalDb();
    return db.cases.find((item) => item.id === id && item.userId === userId) ?? null;
  }

  async createCase(payload: CreateCaseInput) {
    const db = await readLocalDb();
    const now = new Date().toISOString();

    const trainingCase: TrainingCase = {
      id: createCaseId(),
      userId: payload.userId,
      title: payload.title,
      status: payload.status,
      input: payload.input,
      generatedOutput: payload.generatedOutput,
      createdAt: now,
      updatedAt: now,
    };

    db.cases.push(trainingCase);
    await writeLocalDb(db);

    return trainingCase;
  }

  async updateCase(id: string, userId: string, updates: UpdateCaseInput) {
    const db = await readLocalDb();
    const now = new Date().toISOString();

    const index = db.cases.findIndex((item) => item.id === id && item.userId === userId);

    if (index === -1) {
      return null;
    }

    db.cases[index] = {
      ...db.cases[index],
      title: updates.title,
      status: updates.status,
      input: updates.input,
      generatedOutput: updates.generatedOutput,
      updatedAt: now,
    };

    await writeLocalDb(db);
    return db.cases[index];
  }

  async deleteCase(id: string, userId: string) {
    const db = await readLocalDb();
    const nextCases = db.cases.filter((item) => !(item.id === id && item.userId === userId));

    if (nextCases.length === db.cases.length) {
      return false;
    }

    db.cases = nextCases;
    db.generations = db.generations.filter((item) => !(item.caseId === id && item.userId === userId));
    await writeLocalDb(db);

    return true;
  }

  async duplicateCase(id: string, userId: string) {
    const source = await this.getCaseById(id, userId);

    if (!source) {
      return null;
    }

    const now = new Date().toISOString();

    const duplicate: TrainingCase = {
      ...source,
      id: createCaseId(),
      title: `${source.title} (Copy)`,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };

    const db = await readLocalDb();
    db.cases.push(duplicate);
    await writeLocalDb(db);

    return duplicate;
  }

  async createGeneration(payload: CreateGenerationInput) {
    const db = await readLocalDb();

    const row: TrainingCaseGeneration = {
      id: createGenerationId(),
      caseId: payload.caseId,
      userId: payload.userId,
      generationType: payload.generationType,
      model: payload.model,
      promptVersion: payload.promptVersion,
      latencyMs: payload.latencyMs,
      error: payload.error ?? null,
      createdAt: new Date().toISOString(),
    };

    db.generations.push(row);
    await writeLocalDb(db);
  }
}
