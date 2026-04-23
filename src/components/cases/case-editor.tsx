"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CopyPlus, RefreshCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DIFFICULTY_LEVELS,
  REGENERATABLE_SECTION_LABELS,
  REGENERATABLE_SECTIONS,
  SETTING_OPTIONS,
} from "@/lib/constants";
import { joinLines, splitLines, toSentenceCase } from "@/lib/utils";
import type { TrainingCase } from "@/types/case";

const caseStatuses: Record<TrainingCase["status"], "outline" | "success" | "warning"> = {
  draft: "outline",
  generated: "success",
  edited: "warning",
};

type CaseEditorProps = {
  initialCase: TrainingCase;
};

type RegenerateSection = (typeof REGENERATABLE_SECTIONS)[number];

async function parseApiResponse(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? "Request failed");
  }

  return payload;
}

export function CaseEditor({ initialCase }: CaseEditorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [caseState, setCaseState] = useState<TrainingCase>(initialCase);
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify(initialCase));
  const [savePending, setSavePending] = useState(false);
  const [duplicatePending, setDuplicatePending] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [regeneratePending, setRegeneratePending] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const hasHandledInitialToasts = useRef(false);
  const [regenerateSection, setRegenerateSection] = useState<RegenerateSection>(
    "debriefQuestions",
  );

  const isDirty = useMemo(() => JSON.stringify(caseState) !== savedSnapshot, [caseState, savedSnapshot]);

  useEffect(() => {
    if (hasHandledInitialToasts.current) {
      return;
    }

    const created = searchParams.get("created") === "1";
    const duplicated = searchParams.get("duplicated") === "1";

    if (created) {
      toast.success("Case generated", {
        description: "Your case is ready. You can edit and save any section.",
      });
    }

    if (duplicated) {
      toast.success("Case duplicated", {
        description: "You are now editing a copied case.",
      });
    }

    if (created || duplicated) {
      router.replace(`/cases/${caseState.id}`);
    }

    hasHandledInitialToasts.current = true;
  }, [caseState.id, router, searchParams]);

  function buildProgression(
    ifTraineeDoesWell: string,
    ifTraineeDoesPoorly: string,
  ) {
    if (!ifTraineeDoesWell.trim() && !ifTraineeDoesPoorly.trim()) {
      return null;
    }

    return {
      ifTraineeDoesWell,
      ifTraineeDoesPoorly,
    };
  }

  async function saveCase() {
    setSavePending(true);

    try {
      const status = isDirty ? "edited" : caseState.status;
      const response = await fetch(`/api/cases/${caseState.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: caseState.title,
          status,
          input: caseState.input,
          generatedOutput: caseState.generatedOutput,
        }),
      });

      const payload = (await parseApiResponse(response)) as { case: TrainingCase };
      setCaseState(payload.case);
      setSavedSnapshot(JSON.stringify(payload.case));
      toast.success("Case saved");
      router.refresh();
    } catch (error) {
      toast.error("Save failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSavePending(false);
    }
  }

  async function duplicateCase() {
    setDuplicatePending(true);

    try {
      const response = await fetch(`/api/cases/${caseState.id}/duplicate`, {
        method: "POST",
      });

      const payload = (await parseApiResponse(response)) as { case: TrainingCase };
      router.push(`/cases/${payload.case.id}?duplicated=1`);
    } catch (error) {
      toast.error("Duplicate failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setDuplicatePending(false);
    }
  }

  async function deleteCase() {
    setDeletePending(true);

    try {
      const response = await fetch(`/api/cases/${caseState.id}`, {
        method: "DELETE",
      });

      await parseApiResponse(response);
      toast.success("Case deleted");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Delete failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setDeletePending(false);
    }
  }

  async function regenerateSelectedSection() {
    setRegeneratePending(true);

    try {
      const response = await fetch(`/api/cases/${caseState.id}/regenerate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ section: regenerateSection }),
      });

      const payload = (await parseApiResponse(response)) as { case: TrainingCase };
      setCaseState(payload.case);
      setSavedSnapshot(JSON.stringify(payload.case));
      setRegenerateDialogOpen(false);
      toast.success(`${REGENERATABLE_SECTION_LABELS[regenerateSection]} regenerated`);
      router.refresh();
    } catch (error) {
      toast.error("Regeneration failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setRegeneratePending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#232659]">Case Editor</h1>
              <Badge variant={caseStatuses[caseState.status]}>
                {toSentenceCase(caseState.status)}
              </Badge>
              {isDirty ? <Badge variant="outline">Unsaved</Badge> : null}
            </div>
            <p className="text-sm text-[#666C97]">
              Update sections manually, regenerate specific parts, or duplicate this case for new variants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={saveCase} disabled={savePending}>
              <Save className="h-4 w-4" />
              {savePending ? "Saving..." : "Save"}
            </Button>

            <Dialog open={regenerateDialogOpen} onOpenChange={setRegenerateDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <RefreshCcw className="h-4 w-4" />
                  Regenerate Section
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Regenerate Section</DialogTitle>
                  <DialogDescription>
                    Regenerate one section while preserving the rest of the case context.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-2">
                  <Label htmlFor="regenerateSection">Section</Label>
                  <Select
                    value={regenerateSection}
                    onValueChange={(value) => setRegenerateSection(value as RegenerateSection)}
                  >
                    <SelectTrigger id="regenerateSection">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REGENERATABLE_SECTIONS.map((section) => (
                        <SelectItem key={section} value={section}>
                          {REGENERATABLE_SECTION_LABELS[section]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setRegenerateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={regenerateSelectedSection} disabled={regeneratePending}>
                    {regeneratePending ? "Regenerating..." : "Regenerate"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" onClick={duplicateCase} disabled={duplicatePending}>
              <CopyPlus className="h-4 w-4" />
              {duplicatePending ? "Duplicating..." : "Duplicate"}
            </Button>

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete this case?</DialogTitle>
                  <DialogDescription>
                    This action cannot be undone. The case and generation metadata will be removed.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={deleteCase} disabled={deletePending}>
                    {deletePending ? "Deleting..." : "Confirm Delete"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="caseTitle">Case title</Label>
            <Input
              id="caseTitle"
              value={caseState.title}
              onChange={(event) =>
                setCaseState((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
            />
          </div>
          <div>
            <Label htmlFor="diagnosisTheme">Diagnosis / issue</Label>
            <Input
              id="diagnosisTheme"
              value={caseState.input.diagnosisTheme}
              onChange={(event) =>
                setCaseState((prev) => ({
                  ...prev,
                  input: {
                    ...prev.input,
                    diagnosisTheme: event.target.value,
                  },
                }))
              }
            />
          </div>
        </div>
      </section>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="patient">Patient</TabsTrigger>
          <TabsTrigger value="rubric">Rubric</TabsTrigger>
          <TabsTrigger value="debrief">Debrief</TabsTrigger>
          <TabsTrigger value="raw">Raw JSON</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="setting">Setting</Label>
                <Select
                  value={caseState.input.setting}
                  onValueChange={(value) =>
                    setCaseState((prev) => ({
                      ...prev,
                      input: { ...prev.input, setting: value },
                    }))
                  }
                >
                  <SelectTrigger id="setting">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SETTING_OPTIONS.map((setting) => (
                      <SelectItem key={setting} value={setting}>
                        {setting}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="difficulty">Difficulty level</Label>
                <Select
                  value={caseState.input.difficultyLevel}
                  onValueChange={(value) =>
                    setCaseState((prev) => ({
                      ...prev,
                      input: {
                        ...prev.input,
                        difficultyLevel:
                          value as TrainingCase["input"]["difficultyLevel"],
                      },
                    }))
                  }
                >
                  <SelectTrigger id="difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_LEVELS.map((difficulty) => (
                      <SelectItem key={difficulty} value={difficulty}>
                        {toSentenceCase(difficulty)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="objective">Learning objective</Label>
                <Textarea
                  id="objective"
                  className="min-h-[120px]"
                  value={caseState.input.learningObjective}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      input: { ...prev.input, learningObjective: event.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="presentingProblem">Presenting problem</Label>
                <Textarea
                  id="presentingProblem"
                  className="min-h-[120px]"
                  value={caseState.generatedOutput.presentingProblem}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        presentingProblem: event.target.value,
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="backgroundHistory">Background / history</Label>
              <Textarea
                id="backgroundHistory"
                className="min-h-[150px]"
                value={caseState.generatedOutput.backgroundHistory}
                onChange={(event) =>
                  setCaseState((prev) => ({
                    ...prev,
                    generatedOutput: {
                      ...prev.generatedOutput,
                      backgroundHistory: event.target.value,
                    },
                  }))
                }
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="patient">
          <div className="rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="profileAge">Patient age</Label>
                <Input
                  id="profileAge"
                  type="number"
                  value={caseState.generatedOutput.patientProfile.age}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      input: {
                        ...prev.input,
                        patientAge: Number(event.target.value),
                      },
                      generatedOutput: {
                        ...prev.generatedOutput,
                        patientProfile: {
                          ...prev.generatedOutput.patientProfile,
                          age: Number(event.target.value),
                        },
                      },
                    }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="profileGender">Gender identity</Label>
                <Input
                  id="profileGender"
                  value={caseState.generatedOutput.patientProfile.genderIdentity ?? ""}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      input: {
                        ...prev.input,
                        patientGenderIdentity: event.target.value || undefined,
                      },
                      generatedOutput: {
                        ...prev.generatedOutput,
                        patientProfile: {
                          ...prev.generatedOutput.patientProfile,
                          genderIdentity: event.target.value || null,
                        },
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="contextSummary">Patient profile summary</Label>
              <Textarea
                id="contextSummary"
                value={caseState.generatedOutput.patientProfile.contextSummary}
                onChange={(event) =>
                  setCaseState((prev) => ({
                    ...prev,
                    generatedOutput: {
                      ...prev.generatedOutput,
                      patientProfile: {
                        ...prev.generatedOutput.patientProfile,
                        contextSummary: event.target.value,
                      },
                    },
                  }))
                }
              />
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="stressors">Stressors (one per line)</Label>
                <Textarea
                  id="stressors"
                  value={joinLines(caseState.generatedOutput.patientProfile.stressors)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        patientProfile: {
                          ...prev.generatedOutput.patientProfile,
                          stressors: splitLines(event.target.value),
                        },
                      },
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="strengths">Strengths (one per line)</Label>
                <Textarea
                  id="strengths"
                  value={joinLines(caseState.generatedOutput.patientProfile.strengths)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        patientProfile: {
                          ...prev.generatedOutput.patientProfile,
                          strengths: splitLines(event.target.value),
                        },
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="behaviors">Likely session behaviors (one per line)</Label>
                <Textarea
                  id="behaviors"
                  value={joinLines(caseState.generatedOutput.likelyBehaviorsDuringSession)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        likelyBehaviorsDuringSession: splitLines(event.target.value),
                      },
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="tone">Emotional tone</Label>
                <Textarea
                  id="tone"
                  value={caseState.generatedOutput.emotionalTone}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        emotionalTone: event.target.value,
                      },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="rubric">
          <div className="space-y-4 rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
            {caseState.generatedOutput.suggestedRubric.map((item, index) => (
              <div key={`${item.criterion}-${index}`} className="rounded-2xl border border-[#E1E4F4] p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label>Criterion</Label>
                    <Input
                      value={item.criterion}
                      onChange={(event) =>
                        setCaseState((prev) => ({
                          ...prev,
                          generatedOutput: {
                            ...prev.generatedOutput,
                            suggestedRubric: prev.generatedOutput.suggestedRubric.map((entry, rubricIndex) =>
                              rubricIndex === index
                                ? { ...entry, criterion: event.target.value }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>What to observe</Label>
                    <Input
                      value={item.whatToObserve}
                      onChange={(event) =>
                        setCaseState((prev) => ({
                          ...prev,
                          generatedOutput: {
                            ...prev.generatedOutput,
                            suggestedRubric: prev.generatedOutput.suggestedRubric.map((entry, rubricIndex) =>
                              rubricIndex === index
                                ? { ...entry, whatToObserve: event.target.value }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <div>
                    <Label>Excellent</Label>
                    <Textarea
                      value={item.excellent}
                      onChange={(event) =>
                        setCaseState((prev) => ({
                          ...prev,
                          generatedOutput: {
                            ...prev.generatedOutput,
                            suggestedRubric: prev.generatedOutput.suggestedRubric.map((entry, rubricIndex) =>
                              rubricIndex === index
                                ? { ...entry, excellent: event.target.value }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Adequate</Label>
                    <Textarea
                      value={item.adequate}
                      onChange={(event) =>
                        setCaseState((prev) => ({
                          ...prev,
                          generatedOutput: {
                            ...prev.generatedOutput,
                            suggestedRubric: prev.generatedOutput.suggestedRubric.map((entry, rubricIndex) =>
                              rubricIndex === index
                                ? { ...entry, adequate: event.target.value }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Needs support</Label>
                    <Textarea
                      value={item.needsSupport}
                      onChange={(event) =>
                        setCaseState((prev) => ({
                          ...prev,
                          generatedOutput: {
                            ...prev.generatedOutput,
                            suggestedRubric: prev.generatedOutput.suggestedRubric.map((entry, rubricIndex) =>
                              rubricIndex === index
                                ? { ...entry, needsSupport: event.target.value }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="debrief">
          <div className="rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="redFlags">Red flags (one per line)</Label>
                <Textarea
                  id="redFlags"
                  value={joinLines(caseState.generatedOutput.redFlags)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        redFlags: splitLines(event.target.value),
                      },
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="learningGoals">Learning goals (one per line)</Label>
                <Textarea
                  id="learningGoals"
                  value={joinLines(caseState.generatedOutput.learningGoals)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        learningGoals: splitLines(event.target.value),
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="debriefQuestions">Debrief questions (one per line)</Label>
                <Textarea
                  id="debriefQuestions"
                  className="min-h-[170px]"
                  value={joinLines(caseState.generatedOutput.debriefQuestions)}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        debriefQuestions: splitLines(event.target.value),
                      },
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="openingLine">First patient opening line</Label>
                <Textarea
                  id="openingLine"
                  className="min-h-[80px]"
                  value={caseState.generatedOutput.firstPatientOpeningLine}
                  onChange={(event) =>
                    setCaseState((prev) => ({
                      ...prev,
                      generatedOutput: {
                        ...prev.generatedOutput,
                        firstPatientOpeningLine: event.target.value,
                      },
                    }))
                  }
                />

                <div className="mt-4 space-y-2">
                  <Label htmlFor="progressionWell">Progression if trainee does well</Label>
                  <Textarea
                    id="progressionWell"
                    value={caseState.generatedOutput.progression?.ifTraineeDoesWell ?? ""}
                    onChange={(event) =>
                      setCaseState((prev) => ({
                        ...prev,
                        generatedOutput: {
                          ...prev.generatedOutput,
                          progression: buildProgression(
                            event.target.value,
                            prev.generatedOutput.progression
                              ?.ifTraineeDoesPoorly ?? "",
                          ),
                        },
                      }))
                    }
                  />

                  <Label htmlFor="progressionPoor">Progression if trainee does poorly</Label>
                  <Textarea
                    id="progressionPoor"
                    value={caseState.generatedOutput.progression?.ifTraineeDoesPoorly ?? ""}
                    onChange={(event) =>
                      setCaseState((prev) => ({
                        ...prev,
                        generatedOutput: {
                          ...prev.generatedOutput,
                          progression: buildProgression(
                            prev.generatedOutput.progression
                              ?.ifTraineeDoesWell ?? "",
                            event.target.value,
                          ),
                        },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="raw">
          <div className="rounded-3xl border border-[#D9DBE8] bg-white p-6 shadow-[0_22px_42px_-30px_rgba(27,33,97,0.65)]">
            <pre className="max-h-[520px] overflow-auto rounded-2xl bg-[#F6F7FD] p-4 text-xs leading-relaxed text-[#2D325E]">
              {JSON.stringify(caseState.generatedOutput, null, 2)}
            </pre>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
