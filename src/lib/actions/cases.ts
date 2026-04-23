"use server";

import { redirect } from "next/navigation";
import { ZodError } from "zod";

import { createCaseForCurrentUser, parseCaseInputFromFormData } from "@/lib/cases";

export type NewCaseActionState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
};

function zodErrorsToFieldMap(error: ZodError) {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fields[key]) {
      fields[key] = issue.message;
    }
  }

  return fields;
}

export async function createCaseAction(
  _previousState: NewCaseActionState,
  formData: FormData,
): Promise<NewCaseActionState> {
  let redirectPath: string | null = null;

  try {
    const input = parseCaseInputFromFormData(formData);
    const created = await createCaseForCurrentUser(input);
    redirectPath = `/cases/${created.id}?created=1`;
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        formError: "Please fix the highlighted fields and try again.",
        fieldErrors: zodErrorsToFieldMap(error),
      };
    }

    if (error instanceof Error) {
      return {
        formError: error.message,
      };
    }

    return {
      formError: "Something went wrong while generating the case.",
    };
  }

  if (redirectPath) {
    redirect(redirectPath);
  }

  return {
    formError: "Something went wrong while generating the case.",
  };
}
