export type InvestigationStatus =
  | "idle"
  | "preparing"
  | "running"
  | "completed"
  | "error";

export type ScenarioStateVariant = "baseline" | "shocked" | "mitigated";
export type ScenarioKind = "primary" | "overlay" | "lens" | "state_variant";
export type ScenarioCapabilityStatus = "implemented" | "preview" | "coming_soon";
export type GraphGroup =
  | "shock"
  | "issuer"
  | "instrument"
  | "collateral"
  | "portfolio"
  | "benchmark";

export interface BackendSurface {
  label: string;
  detail: string;
  tone: string;
  note: string;
}

export interface ScenarioTaxonomyItem {
  id: string;
  label: string;
}

export interface ScenarioSecondaryItem {
  scenario_id: string;
  scenario_label: string;
  scenario_family: string;
  scenario_kind: ScenarioKind;
  capability_status: ScenarioCapabilityStatus;
  business_meaning?: string;
}

export interface ScenarioTaxonomy {
  primaryScenarioFamilies: ScenarioTaxonomyItem[];
  overlays: ScenarioSecondaryItem[];
  lenses: ScenarioSecondaryItem[];
  stateVariants: ScenarioSecondaryItem[];
}

export interface ScenarioPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface ScenarioManifest {
  scenario_id: string;
  scenario_label: string;
  scenario_family: string;
  scenario_kind: ScenarioKind;
  capability_status: ScenarioCapabilityStatus;
  seed_entity?: string;
  seed_instrument?: string;
  shock_type?: string;
  shock_magnitude?: string;
  currency?: string;
  timeline_events?: string[];
  direct_exposure_query?: string;
  indirect_traversal_rules?: string[];
  benchmark_shift_bps?: number;
  collateral_impairment_pct?: number;
  wrong_way_risk_flag?: boolean;
  hedge_effectiveness_baseline?: number;
  hedge_effectiveness_stressed?: number;
  supported_overlays?: string[];
  supported_lenses?: string[];
  supported_state_variants?: ScenarioStateVariant[];
  business_meaning?: string;
  catalog_summary?: string;
  explanation_prompt_template?: string;
  owner_action_template?: string;
  graph_focus_states?: string[];
  live_capability?: string;
  supported_commands?: string[];
  default_command?: string;
  prompts?: ScenarioPrompt[];
}

export interface ScenarioCatalogResponse {
  product: EngineProduct;
  taxonomy: ScenarioTaxonomy;
  selectedScenarioId: string;
  scenarios: ScenarioManifest[];
}

export interface InvestigationStep {
  id: string;
  runId?: string | null;
  scenarioId?: string | null;
  sequence: number;
  label: string;
  system: string;
  surface: string;
  kind: string;
  status: "pending" | "running" | "completed" | "error";
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number;
  tokensUsed?: number;
  inputSummary: string;
  outputSummary: string;
  queryText?: string;
  promptText?: string;
  resultPreview: string;
  citations?: string[];
  graphFocus: string;
  activeNodes?: string[];
  activeEdges?: Array<[string, string]>;
  artifactRefs?: string[];
  confidenceNote?: string;
  errorMessage?: string;
  selectedSources?: string[];
  toolRoute?: string;
  validationStatus?: string;
  workflowNode?: string;
  llmFramework?: string;
}

export interface InvestigationResponseSection {
  title: string;
  body: string;
}

export interface InvestigationResponsePayload {
  title: string;
  prompt: string;
  sections: InvestigationResponseSection[];
  citations?: string[];
}

export interface InvestigationAlarm {
  status: string;
  owner: string;
  headline: string;
  body: string;
}

export interface InvestigationTraceEvent {
  id: string;
  runId: string | null;
  scenarioId: string | null;
  eventName: string;
  label: string;
  message: string;
  emittedAt: string;
  stepId?: string | null;
  system?: string | null;
  surface?: string | null;
  status?: string | null;
  graphFocus?: string | null;
  citationsCount?: number;
  artifactCount?: number;
  nodeCount?: number;
  edgeCount?: number;
  queryText?: string;
  promptText?: string;
  toolRoute?: string;
  selectedSources?: string[];
  validationStatus?: string;
  confidenceNote?: string;
}

export interface InvestigationState {
  runId: string | null;
  status: InvestigationStatus;
  state: ScenarioStateVariant;
  commandText: string;
  commandKind: string;
  startedAt: string | null;
  completedAt: string | null;
  totalDurationMs: number;
  tokenTotal: number;
  currentStepIndex: number;
  currentStepId: string | null;
  currentGraphFocus: string;
  selectedStepId: string | null;
  scenarioId: string;
  steps: InvestigationStep[];
  response: InvestigationResponsePayload | null;
  alarm: InvestigationAlarm;
  events: InvestigationTraceEvent[];
}

export interface RuntimeState {
  connected: boolean;
  mode: string;
  agentMode: string;
  serverStartedAt: string;
  supportedCommands: string[];
  liveEvidenceStatus: string;
  liveEvidenceRefreshedAt: string | null;
  liveContentStatus: string;
  liveContentRefreshedAt: string | null;
  uptimeMs?: number;
}

export interface EngineProduct {
  label: string;
  heroLine: string;
  summary: string;
  claims?: string[];
}

export interface EngineState {
  label: string;
  heroLine: string;
  summary: string;
  selectedScenarioId: string;
  selectedScenarioLabel: string;
  selectedScenarioFamily: string;
  selectedScenarioStatus: ScenarioCapabilityStatus;
  taxonomy: ScenarioTaxonomy;
  scenarios: ScenarioManifest[];
}

export interface InvestigationRunRecord {
  runId: string;
  scenarioId: string;
  scenarioLabel: string;
  scenarioFamily: string;
  status: InvestigationStatus;
  state: ScenarioStateVariant;
  mode: string;
  agentMode: string;
  commandText: string;
  startedAt: string | null;
  completedAt: string | null;
  totalDurationMs: number;
  tokenTotal: number;
  stepCount: number;
  citationCount: number;
  responseTitle?: string | null;
  alarmStatus?: string | null;
  alarmHeadline?: string | null;
  steps: InvestigationStep[];
  events: InvestigationTraceEvent[];
}

export interface InvestigationLedger {
  currentRunId: string | null;
  runs: InvestigationRunRecord[];
  pinnedRunIds: string[];
}

export interface InvestigationStatePayload {
  runtime: RuntimeState;
  surfaces: BackendSurface[];
  engine: EngineState;
  investigation: InvestigationState;
  ledger: InvestigationLedger;
}

export interface PortfolioImpact {
  name: string;
  amount: number;
  pct: number;
  channel: string;
  limit: string;
}

export interface OwnerAction {
  owner: string;
  portfolio: string;
  due: string;
  urgency: string;
  consequence: string;
  action: string;
}

export interface SafeControl {
  name: string;
  amount: number;
  explanation: string;
}

export interface DecompositionRow {
  portfolio: string;
  gross: number;
  benchmark: number;
  hedge: number;
  collateral: number;
  stressed: number;
  note: string;
}

export interface ScenarioStateContent {
  label: string;
  color: string;
  heroMetric: string;
  heroMetricAmount: number;
  impactedCount: number;
  breachCount: number;
  directImpact: number;
  indirectImpact: number;
  priceText: string;
  spreadText: string;
  mitigationText: string;
  graphCaption: string;
  topPortfolios: PortfolioImpact[];
  actions: OwnerAction[];
  safeControls: SafeControl[];
  decomposition: DecompositionRow[];
}

export interface PathNode {
  label: string;
  meaning: string;
}

export interface TimelineEvent {
  time: string;
  title: string;
  severity: string;
  channel: string;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  group: GraphGroup;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
}

export interface DemoContent {
  meta: {
    workspace: string;
    demoRunId: string;
    dataVersionId: string;
    valuationDate: string;
    headline: string;
    incidentWindow: string;
    scenarioId?: string;
    scenarioLabel?: string;
  };
  states: Record<ScenarioStateVariant, ScenarioStateContent>;
  featuredPath: PathNode[];
  timeline: TimelineEvent[];
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
}

export interface DemoContentResponse {
  ready: boolean;
  status: string;
  refreshedAt: string | null;
  scenarioId?: string;
  content: Partial<DemoContent> | null;
  error: string | null;
}
