import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { regenerateSectionForCurrentUser } from "@/lib/cases";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const payload = await request.json();
    const updated = await regenerateSectionForCurrentUser(id, payload);

    if (!updated) {
      return NextResponse.json({ error: "Case not found" }, { status: 404 });
    }

    return NextResponse.json({ case: updated });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to regenerate section",
      },
      { status: 500 },
    );
  }
}
