import { NextResponse } from "next/server";

import { duplicateCaseForCurrentUser } from "@/lib/cases";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const duplicated = await duplicateCaseForCurrentUser(id);

    if (!duplicated) {
      return NextResponse.json({ error: "Case not found" }, { status: 404 });
    }

    return NextResponse.json({ case: duplicated });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to duplicate case",
      },
      { status: 500 },
    );
  }
}
