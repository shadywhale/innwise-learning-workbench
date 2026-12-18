import { supabase } from "@/lib/supabase";
import type { Intake, SprintCard } from "@/lib/workbench-data";

type IntakeRow = {
  id: string;
  title: string;
  domain: string;
  region: string;
  priority: string;
  status: Intake["status"];
  source: string;
  summary: string;
  current_state: string;
  desired_state: string;
  root_cause: string;
};

type CourseRow = {
  id: string;
  title: string;
  domain: string;
  audience: string;
  format: string;
  language: string;
  status: "Published" | "In review" | "Draft";
  updated: string;
  completion: string;
  color: string;
};

type SprintRow = {
  id: string;
  sprint_id: string;
  title: string;
  domain: string;
  sme: string;
  priority: string;
  note: string;
  stage: SprintCard["stage"];
  progress: number;
  created_at?: string;
};

export async function listIntakes(): Promise<Intake[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("sme_intakes")
    .select(
      "id,title,domain,region,priority,status,source,summary,current_state,desired_state,root_cause",
    )
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data as IntakeRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    domain: row.domain,
    region: row.region,
    priority: row.priority,
    status: row.status,
    source: row.source,
    summary: row.summary,
    currentState: row.current_state,
    desiredState: row.desired_state,
    rootCause: row.root_cause,
  }));
}

export async function createIntake(intake: Intake): Promise<Intake> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("sme_intakes")
    .insert({
      id: intake.id,
      title: intake.title,
      domain: intake.domain,
      region: intake.region,
      priority: intake.priority,
      status: intake.status,
      source: intake.source,
      summary: intake.summary,
      current_state: intake.currentState,
      desired_state: intake.desiredState,
      root_cause: intake.rootCause,
    })
    .select(
      "id,title,domain,region,priority,status,source,summary,current_state,desired_state,root_cause",
    )
    .single();
  if (error) throw error;
  const row = data as IntakeRow;
  return {
    id: row.id,
    title: row.title,
    domain: row.domain,
    region: row.region,
    priority: row.priority,
    status: row.status,
    source: row.source,
    summary: row.summary,
    currentState: row.current_state,
    desiredState: row.desired_state,
    rootCause: row.root_cause,
  };
}

export async function updateIntake(intake: Intake): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("sme_intakes")
    .update({
      current_state: intake.currentState,
      desired_state: intake.desiredState,
      root_cause: intake.rootCause,
      status: intake.status,
    })
    .eq("id", intake.id);
  if (error) throw error;
}

export async function listCourses() {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("courses")
    .select("id,title,domain,audience,format,language,status,updated,completion,color")
    .order("title");
  if (error) throw error;
  return (data as CourseRow[]).map((row) => ({ ...row }));
}

export async function listSprintItems(): Promise<SprintCard[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("sprint_items")
    .select("id,sprint_id,title,domain,sme,priority,note,stage,progress,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as SprintRow[]).map((row) => ({
    id: row.id,
    sprintId: row.sprint_id,
    title: row.title,
    domain: row.domain,
    sme: row.sme,
    priority: row.priority,
    note: row.note,
    stage: row.stage,
    updatedAt: row.created_at,
  }));
}

export async function createSprintItem(
  card: SprintCard,
  sprintId = "SPR-4",
  dueDate?: string,
): Promise<SprintCard> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("sprint_items")
    .insert({
      id: card.id,
      sprint_id: sprintId,
      title: card.title,
      domain: card.domain,
      sme: card.sme,
      priority: card.priority,
      note: card.note,
      stage: card.stage,
      progress: 0,
      due_date: dueDate || null,
    })
    .select("id,sprint_id,title,domain,sme,priority,note,stage,progress,created_at")
    .single();
  if (error) throw error;
  const row = data as SprintRow;
  return {
    id: row.id,
    sprintId: row.sprint_id,
    title: row.title,
    domain: row.domain,
    sme: row.sme,
    priority: row.priority,
    note: row.note,
    stage: row.stage,
    updatedAt: row.created_at,
  };
}

export async function updateSprintItem(card: SprintCard): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("sprint_items")
    .update({
      title: card.title,
      domain: card.domain,
      sme: card.sme,
      priority: card.priority,
      stage: card.stage,
      note: card.note,
    })
    .eq("id", card.id);
  if (error) throw error;
}

export type SprintSignoff = {
  id: string;
  sprint_item_id: string;
  sme_name: string | null;
  status: string;
  feedback_notes: string | null;
  due_date: string | null;
  signed_off_at: string | null;
};

export async function listSprintSignoffs(): Promise<SprintSignoff[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("sme_signoffs")
    .select("id,sprint_item_id,sme_name,status,feedback_notes,due_date,signed_off_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as SprintSignoff[];
}

export async function ensureSprintSignoff(card: SprintCard): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  if (card.stage !== "SME Review") return;
  const { data, error } = await supabase
    .from("sme_signoffs")
    .select("id")
    .eq("sprint_item_id", card.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return;
  await supabase.from("sme_signoffs").insert({
    sprint_item_id: card.id,
    sme_name: card.sme,
    status: "Awaiting review",
    due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });
}

export async function updateSprintSignoff(
  signoffId: string,
  status: "Approved" | "Changes requested" | "Awaiting review",
  feedback?: string,
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("sme_signoffs")
    .update({
      status,
      feedback_notes: feedback || null,
      signed_off_at: status === "Approved" ? new Date().toISOString() : null,
    })
    .eq("id", signoffId);
  if (error) throw error;
}

export async function recordSprintMove(
  card: SprintCard,
  fromStage: SprintCard["stage"],
  toStage: SprintCard["stage"],
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  await supabase.from("sprint_activity").insert({
    sprint_item_id: card.id,
    actor_id: sessionData.session?.user.id || null,
    action: "stage_changed",
    from_stage: fromStage,
    to_stage: toStage,
  });
}

export async function recordSprintNudge(signoff: SprintSignoff): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const { error } = await supabase.from("sprint_nudges").insert({
    sprint_item_id: signoff.sprint_item_id,
    signoff_id: signoff.id,
    created_by: sessionData.session?.user.id || null,
    channel: "In-app",
    status: "Sent",
  });
  if (error) throw error;
}

export type PrototypeRecord = {
  id: string;
  title: string;
  version_label: string;
  language_code: string;
  status: string;
  created_at: string;
};

export async function listPrototypes(): Promise<PrototypeRecord[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("course_prototypes")
    .select("id,title,version_label,language_code,status,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as PrototypeRecord[];
}

export async function uploadSmeAttachment(intakeId: string, file: File): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error("Please sign in before uploading.");
  const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
  const path = `${userId}/${intakeId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("sme-intake-files").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  await supabase
    .from("sme_intakes")
    .update({ attachment_paths: [path] })
    .eq("id", intakeId);
  return path;
}

export async function uploadFieldPhoto(moduleId: string, file: File): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error("Please sign in before uploading.");
  const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
  const path = `${userId}/${moduleId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("field-photo-proofs").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function createSignedDownloadUrl(
  bucket: "sme-intake-files" | "field-photo-proofs" | "course-assets",
  path: string,
  expiresIn = 3600,
): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) throw error;
  if (!data?.signedUrl) throw new Error("Could not create a signed download URL.");
  return data.signedUrl;
}

export type FieldChecklistItem = {
  id: string;
  module_id: string;
  step_order: number;
  instruction: string;
  detail: string | null;
  requires_photo: boolean;
};

export type FieldSubmission = {
  id: string;
  module_id: string | null;
  status: string;
  progress_pct: number;
  photo_storage_paths: string[];
  completed_at: string | null;
};

export async function listFieldChecklist(moduleId: string): Promise<FieldChecklistItem[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("field_checklist_items")
    .select("id,module_id,step_order,instruction,detail,requires_photo")
    .eq("module_id", moduleId)
    .order("step_order");
  if (error) throw error;
  return data as FieldChecklistItem[];
}

export async function saveFieldSubmission(input: {
  moduleId: string;
  status: "In progress" | "Completed";
  progressPct: number;
  photoPaths?: string[];
}): Promise<FieldSubmission> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error("Please sign in before saving field progress.");
  const { data, error } = await supabase
    .from("field_task_submissions")
    .insert({
      user_id: userId,
      module_id: input.moduleId,
      status: input.status,
      progress_pct: input.progressPct,
      photo_storage_paths: input.photoPaths ?? [],
      completed_at: input.status === "Completed" ? new Date().toISOString() : null,
    })
    .select("id,module_id,status,progress_pct,photo_storage_paths,completed_at")
    .single();
  if (error) throw error;
  return data as FieldSubmission;
}

export async function listFieldProgress(): Promise<FieldSubmission[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return [];
  const { data, error } = await supabase
    .from("field_task_submissions")
    .select("id,module_id,status,progress_pct,photo_storage_paths,completed_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as FieldSubmission[];
}

export type LeadershipMilestone = {
  id: string;
  phase_label: string;
  title: string;
  description: string;
  day_range: string;
  duration_text: string;
  sort_order: number;
  completed: boolean;
};

export type ExecutiveBriefing = {
  id: string;
  title: string;
  format_type: string;
  storage_path: string | null;
};

export async function listLeadershipMilestones(): Promise<LeadershipMilestone[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return [];
  const { data: milestones, error: milestonesError } = await supabase
    .from("path_milestones")
    .select("id,phase_label,title,description,day_range,duration_text,sort_order")
    .eq("path_id", "bfc1d9dc-0f3a-4f0f-bb10-6e1f9a2e6db1")
    .order("sort_order");
  if (milestonesError) throw milestonesError;

  let enrollmentId: string | null = null;
  const { data: enrollment, error: enrollmentError } = await supabase
    .from("path_enrollments")
    .select("id")
    .eq("path_id", "bfc1d9dc-0f3a-4f0f-bb10-6e1f9a2e6db1")
    .eq("user_id", userId)
    .maybeSingle();
  if (enrollmentError) throw enrollmentError;
  if (enrollment) {
    enrollmentId = enrollment.id;
  } else {
    const { data: created, error: createError } = await supabase
      .from("path_enrollments")
      .insert({
        path_id: "bfc1d9dc-0f3a-4f0f-bb10-6e1f9a2e6db1",
        user_id: userId,
        status: "In progress",
        progress_pct: 50,
      })
      .select("id")
      .single();
    if (createError) throw createError;
    enrollmentId = created.id;
  }

  const { data: progress, error: progressError } = await supabase
    .from("milestone_progress")
    .select("milestone_id,completed")
    .eq("enrollment_id", enrollmentId);
  if (progressError) throw progressError;
  const completed = new Set(
    (progress || []).filter((row) => row.completed).map((row) => row.milestone_id),
  );

  return (milestones || []).map((row) => ({
    id: row.id,
    phase_label: row.phase_label,
    title: row.title,
    description: row.description || "",
    day_range: row.day_range || "",
    duration_text: row.duration_text || "",
    sort_order: row.sort_order,
    completed: completed.has(row.id),
  }));
}

export async function setLeadershipMilestoneComplete(
  milestoneId: string,
  completed: boolean,
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error("Please sign in.");
  const { data: enrollment, error: enrollmentError } = await supabase
    .from("path_enrollments")
    .select("id")
    .eq("path_id", "bfc1d9dc-0f3a-4f0f-bb10-6e1f9a2e6db1")
    .eq("user_id", userId)
    .single();
  if (enrollmentError) throw enrollmentError;
  const { error } = await supabase.from("milestone_progress").upsert(
    {
      enrollment_id: enrollment.id,
      milestone_id: milestoneId,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    },
    { onConflict: "enrollment_id,milestone_id" },
  );
  if (error) throw error;

  const { data: allMilestones } = await supabase
    .from("milestone_progress")
    .select("completed")
    .eq("enrollment_id", enrollment.id);
  const completedCount = (allMilestones || []).filter((row) => row.completed).length;
  const { data: milestoneRows } = await supabase
    .from("path_milestones")
    .select("id")
    .eq("path_id", "bfc1d9dc-0f3a-4f0f-bb10-6e1f9a2e6db1");
  const progressPct = calculatePercentage(completedCount, milestoneRows?.length || 0);
  await supabase
    .from("path_enrollments")
    .update({
      progress_pct: progressPct,
      status: progressPct === 100 ? "Completed" : "In progress",
      completed_at: progressPct === 100 ? new Date().toISOString() : null,
    })
    .eq("id", enrollment.id);
}

function calculatePercentage(completed: number, total: number) {
  return total > 0 ? Math.round((completed / total) * 100) : 0;
}

export async function saveScenarioAttempt(
  choice: string,
  feedback: string,
  impact: string,
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error("Please sign in.");
  const { error } = await supabase.from("scenario_attempts").insert({
    user_id: userId,
    scenario_key: "owner-trust-hvac-delay",
    selected_choice: choice,
    feedback,
    impact_score: impact,
  });
  if (error) throw error;
}

export async function listExecutiveBriefings(): Promise<ExecutiveBriefing[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("executive_briefings")
    .select("id,title,format_type,storage_path")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data as ExecutiveBriefing[];
}

export type PlatformSettings = {
  id: number;
  default_language: string;
  supported_regions: string[];
  supported_languages: string[];
  auto_translate_enabled: boolean;
  mobile_offline_enabled: boolean;
};

export type WorkspaceProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  region: string | null;
  preferred_language: string;
  is_active: boolean;
};

export type IntegrationConfig = {
  id: string;
  provider_key: string;
  provider_name: string;
  category: string | null;
  is_enabled: boolean;
  connection_status: string;
  config_meta: Record<string, unknown>;
  last_synced_at: string | null;
};

export type IntegrationLog = {
  id: string;
  event_type: string | null;
  status: string | null;
  message: string | null;
  created_at: string;
};

export async function getPlatformSettings(): Promise<PlatformSettings | null> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("platform_settings")
    .select(
      "id,default_language,supported_regions,supported_languages,auto_translate_enabled,mobile_offline_enabled",
    )
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data as PlatformSettings | null;
}

export async function savePlatformSettings(settings: Omit<PlatformSettings, "id">): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("platform_settings").update(settings).eq("id", 1);
  if (error) throw error;
}

export async function listWorkspaceProfiles(): Promise<WorkspaceProfile[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,role,region,preferred_language,is_active")
    .order("full_name");
  if (error) throw error;
  return data as WorkspaceProfile[];
}

export async function updateWorkspaceProfile(
  profileId: string,
  updates: { role?: string; region?: string | null; is_active?: boolean },
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("profiles").update(updates).eq("id", profileId);
  if (error) throw error;
}

export async function listIntegrationConfigs(): Promise<IntegrationConfig[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("integration_configs")
    .select(
      "id,provider_key,provider_name,category,is_enabled,connection_status,config_meta,last_synced_at",
    )
    .order("provider_name");
  if (error) throw error;
  return data as IntegrationConfig[];
}

export async function listIntegrationLogs(): Promise<IntegrationLog[]> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("integration_logs")
    .select("id,event_type,status,message,created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data as IntegrationLog[];
}

export async function recordIntegrationLog(
  message: string,
  status = "Success",
  eventType = "manual_sync",
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("integration_logs")
    .insert({ event_type: eventType, status, message });
  if (error) throw error;
}

export async function importKpiCsv(csvText: string): Promise<number> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error("CSV must include a header and at least one row.");
  const headers = lines[0].split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
    return Object.fromEntries(headers.map((header, index) => [header, values[index] || ""]));
  });
  const snapshots = rows
    .filter((row) => row.metric && row.value)
    .map((row) => ({
      metric: row.metric,
      value: row.value,
      change: row.change || null,
      note: row.note || null,
      region: row.region || null,
      snapshot_at: row.snapshot_at || new Date().toISOString(),
    }));
  if (!snapshots.length) throw new Error("No valid KPI rows found.");
  const { error } = await supabase.from("kpi_snapshots").insert(snapshots);
  if (error) throw error;
  await recordIntegrationLog(
    `Imported ${snapshots.length} KPI snapshot rows from CSV.`,
    "Success",
    "csv_import",
  );
  return snapshots.length;
}

export type KpiSnapshot = {
  id: string;
  metric: string;
  value: string;
  change: string | null;
  note: string | null;
  region: string | null;
  snapshot_at: string;
};

export type FrictionAlert = {
  id: string;
  region: string | null;
  title: string;
  description: string | null;
  severity: string;
  status: string;
};

export type AnalyticsSummary = {
  kpis: KpiSnapshot[];
  alerts: FrictionAlert[];
  courseCompletionPct: number;
  fieldCompletionPct: number;
  leadershipCompletionPct: number;
  activeSprintCount: number;
  reviewCount: number;
};

export async function getAnalyticsSummary(region?: string): Promise<AnalyticsSummary> {
  if (!supabase) throw new Error("Supabase is not configured.");
  let kpiQuery = supabase
    .from("kpi_snapshots")
    .select("id,metric,value,change,note,region,snapshot_at")
    .order("snapshot_at", { ascending: false })
    .limit(50);
  if (region) kpiQuery = kpiQuery.or(`region.eq.${region},region.is.null`);
  const { data: kpiRows, error: kpiError } = await kpiQuery;
  if (kpiError) throw kpiError;

  let alertQuery = supabase
    .from("friction_alerts")
    .select("id,region,title,description,severity,status")
    .eq("status", "Open")
    .order("created_at", { ascending: false });
  if (region) alertQuery = alertQuery.or(`region.eq.${region},region.is.null`);
  const { data: alertRows, error: alertError } = await alertQuery;
  if (alertError) throw alertError;

  const [{ data: courses }, { data: fieldRows }, { data: leadershipRows }, { data: sprints }] =
    await Promise.all([
      supabase.from("course_completions").select("status,progress_pct"),
      supabase.from("field_task_submissions").select("status,progress_pct"),
      supabase.from("path_enrollments").select("status,progress_pct"),
      supabase.from("sprint_items").select("id,stage"),
    ]);

  const average = (rows: Array<{ progress_pct: number | null }> | null) =>
    rows?.length
      ? Math.round(rows.reduce((sum, row) => sum + (row.progress_pct || 0), 0) / rows.length)
      : 0;

  return {
    kpis: (kpiRows || []) as KpiSnapshot[],
    alerts: (alertRows || []) as FrictionAlert[],
    courseCompletionPct: average(courses),
    fieldCompletionPct: average(fieldRows),
    leadershipCompletionPct: average(leadershipRows),
    activeSprintCount: (sprints || []).filter((row) => row.stage !== "Deployed / Measuring").length,
    reviewCount: (sprints || []).filter((row) => row.stage === "SME Review").length,
  };
}

export async function seedFrictionAlertsFromCsv(csvText: string): Promise<number> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error("CSV must include a header and at least one row.");
  const headers = lines[0].split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
    return Object.fromEntries(headers.map((header, index) => [header, values[index] || ""]));
  });
  const alerts = rows
    .filter((row) => row.title)
    .map((row) => ({
      region: row.region || null,
      title: row.title,
      description: row.description || null,
      severity: row.severity || "Needs attention",
      status: row.status || "Open",
    }));
  if (!alerts.length) throw new Error("No valid friction-alert rows found.");
  const { error } = await supabase.from("friction_alerts").insert(alerts);
  if (error) throw error;
  await recordIntegrationLog(
    `Imported ${alerts.length} friction-alert rows from CSV.`,
    "Success",
    "friction_csv_import",
  );
  return alerts.length;
}

export function resolveDashboardMetric(metricName: string, kpis: KpiSnapshot[]): string | null {
  const row = kpis.find((item) => item.metric.toLowerCase().includes(metricName.toLowerCase()));
  return row?.value || null;
}
