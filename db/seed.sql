-- SimCare seed data
-- Run after schema.sql

insert into public.users (id, email, full_name)
values
  ('00000000-0000-0000-0000-000000000001', 'demo@simcare.local', 'SimCare Demo User')
on conflict (id) do nothing;

insert into public.cases (
  id,
  user_id,
  title,
  status,
  input_fields,
  generated_output,
  created_at,
  updated_at
)
values
  (
    'f8b6db32-7ad6-4ce4-b4f5-9b0ba9570dd4',
    '00000000-0000-0000-0000-000000000001',
    'College Student With Panic Before Clinical Exams',
    'generated',
    '{"patientAge":22,"patientGenderIdentity":"woman","diagnosisTheme":"panic symptoms with academic pressure","setting":"University counseling center","difficultyLevel":"intermediate","learningObjective":"Practice collaborative grounding and agenda-setting without minimizing academic stress.","counselorExperienceLevel":"Graduate trainee","culturalFamilyContext":"First-generation college student with strong family expectations around academic success.","scenarioConstraints":"Keep the case appropriate for a 20-minute skills check and avoid crisis-level content."}'::jsonb,
    '{"caseTitle":"College Student With Panic Before Clinical Exams","patientProfile":{"age":22,"genderIdentity":"woman","contextSummary":"A high-performing undergraduate reports escalating panic sensations before major exams and fears disappointing her family.","strengths":["Highly motivated and reflective","Already attempts breathing exercises"],"stressors":["Perfectionistic self-talk","Family pressure around educational success","Sleep disruption before assessments"]},"presentingProblem":"The patient reports chest tightness, racing thoughts, and trembling before exams, followed by shame and avoidance of study groups. She wants relief but worries coping strategies will reduce her drive.","backgroundHistory":"Symptoms began in high school but intensified in the last semester after failing one practical station. She has no prior counseling history, drinks extra caffeine during exam weeks, and hides symptoms from family to avoid appearing weak.","likelyBehaviorsDuringSession":["Starts with factual detail and minimizes emotional language","Interrupts herself to apologize for being dramatic","Asks whether anxiety means she is not suited for her major"],"emotionalTone":"Guarded at first, then tearful when discussing fear of failure.","redFlags":["Rapid self-criticism after minor mistakes","Avoidance of peer support despite isolation","Belief that rest is irresponsible"],"learningGoals":["Establish alliance while validating performance pressure","Use grounding in-session and assess impact collaboratively","Co-create one realistic coping experiment before next exam"],"suggestedRubric":[{"criterion":"Alliance and validation","whatToObserve":"Counselor reflects pressure and emotional impact without overpathologizing.","excellent":"Names both anxiety symptoms and values context, and patient visibly settles.","adequate":"Provides general empathy but misses one key stressor.","needsSupport":"Moves to advice quickly or minimizes patient concerns."},{"criterion":"Collaborative coping planning","whatToObserve":"Counselor invites patient into selecting and tailoring one coping skill.","excellent":"Plan is specific, feasible, and linked to exam trigger timing.","adequate":"Plan exists but remains broad or therapist-driven.","needsSupport":"No concrete plan or poor fit for patient context."},{"criterion":"Clinical curiosity","whatToObserve":"Counselor explores maintenance cycle across thoughts, body, and behavior.","excellent":"Identifies a clear cycle and checks understanding with patient.","adequate":"Explores one domain but misses links between domains.","needsSupport":"Focus remains superficial with limited assessment depth."}],"debriefQuestions":["Which counselor responses reduced the patient''s shame in the moment?","How did the counselor balance validation with skill-building?","What signals suggested the plan was collaborative rather than prescriptive?","What would you assess next session to evaluate progress?"],"firstPatientOpeningLine":"I know this sounds dramatic, but when exams get close I feel like my body just turns against me.","progression":{"ifTraineeDoesWell":"Patient becomes more specific about triggers and agrees to test a short grounding routine before practice exams.","ifTraineeDoesPoorly":"Patient becomes terse, says coping tools are unrealistic, and shifts toward ending session early."}}'::jsonb,
    '2026-04-22T15:42:00.000Z'::timestamptz,
    '2026-04-22T15:42:00.000Z'::timestamptz
  )
on conflict (id) do nothing;

insert into public.case_generations (
  id,
  case_id,
  user_id,
  generation_type,
  model,
  prompt_version,
  latency_ms,
  error,
  created_at
)
values
  (
    '4ca7177a-fa57-42c7-9ab9-06f0d170970f',
    'f8b6db32-7ad6-4ce4-b4f5-9b0ba9570dd4',
    '00000000-0000-0000-0000-000000000001',
    'initial',
    'gpt-4.1-mini',
    'v1.0.0',
    1120,
    null,
    '2026-04-22T15:42:00.000Z'::timestamptz
  )
on conflict (id) do nothing;
