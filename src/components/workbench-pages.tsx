import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Compass,
  Clock3,
  FileAudio,
  FileText,
  Flame,
  Gauge,
  Image,
  Layers3,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MapPin,
  MessageCircle,
  Mic2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Settings2,
  Sparkles,
  Target,
  Timer,
  Upload,
  Users,
  Video,
  Wrench,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  calculateProgress,
  catalogCourses,
  developmentPipeline,
  initialIntakes,
  initialSprintCards,
  sprintStages,
  type Intake,
  type IntakeStatus,
  type SprintCard,
  type SprintStage,
} from "@/lib/workbench-data";
import {
  Button,
  InlineNotice,
  MetricCard,
  Modal,
  PageHeading,
  Panel,
  ProgressBar,
  SavedNotice,
  SelectField,
  StatusLine,
  Tag,
} from "@/components/workbench-ui";
import {
  createIntake as saveIntake,
  createSprintItem,
  listCourses,
  listIntakes,
  listSprintItems,
  updateIntake,
  updateSprintItem,
  uploadFieldPhoto,
  uploadSmeAttachment,
  listFieldChecklist,
  listFieldProgress,
  saveFieldSubmission,
  listLeadershipMilestones,
  setLeadershipMilestoneComplete,
  saveScenarioAttempt,
  listExecutiveBriefings,
  getPlatformSettings,
  savePlatformSettings,
  listWorkspaceProfiles,
  updateWorkspaceProfile,
  listIntegrationConfigs,
  listIntegrationLogs,
  recordIntegrationLog,
  importKpiCsv,
  seedFrictionAlertsFromCsv,
  listSprintSignoffs,
  ensureSprintSignoff,
  updateSprintSignoff,
  recordSprintMove,
  recordSprintNudge,
  getAnalyticsSummary,
  resolveDashboardMetric,
  type KpiSnapshot,
  type FrictionAlert,
} from "@/lib/supabase-repository";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile } from "@/lib/auth";

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function DashboardPage() {
  const [exported, setExported] = useState(false);
  const [kpis, setKpis] = useState<KpiSnapshot[]>([]);
  const [alerts, setAlerts] = useState<FrictionAlert[]>([]);
  const [analytics, setAnalytics] = useState({
    courseCompletionPct: 0,
    fieldCompletionPct: 0,
    leadershipCompletionPct: 0,
    activeSprintCount: 0,
    reviewCount: 0,
  });
  useEffect(() => {
    let active = true;
    getAnalyticsSummary()
      .then((summary) => {
        if (!active) return;
        setKpis(summary.kpis);
        setAlerts(summary.alerts);
        setAnalytics({
          courseCompletionPct: summary.courseCompletionPct,
          fieldCompletionPct: summary.fieldCompletionPct,
          leadershipCompletionPct: summary.leadershipCompletionPct,
          activeSprintCount: summary.activeSprintCount,
          reviewCount: summary.reviewCount,
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const exportReport = () => {
    const exportRows: string[][] = [
      ["Metric", "Value", "Change", "Region", "Recorded at"],
      ...kpis.map((row) => [
        row.metric,
        row.value,
        row.change || "",
        row.region || "All regions",
        row.snapshot_at,
      ]),
    ];
    if (kpis.length === 0) {
      exportRows.push(["No KPI snapshots", "No imported data", "", "All regions", ""]);
    }
    downloadCsv("AvantStay-kpi-snapshot.csv", exportRows);
    setExported(true);
  };

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Operations · Learning OS"
        title="Operations learning dashboard"
        description="Learning progress, field performance, and development work across five international markets."
        actions={
          <>
            <Link to="/intake" className="button button-secondary button-regular">
              <Plus size={15} />
              New SME intake
            </Link>
            <Link to="/studio" className="button button-primary button-regular">
              <Sparkles size={15} />
              AI content draft
            </Link>
            <Button onClick={exportReport}>
              <ArrowDownToLine size={15} />
              Export KPI report
            </Button>
          </>
        }
      />
      {exported ? <SavedNotice message="KPI snapshot downloaded as a CSV." /> : null}
      <div className="metrics-grid dashboard-status-grid">
        <MetricCard
          label="Active sprints & AI builds"
          value={`${analytics.activeSprintCount} active cards`}
          change={`${analytics.reviewCount} in SME review`}
          note={`${analytics.courseCompletionPct}% course progress`}
          icon={<Layers3 size={17} />}
          tone="purple"
        />
      </div>

      <div className="dashboard-grid">
        <div className="page-stack">
          <Panel
            title="Current development pipeline"
            subtitle="Active courses connected to operational priorities"
            action={
              <Link to="/sprints" className="text-link">
                View sprint board <ArrowRight size={14} />
              </Link>
            }
          >
            <div className="pipeline-list">
              {developmentPipeline.map((item, index) => (
                <article className="pipeline-row" key={item.title}>
                  <span
                    className={`pipeline-number${index === 0 ? " pipeline-number-active" : ""}`}
                  >
                    0{index + 1}
                  </span>
                  <div className="pipeline-main">
                    <div className="pipeline-title-line">
                      <strong>{item.title}</strong>
                      <Tag
                        tone={
                          item.stage === "SME review"
                            ? "amber"
                            : item.stage === "Ready to deploy"
                              ? "green"
                              : "coral"
                        }
                      >
                        {item.stage}
                      </Tag>
                    </div>
                    <div className="pipeline-meta">
                      <span>SME: {item.owner}</span>
                      <span>{item.detail}</span>
                    </div>
                  </div>
                  <div className="pipeline-progress">
                    <strong>{item.progress}%</strong>
                    <ProgressBar value={item.progress} />
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel
            title="Operational friction & training needs"
            subtitle="Signals that may need a learning or process intervention"
            action={
              <Link to="/intake" className="text-link">
                Open gap analysis <ArrowRight size={14} />
              </Link>
            }
          >
            <div className="friction-list">
              {alerts.length ? (
                alerts.slice(0, 4).map((alert, index) => (
                  <article className="friction-row" key={alert.id}>
                    <span
                      className={`friction-icon ${index % 2 ? "friction-coral" : "friction-warn"}`}
                    >
                      {index % 2 ? <Wrench size={17} /> : <CircleAlert size={17} />}
                    </span>
                    <div className="friction-copy">
                      <div className="friction-title">
                        <strong>
                          {alert.region ? `${alert.region} · ` : ""}
                          {alert.title}
                        </strong>
                        <Tag tone={alert.severity === "Maintenance" ? "coral" : "amber"}>
                          {alert.severity}
                        </Tag>
                      </div>
                      <p>{alert.description || "Open operational friction alert."}</p>
                    </div>
                    <Link to="/intake" className="button button-secondary button-small">
                      Start assessment <ArrowUpRight size={13} />
                    </Link>
                  </article>
                ))
              ) : (
                <div className="empty-state">
                  <CircleAlert size={22} />
                  <strong>No open friction alerts</strong>
                  <span>
                    Import friction alerts through the free CSV workflow or wait for a live
                    integration.
                  </span>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="page-stack">
          <Panel title="AI prototyping hub" subtitle="Start with an operational need">
            <div className="quick-action-list">
              <Link to="/studio" className="quick-action">
                <span className="quick-action-icon">
                  <FileText size={16} />
                </span>
                <span>
                  <strong>SME notes → learning module</strong>
                  <small>Outline, script, and knowledge check</small>
                </span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/studio" className="quick-action">
                <span className="quick-action-icon">
                  <MessageCircle size={16} />
                </span>
                <span>
                  <strong>Build a scenario roleplay</strong>
                  <small>Practice guest and owner conversations</small>
                </span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/studio" className="quick-action">
                <span className="quick-action-icon">
                  <AudioLines size={16} />
                </span>
                <span>
                  <strong>Localize a field SOP</strong>
                  <small>English, Spanish, or Portuguese</small>
                </span>
                <ChevronRight size={15} />
              </Link>
            </div>
          </Panel>
          <Panel
            title="Recent SME submissions"
            subtitle="Raw operational knowledge, ready to shape"
            action={
              <Link to="/intake" className="text-link">
                View all <ArrowRight size={13} />
              </Link>
            }
          >
            <div className="recent-intakes">
              <Link to="/intake" className="recent-item">
                <Mic2 size={16} />
                <span>
                  <strong>Exterior winterizing notes</strong>
                  <small>Voice memo · Area Manager · Chile</small>
                </span>
                <span className="recent-time">2h</span>
              </Link>
              <Link to="/intake" className="recent-item">
                <FileAudio size={16} />
                <span>
                  <strong>Smart lock reset protocols</strong>
                  <small>Draft SOP · Field Maintenance</small>
                </span>
                <span className="recent-time">Yesterday</span>
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function IntakePage() {
  const [intakes, setIntakes] = useState(initialIntakes);
  const [selectedId, setSelectedId] = useState("INT-042");
  const [filter, setFilter] = useState("All submissions");
  const [newOpen, setNewOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [canEditIntake, setCanEditIntake] = useState(false);
  const [intakeAttachment, setIntakeAttachment] = useState<File | null>(null);
  const [kpis, setKpis] = useState<KpiSnapshot[]>([]);
  const [analytics, setAnalytics] = useState({
    courseCompletionPct: 0,
    fieldCompletionPct: 0,
    leadershipCompletionPct: 0,
  });
  useEffect(() => {
    let active = true;
    supabase?.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        const profile = await getCurrentProfile(data.session.user);
        if (active) setCanEditIntake(profile?.role === "admin" || profile?.role === "sme");
      } catch {
        if (active) setCanEditIntake(false);
      }
    });
    listIntakes()
      .then((rows) => {
        if (!active) return;
        setIntakes(rows);
        if (rows.length) setSelectedId(rows[0].id);
      })
      .catch((error) => {
        if (active)
          setLoadError(error instanceof Error ? error.message : "Could not load SME intakes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    getAnalyticsSummary()
      .then((summary) => {
        if (!active) return;
        setKpis(summary.kpis);
        setAnalytics({
          courseCompletionPct: summary.courseCompletionPct,
          fieldCompletionPct: summary.fieldCompletionPct,
          leadershipCompletionPct: summary.leadershipCompletionPct,
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const selected = intakes.find((item) => item.id === selectedId) ?? intakes[0];
  const visible =
    filter === "All submissions" ? intakes : intakes.filter((item) => item.status === filter);

  const updateSelected = (key: "currentState" | "desiredState" | "rootCause", value: string) => {
    if (!canEditIntake) return;
    setIntakes((current) =>
      current.map((item) => (item.id === selectedId ? { ...item, [key]: value } : item)),
    );
    setNotice("");
  };

  const createIntake = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const summary = String(formData.get("summary") ?? "").trim();
    if (!title) return;
    const newId = `INT-${Date.now().toString().slice(-6)}`;
    const item: Intake = {
      id: newId,
      title,
      domain: String(formData.get("domain") ?? "Operations"),
      region: String(formData.get("region") ?? "Mexico City"),
      priority: "Medium",
      status: "Needs review",
      source: "New submission · Alex M.",
      summary: summary || "New operations request ready for a first review.",
      currentState: "Describe what's happening today.",
      desiredState: "Describe what good should look like.",
      rootCause: "To be explored with the subject matter expert.",
    };
    try {
      const saved = await saveIntake(item);
      if (intakeAttachment) {
        await uploadSmeAttachment(saved.id, intakeAttachment);
      }
      setIntakes((current) => [saved, ...current]);
      setSelectedId(newId);
      setNewOpen(false);
      setNotice("New intake saved to Supabase.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save the intake.");
    }
  };

  const saveAnalysis = async () => {
    if (!selected || !canEditIntake) return;
    try {
      await updateIntake(selected);
      setNotice("Gap analysis saved to Supabase.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save the gap analysis.");
    }
  };

  if (!selected) return null;

  return (
    <div className="page-stack">
      {loading ? <InlineNotice>Loading SME intakes from Supabase…</InlineNotice> : null}
      {loadError ? <InlineNotice>{loadError}</InlineNotice> : null}
      <div className="intake-page-actions">
        {canEditIntake ? (
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} />
            New intake request
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => setResultsOpen(true)}>
          <Activity size={15} />
          Results
        </Button>
      </div>
      {resultsOpen ? (
        <Modal
          title="Results"
          description="Latest operational KPIs and learning impact."
          className="intake-results-modal"
          onClose={() => setResultsOpen(false)}
        >
          <div className="metrics-grid intake-metrics-grid">
        <MetricCard
          label="Guest review score · cleanliness"
          value={resolveDashboardMetric("Guest review", kpis) || "Not imported"}
          change={
            kpis.find((row) => row.metric.toLowerCase().includes("guest review"))?.change || ""
          }
          note="latest KPI snapshot"
          icon={<BadgeCheck size={17} />}
        />
        <MetricCard
          label="SLA compliance · maintenance"
          value={resolveDashboardMetric("SLA", kpis) || "Not imported"}
          change={kpis.find((row) => row.metric.toLowerCase().includes("sla"))?.change || ""}
          note="latest KPI snapshot"
          icon={<Gauge size={17} />}
          tone="blue"
        />
        <MetricCard
          label="Frontline onboarding speed"
          value={resolveDashboardMetric("onboarding", kpis) || "Not imported"}
          change={kpis.find((row) => row.metric.toLowerCase().includes("onboarding"))?.change || ""}
          note="latest KPI snapshot"
          icon={<Timer size={17} />}
          tone="green"
        />
      </div>
      <Panel
        title="Learning impact"
        subtitle="Microlearning completion vs. guest SLA failures"
        action={
          <span className="chart-period">
            Last 8 weeks <ChevronRight size={13} />
          </span>
        }
      >
        <div className="chart-legend">
          <span>
            <i className="legend-dot legend-coral" />
            SLA failure rate
          </span>
          <span>
            <i className="legend-dot legend-sage" />
            Course completions
          </span>
        </div>
        <div
          className="impact-chart"
          role="img"
          aria-label="Line chart showing guest SLA failures falling while training completion rises"
        >
          <div className="chart-y-labels">
            <span>16%</span>
            <span>12%</span>
            <span>8%</span>
            <span>4%</span>
          </div>
          <svg viewBox="0 0 360 132" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="intakeChartFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#dc8a6e" stopOpacity=".2" />
                <stop offset="100%" stopColor="#dc8a6e" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="chart-gridline" d="M0 16H360M0 48H360M0 80H360M0 112H360" />
            <path
              className="chart-area"
              d="M0 28 C28 30 39 40 56 48 S93 60 112 46 S145 44 168 65 S205 72 224 66 S257 73 280 88 S319 100 360 112 L360 132 L0 132Z"
            />
            <path
              className="chart-line"
              d="M0 28 C28 30 39 40 56 48 S93 60 112 46 S145 44 168 65 S205 72 224 66 S257 73 280 88 S319 100 360 112"
            />
            <path
              className="chart-line chart-line-sage"
              d="M0 115 C36 106 48 110 72 96 S104 100 128 86 S167 88 192 70 S228 74 251 58 S290 54 312 37 S340 35 360 22"
            />
            <circle cx="360" cy="112" r="3.5" className="chart-point" />
          </svg>
          <div className="chart-x-labels">
            <span>Sep 02</span>
            <span>Sep 16</span>
            <span>Sep 30</span>
            <span>Oct 14</span>
            <span>Oct 28</span>
          </div>
        </div>
        <div className="chart-insight">
          <span className="insight-icon">
            <Activity size={14} />
          </span>
          <span>
            <strong>Live learning averages:</strong> Courses {analytics.courseCompletionPct}% ·
            Field {analytics.fieldCompletionPct}% · Leadership {analytics.leadershipCompletionPct}%.
          </span>
        </div>
      </Panel>
        </Modal>
      ) : null}
      {notice ? <SavedNotice message={notice} /> : null}
      <div className="intake-layout">
        <Panel
          title="Intake queue"
          subtitle={`${visible.length} submissions`}
          className="intake-queue-panel"
        >
          <div className="queue-filter">
            <SelectField
              label="Show"
              value={filter}
              options={["All submissions", "Needs review", "In analysis", "Ready for sprint"]}
              onChange={setFilter}
            />
          </div>
          <div className="intake-queue">
            {visible.map((item) => (
              <button
                type="button"
                className={`intake-list-card${selectedId === item.id ? " intake-list-card-active" : ""}`}
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setNotice("");
                }}
              >
                <div className="intake-list-top">
                  <Tag
                    tone={
                      item.priority === "Urgent"
                        ? "coral"
                        : item.priority === "High"
                          ? "amber"
                          : "neutral"
                    }
                  >
                    {item.priority}
                  </Tag>
                  <span>{item.id}</span>
                </div>
                <strong>{item.title}</strong>
                <p>{item.summary}</p>
                <div className="intake-list-bottom">
                  <span>
                    <MapPin size={12} />
                    {item.region}
                  </span>
                  <Tag
                    tone={
                      item.status === "Needs review"
                        ? "amber"
                        : item.status === "Ready for sprint"
                          ? "green"
                          : "blue"
                    }
                  >
                    {item.status}
                  </Tag>
                </div>
              </button>
            ))}
          </div>
          <Button className="queue-new-button" onClick={() => setNewOpen(true)}>
            <Plus size={14} />
            Submit a new operational need
          </Button>
        </Panel>
        <div className="intake-workspace">
          <Panel
            title="Problem framing"
            subtitle="Turn field observations into a clear, measurable need"
            action={
              <Tag tone={selected.status === "Needs review" ? "amber" : "blue"}>
                {selected.status}
              </Tag>
            }
          >
            <div className="intake-detail-header">
              <div className="intake-detail-icon">
                <ClipboardList size={19} />
              </div>
              <div>
                <h3>{selected.title}</h3>
                <div className="detail-meta">
                  <span>{selected.id}</span>
                  <span>·</span>
                  <span>{selected.domain}</span>
                  <span>·</span>
                  <span>{selected.source}</span>
                </div>
              </div>
              <Button variant="quiet" size="small" ariaLabel="More intake actions">
                •••
              </Button>
            </div>
            <p className="intake-summary-text">{selected.summary}</p>
            <div className="compare-grid">
              <label className="field-label">
                <span>
                  Current state <small>What happens today?</small>
                </span>
                <textarea
                  rows={5}
                  value={selected.currentState}
                  disabled={!canEditIntake}
                  onChange={(event) => updateSelected("currentState", event.target.value)}
                />
              </label>
              <label className="field-label">
                <span>
                  Desired state <small>What should happen?</small>
                </span>
                <textarea
                  rows={5}
                  value={selected.desiredState}
                  disabled={!canEditIntake}
                  onChange={(event) => updateSelected("desiredState", event.target.value)}
                />
              </label>
            </div>
            <label className="field-label root-cause-field">
              <span>
                Likely root cause <small>Knowledge, process, access, or tools?</small>
              </span>
              <textarea
                rows={3}
                value={selected.rootCause}
                disabled={!canEditIntake}
                onChange={(event) => updateSelected("rootCause", event.target.value)}
              />
            </label>
          </Panel>
          <Panel
            title="Recommended intervention"
            subtitle="Select the response that best addresses the root cause"
          >
            <div className="intervention-options">
              <button type="button" className="intervention-card intervention-selected">
                <span className="intervention-radio" />
                <span className="intervention-icon">
                  <Play size={16} />
                </span>
                <span>
                  <strong>Microlearning + photo checklist</strong>
                  <small>2–3 minute field lesson · recommended</small>
                </span>
                <Tag tone="green">Best fit</Tag>
              </button>
              <button type="button" className="intervention-card">
                <span className="intervention-radio" />
                <span className="intervention-icon">
                  <FileText size={16} />
                </span>
                <span>
                  <strong>Quick reference job aid</strong>
                  <small>Searchable steps for just-in-time support</small>
                </span>
              </button>
              <button type="button" className="intervention-card">
                <span className="intervention-radio" />
                <span className="intervention-icon">
                  <Wrench size={16} />
                </span>
                <span>
                  <strong>Process or tool change</strong>
                  <small>Escalate outside the learning team</small>
                </span>
              </button>
            </div>
            <div className="objective-footer">
              <div>
                <strong>3 learning objectives</strong>
                <span> · measurable, field-ready outcomes</span>
              </div>
              <Button variant="quiet" size="small">
                Edit objectives
              </Button>
            </div>
            <ul className="objective-list">
              <li>
                <Check size={14} />
                Identify the five critical deep-reset audit checkpoints.
              </li>
              <li>
                <Check size={14} />
                Complete the room reset sequence before the arrival window.
              </li>
              <li>
                <Check size={14} />
                Capture photo proof for each required verification point.
              </li>
            </ul>
          </Panel>
          <div className="intake-footer-actions">
            <span className="helper-note">Changes are saved to Supabase.</span>
            <div>
              <Button onClick={saveAnalysis} disabled={!canEditIntake}>
                <Check size={14} />
                Save analysis
              </Button>
              <Link to="/studio" className="button button-primary button-regular">
                Draft in AI Studio <ArrowRight size={14} />
              </Link>
              <Link to="/sprints" className="button button-dark button-regular">
                Create sprint ticket
              </Link>
            </div>
          </div>
        </div>
      </div>
      {newOpen ? (
        <Modal
          title="New SME intake"
          description="Share a field problem that needs a clearer solution."
          onClose={() => setNewOpen(false)}
        >
          <form className="modal-form" onSubmit={createIntake}>
            <label className="field-label">
              <span>What needs attention?</span>
              <input name="title" placeholder="e.g. Pool heater reset steps" required autoFocus />
            </label>
            <label className="field-label">
              <span>Short context</span>
              <textarea
                name="summary"
                rows={3}
                placeholder="What is happening, and who is affected?"
              />
            </label>
            <div className="modal-two-col">
              <label className="field-label">
                <span>Operational domain</span>
                <select name="domain">
                  <option>Housekeeping</option>
                  <option>Field maintenance</option>
                  <option>Guest services</option>
                  <option>Owner relations</option>
                  <option>Operations</option>
                </select>
              </label>
              <label className="field-label">
                <span>Market</span>
                <select name="region">
                  <option>Mexico City</option>
                  <option>Santiago</option>
                  <option>São Paulo</option>
                  <option>Miami</option>
                </select>
              </label>
            </div>
            <label className="upload-dropzone">
              <Upload size={19} />
              <span>
                <strong>Add notes or a recording</strong>
                <small>
                  {intakeAttachment?.name ||
                    "PDF, Office document, audio, video, or text up to 10 MB."}
                </small>
              </span>
              <input
                type="file"
                aria-label="Attach notes or recording"
                onChange={(event) => setIntakeAttachment(event.target.files?.[0] ?? null)}
              />
            </label>
            <div className="modal-footer">
              <Button onClick={() => setNewOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit">
                <Plus size={14} />
                Create intake
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}

export function StudioPage() {
  const [language, setLanguage] = useState("EN");
  const [format, setFormat] = useState("Microlearning + video script");
  const [activeTab, setActiveTab] = useState("Microlearning script");
  const [generated, setGenerated] = useState(false);
  const [notice, setNotice] = useState("");
  const [generating, setGenerating] = useState(false);
  const [canGenerate, setCanGenerate] = useState(false);
  const [linkedIntakes, setLinkedIntakes] = useState<Intake[]>([]);
  const [linkedIntakeId, setLinkedIntakeId] = useState("");
  const [objective, setObjective] = useState(
    "Train field cleaners on five critical deep-reset checkpoints under five minutes.",
  );
  const [audience, setAudience] = useState("Mobile-first field cleaners · Mexico, Brazil, US");
  const [tone, setTone] = useState(
    "Action-oriented, clear, field-friendly, 6th-grade reading level",
  );
  const [draftTitle, setDraftTitle] = useState("");
  const [draftOutline, setDraftOutline] = useState<string[]>([]);
  const [draftScript, setDraftScript] = useState<string[]>([]);
  const [draftQuiz, setDraftQuiz] = useState<
    Array<{ question: string; choices: string[]; answer: number }>
  >([]);
  const [draftScenario, setDraftScenario] = useState<{
    situation: string;
    choices: Array<{ label: string; feedback: string }>;
  } | null>(null);
  const tabs = [
    "Course outline",
    "Microlearning script",
    "Quiz & checkpoints",
    "Scenario simulation",
  ];
  const formats = [
    "Microlearning + video script",
    "Quick checklist",
    "Branching roleplay",
    "Audio briefing",
  ];

  useEffect(() => {
    let active = true;
    supabase?.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        const profile = await getCurrentProfile(data.session.user);
        if (active) setCanGenerate(profile?.role === "admin");
      } catch {
        if (active) setCanGenerate(false);
      }
    });
    listIntakes()
      .then((rows) => {
        if (!active) return;
        setLinkedIntakes(rows);
        if (rows[0]) setLinkedIntakeId(rows[0].id);
      })
      .catch((error) =>
        setNotice(error instanceof Error ? error.message : "Could not load SME intakes."),
      );
    return () => {
      active = false;
    };
  }, []);

  const generatePrototype = async () => {
    if (!canGenerate) {
      setNotice("AI generation is available to learning admins.");
      return;
    }
    if (!supabase) {
      setNotice("Supabase is not configured.");
      return;
    }
    const selected = linkedIntakes.find((intake) => intake.id === linkedIntakeId);
    if (!selected) {
      setNotice("Select a linked SME intake first.");
      return;
    }
    setGenerating(true);
    setNotice("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error("Please sign in before generating a prototype.");
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          intakeId: selected.id,
          intakeTitle: selected.title,
          objective,
          audience,
          language,
          format,
          tone,
        }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.detail || payload.error || "Gemini generation failed.");
      setGenerated(true);
      setDraftTitle(payload.draft.title);
      setDraftOutline(payload.draft.outline);
      setDraftScript(payload.draft.script);
      setDraftQuiz(payload.draft.quiz);
      setDraftScenario(payload.draft.scenario);
      setNotice("Gemini prototype generated and saved to Supabase.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not generate the prototype.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Content production · Page 03"
        title="AI content & prototyping studio"
        description="Draft practical learning experiences from real operational needs, then refine them with your SMEs."
        actions={
          <>
            <Button
              onClick={() => {
                setGenerated(false);
                setNotice("");
              }}
            >
              <RefreshCw size={14} />
              New generation
            </Button>
            <Button>
              <Layers3 size={14} />
              Prompt library
            </Button>
            <Button>
              <Image size={14} />
              Asset repository
            </Button>
          </>
        }
      />
      {notice ? <SavedNotice message={notice} /> : null}
      <InlineNotice>
        Gemini generates server-side drafts and stores prototypes in Supabase. Asset provider
        generation is not connected yet.
      </InlineNotice>
      <div className="studio-grid">
        <Panel
          title="Source & parameters"
          subtitle="Set the learning context"
          className="studio-source"
        >
          <div className="studio-source-fields">
            <SelectField
              label="Linked SME intake"
              value={linkedIntakeId}
              options={linkedIntakes.map((intake) => intake.id)}
              onChange={(value) => {
                setLinkedIntakeId(value);
                const selected = linkedIntakes.find((intake) => intake.id === value);
                if (selected) setObjective(selected.desiredState);
              }}
            />
            <label className="field-label">
              <span>Learning objective</span>
              <textarea
                rows={3}
                value={objective}
                onChange={(event) => setObjective(event.target.value)}
              />
            </label>
            <label className="field-label">
              <span>Target audience</span>
              <input value={audience} onChange={(event) => setAudience(event.target.value)} />
            </label>
            <div className="field-label">
              <span>Content language</span>
              <div className="language-switch">
                {["EN", "ES", "PT"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={language === item ? "language-active" : ""}
                    onClick={() => setLanguage(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="field-label">
              <span>Output format</span>
              <div className="format-options">
                {formats.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={format === item ? "format-active" : ""}
                    onClick={() => setFormat(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <label className="field-label">
              <span>Tone & reading level</span>
              <textarea rows={2} value={tone} onChange={(event) => setTone(event.target.value)} />
            </label>
            <Button
              variant="primary"
              className="generate-button"
              disabled={generating || !canGenerate}
              onClick={generatePrototype}
            >
              <Sparkles size={15} />
              {generating ? "Generating with Gemini…" : "Generate course prototype"}
            </Button>
          </div>
        </Panel>
        <Panel
          title={
            generated
              ? `Interactive draft · ${draftTitle}`
              : "Interactive draft · module prototype v1.2"
          }
          subtitle={draftTitle || "Property Deep-Reset & Turnover Audit"}
          className="studio-draft"
        >
          <div className="studio-tabs" role="tablist" aria-label="Prototype sections">
            {tabs.map((tab) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={activeTab === tab ? "studio-tab studio-tab-active" : "studio-tab"}
                key={tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          {generated && activeTab === "Microlearning script" ? (
            <div className="draft-content">
              {draftScript.map((section, index) => (
                <div className="draft-section" key={`${section}-${index}`}>
                  <div className="draft-section-heading">
                    <span className="lesson-number">0{index + 1}</span>
                    <div>
                      <h3>Generated section {index + 1}</h3>
                      <small>{index === 0 ? "Opening lesson" : "Learning section"}</small>
                    </div>
                    <Tag tone={index === 0 ? "green" : "amber"}>Generated</Tag>
                  </div>
                  <label className="field-label">
                    <span>Script draft</span>
                    <textarea rows={5} defaultValue={section} />
                  </label>
                </div>
              ))}
            </div>
          ) : activeTab === "Microlearning script" ? (
            <div className="draft-content">
              <div className="draft-section">
                <div className="draft-section-heading">
                  <span className="lesson-number">01</span>
                  <div>
                    <h3>Introduction & the 5 critical checkpoints</h3>
                    <small>0:45 · Opening lesson</small>
                  </div>
                  <Tag tone="green">Ready</Tag>
                </div>
                <label className="field-label">
                  <span>Script draft</span>
                  <textarea
                    rows={5}
                    defaultValue={
                      generated
                        ? `Let's make every reset guest-ready. In the next five minutes, you'll check the five places that are easy to miss: linens and bed dressing, the amenity setup, owner closet and lock, smart lock and Wi-Fi, then the outdoor sweep.\n\nTake each checkpoint in order. If something is missing, record it before you leave the room.`
                        : "Welcome to your Deep-Reset guide. Before guests arrive, we inspect five spots that make or break a stay: 1. Linens & Bed Dressing, 2. Welcome Amenity Staging, 3. Locked Owner Closets, 4. Smart Lock & Wi-Fi Check, 5. Outdoor Area Sweep. Let's look at why skipping one costs five stars…"
                    }
                  />
                </label>
                <div className="visual-direction">
                  <Image size={14} />
                  <span>
                    Visual: show a split-screen of correct staging vs. a missed checkpoint
                  </span>
                </div>
              </div>
              <div className="draft-section">
                <div className="draft-section-heading">
                  <span className="lesson-number">02</span>
                  <div>
                    <h3>Checklist & immediate photo proof</h3>
                    <small>1:15 · Guided practice</small>
                  </div>
                  <Tag tone="amber">Needs edit</Tag>
                </div>
                <label className="field-label">
                  <span>Script draft</span>
                  <textarea
                    rows={3}
                    defaultValue="Open the field checklist. Photograph the made bed, locked owner closet, and staged coffee bar. Compare your photos to each reference before moving to the next room…"
                  />
                </label>
              </div>
              <div className="knowledge-check">
                <strong>Knowledge check · interactive scenario</strong>
                <p>
                  You find the owner's closet unlocked, but there's no lockbox key. What do you do?
                </p>
                <div className="scenario-choices">
                  <button type="button">A&nbsp; Report it and lock manually</button>
                  <button type="button">B&nbsp; Skip and move on</button>
                  <button type="button">C&nbsp; Contact the field lead</button>
                </div>
              </div>
            </div>
          ) : activeTab === "Course outline" ? (
            <div className="outline-list">
              <div className="outline-intro">
                <span className="outline-icon">
                  <BookOpen size={17} />
                </span>
                <div>
                  <strong>{format}</strong>
                  <p>
                    Built for{" "}
                    {language === "EN"
                      ? "English-speaking"
                      : language === "ES"
                        ? "Spanish-speaking"
                        : "Portuguese-speaking"}{" "}
                    field teams · 4 min total
                  </p>
                </div>
                <Tag tone="blue">4 min</Tag>
              </div>
              {[
                "Welcome & why the standard matters",
                "The five-point deep-reset walkthrough",
                "Photo verification: what good looks like",
                "Knowledge check & next action",
              ].map((lesson, index) => (
                <div className="outline-row" key={lesson}>
                  <span>0{index + 1}</span>
                  <strong>{lesson}</strong>
                  <small>{index === 1 ? "1:30" : "0:45"}</small>
                </div>
              ))}
            </div>
          ) : activeTab === "Quiz & checkpoints" ? (
            <div className="knowledge-check-page">
              <span className="section-kicker">KNOWLEDGE CHECK · 01 OF 04</span>
              <h3>Which checkpoints should be photo-verified before you leave?</h3>
              <p>
                Select every required item. Keep the question short enough to answer while standing
                in a property.
              </p>
              {[
                "A made bed and fresh linens",
                "Locked owner closet",
                "Staged welcome amenities",
                "A photo of the supply closet",
              ].map((item, index) => (
                <label className="quiz-option" key={item}>
                  <input type="checkbox" defaultChecked={index < 3} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="scenario-builder">
              <span className="section-kicker">BRANCHING ROLEPLAY · FIELD DECISION</span>
              <div className="scenario-bubble">
                <strong>Situation</strong>
                <p>
                  A guest arrives early while the final room reset is still underway. The cleaner
                  has found a maintenance issue that may delay check-in.
                </p>
              </div>
              <div className="scenario-bubble scenario-reply">
                <strong>Your response</strong>
                <p>
                  Choose an action that protects both the arrival experience and the turnover
                  standard.
                </p>
              </div>
              {[
                "Notify the field lead, share the revised ETA, and secure the room.",
                "Skip the final checklist so the guest can enter now.",
                "Wait until the guest calls again before escalating.",
              ].map((choice, index) => (
                <button type="button" key={choice} className="branch-choice">
                  <span>{String.fromCharCode(65 + index)}</span>
                  {choice}
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          )}
          <div className="studio-footer">
            <Button
              onClick={() =>
                setNotice("The selected section is ready for another local draft pass.")
              }
            >
              <RefreshCw size={14} />
              Regenerate section
            </Button>
            <Button
              onClick={() =>
                setNotice(
                  "SME review is staged locally; sign-in and notifications are not connected.",
                )
              }
            >
              <Send size={14} />
              Approve & send to SME
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                setNotice("Draft marked ready for the library in this preview session.")
              }
            >
              <ArrowUpRight size={14} />
              Prepare for library
            </Button>
          </div>
        </Panel>
        <div className="studio-side-stack">
          <Panel title="Multi-modal assets" subtitle="Linked to this prototype">
            <div className="asset-card">
              <div className="asset-title">
                <Video size={15} />
                <strong>Video avatar script</strong>
                <span className="asset-status">
                  <span className="status-dot" />
                  Ready
                </span>
              </div>
              <p>Generated avatar: Sofia · Spanish/English · 1:30</p>
              <button type="button" className="audio-preview">
                <span>
                  <Play size={13} fill="currentColor" />
                </span>
                <AudioLines size={16} />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <small>01:30</small>
              </button>
            </div>
            <div className="asset-card">
              <div className="asset-title">
                <Image size={15} />
                <strong>Contextual imagery</strong>
                <span className="asset-count">3 concepts</span>
              </div>
              <div className="image-concept-grid">
                <div className="image-concept image-concept-bed">
                  <span>01</span>
                  <small>Bed staging</small>
                </div>
                <div className="image-concept image-concept-closet">
                  <span>02</span>
                  <small>Owner closet</small>
                </div>
                <div className="image-concept image-concept-basket">
                  <span>03</span>
                  <small>Welcome basket</small>
                </div>
              </div>
              <Button size="small" className="asset-regen">
                <RefreshCw size={12} />
                Regenerate visual concepts
              </Button>
            </div>
            <div className="asset-card asset-card-plain">
              <div className="asset-title">
                <FileText size={15} />
                <strong>Field quick-reference sheet</strong>
              </div>
              <p>Drafted · PDF / mobile job aid</p>
            </div>
          </Panel>
          <Panel title="Prompt library shortcuts" subtitle="Consistent, tested starting points">
            <div className="prompt-shortcuts">
              <button
                type="button"
                onClick={() => setNotice("Prompt selected: SME notes to microlearning script.")}
              >
                <FileText size={14} />
                <span>SME notes → microlearning script</span>
                <ArrowUpRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => setNotice("Prompt selected: translate and localize.")}
              >
                <MessageCircle size={14} />
                <span>Translate & localize · ES / PT</span>
                <ArrowUpRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => setNotice("Prompt selected: scenario roleplay simulator.")}
              >
                <Layers3 size={14} />
                <span>Scenario roleplay simulator</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function LibraryPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All audiences");
  const [domain, setDomain] = useState("All domains");
  const [status, setStatus] = useState("All statuses");
  const [previewTitle, setPreviewTitle] = useState("");
  const [courses, setCourses] = useState(catalogCourses);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [profileRole, setProfileRole] = useState("");
  useEffect(() => {
    let active = true;
    supabase?.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        const profile = await getCurrentProfile(data.session.user);
        if (active) setProfileRole(profile?.role || "");
      } catch {
        if (active) setProfileRole("");
      }
    });
    listCourses()
      .then((rows) => {
        if (active) setCourses(rows);
      })
      .catch((error) => {
        if (active)
          setLoadError(
            error instanceof Error ? error.message : "Could not load the course catalog.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const filtered = useMemo(
    () =>
      courses.filter((course) => {
        const matchesText = `${course.title} ${course.domain} ${course.audience}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesRole = role === "All audiences" || course.audience === role;
        const matchesDomain = domain === "All domains" || course.domain === domain;
        const matchesStatus =
          (profileRole !== "field_learner" &&
            (status === "All statuses" || course.status === status)) ||
          (profileRole === "field_learner" && course.status === "Published");
        return matchesText && matchesRole && matchesDomain && matchesStatus;
      }),
    [courses, domain, profileRole, query, role, status],
  );

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Learning catalog · Page 04"
        title="Course & SOP library"
        description="One clear home for field guides, microlearning, leadership paths, and operating standards."
        actions={
          <>
            {profileRole !== "field_learner" ? (
              <Button onClick={() => setPreviewTitle("New course draft")}>
                <Plus size={14} />
                Add new course
              </Button>
            ) : null}
            <Button
              onClick={() =>
                downloadCsv("AvantStay-course-catalog.csv", [
                  ["Course", "Domain", "Audience", "Status"],
                  ...courses.map((course) => [
                    course.title,
                    course.domain,
                    course.audience,
                    course.status,
                  ]),
                ])
              }
            >
              <ArrowDownToLine size={14} />
              Export catalog
            </Button>
          </>
        }
      />
      {loading ? <InlineNotice>Loading courses from Supabase…</InlineNotice> : null}
      {loadError ? <InlineNotice>{loadError}</InlineNotice> : null}
      <div className="library-overview">
        <div>
          <span className="library-overview-number">24</span>
          <span>learning resources</span>
        </div>
        <div>
          <span className="library-overview-number">18</span>
          <span>published & active</span>
        </div>
        <div>
          <span className="library-overview-number">3</span>
          <span>need SME review</span>
        </div>
        <div className="library-healthy">
          <span className="healthy-mark">
            <Check size={13} />
          </span>
          <span>All published SOPs verified within 90 days</span>
        </div>
      </div>
      <Panel
        title="Browse learning resources"
        subtitle={`${filtered.length} resources in the current view`}
        className="catalog-panel"
      >
        <div className="catalog-toolbar">
          <div className="catalog-search">
            <Search size={16} />
            <input
              aria-label="Filter library"
              placeholder="Search courses, SOPs, and job aids"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="catalog-filters">
            <SelectField
              label="Audience"
              value={role}
              options={[
                "All audiences",
                "Field cleaners",
                "Maintenance techs",
                "Guest relations",
                "Market leaders",
              ]}
              onChange={setRole}
            />
            <SelectField
              label="Domain"
              value={domain}
              options={[
                "All domains",
                "Housekeeping",
                "Field maintenance",
                "Guest services",
                "Owner relations",
              ]}
              onChange={setDomain}
            />
            <SelectField
              label="Status"
              value={status}
              options={["All statuses", "Published", "In review", "Draft"]}
              onChange={setStatus}
            />
          </div>
        </div>
        <div className="catalog-status-tabs">
          <button
            type="button"
            className={status === "All statuses" ? "catalog-tab-active" : ""}
            onClick={() => setStatus("All statuses")}
          >
            All resources <span>24</span>
          </button>
          <button
            type="button"
            className={status === "Published" ? "catalog-tab-active" : ""}
            onClick={() => setStatus("Published")}
          >
            Published <span>18</span>
          </button>
          <button
            type="button"
            className={status === "In review" ? "catalog-tab-active" : ""}
            onClick={() => setStatus("In review")}
          >
            Under review <span>3</span>
          </button>
          <button
            type="button"
            className={status === "Draft" ? "catalog-tab-active" : ""}
            onClick={() => setStatus("Draft")}
          >
            Drafts <span>3</span>
          </button>
        </div>
        {filtered.length ? (
          <div className="course-grid">
            {filtered.map((course) => (
              <article className="course-card" key={course.id}>
                <div className={`course-cover course-cover-${course.color}`}>
                  <span className="cover-brand">AV / LEARNING</span>
                  <span className="cover-icon">
                    {course.domain === "Field maintenance" ? (
                      <Wrench size={25} />
                    ) : course.domain === "Guest services" ? (
                      <MessageCircle size={25} />
                    ) : course.domain === "Owner relations" ? (
                      <Users size={25} />
                    ) : (
                      <ListChecks size={25} />
                    )}
                  </span>
                  <span className="cover-label">{course.format}</span>
                </div>
                <div className="course-card-body">
                  <div className="course-title-row">
                    <Tag
                      tone={
                        course.status === "Published"
                          ? "green"
                          : course.status === "In review"
                            ? "amber"
                            : "blue"
                      }
                    >
                      {course.status}
                    </Tag>
                    <span className="course-id">{course.id}</span>
                  </div>
                  <h3>{course.title}</h3>
                  <p>
                    {course.domain} <span>·</span> {course.audience}
                  </p>
                  <div className="course-meta">
                    <span>
                      <BookOpen size={13} />
                      {course.format}
                    </span>
                    <span>
                      <MapPin size={13} />
                      {course.language}
                    </span>
                  </div>
                  <div className="course-bottom">
                    <span>
                      {course.status === "Published" ? (
                        <>
                          <strong>{course.completion}</strong> completion
                        </>
                      ) : (
                        `Updated ${course.updated}`
                      )}
                    </span>
                    <span className="course-updated">{course.updated}</span>
                  </div>
                  <div className="course-actions">
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => setPreviewTitle(course.title)}
                    >
                      <Play size={13} />
                      View module
                    </Button>
                    <Button
                      size="small"
                      variant="quiet"
                      onClick={() => setPreviewTitle(`${course.title} · details`)}
                    >
                      •••
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={22} />
            <strong>No resources match those filters</strong>
            <span>Try a different title, audience, or domain.</span>
          </div>
        )}
      </Panel>
      {previewTitle ? (
        <Modal
          title={previewTitle}
          description="Preview content from the learning catalog."
          onClose={() => setPreviewTitle("")}
        >
          <div className="module-preview">
            <span className="module-preview-art">
              <BookOpen size={26} />
            </span>
            <div>
              <h3>{previewTitle}</h3>
              <p>
                This module preview is available in the prototype. Learner progress and publishing
                will connect when cloud data is added.
              </p>
              <div className="module-preview-meta">
                <Tag tone="green">Published preview</Tag>
                <span>
                  <Clock3 size={13} />4 min
                </span>
                <span>
                  <MapPin size={13} />
                  EN · ES
                </span>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <Button onClick={() => setPreviewTitle("")}>Close preview</Button>
            <Link to="/field" className="button button-primary button-regular">
              Open field view <ArrowRight size={14} />
            </Link>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

const fieldSteps = [
  {
    title: "Fresh linens and bed dressing",
    detail: "Check corners, pillows, and the final bed presentation.",
    photo: true,
  },
  {
    title: "Welcome amenities staged",
    detail: "Use the property reference for placement and quantity.",
    photo: true,
  },
  { title: "Owner closet locked", detail: "Test the latch before leaving the room.", photo: false },
  {
    title: "Smart lock and Wi-Fi tested",
    detail: "Confirm the guest code and network are ready.",
    photo: false,
  },
  {
    title: "Outdoor area swept",
    detail: "Clear visible debris and verify patio seating.",
    photo: true,
  },
];

const fieldQueueKey = "innwise-field-submission-queue";

function queueFieldSubmission(payload: {
  moduleId: string;
  status: "In progress" | "Completed";
  progressPct: number;
  photoPaths: string[];
}) {
  const existing = JSON.parse(localStorage.getItem(fieldQueueKey) || "[]") as (typeof payload)[];
  localStorage.setItem(fieldQueueKey, JSON.stringify([...existing, payload]));
}

export function FieldPage() {
  const [checked, setChecked] = useState<boolean[]>([true, false, false, false, false]);
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("Property Deep-Reset Audit");
  const [completed, setCompleted] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const [photoUploadError, setPhotoUploadError] = useState("");
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [region, setRegion] = useState("Mexico City");
  const [language, setLanguage] = useState("EN");
  const [steps, setSteps] = useState(fieldSteps);
  const [fieldNotice, setFieldNotice] = useState("");
  const [offlineQueued, setOfflineQueued] = useState(false);
  useEffect(() => {
    let active = true;
    listFieldChecklist("Property Deep-Reset Audit")
      .then((rows) => {
        if (!active || !rows.length) return;
        setSteps(
          rows.map((row) => ({
            title: row.instruction,
            detail: row.detail || "",
            photo: row.requires_photo,
          })),
        );
        setChecked((current) =>
          current
            .slice(0, rows.length)
            .concat(Array(Math.max(0, rows.length - current.length)).fill(false)),
        );
      })
      .catch(() => undefined);
    listFieldProgress()
      .then((rows) => {
        if (!active || !rows.length) return;
        const latest = rows.find((row) => row.module_id === "Property Deep-Reset Audit");
        if (!latest) return;
        setCompleted(latest.status === "Completed");
        setPhotoPaths(latest.photo_storage_paths || []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const flushQueue = async () => {
      if (!navigator.onLine) return;
      const queue = JSON.parse(localStorage.getItem(fieldQueueKey) || "[]") as Array<{
        moduleId: string;
        status: "In progress" | "Completed";
        progressPct: number;
        photoPaths: string[];
      }>;
      if (!queue.length) return;
      try {
        for (const payload of queue) {
          await saveFieldSubmission(payload);
        }
        localStorage.removeItem(fieldQueueKey);
        setOfflineQueued(false);
        setFieldNotice("Offline field progress synced to Supabase.");
      } catch {
        setOfflineQueued(true);
      }
    };
    void flushQueue();
    window.addEventListener("online", flushQueue);
    return () => window.removeEventListener("online", flushQueue);
  }, []);

  const persistProgress = async (
    nextChecked: boolean[],
    status: "In progress" | "Completed" = "In progress",
  ) => {
    const nextProgress = calculateProgress(nextChecked.filter(Boolean).length, steps.length);
    const payload = { moduleId: selectedModule, status, progressPct: nextProgress, photoPaths };
    try {
      if (!navigator.onLine) throw new Error("Offline");
      await saveFieldSubmission(payload);
      setOfflineQueued(false);
    } catch {
      queueFieldSubmission(payload);
      setOfflineQueued(true);
      setFieldNotice("Progress queued locally and will sync when online.");
    }
  };

  const progress = calculateProgress(checked.filter(Boolean).length, steps.length);
  const matches = [
    "Property Deep-Reset Audit",
    "Smart Lock Offline Recovery",
    "Pool Heater Emergency Reset",
    "Guest Arrival Ready Checklist",
  ].filter((title) => title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Frontline learner experience · Page 05"
        title="Mobile field learning"
        description="A field-ready experience for cleaners, turnover staff, and maintenance teams."
        actions={
          <>
            <select
              className="field-top-select"
              aria-label="Field region"
              value={region}
              onChange={(event) => setRegion(event.target.value)}
            >
              <option>Mexico City</option>
              <option>Santiago</option>
              <option>São Paulo</option>
              <option>Miami</option>
            </select>
            <select
              className="field-top-select"
              aria-label="Field language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option value="EN">English</option>
              <option value="ES">Español</option>
              <option value="PT">Português</option>
            </select>
          </>
        }
      />
      <div className="field-preview-layout">
        <section className="phone-frame" aria-label="Mobile learner preview">
          <div className="phone-notch" />
          <div className="phone-screen">
            <div className="phone-status">
              <span>9:41</span>
              <span>●●● &nbsp; ▰</span>
            </div>
            <div className="phone-topline">
              <span className="field-brand-mark">a</span>
              <span>FIELD LEARNING</span>
              <span className="field-avatar">MG</span>
            </div>
            <div className="phone-welcome">
              <small>MONDAY, OCTOBER 26</small>
              <h2>
                Good morning,
                <br />
                María <span>☀</span>
              </h2>
              <p>Ready to make every arrival feel like a five-star stay?</p>
            </div>
            <div className="phone-search">
              <Search size={16} />
              <input
                aria-label="Search field guides"
                placeholder="Search a problem or device"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            {search ? (
              <div className="field-search-results">
                {matches.map((title) => (
                  <button
                    type="button"
                    key={title}
                    onClick={() => {
                      setSelectedModule(title);
                      setSearch("");
                    }}
                  >
                    <Search size={13} />
                    {title}
                    <ChevronRight size={12} />
                  </button>
                ))}
                {matches.length === 0 ? <span>No matching quick guides</span> : null}
              </div>
            ) : null}
            <div className="phone-section-heading">
              <span>Today’s quick guides</span>
              <button type="button">See all</button>
            </div>
            <div className="field-module-card">
              <div className="field-module-art">
                <span>
                  <ListChecks size={18} />
                </span>
                <small>4 MIN · HOUSEKEEPING</small>
                <span className="field-module-play">
                  <Play size={13} fill="currentColor" />
                </span>
              </div>
              <div className="field-module-copy">
                <Tag tone="coral">Recommended</Tag>
                <h3>{selectedModule}</h3>
                <p>Five checkpoints before every guest arrival.</p>
                <div className="field-module-foot">
                  <span>EN · ES · PT</span>
                  <span>
                    <Clock3 size={12} />4 min
                  </span>
                </div>
              </div>
            </div>
            <div className="phone-section-heading">
              <span>Assigned this week</span>
              <span className="assignment-count">3</span>
            </div>
            <div className="phone-assigned-row">
              <span className="phone-assigned-icon">
                <Wrench size={15} />
              </span>
              <span>
                <strong>Smart Lock Offline Recovery</strong>
                <small>Field maintenance · 3 min</small>
              </span>
              <ChevronRight size={15} />
            </div>
            <div className="phone-assigned-row">
              <span className="phone-assigned-icon phone-assigned-icon-blue">
                <Video size={15} />
              </span>
              <span>
                <strong>Guest-ready room walkthrough</strong>
                <small>Microlearning · 2 min</small>
              </span>
              <ChevronRight size={15} />
            </div>
            <div className="phone-bottom-nav">
              <span className="bottom-nav-active">
                <LayoutDashboard size={15} />
                Today
              </span>
              <span>
                <Search size={15} />
                Search
              </span>
              <span>
                <CheckCircle2 size={15} />
                My progress
              </span>
            </div>
          </div>
        </section>
        <div className="field-side-stack">
          <Panel
            title="Active field checklist"
            subtitle="Property Deep-Reset Audit · Unit 204"
            action={
              <Tag tone={completed ? "green" : "blue"}>
                {completed ? "Completed" : `${progress}% complete`}
              </Tag>
            }
          >
            <div className="field-task-heading">
              <div>
                <span className="task-category">
                  <ListChecks size={13} />
                  TURNOVER · CHECKLIST
                </span>
                <h3>Five-point guest-ready reset</h3>
                <p>Follow each step in order. Add proof photos where marked.</p>
              </div>
              <div className="task-time">
                <Clock3 size={14} />
                <span>4–5 min</span>
              </div>
            </div>
            {fieldNotice ? <SavedNotice message={fieldNotice} /> : null}
            {offlineQueued ? (
              <InlineNotice>
                Offline changes are queued on this device and will sync when connected.
              </InlineNotice>
            ) : null}
            <ProgressBar
              value={progress}
              label={`${checked.filter(Boolean).length} of ${steps.length} steps`}
            />
            <div className="field-checklist">
              {steps.map((step, index) => (
                <label
                  key={step.title}
                  className={`checklist-step${checked[index] ? " checklist-step-done" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked[index] ?? false}
                    onChange={(event) => {
                      const next = checked.map((value, stepIndex) =>
                        stepIndex === index ? event.target.checked : value,
                      );
                      setChecked(next);
                      setCompleted(false);
                      void persistProgress(next, "In progress");
                    }}
                  />
                  <span className="step-checkmark">
                    <Check size={13} />
                  </span>
                  <span className="checklist-step-copy">
                    <strong>{step.title}</strong>
                    <small>{step.detail}</small>
                    {step.photo ? (
                      <span className="photo-required">
                        <Image size={12} />
                        Photo proof required
                      </span>
                    ) : null}
                  </span>
                  <ChevronRight size={15} className="step-chevron" />
                </label>
              ))}
            </div>
            <div className="photo-proof-box">
              <div className="photo-proof-icon">
                <Image size={17} />
              </div>
              <div>
                <strong>{photoName || "Photo proof"}</strong>
                <small>
                  {photoUploadError ||
                    (photoName
                      ? "Uploaded to private Supabase Storage"
                      : "Add a photo of the completed reset checkpoints.")}
                </small>
              </div>
              <label className="button button-secondary button-small">
                <Upload size={13} />
                Add photo
                <input
                  aria-label="Add photo proof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    setPhotoUploadError("");
                    try {
                      const path = await uploadFieldPhoto(selectedModule, file);
                      setPhotoPaths((current) => [...current, path]);
                      setPhotoName(file.name);
                    } catch (error) {
                      setPhotoUploadError(
                        error instanceof Error ? error.message : "Could not upload the photo.",
                      );
                    }
                  }}
                />
              </label>
            </div>
            <div className="field-task-footer">
              <span className="helper-note">
                <ShieldCheck size={14} />
                Progress is saved to Supabase or queued offline.
              </span>
              <Button
                variant="primary"
                disabled={progress < 100}
                onClick={async () => {
                  try {
                    if (!navigator.onLine) throw new Error("Offline");
                    await saveFieldSubmission({
                      moduleId: selectedModule,
                      status: "Completed",
                      progressPct: progress,
                      photoPaths,
                    });
                    setCompleted(true);
                    setFieldNotice("Checklist completed and saved to Supabase.");
                  } catch {
                    queueFieldSubmission({
                      moduleId: selectedModule,
                      status: "Completed",
                      progressPct: progress,
                      photoPaths,
                    });
                    setCompleted(true);
                    setOfflineQueued(true);
                    setFieldNotice("Checklist completed locally and queued for sync.");
                  }
                }}
              >
                {completed ? (
                  <>
                    <Check size={14} />
                    Checklist complete
                  </>
                ) : (
                  <>
                    Complete checklist <ArrowRight size={14} />
                  </>
                )}
              </Button>
            </div>
          </Panel>
          <div className="field-right-grid">
            <Panel title="My field progress" subtitle="This week">
              <div className="field-stat-line">
                <span className="field-stat-big">{completed ? "1 / 1" : "0 / 1"}</span>
                <span className="field-stat-caption">learning tasks complete</span>
              </div>
              <ProgressBar
                value={completed ? 100 : progress}
                label={`${completed ? 100 : progress}%`}
              />
              <div className="field-progress-footer">
                <span>{completed ? "No tasks remaining" : "1 task remaining"}</span>
                <span className="streak-label">
                  <Flame size={13} />
                  Field activity
                </span>
              </div>
            </Panel>
            <Panel title="Need a hand?" subtitle="Get help while you’re on site">
              <div className="help-actions">
                <button
                  type="button"
                  onClick={() => setFieldNotice(`Field lead contact request staged for ${region}.`)}
                >
                  <MessageCircle size={14} />
                  <span>Contact field lead</span>
                  <ArrowUpRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFieldNotice(
                      `Safety report is ready for ${region}; backend escalation is pending.`,
                    )
                  }
                >
                  <CircleAlert size={14} />
                  <span>Report a safety issue</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}

const pathMilestones = [
  {
    phase: "FOUNDATIONS",
    title: "How AvantStay works",
    description: "Our guest promise, owner relationships, and market model",
    day: "Day 1",
    duration: "20 min",
    done: true,
  },
  {
    phase: "FIELD OPERATIONS",
    title: "Turnovers, quality & SLAs",
    description: "The operating rhythm behind a five-star arrival",
    day: "Days 2–7",
    duration: "45 min",
    done: true,
  },
  {
    phase: "MARKET LEADERSHIP",
    title: "Run your market with confidence",
    description: "People, P&L, and performance coaching",
    day: "Days 8–30",
    duration: "1.5 hrs",
    done: false,
  },
  {
    phase: "OWNER RELATIONS",
    title: "Build lasting owner partnerships",
    description: "Communicate clearly and protect retention",
    day: "Days 31–60",
    duration: "55 min",
    done: false,
  },
];

export function LeadershipPage() {
  const [done, setDone] = useState(pathMilestones.map((milestone) => milestone.done));
  const [decision, setDecision] = useState("");
  const [showScenario, setShowScenario] = useState(true);
  const [leadershipMilestones, setLeadershipMilestones] = useState(pathMilestones);
  const [leadershipNotice, setLeadershipNotice] = useState("");
  const [briefings, setBriefings] = useState([
    {
      id: "briefing-1",
      title: "October market health: what changed",
      format_type: "Read · 6 min",
      storage_path: null,
    },
    {
      id: "briefing-2",
      title: "Owner trust starts with the handoff",
      format_type: "Video · 4 min",
      storage_path: null,
    },
  ]);
  useEffect(() => {
    let active = true;
    listLeadershipMilestones()
      .then((rows) => {
        if (!active || !rows.length) return;
        setLeadershipMilestones(
          rows.map((row) => ({
            phase: row.phase_label,
            title: row.title,
            description: row.description,
            day: row.day_range,
            duration: row.duration_text,
            done: row.completed,
            id: row.id,
          })),
        );
        setDone(rows.map((row) => row.completed));
      })
      .catch((error) => {
        if (active)
          setLeadershipNotice(
            error instanceof Error ? error.message : "Could not load leadership progress.",
          );
      });
    listExecutiveBriefings()
      .then((rows) => {
        if (active && rows.length) setBriefings(rows);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const progress = calculateProgress(done.filter(Boolean).length, leadershipMilestones.length);
  const selectedFeedback =
    decision === "owner"
      ? "Good call. Acknowledge the disruption, share a clear service recovery plan, and follow up with the owner before the next check-in."
      : decision === "delay"
        ? "This protects the immediate schedule, but leaves the owner without context. Pair operational fixes with proactive communication."
        : decision === "dismiss"
          ? "A quick close may save time today, but unresolved repeat issues can put the relationship at risk. Escalate with evidence and a next step."
          : "Choose a response to see how it affects service recovery and owner trust.";
  const chooseDecision = async (choice: "owner" | "delay" | "dismiss") => {
    setDecision(choice);
    const feedback =
      choice === "owner"
        ? "Good call. Acknowledge the disruption, share a clear service recovery plan, and follow up with the owner before the next check-in."
        : choice === "delay"
          ? "This protects the immediate schedule, but leaves the owner without context. Pair operational fixes with proactive communication."
          : "A quick close may save time today, but unresolved repeat issues can put the relationship at risk. Escalate with evidence and a next step.";
    const impact = choice === "owner" ? "Strong" : "Developing";
    try {
      await saveScenarioAttempt(choice, feedback, impact);
      setLeadershipNotice("Scenario choice saved.");
    } catch (error) {
      setLeadershipNotice(
        error instanceof Error ? error.message : "Could not save the scenario choice.",
      );
    }
  };

  return (
    <div className="page-stack">
      {leadershipNotice ? <SavedNotice message={leadershipNotice} /> : null}
      <div className="leadership-hero">
        <div className="leadership-hero-copy">
          <h2>
            Build your first 90 days
            <br />
            with confidence.
          </h2>
          <p>
            A guided path for Market Directors. Learn the operating model, practice the hard
            moments, and lead your market with clarity.
          </p>
          <div className="leadership-hero-meta">
            <span>
              <CalendarDays size={14} />
              Day 18 of 90
            </span>
            <span>
              <Clock3 size={14} />
              5.5 hours total
            </span>
            <span>
              <MapPin size={14} />
              Mexico City
            </span>
          </div>
        </div>
        <div className="leadership-hero-progress">
          <div
            className="ring-progress"
            style={{ "--progress": `${progress * 3.6}deg` } as CSSProperties}
          >
            <span>
              <strong>{progress}%</strong>
              <small>complete</small>
            </span>
          </div>
          <p>
            You're building a strong start.
            <br />
            <strong>
              {done.filter(Boolean).length} of {done.length} phases complete
            </strong>
          </p>
        </div>
        <div className="hero-decoration hero-decoration-one" />
        <div className="hero-decoration hero-decoration-two" />
      </div>
      <div className="leadership-two-col">
        <Panel
          title="Your 90-day learning path"
          subtitle="Market Director · updated for current operating standards"
          action={
            <Button size="small">
              <Plus size={13} />
              Manage curriculum
            </Button>
          }
        >
          <div className="milestone-list" id="learning-path">
            {leadershipMilestones.map((milestone, index) => (
              <article
                className={`milestone-row${done[index] ? " milestone-complete" : ""}`}
                key={milestone.title}
              >
                <div className="milestone-track">
                  <span className="milestone-node">
                    {done[index] ? <Check size={13} /> : `0${index + 1}`}
                  </span>
                  {index < leadershipMilestones.length - 1 ? (
                    <span className="milestone-connector" />
                  ) : null}
                </div>
                <div className="milestone-main">
                  <div className="milestone-phase-line">
                    <span>{milestone.phase}</span>
                    <Tag tone={done[index] ? "green" : index === 2 ? "coral" : "neutral"}>
                      {done[index] ? "Completed" : index === 2 ? "In progress" : "Upcoming"}
                    </Tag>
                  </div>
                  <h3>{milestone.title}</h3>
                  <p>{milestone.description}</p>
                  <div className="milestone-meta">
                    <span>
                      <CalendarDays size={12} />
                      {milestone.day}
                    </span>
                    <span>
                      <Clock3 size={12} />
                      {milestone.duration}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextCompleted = !done[index];
                        setDone((current) =>
                          current.map((value, stepIndex) =>
                            stepIndex === index ? nextCompleted : value,
                          ),
                        );
                        const milestoneId = "id" in milestone ? String(milestone.id) : "";
                        try {
                          if (milestoneId)
                            await setLeadershipMilestoneComplete(milestoneId, nextCompleted);
                          setLeadershipNotice(
                            nextCompleted
                              ? "Milestone completed and saved."
                              : "Milestone reopened.",
                          );
                        } catch (error) {
                          setLeadershipNotice(
                            error instanceof Error
                              ? error.message
                              : "Could not update milestone progress.",
                          );
                        }
                      }}
                    >
                      {done[index] ? "Mark incomplete" : "Mark complete"}
                    </button>
                  </div>
                </div>
                <ChevronRight size={15} className="milestone-chevron" />
              </article>
            ))}
          </div>
        </Panel>
        <div className="page-stack">
          {showScenario ? (
            <Panel
              title="Practice a leadership moment"
              subtitle="Scenario simulation · Owner relations"
              action={
                <Button
                  size="small"
                  ariaLabel="Pause scenario"
                  onClick={() => setShowScenario(false)}
                >
                  <Pause size={13} />
                  Pause
                </Button>
              }
            >
              <div className="scenario-intro">
                <span className="scenario-icon">
                  <MessageCircle size={17} />
                </span>
                <p>
                  A homeowner is considering ending their partnership after three HVAC delays this
                  month. A guest arrives tomorrow, and your team is already at capacity.
                </p>
              </div>
              <span className="scenario-question">How do you respond first?</span>
              <div className="leadership-choices">
                <button
                  type="button"
                  className={decision === "owner" ? "leadership-choice-selected" : ""}
                  onClick={() => void chooseDecision("owner")}
                >
                  <span>A</span>
                  <span>
                    Call the owner, acknowledge the pattern, and share a recovery plan with clear
                    next steps.
                  </span>
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className={decision === "delay" ? "leadership-choice-selected" : ""}
                  onClick={() => void chooseDecision("delay")}
                >
                  <span>B</span>
                  <span>
                    Focus on assigning a technician now, then update the owner after the repair.
                  </span>
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className={decision === "dismiss" ? "leadership-choice-selected" : ""}
                  onClick={() => void chooseDecision("dismiss")}
                >
                  <span>C</span>
                  <span>Explain the vendor delay and ask for more time before escalating.</span>
                  <ChevronRight size={14} />
                </button>
              </div>
              <div className={`scenario-feedback${decision ? " scenario-feedback-active" : ""}`}>
                <span>
                  <Lightbulb size={14} />
                </span>
                <p>{selectedFeedback}</p>
              </div>
              <div className="scenario-score">
                <span>
                  <Target size={14} />
                  Relationship impact
                </span>
                <span className="score-dots">
                  <i className={decision === "owner" || decision === "delay" ? "score-on" : ""} />
                  <i className={decision === "owner" ? "score-on" : ""} />
                  <i className={decision === "owner" ? "score-on" : ""} />
                  <i />
                </span>
                <span>
                  {decision
                    ? decision === "owner"
                      ? "Strong"
                      : "Developing"
                    : "Choose a response"}
                </span>
              </div>
            </Panel>
          ) : (
            <Panel
              title="Scenario practice"
              subtitle="Practice responding to the moments that matter"
              action={
                <Button size="small" onClick={() => setShowScenario(true)}>
                  <Play size={13} />
                  Resume
                </Button>
              }
            >
              <div className="empty-state">
                <Play size={22} />
                <strong>Scenario practice is paused</strong>
              </div>
            </Panel>
          )}
          <Panel
            title="Executive briefings"
            subtitle="Short reads for your next market conversation"
            action={
              <button type="button" className="text-link">
                View all <ArrowRight size={13} />
              </button>
            }
          >
            <div className="briefing-list">
              {briefings.map((briefing, index) => (
                <button
                  type="button"
                  className="briefing-item"
                  key={briefing.id}
                  onClick={() =>
                    setLeadershipNotice(
                      briefing.storage_path
                        ? "Executive briefing download is ready."
                        : `${briefing.title} is ready for the executive library.`,
                    )
                  }
                >
                  <span
                    className={index % 2 ? "briefing-icon briefing-icon-coral" : "briefing-icon"}
                  >
                    {index % 2 ? <Video size={16} /> : <FileText size={16} />}
                  </span>
                  <span>
                    <strong>{briefing.title}</strong>
                    <small>{briefing.format_type}</small>
                  </span>
                  {index % 2 ? <Play size={14} /> : <ArrowDownToLine size={15} />}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function SprintPage() {
  const [cards, setCards] = useState(initialSprintCards);
  const [newOpen, setNewOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<SprintCard | null>(null);
  const [signoffsOpen, setSignoffsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeSequence, setNoticeSequence] = useState(0);
  const [noticeLeaving, setNoticeLeaving] = useState(false);
  const [filter, setFilter] = useState("All domains");
  const [sprintPeriod, setSprintPeriod] = useState<"current" | "past" | "future">("current");
  const [selectedAssignee, setSelectedAssignee] = useState("All assignees");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [canManageSprints, setCanManageSprints] = useState(false);
  const [canSignoffSprints, setCanSignoffSprints] = useState(false);
  const [signoffs, setSignoffs] = useState<
    Array<{
      id: string;
      sprint_item_id: string;
      sme_name: string | null;
      status: string;
      feedback_notes: string | null;
      due_date: string | null;
      signed_off_at: string | null;
    }>
  >([]);
  const showNotice = (message: string) => {
    setNotice(message);
    setNoticeLeaving(false);
    setNoticeSequence((sequence) => sequence + 1);
  };
  useEffect(() => {
    if (!notice) return;
    const leaveTimer = window.setTimeout(() => setNoticeLeaving(true), 3650);
    const clearTimer = window.setTimeout(() => setNotice(""), 4000);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(clearTimer);
    };
  }, [notice, noticeSequence]);
  useEffect(() => {
    let active = true;
    supabase?.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        const profile = await getCurrentProfile(data.session.user);
        if (active) {
          setCanManageSprints(profile?.role === "admin");
          setCanSignoffSprints(profile?.role === "admin" || profile?.role === "sme");
        }
      } catch {
        if (active) {
          setCanManageSprints(false);
          setCanSignoffSprints(false);
        }
      }
    });
    listSprintItems()
      .then((rows) => {
        if (active) setCards(rows);
      })
      .catch((error) => {
        if (active)
          setLoadError(error instanceof Error ? error.message : "Could not load sprint items.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    listSprintSignoffs()
      .then((rows) => {
        if (active) setSignoffs(rows);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const sprintNumbers = cards.flatMap((card) => {
    const sprintNumber = card.sprintId?.match(/\d+/)?.[0];
    return sprintNumber ? [Number(sprintNumber)] : [];
  });
  const previousSprintNumber = Math.max(...sprintNumbers.filter((number) => number < 4), -Infinity);
  const futureSprintNumber = Math.min(...sprintNumbers.filter((number) => number > 4), Infinity);
  const filteredCards = cards.filter((card) => {
    const sprintNumberText = card.sprintId?.match(/\d+/)?.[0];
    const sprintNumber = sprintNumberText ? Number(sprintNumberText) : 4;
    const matchesPeriod = sprintNumberText
      ? sprintPeriod === "current"
        ? sprintNumber === 4
        : sprintPeriod === "past"
          ? sprintNumber === previousSprintNumber
          : sprintNumber === futureSprintNumber
      : sprintPeriod === "current";
    const matchesDomain = filter === "All domains" || card.domain === filter;
    const matchesAssignee = selectedAssignee === "All assignees" || card.sme === selectedAssignee;
    return matchesPeriod && matchesDomain && matchesAssignee;
  });
  const assignees = [...new Set(cards.map((card) => card.sme).filter(Boolean))].sort();
  const periodLabel =
    sprintPeriod === "past"
      ? "Past Sprint"
      : sprintPeriod === "future"
        ? "Future Sprint"
        : "Current sprint";
  const moveCardToStage = async (card: SprintCard, next: SprintCard["stage"]) => {
    if (next === card.stage) return;
    const moved = { ...card, stage: next, updatedAt: new Date().toISOString() };
    try {
      await updateSprintItem(moved);
      await recordSprintMove(moved, card.stage, next);
      await ensureSprintSignoff(moved);
      setCards((current) => current.map((item) => (item.id === card.id ? moved : item)));
      if (next === "SME Review") {
        const signoffs = await listSprintSignoffs();
        setSignoffs(signoffs);
      }
      showNotice(`${card.title} moved to ${next}.`);
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "Could not move the sprint item.");
    }
  };
  const saveCardEdits = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCard) return;
    const formData = new FormData(event.currentTarget);
    const updated: SprintCard = {
      ...editingCard,
      title: String(formData.get("title") ?? "").trim() || editingCard.title,
      domain: String(formData.get("domain") ?? editingCard.domain),
      sme: String(formData.get("sme") ?? editingCard.sme),
      priority: String(formData.get("priority") ?? editingCard.priority),
      note: String(formData.get("description") ?? "").trim() || editingCard.note,
      stage: String(formData.get("stage") ?? editingCard.stage) as SprintCard["stage"],
      updatedAt: new Date().toISOString(),
    };
    try {
      await updateSprintItem(updated);
      setCards((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setEditingCard(null);
      showNotice(`${updated.title} updated.`);
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "Could not update the sprint item.");
    }
  };

  const createCard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!title) return;
    const card: SprintCard = {
      id: `SP-${Date.now().toString().slice(-6)}`,
      title,
      domain: String(formData.get("domain") ?? "Operations"),
      sme: String(formData.get("sme") ?? "Unassigned"),
      priority: String(formData.get("priority") ?? "Medium"),
      note: description || "New sprint item · ready for intake",
      stage: "Backlog / Intake",
    };
    try {
      const dueDate = String(formData.get("dueDate") ?? "");
      const saved = await createSprintItem(card, "SPR-4", dueDate || undefined);
      setCards((current) => [saved, ...current]);
      setNewOpen(false);
      showNotice("New sprint item saved to Supabase.");
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "Could not save the sprint item.");
    }
  };

  return (
    <div className="page-stack sprint-page">
      {loading ? <InlineNotice>Loading sprint items from Supabase…</InlineNotice> : null}
      {loadError ? <InlineNotice>{loadError}</InlineNotice> : null}
      <div className="sprint-overview">
        {notice ? (
          <div
            className={`sprint-toast${noticeLeaving ? " sprint-toast-exit" : ""}`}
            role="status"
            aria-live="polite"
          >
            <Check size={14} aria-hidden="true" />
            {notice}
          </div>
        ) : null}
        <div className="sprint-view-filters">
          <div className="sprint-control-menu sprint-period-menu">
            <button
              type="button"
              className="sprint-filter-pill"
              aria-label={`Sprint period filter. Showing ${periodLabel}. Choose a period.`}
              aria-haspopup="true"
              onClick={() => setSprintPeriod("current")}
            >
              Current Sprint
            </button>
            <div className="sprint-period-options">
              <button
                type="button"
                className={`sprint-period-option${sprintPeriod === "past" ? " sprint-period-option-active" : ""}`}
                aria-pressed={sprintPeriod === "past"}
                onClick={() => setSprintPeriod("past")}
              >
                Past Sprint
              </button>
              <button
                type="button"
                className={`sprint-period-option${sprintPeriod === "future" ? " sprint-period-option-active" : ""}`}
                aria-pressed={sprintPeriod === "future"}
                onClick={() => setSprintPeriod("future")}
              >
                Future Sprint
              </button>
            </div>
          </div>
          <div className="sprint-control-menu sprint-domain-menu">
            <button
              type="button"
              className="sprint-filter-pill"
              aria-label={`Filter by domain${filter === "All domains" ? "" : `: ${filter}`}`}
              aria-haspopup="true"
            >
              By Domain
              {filter !== "All domains" ? (
                <span className="sprint-filter-selection">{filter}</span>
              ) : null}
            </button>
            <div className="sprint-domain-options">
              {[
                "All domains",
                "Housekeeping",
                "Maintenance",
                "Field tech",
                "Guest services",
                "Leadership",
                "Owner relations",
                "Operations",
                "Onboarding",
              ].map((domain) => (
                <button
                  type="button"
                  className={`sprint-domain-option${filter === domain ? " sprint-domain-option-active" : ""}`}
                  key={domain}
                  onClick={() => setFilter(domain)}
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>
          <div className="sprint-control-menu sprint-assignee-menu">
            <button
              type="button"
              className="sprint-filter-pill"
              aria-label={`Filter by assignee${selectedAssignee === "All assignees" ? "" : `: ${selectedAssignee}`}`}
              aria-haspopup="true"
            >
              By Assignee
              {selectedAssignee !== "All assignees" ? (
                <span className="sprint-filter-selection">{selectedAssignee}</span>
              ) : null}
            </button>
            <div className="sprint-assignee-options">
              {["All assignees", ...assignees].map((assignee) => (
                <button
                  type="button"
                  className={`sprint-assignee-option${selectedAssignee === assignee ? " sprint-assignee-option-active" : ""}`}
                  key={assignee}
                  onClick={() => setSelectedAssignee(assignee)}
                >
                  {assignee}
                </button>
              ))}
            </div>
          </div>
          <div className="sprint-view-actions">
            <Button
              className="sprint-action-pill"
              ariaLabel="Open SME sign-off tracker"
              onClick={() => setSignoffsOpen(true)}
            >
              <Users size={14} />
              <span className="sprint-action-label">SME sign-off tracker</span>
            </Button>
            {canManageSprints ? (
              <Button
                className="sprint-action-pill"
                variant="primary"
                ariaLabel="Create new sprint item"
                onClick={() => setNewOpen(true)}
              >
                <Plus size={14} />
                <span className="sprint-action-label">New Item</span>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {filteredCards.length === 0 ? (
        <div className="sprint-filter-empty">
          No work items found for {periodLabel.toLowerCase()}
          {selectedAssignee !== "All assignees" ? ` assigned to ${selectedAssignee}` : ""}.
        </div>
      ) : null}
      <div className="sprint-board" aria-label="Sprint board columns">
        {sprintStages.map((stage, index) => {
          const stageCards = filteredCards.filter((card) => card.stage === stage);
          return (
            <section
              className={`sprint-column sprint-column-${index}`}
              key={stage}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const cardId = event.dataTransfer.getData("text/sprint-card");
                const card = cards.find((item) => item.id === cardId);
                if (card) void moveCardToStage(card, stage);
              }}
            >
              <div className="sprint-column-heading">
                <div>
                  <span className={`column-dot column-dot-${index}`} />
                  <h2>{stage}</h2>
                </div>
              </div>
              <div className="sprint-card-stack">
                {stageCards.map((card) => (
                  <article
                    className="sprint-card"
                    key={card.id}
                    draggable={canManageSprints}
                    onDragStart={(event) => event.dataTransfer.setData("text/sprint-card", card.id)}
                    onClick={() => setEditingCard(card)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setEditingCard(card);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="sprint-card-top">
                      <Tag
                        tone={
                          card.domain === "Housekeeping"
                            ? "coral"
                            : card.domain === "Guest services"
                              ? "purple"
                              : card.domain === "Maintenance" || card.domain === "Field tech"
                                ? "blue"
                                : card.domain === "Owner relations"
                                  ? "green"
                                  : "neutral"
                        }
                      >
                        {card.domain}
                      </Tag>
                      <Tag
                        tone={
                          card.priority === "Urgent" || card.priority === "High"
                            ? "coral"
                            : card.priority === "Medium"
                              ? "amber"
                              : "green"
                        }
                      >
                        {card.priority}
                      </Tag>
                    </div>
                    <h3>{card.title}</h3>
                    <div className="sprint-card-owner">
                      <Users size={13} />
                      <span>SME: {card.sme}</span>
                    </div>
                    <p className="sprint-card-note">
                      <span
                        className={
                          card.stage === "Deployed / Measuring" ? "note-check" : "note-pending"
                        }
                      >
                        {card.stage === "Deployed / Measuring" ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock3 size={13} />
                        )}
                      </span>
                      {card.note}
                    </p>
                    {card.stage === "SME Review" && canSignoffSprints ? (
                      <div className="sprint-review-actions">
                        <Button
                          size="small"
                          onClick={async () => {
                            const signoff = signoffs.find(
                              (item) => item.sprint_item_id === card.id,
                            );
                            try {
                              if (!signoff) {
                                await ensureSprintSignoff(card);
                                const rows = await listSprintSignoffs();
                                const created = rows.find(
                                  (item) => item.sprint_item_id === card.id,
                                );
                                if (created) await recordSprintNudge(created);
                                setSignoffs(rows);
                              } else {
                                await recordSprintNudge(signoff);
                              }
                              showNotice(`In-app nudge sent to ${card.sme}.`);
                            } catch (error) {
                              showNotice(
                                error instanceof Error ? error.message : "Could not send nudge.",
                              );
                            }
                          }}
                        >
                          <Send size={12} />
                          Nudge SME
                        </Button>
                        <Link to="/studio" className="button button-secondary button-small">
                          View review draft
                        </Link>
                      </div>
                    ) : null}
                    <div className="sprint-card-bottom">
                      <span>{card.id}</span>
                      <span>
                        {card.updatedAt
                          ? new Intl.DateTimeFormat("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            }).format(new Date(card.updatedAt))
                          : "Oct 21, 2026"}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {editingCard ? (
        <Modal
          title="Edit sprint item"
          description={`Update ${editingCard.id} and its sprint details.`}
          onClose={() => setEditingCard(null)}
        >
          <form className="modal-form" onSubmit={saveCardEdits}>
            <label className="field-label">
              <span>Learning build</span>
              <input name="title" defaultValue={editingCard.title} required autoFocus />
            </label>
            <label className="field-label">
              <span>Description</span>
              <textarea name="description" defaultValue={editingCard.note} rows={4} />
            </label>
            <div className="modal-two-col">
              <label className="field-label">
                <span>Domain</span>
                <select name="domain" defaultValue={editingCard.domain}>
                  <option>Housekeeping</option>
                  <option>Maintenance</option>
                  <option>Field tech</option>
                  <option>Guest services</option>
                  <option>Leadership</option>
                  <option>Operations</option>
                  <option>Onboarding</option>
                </select>
              </label>
              <label className="field-label">
                <span>Priority</span>
                <select name="priority" defaultValue={editingCard.priority}>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                  <option>Low</option>
                </select>
              </label>
            </div>
            <div className="modal-two-col">
              <label className="field-label">
                <span>SME owner</span>
                <select name="sme" defaultValue={editingCard.sme}>
                  <option>Sofia G.</option>
                  <option>Marcus L.</option>
                  <option>Elena R.</option>
                  <option>Carlos M.</option>
                  <option>Unassigned</option>
                </select>
              </label>
              <label className="field-label">
                <span>Stage</span>
                <select name="stage" defaultValue={editingCard.stage}>
                  {sprintStages.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="modal-footer">
              <Button onClick={() => setEditingCard(null)}>Cancel</Button>
              <Button variant="primary" type="submit">
                Save changes
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {newOpen ? (
        <Modal
          title="Create sprint item"
          description="Add a work item to Sprint 4: LatAm & Field Efficiency."
          onClose={() => setNewOpen(false)}
        >
          <form className="modal-form" onSubmit={createCard}>
            <label className="field-label">
              <span>Learning build</span>
              <input name="title" placeholder="e.g. Pool heater quick reset" required autoFocus />
            </label>
            <label className="field-label">
              <span>Description</span>
              <textarea
                name="description"
                placeholder="Explain the project, current problem, and expected outcome"
                rows={4}
              />
            </label>
            <div className="modal-two-col">
              <label className="field-label">
                <span>Domain</span>
                <select name="domain">
                  <option>Housekeeping</option>
                  <option>Maintenance</option>
                  <option>Field tech</option>
                  <option>Guest services</option>
                  <option>Leadership</option>
                  <option>Operations</option>
                </select>
              </label>
              <label className="field-label">
                <span>Priority</span>
                <select name="priority">
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                  <option>Low</option>
                </select>
              </label>
            </div>
            <div className="modal-two-col">
              <label className="field-label">
                <span>SME owner</span>
                <select name="sme">
                  <option>Sofia G.</option>
                  <option>Marcus L.</option>
                  <option>Elena R.</option>
                  <option>Carlos M.</option>
                </select>
              </label>
              <label className="field-label">
                <span>Due date</span>
                <input name="dueDate" type="date" />
              </label>
            </div>
            <div className="modal-footer">
              <Button onClick={() => setNewOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit">
                <Plus size={14} />
                Add to backlog
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {signoffsOpen ? (
        <Modal
          title="SME sign-off tracker"
          description="Reviews currently holding up a learning build."
          onClose={() => setSignoffsOpen(false)}
        >
          <div className="signoff-list">
            {cards
              .filter((card) => card.stage === "SME Review")
              .map((card) => {
                const signoff = signoffs.find((item) => item.sprint_item_id === card.id);
                return (
                  <div className="signoff-row" key={card.id}>
                    <span className="signoff-avatar">
                      {card.sme
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <div>
                      <strong>{card.title}</strong>
                      <small>
                        {card.sme}
                        {signoff?.due_date ? ` · due ${signoff.due_date}` : " · review requested"}
                      </small>
                    </div>
                    <Tag
                      tone={
                        signoff?.status === "Approved"
                          ? "green"
                          : signoff?.status === "Changes requested"
                            ? "coral"
                            : "amber"
                      }
                    >
                      {signoff?.status || "Awaiting review"}
                    </Tag>
                    <div className="signoff-actions">
                      {signoff ? (
                        <>
                          <Button
                            size="small"
                            onClick={async () => {
                              try {
                                await recordSprintNudge(signoff);
                                showNotice(`In-app nudge sent to ${card.sme}.`);
                              } catch (error) {
                                showNotice(
                                  error instanceof Error ? error.message : "Could not send nudge.",
                                );
                              }
                            }}
                          >
                            Nudge
                          </Button>
                          <Button
                            size="small"
                            onClick={async () => {
                              try {
                                await updateSprintSignoff(signoff.id, "Approved");
                                setSignoffs(await listSprintSignoffs());
                                showNotice(`${card.sme} sign-off approved.`);
                              } catch (error) {
                                showNotice(
                                  error instanceof Error
                                    ? error.message
                                    : "Could not approve sign-off.",
                                );
                              }
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            onClick={async () => {
                              try {
                                await updateSprintSignoff(
                                  signoff.id,
                                  "Changes requested",
                                  "Changes requested in sprint tracker.",
                                );
                                setSignoffs(await listSprintSignoffs());
                                showNotice(`${card.sme} was asked for changes.`);
                              } catch (error) {
                                showNotice(
                                  error instanceof Error
                                    ? error.message
                                    : "Could not record sign-off changes.",
                                );
                              }
                            }}
                          >
                            Request changes
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            {cards.filter((card) => card.stage === "SME Review").length === 0 ? (
              <div className="empty-state">
                <CheckCircle2 size={22} />
                <strong>No pending reviews</strong>
                <span>All current items are moving.</span>
              </div>
            ) : null}
          </div>
          <div className="modal-footer">
            <Button onClick={() => setSignoffsOpen(false)}>Close tracker</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

export function SettingsPage() {
  const [section, setSection] = useState("Integrations & APIs");
  const [toggles, setToggles] = useState({
    translation: true,
    offline: true,
    notifications: false,
    publicLinks: false,
  });
  const [notice, setNotice] = useState("");
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [integrations, setIntegrations] = useState<
    Array<{
      provider_name: string;
      category: string | null;
      connection_status: string;
      provider_key: string;
    }>
  >([]);
  const [profiles, setProfiles] = useState<
    Array<{
      id: string;
      full_name: string | null;
      email: string | null;
      role: string;
      region: string | null;
      is_active: boolean;
    }>
  >([]);
  const [logs, setLogs] = useState<
    Array<{
      id: string;
      event_type: string | null;
      status: string | null;
      message: string | null;
      created_at: string;
    }>
  >([]);
  const [defaultLanguage, setDefaultLanguage] = useState("en");
  const [supportedRegions, setSupportedRegions] = useState([
    "Mexico",
    "Brazil",
    "US West",
    "Chile",
    "Argentina",
  ]);
  useEffect(() => {
    let active = true;
    Promise.all([
      getPlatformSettings(),
      listIntegrationConfigs(),
      listWorkspaceProfiles(),
      listIntegrationLogs(),
    ])
      .then(([settings, integrationRows, profileRows, logRows]) => {
        if (!active) return;
        if (settings) {
          setDefaultLanguage(settings.default_language);
          setSupportedRegions(settings.supported_regions);
          setToggles({
            translation: settings.auto_translate_enabled,
            offline: settings.mobile_offline_enabled,
            notifications: false,
            publicLinks: false,
          });
        }
        setIntegrations(integrationRows);
        setProfiles(profileRows);
        setLogs(logRows);
      })
      .catch((error) =>
        setNotice(error instanceof Error ? error.message : "Could not load workspace settings."),
      )
      .finally(() => {
        if (active) setSettingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const sections = [
    "Integrations & APIs",
    "Team & permissions",
    "Localization & languages",
    "AI prompts & models",
    "Mobile field access",
    "Notification rules",
  ];
  const toggleSetting = (key: keyof typeof toggles) =>
    setToggles((current) => ({ ...current, [key]: !current[key] }));
  const saveSettings = async () => {
    try {
      await savePlatformSettings({
        default_language: defaultLanguage,
        supported_regions: supportedRegions,
        supported_languages: ["en", "es", "pt"],
        auto_translate_enabled: toggles.translation,
        mobile_offline_enabled: toggles.offline,
      });
      await recordIntegrationLog("Workspace settings saved.", "Success", "settings_save");
      setLogs(await listIntegrationLogs());
      setNotice("Workspace settings saved to Supabase.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save workspace settings.");
    }
  };

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Workspace administration · Page 08"
        title="Settings & integrations"
        description="Set the standards for roles, languages, field access, and connected tools."
        actions={
          <Button variant="primary" onClick={saveSettings}>
            <Check size={14} />
            Save changes
          </Button>
        }
      />
      {notice ? <SavedNotice message={notice} /> : null}
      {settingsLoading ? (
        <InlineNotice>Loading workspace settings from Supabase…</InlineNotice>
      ) : (
        <InlineNotice>
          Core settings are persisted in Supabase. Google/Microsoft SSO, Twilio/WhatsApp/SMS, Slack,
          LMS/PMS webhooks, and paid providers are not enabled.
        </InlineNotice>
      )}
      <Panel title="Workspace status" subtitle="Live Supabase-backed configuration">
        <div className="team-summary">
          <div>
            <strong>{profiles.length}</strong>
            <span>workspace profiles</span>
          </div>
          <div>
            <strong>
              {
                integrations.filter(
                  (item) =>
                    item.connection_status === "Connected" ||
                    item.connection_status === "Configured",
                ).length
              }
            </strong>
            <span>core integrations ready</span>
          </div>
          <div>
            <strong>{logs.length}</strong>
            <span>recent activity entries</span>
          </div>
        </div>
      </Panel>
      {section === "Integrations & APIs" ? (
        <Panel title="Integration status" subtitle="Configured and excluded providers">
          <div className="integration-list">
            {integrations.map((integration) => (
              <article className="integration-row" key={integration.provider_key}>
                <span className="integration-icon">
                  <Activity size={17} />
                </span>
                <div className="integration-copy">
                  <div>
                    <strong>{integration.provider_name}</strong>
                    <Tag tone="neutral">{integration.category || "Integration"}</Tag>
                  </div>
                </div>
                <span className="integration-status">
                  <i />
                  {integration.connection_status}
                </span>
              </article>
            ))}
          </div>
          <label className="upload-dropzone">
            <Upload size={19} />
            <span>
              <strong>Import KPI CSV</strong>
              <small>Columns: metric, value, change, note, region, snapshot_at</small>
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              aria-label="Import KPI CSV"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  const count = await importKpiCsv(await file.text());
                  setNotice(`${count} KPI rows imported.`);
                  setLogs(await listIntegrationLogs());
                } catch (error) {
                  setNotice(error instanceof Error ? error.message : "Could not import KPI CSV.");
                }
              }}
            />
          </label>
          <label className="upload-dropzone">
            <Upload size={19} />
            <span>
              <strong>Import friction-alert CSV</strong>
              <small>Columns: title, description, region, severity, status</small>
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              aria-label="Import friction-alert CSV"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  const count = await seedFrictionAlertsFromCsv(await file.text());
                  setNotice(`${count} friction-alert rows imported.`);
                  setLogs(await listIntegrationLogs());
                } catch (error) {
                  setNotice(
                    error instanceof Error ? error.message : "Could not import friction-alert CSV.",
                  );
                }
              }}
            />
          </label>
        </Panel>
      ) : null}
      {section === "Team & permissions" ? (
        <Panel title="Team profiles" subtitle={`${profiles.length} authenticated profiles`}>
          <div className="role-table">
            <div className="role-table-head">
              <span>MEMBER</span>
              <span>ROLE</span>
              <span>STATUS</span>
            </div>
            {profiles.map((profile) => (
              <div className="role-row" key={profile.id}>
                <span>{profile.full_name || profile.email || "Workspace user"}</span>
                <select
                  value={profile.role}
                  aria-label={`Role for ${profile.full_name || profile.email || "user"}`}
                  onChange={async (event) => {
                    try {
                      await updateWorkspaceProfile(profile.id, { role: event.target.value });
                      setProfiles(await listWorkspaceProfiles());
                      setNotice("Workspace role updated.");
                    } catch (error) {
                      setNotice(error instanceof Error ? error.message : "Could not update role.");
                    }
                  }}
                >
                  <option value="admin">Learning admin</option>
                  <option value="sme">SME reviewer</option>
                  <option value="field_learner">Field learner</option>
                  <option value="director">Leadership learner</option>
                </select>
                <span>{profile.is_active ? "Active" : "Inactive"}</span>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
      {section === "Localization & languages" ? (
        <Panel title="Localization" subtitle="Saved platform defaults">
          <label className="field-label">
            <span>Default language</span>
            <select
              value={defaultLanguage}
              onChange={(event) => setDefaultLanguage(event.target.value)}
            >
              <option value="en">English · EN</option>
              <option value="es">Spanish · ES</option>
              <option value="pt">Portuguese · PT</option>
            </select>
          </label>
          <label className="field-label">
            <span>Supported regions</span>
            <input
              value={supportedRegions.join(", ")}
              onChange={(event) =>
                setSupportedRegions(
                  event.target.value
                    .split(",")
                    .map((value) => value.trim())
                    .filter(Boolean),
                )
              }
            />
          </label>
        </Panel>
      ) : null}
      {section === "Notification rules" ? (
        <InlineNotice>
          External SMS, WhatsApp, Slack, and email notifications are intentionally disabled. In-app
          nudge records remain available in the Sprint Board.
        </InlineNotice>
      ) : null}
      {section === "AI prompts & models" ? (
        <Panel title="AI provider status" subtitle="Gemini free-tier configuration">
          <div className="model-card">
            <span className="model-icon">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>Gemini 3.5 Flash Lite</strong>
              <p>Configured server-side through Google AI Studio.</p>
            </div>
            <Tag tone="green">Configured</Tag>
          </div>
        </Panel>
      ) : null}
      {logs.length ? (
        <Panel title="Recent activity" subtitle="Latest settings and data import events">
          <div className="signoff-list">
            {logs.slice(0, 8).map((log) => (
              <div className="signoff-row" key={log.id}>
                <div>
                  <strong>{log.message || log.event_type || "Activity"}</strong>
                  <small>
                    {log.status || "Unknown"} · {new Date(log.created_at).toLocaleString()}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
      <div className="settings-layout">
        <aside className="settings-sidebar">
          <span className="settings-nav-caption">WORKSPACE SETTINGS</span>
          {sections.map((item, index) => {
            const Icon =
              [Activity, Users, MessageCircle, Sparkles, Compass, Bell][index] ?? Settings2;
            return (
              <button
                type="button"
                key={item}
                className={section === item ? "settings-nav-active" : ""}
                onClick={() => setSection(item)}
              >
                <Icon size={15} />
                {item}
                <ChevronRight size={13} />
              </button>
            );
          })}
          <div className="settings-help">
            <span>
              <CircleAlert size={15} />
            </span>
            <strong>Need a hand?</strong>
            <small>Ask your workspace admin about provider credentials and access.</small>
            <button
              type="button"
              onClick={() => setNotice("Support request is not connected in this preview.")}
            >
              Contact support <ArrowUpRight size={12} />
            </button>
          </div>
        </aside>
        <div className="settings-content">
          <Panel
            title={section}
            subtitle={
              section === "Integrations & APIs"
                ? "Connection status for tools used by the learning team"
                : section === "Team & permissions"
                  ? "Role-based access for your cross-functional team"
                  : section === "Localization & languages"
                    ? "Language defaults for international markets"
                    : "Manage workspace preferences"
            }
          >
            {section === "Integrations & APIs" ? (
              <div className="integration-list">
                {[
                  {
                    name: "Learning management system",
                    type: "LMS / LXP",
                    icon: BookOpen,
                    desc: "Sync published courses and learning completions.",
                    state: "Not connected",
                  },
                  {
                    name: "Property & work orders",
                    type: "PMS / TICKETS",
                    icon: Wrench,
                    desc: "Bring market performance and maintenance signals into view.",
                    state: "Not connected",
                  },
                  {
                    name: "Team notifications",
                    type: "SLACK / TEAMS",
                    icon: MessageCircle,
                    desc: "Send review reminders and field updates to your team.",
                    state: "Not connected",
                  },
                  {
                    name: "AI content providers",
                    type: "AI / MEDIA",
                    icon: Sparkles,
                    desc: "Power course drafting, localization, and asset creation.",
                    state: "Owner managed",
                  },
                ].map((integration) => {
                  const Icon = integration.icon;
                  return (
                    <article className="integration-row" key={integration.name}>
                      <span className="integration-icon">
                        <Icon size={17} />
                      </span>
                      <div className="integration-copy">
                        <div>
                          <strong>{integration.name}</strong>
                          <Tag tone="neutral">{integration.type}</Tag>
                        </div>
                        <p>{integration.desc}</p>
                      </div>
                      <span className="integration-status">
                        <i />
                        {integration.state}
                      </span>
                      <Button
                        size="small"
                        onClick={() =>
                          setNotice(
                            `${integration.name} can be connected when backend setup is ready.`,
                          )
                        }
                      >
                        Configure
                      </Button>
                    </article>
                  );
                })}
                <div className="integration-footnote">
                  <ShieldCheck size={15} />
                  <span>
                    Provider secrets are never shown in the browser. Add them through your secure
                    cloud setup.
                  </span>
                </div>
              </div>
            ) : section === "Team & permissions" ? (
              <div className="team-settings">
                <div className="team-summary">
                  <div>
                    <strong>4</strong>
                    <span>workspace roles</span>
                  </div>
                  <div>
                    <strong>38</strong>
                    <span>team members</span>
                  </div>
                  <Button
                    onClick={() =>
                      setNotice("Invitations require the sign-in and cloud setup you will add.")
                    }
                  >
                    <Plus size={13} />
                    Invite member
                  </Button>
                </div>
                <div className="role-table">
                  <div className="role-table-head">
                    <span>ROLE</span>
                    <span>ACCESS SUMMARY</span>
                    <span>MEMBERS</span>
                  </div>
                  {[
                    {
                      role: "Learning admin",
                      access: "Full workspace management",
                      count: "2 members",
                      tone: "coral",
                    },
                    {
                      role: "SME / reviewer",
                      access: "Assigned reviews and domain content",
                      count: "8 members",
                      tone: "blue",
                    },
                    {
                      role: "Field learner",
                      access: "Published field guides and checklists",
                      count: "21 members",
                      tone: "green",
                    },
                    {
                      role: "Leadership learner",
                      access: "Onboarding paths and market briefings",
                      count: "7 members",
                      tone: "purple",
                    },
                  ].map((row) => (
                    <div className="role-row" key={row.role}>
                      <span>
                        <Tag tone={row.tone}>{row.role}</Tag>
                      </span>
                      <span>{row.access}</span>
                      <span>{row.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : section === "Localization & languages" ? (
              <div className="localization-settings">
                <div className="setting-row">
                  <div>
                    <strong>Default language</strong>
                    <p>First language shown to new learners.</p>
                  </div>
                  <select defaultValue="English · EN">
                    <option>English · EN</option>
                    <option>Spanish · ES</option>
                    <option>Portuguese · PT</option>
                  </select>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Supported languages</strong>
                    <p>Available across learning resources.</p>
                  </div>
                  <div className="language-pills">
                    <span>
                      EN · English <Check size={12} />
                    </span>
                    <span>
                      ES · Español <Check size={12} />
                    </span>
                    <span>
                      PT · Português <Check size={12} />
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotice("Language options are available for this preview.")}
                    >
                      <Plus size={12} />
                      Add language
                    </button>
                  </div>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Auto-translation suggestions</strong>
                    <p>Offer a first-pass translation when content is drafted.</p>
                  </div>
                  <button
                    type="button"
                    className={`toggle-switch${toggles.translation ? " toggle-on" : ""}`}
                    aria-label="Toggle auto-translation suggestions"
                    aria-pressed={toggles.translation}
                    onClick={() => toggleSetting("translation")}
                  >
                    <span />
                  </button>
                </div>
              </div>
            ) : section === "Mobile field access" ? (
              <div className="localization-settings">
                <div className="setting-row">
                  <div>
                    <strong>Offline checklist availability</strong>
                    <p>Let field teams keep recently opened guides on device.</p>
                  </div>
                  <button
                    type="button"
                    className={`toggle-switch${toggles.offline ? " toggle-on" : ""}`}
                    aria-label="Toggle offline checklist availability"
                    aria-pressed={toggles.offline}
                    onClick={() => toggleSetting("offline")}
                  >
                    <span />
                  </button>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Photo verification</strong>
                    <p>Require proof photos for selected turnover tasks.</p>
                  </div>
                  <Tag tone="green">Enabled on 6 checklists</Tag>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Field worker help links</strong>
                    <p>Surface the assigned lead and safety reporting shortcut.</p>
                  </div>
                  <Tag tone="green">Available</Tag>
                </div>
              </div>
            ) : section === "Notification rules" ? (
              <div className="localization-settings">
                <div className="setting-row">
                  <div>
                    <strong>SME review reminders</strong>
                    <p>Send a nudge when an assigned review is close to its due date.</p>
                  </div>
                  <button
                    type="button"
                    className={`toggle-switch${toggles.notifications ? " toggle-on" : ""}`}
                    aria-label="Toggle SME review reminders"
                    aria-pressed={toggles.notifications}
                    onClick={() => toggleSetting("notifications")}
                  >
                    <span />
                  </button>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Published course updates</strong>
                    <p>Notify learners when a field guide changes.</p>
                  </div>
                  <button
                    type="button"
                    className={`toggle-switch${toggles.publicLinks ? " toggle-on" : ""}`}
                    aria-label="Toggle course update notices"
                    aria-pressed={toggles.publicLinks}
                    onClick={() => toggleSetting("publicLinks")}
                  >
                    <span />
                  </button>
                </div>
                <InlineNotice>
                  Actual reminders require the messaging provider and cloud functions to be
                  connected.
                </InlineNotice>
              </div>
            ) : (
              <div className="prompt-settings">
                <div className="model-card">
                  <span className="model-icon">
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <strong>Default content drafting model</strong>
                    <p>Choose the approved model once the AI gateway is configured.</p>
                  </div>
                  <Tag tone="amber">Not connected</Tag>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Preferred prompt tone</strong>
                    <p>Consistent across course scripts and roleplays.</p>
                  </div>
                  <select defaultValue="Clear & field friendly">
                    <option>Clear & field friendly</option>
                    <option>Warm & conversational</option>
                    <option>Concise & direct</option>
                  </select>
                </div>
                <Button
                  onClick={() =>
                    setNotice("Prompt defaults are ready to connect to your AI setup.")
                  }
                >
                  <Sparkles size={14} />
                  Review prompt library
                </Button>
              </div>
            )}
          </Panel>
          <div className="settings-bottom-bar">
            <span>
              <span className="status-dot" />
              Workspace preview · no settings saved to cloud
            </span>
            <button
              type="button"
              onClick={() =>
                setNotice("Configuration log is available after cloud connections are added.")
              }
            >
              View activity log <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
