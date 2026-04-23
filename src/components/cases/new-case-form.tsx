"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  COUNSELOR_EXPERIENCE_LEVELS,
  DIFFICULTY_LEVELS,
  SETTING_OPTIONS,
} from "@/lib/constants";
import { createCaseAction, type NewCaseActionState } from "@/lib/actions/cases";
import { toSentenceCase } from "@/lib/utils";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#B23A48]">
      <AlertCircle className="h-3.5 w-3.5" />
      {message}
    </p>
  );
}

function GenerateButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
      <Sparkles className="h-4 w-4" />
      {pending ? "Generating case..." : "Generate Case"}
    </Button>
  );
}

const initialState: NewCaseActionState = {};

export function NewCaseForm() {
  const [state, formAction] = useActionState(createCaseAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Case Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="patientAge">Patient age</Label>
              <Input id="patientAge" name="patientAge" type="number" min={5} max={100} defaultValue={28} />
              <FieldError message={state.fieldErrors?.patientAge} />
            </div>
            <div>
              <Label htmlFor="patientGenderIdentity">Patient gender identity (optional)</Label>
              <Input
                id="patientGenderIdentity"
                name="patientGenderIdentity"
                placeholder="e.g., woman, nonbinary, trans man"
              />
              <FieldError message={state.fieldErrors?.patientGenderIdentity} />
            </div>
          </div>

          <div>
            <Label htmlFor="diagnosisTheme">Diagnosis theme / presenting issue</Label>
            <Input
              id="diagnosisTheme"
              name="diagnosisTheme"
              placeholder="e.g., generalized anxiety with panic episodes"
            />
            <FieldError message={state.fieldErrors?.diagnosisTheme} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="setting">Setting</Label>
              <Select name="setting" defaultValue={SETTING_OPTIONS[0]}>
                <SelectTrigger id="setting">
                  <SelectValue placeholder="Select setting" />
                </SelectTrigger>
                <SelectContent>
                  {SETTING_OPTIONS.map((setting) => (
                    <SelectItem key={setting} value={setting}>
                      {setting}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={state.fieldErrors?.setting} />
            </div>
            <div>
              <Label htmlFor="difficultyLevel">Difficulty level</Label>
              <Select name="difficultyLevel" defaultValue={DIFFICULTY_LEVELS[1]}>
                <SelectTrigger id="difficultyLevel">
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTY_LEVELS.map((difficulty) => (
                    <SelectItem key={difficulty} value={difficulty}>
                      {toSentenceCase(difficulty)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={state.fieldErrors?.difficultyLevel} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="learningObjective">Learning objective</Label>
              <Textarea
                id="learningObjective"
                name="learningObjective"
                className="min-h-[110px]"
                placeholder="e.g., Practice reflective listening and collaboratively define an achievable coping plan"
              />
              <FieldError message={state.fieldErrors?.learningObjective} />
            </div>
            <div>
              <Label htmlFor="counselorExperienceLevel">Counselor experience level</Label>
              <Select
                name="counselorExperienceLevel"
                defaultValue={COUNSELOR_EXPERIENCE_LEVELS[0]}
              >
                <SelectTrigger id="counselorExperienceLevel">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  {COUNSELOR_EXPERIENCE_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={state.fieldErrors?.counselorExperienceLevel} />
            </div>
          </div>

          <div>
            <Label htmlFor="culturalFamilyContext">Cultural/family context (optional)</Label>
            <Textarea
              id="culturalFamilyContext"
              name="culturalFamilyContext"
              placeholder="Include context that should shape language, family dynamics, or values in-session"
            />
            <FieldError message={state.fieldErrors?.culturalFamilyContext} />
          </div>

          <div>
            <Label htmlFor="scenarioConstraints">Scenario constraints (optional)</Label>
            <Textarea
              id="scenarioConstraints"
              name="scenarioConstraints"
              placeholder="e.g., keep case free of active safety planning, session length is 20 minutes"
            />
            <FieldError message={state.fieldErrors?.scenarioConstraints} />
          </div>

          {state.formError ? (
            <p className="rounded-xl border border-[#EAB3BE] bg-[#FFECEE] p-3 text-sm font-medium text-[#9D2435]">
              {state.formError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <GenerateButton />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
