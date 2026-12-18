export type IntakeStatus = "Needs review" | "In analysis" | "Ready for sprint";

export type Intake = {
  id: string;
  title: string;
  domain: string;
  region: string;
  priority: string;
  status: IntakeStatus;
  source: string;
  summary: string;
  currentState: string;
  desiredState: string;
  rootCause: string;
};

export const initialIntakes: Intake[] = [
  {
    id: "INT-042",
    title: "Property Deep-Reset Audit & Turnovers",
    domain: "Housekeeping",
    region: "Mexico City",
    priority: "Urgent",
    status: "In analysis",
    source: "Voice memo · Sofia G.",
    summary: "Missed reset steps are creating inconsistent arrival experiences across the market.",
    currentState:
      "Teams are missing 2–3 of the five critical deep-reset checks on busy turnover days.",
    desiredState:
      "Every cleaner completes the five-point audit in under five minutes before check-in.",
    rootCause:
      "The checklist is long and buried in the operations handbook; photo examples are missing.",
  },
  {
    id: "INT-039",
    title: "Winter HVAC & Smart Lock Emergencies",
    domain: "Field maintenance",
    region: "Chile",
    priority: "High",
    status: "Needs review",
    source: "Draft SOP · Marcus L.",
    summary:
      "After-hours technicians need a faster first-response guide for common lock and HVAC issues.",
    currentState: "Field techs often call a manager before checking the basic reset sequence.",
    desiredState:
      "Resolve common E4 and keypad issues on the first visit, with a clear escalation path.",
    rootCause: "Troubleshooting steps are split across vendor PDFs and use unfamiliar terminology.",
  },
  {
    id: "INT-035",
    title: "Guest De-escalation & Late Checkout",
    domain: "Guest services",
    region: "Brazil",
    priority: "Medium",
    status: "Ready for sprint",
    source: "SME notes · Elena R.",
    summary:
      "Guest service teams want a consistent response when a stay is already under pressure.",
    currentState:
      "Responses vary by shift, especially when a late checkout affects the next turnover.",
    desiredState: "Use an empathetic, policy-aligned response that protects the arrival promise.",
    rootCause:
      "The team has policy guidance but no realistic practice for high-pressure conversations.",
  },
];

export const developmentPipeline = [
  {
    title: "Property Deep-Reset Audit & Turnovers",
    owner: "Sofia G. · Regional Ops",
    stage: "AI prototyping",
    progress: 68,
    detail: "Microlearning module · EN / ES · 12 assets drafted",
  },
  {
    title: "Winter HVAC & Smart Lock Emergency Guide",
    owner: "Marcus L. · Field Maintenance",
    stage: "SME review",
    progress: 84,
    detail: "Interactive decision scenario for mobile field techs",
  },
  {
    title: "Guest De-escalation & Late Checkout",
    owner: "Elena R. · Guest Relations",
    stage: "Ready to deploy",
    progress: 96,
    detail: "3-minute roleplay simulation",
  },
];

export const catalogCourses = [
  {
    id: "CRS-101",
    title: "Property Deep-Reset Audit",
    domain: "Housekeeping",
    audience: "Field cleaners",
    format: "Checklist + microlearning",
    language: "EN · ES",
    status: "Published",
    updated: "Oct 18, 2026",
    completion: "92%",
    color: "coral",
  },
  {
    id: "CRS-088",
    title: "Smart Lock Offline Recovery",
    domain: "Field maintenance",
    audience: "Maintenance techs",
    format: "Quick field guide",
    language: "EN · PT",
    status: "Published",
    updated: "Oct 12, 2026",
    completion: "86%",
    color: "blue",
  },
  {
    id: "CRS-112",
    title: "Guest De-escalation Framework",
    domain: "Guest services",
    audience: "Guest relations",
    format: "Scenario roleplay",
    language: "EN · ES · PT",
    status: "In review",
    updated: "Oct 20, 2026",
    completion: "—",
    color: "purple",
  },
  {
    id: "CRS-076",
    title: "Owner Communication Essentials",
    domain: "Owner relations",
    audience: "Market leaders",
    format: "Onboarding path",
    language: "EN · PT",
    status: "Published",
    updated: "Oct 08, 2026",
    completion: "78%",
    color: "green",
  },
  {
    id: "CRS-121",
    title: "Pool Heater Emergency Reset",
    domain: "Field maintenance",
    audience: "Maintenance techs",
    format: "Quick field guide",
    language: "EN · ES",
    status: "Draft",
    updated: "Oct 21, 2026",
    completion: "—",
    color: "blue",
  },
  {
    id: "CRS-064",
    title: "Turnover Quality: Photo Standards",
    domain: "Housekeeping",
    audience: "Field cleaners",
    format: "Microlearning",
    language: "EN · ES · PT",
    status: "Published",
    updated: "Sep 29, 2026",
    completion: "89%",
    color: "coral",
  },
];

export const sprintStages = [
  "Backlog / Intake",
  "SME Interview",
  "AI Drafting",
  "SME Review",
  "Deployed / Measuring",
] as const;
export type SprintStage = (typeof sprintStages)[number];

export type SprintCard = {
  id: string;
  sprintId?: string;
  title: string;
  domain: string;
  sme: string;
  priority: string;
  note: string;
  stage: SprintStage;
  updatedAt?: string;
};

export const initialSprintCards: SprintCard[] = [
  {
    id: "SP-31",
    title: "Noise Monitoring De-escalation",
    domain: "Guest services",
    sme: "Elena R.",
    priority: "Medium",
    note: "Intake complete · needs gap analysis",
    stage: "Backlog / Intake",
    updatedAt: "2026-10-21",
  },
  {
    id: "SP-32",
    title: "Vendor Quality Audit SOP",
    domain: "Operations",
    sme: "Sofia G.",
    priority: "Low",
    note: "Notes received from field lead",
    stage: "Backlog / Intake",
    updatedAt: "2026-10-20",
  },
  {
    id: "SP-27",
    title: "Turnover Deep-Reset Audit",
    domain: "Housekeeping",
    sme: "Sofia G.",
    priority: "Urgent",
    note: "Interview recorded · transcript ready",
    stage: "SME Interview",
    updatedAt: "2026-10-19",
  },
  {
    id: "SP-29",
    title: "Pool Heater Emergency Reset",
    domain: "Maintenance",
    sme: "Marcus L.",
    priority: "High",
    note: "SME walkthrough · Thu 10 AM",
    stage: "SME Interview",
    updatedAt: "2026-10-18",
  },
  {
    id: "SP-24",
    title: "Smart Lock Offline Recovery",
    domain: "Field tech",
    sme: "Marcus L.",
    priority: "High",
    note: "82% · branching script in progress",
    stage: "AI Drafting",
    updatedAt: "2026-10-17",
  },
  {
    id: "SP-30",
    title: "Owner Retention Playbook",
    domain: "Leadership",
    sme: "Carlos M.",
    priority: "Medium",
    note: "Outline approved · drafting scripts",
    stage: "AI Drafting",
    updatedAt: "2026-10-16",
  },
  {
    id: "SP-21",
    title: "Luxury Staging Standards",
    domain: "Owner relations",
    sme: "Carlos M.",
    priority: "Medium",
    note: "Awaiting Carlos M. sign-off",
    stage: "SME Review",
    updatedAt: "2026-10-15",
  },
  {
    id: "SP-25",
    title: "Day-One Field Onboarding",
    domain: "Onboarding",
    sme: "Sofia G.",
    priority: "High",
    note: "Sofia reviewing version 2",
    stage: "SME Review",
    updatedAt: "2026-10-14",
  },
  {
    id: "SP-18",
    title: "Late Checkout De-escalation",
    domain: "Guest services",
    sme: "Elena R.",
    priority: "Medium",
    note: "94% completion · SLA up 4.2%",
    stage: "Deployed / Measuring",
    updatedAt: "2026-10-13",
  },
  {
    id: "SP-20",
    title: "Smart Thermostat Field Guide",
    domain: "Maintenance",
    sme: "Marcus L.",
    priority: "Low",
    note: "Live on mobile field view",
    stage: "Deployed / Measuring",
    updatedAt: "2026-10-12",
  },
];

export const globalSearchItems = [
  { title: "Property Deep-Reset Audit", category: "Published course", to: "/library" as const },
  { title: "Winter HVAC & Smart Lock Emergencies", category: "SME intake", to: "/intake" as const },
  { title: "Smart Lock Offline Recovery", category: "Sprint item", to: "/sprints" as const },
  { title: "Guest De-escalation Framework", category: "Course prototype", to: "/studio" as const },
  { title: "Field Cleaner Quick Start", category: "Mobile field guide", to: "/field" as const },
];

export function calculateProgress(completedCount: number, totalCount: number) {
  if (totalCount <= 0) return 0;
  return Math.round((completedCount / totalCount) * 100);
}

export function nextSprintStage(stage: SprintStage) {
  const index = sprintStages.indexOf(stage);
  return sprintStages[index + 1] ?? stage;
}
