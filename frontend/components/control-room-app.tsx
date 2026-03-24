"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  fallbackDemoContent,
  fallbackScenarioCatalogResponse,
  fallbackScenarioContentById,
  getFallbackScenarioContent,
} from "@/lib/demo-data";
import type {
  DemoContent,
  DemoContentResponse,
  GraphNode,
  InvestigationRunRecord,
  InvestigationStatePayload,
  InvestigationStep,
  OwnerAction,
  ScenarioCatalogResponse,
  ScenarioManifest,
  ScenarioStateContent,
  ScenarioStateVariant,
  SafeControl,
} from "@/lib/types";
import {
  cn,
  formatCompactCurrency,
  formatCurrency,
  formatDuration,
  formatTimestamp,
  titleCase,
} from "@/lib/utils";

type GraphFocusMode =
  | "full_graph"
  | "active_propagation"
  | "selected_portfolio"
  | "selected_step";

type ConnectionState = "connecting" | "live" | "reconnecting";

type Viewport = {
  x: number;
  y: number;
  scale: number;
};

const GRAPH_WIDTH = 1320;
const GRAPH_HEIGHT = 620;
const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, scale: 1 };

const railMotion = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

const analysisStages = [
  {
    id: "inject",
    label: "Scenario injection",
    system: "Operator + Engine",
    artifact: "Scenario manifest",
    note: "Loads the chosen scenario family, default command, overlays, lenses, and state variants.",
  },
  {
    id: "rank",
    label: "Blast-radius ranking",
    system: "Warehouse",
    artifact: "Hero metric + ranked portfolios",
    note: "Warehouse performs the money math, impact ranking, and direct/indirect decomposition.",
  },
  {
    id: "split",
    label: "Direct vs indirect split",
    system: "Warehouse",
    artifact: "Impact split + safe controls",
    note: "The engine separates intuitive direct holders from non-obvious second-order cases.",
  },
  {
    id: "traverse",
    label: "Hidden-path traversal",
    system: "Ontology",
    artifact: "Multi-hop relationship path",
    note: "Ontology reveals causal structure that table-only ranking cannot explain cleanly.",
  },
  {
    id: "brief",
    label: "IQ explanation + Foundry brief",
    system: "Data Agent + Foundry",
    artifact: "Grounded explanation + owner action",
    note: "The reasoning plane converts structured evidence into an operator-safe brief and action lane.",
  },
];

const surfaceRoleLegend = [
  {
    label: "Warehouse",
    role: "Money math, ranking, decomposition",
    tone: "border-[hsl(var(--warehouse))/0.22] bg-[hsl(var(--warehouse))/0.08] text-[hsl(var(--warehouse))]",
  },
  {
    label: "Ontology",
    role: "Structural causality, hidden path, multi-hop semantics",
    tone: "border-[hsl(var(--ontology))/0.22] bg-[hsl(var(--ontology))/0.08] text-[hsl(var(--ontology))]",
  },
  {
    label: "IQ / Data Agent",
    role: "Grounded explanation across selected sources",
    tone: "border-[hsl(var(--data-agent))/0.22] bg-[hsl(var(--data-agent))/0.08] text-[hsl(var(--data-agent))]",
  },
  {
    label: "Foundry",
    role: "Role-based owner briefing and action generation",
    tone: "border-[hsl(var(--foundry))/0.22] bg-[hsl(var(--foundry))/0.08] text-[hsl(var(--foundry))]",
  },
];

function surfaceTone(surface: string) {
  if (surface === "warehouse") return "border-[hsl(var(--warehouse))/0.24] bg-[hsl(var(--warehouse))/0.08] text-[hsl(var(--warehouse))]";
  if (surface === "ontology") return "border-[hsl(var(--ontology))/0.24] bg-[hsl(var(--ontology))/0.08] text-[hsl(var(--ontology))]";
  if (surface === "data_agent") return "border-[hsl(var(--data-agent))/0.24] bg-[hsl(var(--data-agent))/0.08] text-[hsl(var(--data-agent))]";
  if (surface === "foundry") return "border-[hsl(var(--foundry))/0.24] bg-[hsl(var(--foundry))/0.08] text-[hsl(var(--foundry))]";
  return "border-border/70 bg-secondary/70 text-muted-foreground";
}

function capabilityTone(status: string) {
  if (status === "implemented") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "preview") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-border/80 bg-secondary/70 text-muted-foreground";
}

function statusTone(status: string) {
  if (status === "completed" || status === "live") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "running" || status === "preparing") return "border-[hsl(var(--brand-blue))/0.28] bg-[hsl(var(--brand-blue))/0.1] text-[hsl(var(--brand-blue))]";
  if (status === "error") return "border-red-200 bg-red-50 text-red-700";
  return "border-border/80 bg-secondary/70 text-muted-foreground";
}

function signalTone(value: string) {
  if (value === "Critical" || value === "High") return "border-red-200 bg-red-50 text-red-700";
  if (value === "Medium") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-border/80 bg-secondary/70 text-muted-foreground";
}

function modeTone(mode: string) {
  if (mode === "full-live") return "border-red-200 bg-red-50 text-red-700";
  if (mode === "hybrid") return "border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08] text-[hsl(var(--brand-blue))]";
  return "border-border/80 bg-secondary/70 text-muted-foreground";
}

function toScenarioContent(
  content: DemoContent,
  scenario: ScenarioStateVariant,
): ScenarioStateContent {
  return content.states[scenario] || fallbackDemoContent.states[scenario];
}

function normalizeLabel(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function mergeContent(
  response: DemoContentResponse | null,
  scenarioId: string,
): DemoContent {
  const base = getFallbackScenarioContent(scenarioId);
  if (!response?.content) return base;

  const partial = response.content;
  return {
    meta: {
      ...base.meta,
      ...(partial.meta || {}),
      scenarioId,
    },
    states: {
      baseline: {
        ...base.states.baseline,
        ...(partial.states?.baseline || {}),
      },
      shocked: {
        ...base.states.shocked,
        ...(partial.states?.shocked || {}),
      },
      mitigated: {
        ...base.states.mitigated,
        ...(partial.states?.mitigated || {}),
      },
    },
    featuredPath: partial.featuredPath || base.featuredPath,
    timeline: partial.timeline || base.timeline,
    graph: partial.graph || base.graph,
  };
}

function activeEdgeIds(step: InvestigationStep | null) {
  return new Set((step?.activeEdges || []).map(([from, to]) => `${from}->${to}`));
}

function activeNodeIds(step: InvestigationStep | null) {
  return new Set(step?.activeNodes || []);
}

function edgeKey(from: string, to: string) {
  return `${from}->${to}`;
}

function findScenario(
  catalog: ScenarioCatalogResponse,
  scenarioId: string,
): ScenarioManifest {
  return (
    catalog.scenarios.find((scenario) => scenario.scenario_id === scenarioId) ||
    fallbackScenarioCatalogResponse.scenarios.find((scenario) => scenario.scenario_id === scenarioId) ||
    fallbackScenarioCatalogResponse.scenarios[0]
  );
}

function toRunRecord(payload: InvestigationStatePayload): InvestigationRunRecord | null {
  const investigation = payload.investigation;
  if (!investigation.runId) return null;
  return {
    runId: investigation.runId,
    scenarioId: investigation.scenarioId,
    scenarioLabel: payload.engine.selectedScenarioLabel,
    scenarioFamily: payload.engine.selectedScenarioFamily,
    status: investigation.status,
    state: investigation.state,
    mode: payload.runtime.mode,
    agentMode: payload.runtime.agentMode,
    commandText: investigation.commandText,
    startedAt: investigation.startedAt,
    completedAt: investigation.completedAt,
    totalDurationMs: investigation.totalDurationMs,
    tokenTotal: investigation.tokenTotal,
    stepCount: investigation.steps.length,
    citationCount: investigation.steps.reduce((sum, step) => sum + (step.citations?.length || 0), 0),
    responseTitle: investigation.response?.title || null,
    alarmStatus: investigation.alarm?.status || null,
    alarmHeadline: investigation.alarm?.headline || null,
    steps: investigation.steps,
    events: investigation.events || [],
  };
}

function buildEvidenceMarkdown(run: InvestigationRunRecord) {
  const lines = [
    `# ${run.scenarioLabel} Investigation Evidence`,
    "",
    `- Run ID: ${run.runId}`,
    `- Scenario family: ${run.scenarioFamily}`,
    `- Status: ${run.status}`,
    `- State: ${run.state}`,
    `- Started: ${run.startedAt || "n/a"}`,
    `- Completed: ${run.completedAt || "n/a"}`,
    `- Duration: ${formatDuration(run.totalDurationMs)}`,
    `- Tokens: ${run.tokenTotal}`,
    `- Citations: ${run.citationCount}`,
    "",
    "## Steps",
    "",
  ];

  for (const step of run.steps) {
    lines.push(`### ${step.sequence}. ${step.label}`);
    lines.push(`- System: ${step.system}`);
    lines.push(`- Tool route: ${step.toolRoute || "n/a"}`);
    lines.push(`- Sources: ${(step.selectedSources || []).join(", ") || "n/a"}`);
    lines.push(`- Status: ${step.status}`);
    lines.push(`- Duration: ${formatDuration(step.durationMs)}`);
    if (step.queryText) lines.push(`- Query: ${step.queryText}`);
    if (step.promptText) lines.push(`- Prompt: ${step.promptText}`);
    lines.push(`- Input: ${step.inputSummary}`);
    lines.push(`- Output: ${step.outputSummary}`);
    lines.push(`- Result preview: ${step.resultPreview}`);
    lines.push(`- Validation: ${step.validationStatus || "n/a"}`);
    lines.push(`- Confidence: ${step.confidenceNote || "n/a"}`);
    if ((step.citations || []).length > 0) {
      lines.push(`- Citations: ${(step.citations || []).join(", ")}`);
    }
    if ((step.artifactRefs || []).length > 0) {
      lines.push(`- Artifacts: ${(step.artifactRefs || []).join(", ")}`);
    }
    lines.push("");
  }

  lines.push("## Trace Events", "");
  for (const event of run.events) {
    lines.push(
      `- ${formatTimestamp(event.emittedAt)} | ${event.label}: ${event.message}`,
    );
  }

  return lines.join("\n");
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function explanationForNode(
  node: GraphNode | undefined,
  scenario: ScenarioStateContent,
  currentStep: InvestigationStep | null,
) {
  if (!node) {
    return "Select a node or trace step to inspect how the scenario overlay activates the stable financial graph.";
  }
  if (node.group === "portfolio") {
    const portfolio = scenario.topPortfolios.find(
      (item) => normalizeLabel(item.name) === normalizeLabel(node.label),
    );
    if (portfolio) {
      return `${node.label} is active through ${portfolio.channel}. ${portfolio.limit}.`;
    }
  }
  if (node.group === "collateral") {
    return "Collateral dependencies are where hidden indirect risk becomes legible. This is the signature ontology payoff.";
  }
  if (currentStep?.graphFocus === "indirect" && node.group === "issuer") {
    return "Issuer-group traversal is active. Structural edges are being used to explain a non-obvious indirect case.";
  }
  return `${node.label} is currently in focus during ${currentStep?.label || "the scenario run"}.`;
}

function GraphExplorer({
  content,
  scenario,
  step,
  focusMode,
  onFocusModeChange,
  relationshipFilters,
  onRelationshipFiltersChange,
  selectedNodeId,
  onSelectNode,
  fitSignal,
}: {
  content: DemoContent;
  scenario: ScenarioStateContent;
  step: InvestigationStep | null;
  focusMode: GraphFocusMode;
  onFocusModeChange: (mode: GraphFocusMode) => void;
  relationshipFilters: string[];
  onRelationshipFiltersChange: (value: string[]) => void;
  selectedNodeId: string | null;
  onSelectNode: (value: string | null) => void;
  fitSignal: number;
}) {
  const [viewport, setViewport] = useState<Viewport>(DEFAULT_VIEWPORT);
  const [revealedEdgeCount, setRevealedEdgeCount] = useState(0);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const relationshipOptions = useMemo(
    () => Array.from(new Set(content.graph.edges.map((edge) => edge.label))),
    [content.graph.edges],
  );

  const filteredEdges = useMemo(() => {
    if (relationshipFilters.length === 0) return content.graph.edges;
    const active = new Set(relationshipFilters);
    return content.graph.edges.filter((edge) => active.has(edge.label));
  }, [content.graph.edges, relationshipFilters]);

  const nodesById = useMemo(
    () => new Map(content.graph.nodes.map((node) => [node.id, node])),
    [content.graph.nodes],
  );

  const activeEdgeSequence = step?.activeEdges || [];
  const activeNodes = activeNodeIds(step);
  const activeEdges = activeEdgeIds(step);
  const revealedActiveEdges = useMemo(
    () => new Set(activeEdgeSequence.slice(0, revealedEdgeCount).map(([from, to]) => edgeKey(from, to))),
    [activeEdgeSequence, revealedEdgeCount],
  );
  const revealedActiveNodes = useMemo(() => {
    const ids = new Set<string>();
    if (step?.activeNodes?.[0]) ids.add(step.activeNodes[0]);
    if (step?.activeNodes?.[1] && activeEdgeSequence.length === 0) ids.add(step.activeNodes[1]);
    activeEdgeSequence.slice(0, revealedEdgeCount).forEach(([from, to]) => {
      ids.add(from);
      ids.add(to);
    });
    if (revealedEdgeCount >= activeEdgeSequence.length) {
      (step?.activeNodes || []).forEach((nodeId) => ids.add(nodeId));
    }
    return ids;
  }, [activeEdgeSequence, revealedEdgeCount, step?.activeNodes]);
  const activePathSegments = useMemo(
    () =>
      activeEdgeSequence.map(([from, to], index) => ({
        key: edgeKey(from, to),
        order: index + 1,
        from: nodesById.get(from)?.label || from,
        to: nodesById.get(to)?.label || to,
        label:
          content.graph.edges.find((edge) => edge.from === from && edge.to === to)?.label || "connected to",
      })),
    [activeEdgeSequence, content.graph.edges, nodesById],
  );
  const impactedNodeIds = useMemo(
    () =>
      new Set(
        content.graph.nodes
          .filter(
            (node) =>
              node.group === "portfolio" &&
              scenario.topPortfolios.some(
                (portfolio) =>
                  normalizeLabel(portfolio.name) === normalizeLabel(node.label),
              ),
          )
          .map((node) => node.id),
      ),
    [content.graph.nodes, scenario.topPortfolios],
  );

  const breachedNodeIds = useMemo(
    () =>
      new Set(
        content.graph.nodes
          .filter(
            (node) =>
              node.group === "portfolio" &&
              scenario.actions.some(
                (action) =>
                  normalizeLabel(action.portfolio) === normalizeLabel(node.label),
              ),
          )
          .map((node) => node.id),
      ),
    [content.graph.nodes, scenario.actions],
  );

  const focusEdgeSet = useMemo(() => {
    if (focusMode === "full_graph") {
      return new Set(filteredEdges.map((edge) => `${edge.from}->${edge.to}`));
    }

    if (focusMode === "selected_portfolio" && selectedNodeId) {
      const connected = filteredEdges.filter(
        (edge) =>
          edge.to === selectedNodeId ||
          edge.from === selectedNodeId ||
          activeEdges.has(`${edge.from}->${edge.to}`),
      );
      return new Set(connected.map((edge) => `${edge.from}->${edge.to}`));
    }

    if (focusMode === "selected_step" || focusMode === "active_propagation") {
      return new Set(
        filteredEdges
          .filter((edge) => activeEdges.has(`${edge.from}->${edge.to}`))
          .map((edge) => `${edge.from}->${edge.to}`),
      );
    }

    return new Set(filteredEdges.map((edge) => `${edge.from}->${edge.to}`));
  }, [activeEdges, filteredEdges, focusMode, selectedNodeId]);

  const focusNodeSet = useMemo(() => {
    if (focusMode === "full_graph") {
      return new Set(content.graph.nodes.map((node) => node.id));
    }

    if (focusMode === "selected_portfolio" && selectedNodeId) {
      const nodes = new Set<string>([selectedNodeId]);
      filteredEdges.forEach((edge) => {
        if (edge.to === selectedNodeId || edge.from === selectedNodeId || focusEdgeSet.has(`${edge.from}->${edge.to}`)) {
          nodes.add(edge.from);
          nodes.add(edge.to);
        }
      });
      return nodes;
    }

    if (focusMode === "selected_step" || focusMode === "active_propagation") {
      return activeNodes.size > 0
        ? new Set(
            content.graph.nodes
              .filter((node) => activeNodes.has(node.id))
              .map((node) => node.id),
          )
        : new Set(content.graph.nodes.map((node) => node.id));
    }

    return new Set(content.graph.nodes.map((node) => node.id));
  }, [activeNodes, content.graph.nodes, filteredEdges, focusEdgeSet, focusMode, selectedNodeId]);

  useEffect(() => {
    setRevealedEdgeCount(0);
    if (activeEdgeSequence.length === 0) return;

    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setRevealedEdgeCount(Math.min(current, activeEdgeSequence.length));
      if (current >= activeEdgeSequence.length) {
        window.clearInterval(timer);
      }
    }, 260);

    return () => {
      window.clearInterval(timer);
    };
  }, [activeEdgeSequence.length, step?.id]);

  const fitToNodes = (nodeIds: string[]) => {
    const targetNodes = content.graph.nodes.filter((node) => nodeIds.includes(node.id));
    if (targetNodes.length === 0) {
      setViewport(DEFAULT_VIEWPORT);
      return;
    }
    const minX = Math.min(...targetNodes.map((node) => node.x)) - 120;
    const maxX = Math.max(...targetNodes.map((node) => node.x)) + 120;
    const minY = Math.min(...targetNodes.map((node) => node.y)) - 120;
    const maxY = Math.max(...targetNodes.map((node) => node.y)) + 120;
    const width = Math.max(maxX - minX, 280);
    const height = Math.max(maxY - minY, 220);
    const scale = Math.max(0.68, Math.min(1.35, Math.min(GRAPH_WIDTH / width, GRAPH_HEIGHT / height)));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    setViewport({
      scale,
      x: GRAPH_WIDTH / 2 - centerX * scale,
      y: GRAPH_HEIGHT / 2 - centerY * scale,
    });
  };

  useEffect(() => {
    const nodeIds =
      focusNodeSet.size > 0 ? Array.from(focusNodeSet) : content.graph.nodes.map((node) => node.id);
    fitToNodes(nodeIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitSignal, step?.id, focusMode]);

  const minimap = useMemo(() => {
    const minX = Math.min(...content.graph.nodes.map((node) => node.x)) - 40;
    const maxX = Math.max(...content.graph.nodes.map((node) => node.x)) + 40;
    const minY = Math.min(...content.graph.nodes.map((node) => node.y)) - 40;
    const maxY = Math.max(...content.graph.nodes.map((node) => node.y)) + 40;
    const width = maxX - minX;
    const height = maxY - minY;
    const viewLeft = -viewport.x / viewport.scale;
    const viewTop = -viewport.y / viewport.scale;
    const viewWidth = GRAPH_WIDTH / viewport.scale;
    const viewHeight = GRAPH_HEIGHT / viewport.scale;
    return {
      minX,
      minY,
      width,
      height,
      viewLeft,
      viewTop,
      viewWidth,
      viewHeight,
    };
  }, [content.graph.nodes, viewport]);

  const selectedNode = selectedNodeId ? nodesById.get(selectedNodeId) : undefined;

  return (
    <div className="surface-panel-soft blue-grid relative overflow-hidden p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Causal graph explorer</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
            Stable graph, dynamic scenario overlays
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["full_graph", "active_propagation", "selected_step", "selected_portfolio"] as GraphFocusMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onFocusModeChange(mode)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition",
                focusMode === mode
                  ? "border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.1] text-[hsl(var(--brand-blue))]"
                  : "border-border/70 bg-white/72 text-muted-foreground",
              )}
            >
              {titleCase(mode)}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              fitToNodes(focusNodeSet.size > 0 ? Array.from(focusNodeSet) : content.graph.nodes.map((node) => node.id))
            }
            className="rounded-full border border-border/70 bg-white/72 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-900"
          >
            Fit to active path
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {relationshipOptions.map((label) => {
          const active = relationshipFilters.includes(label);
          return (
            <button
              key={label}
              type="button"
              onClick={() =>
                onRelationshipFiltersChange(
                  active
                    ? relationshipFilters.filter((value) => value !== label)
                    : [...relationshipFilters, label],
                )
              }
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-medium transition",
                active
                  ? "border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08] text-[hsl(var(--brand-blue))]"
                  : "border-border/70 bg-white/68 text-muted-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {activePathSegments.length > 0 ? (
        <div className="mb-4 rounded-[20px] border border-border/70 bg-white/74 p-3 shadow-subtle">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Active propagation path</p>
              <p className="mt-1 text-sm text-muted-foreground">
                The graph reveals these relationships in order for the current investigation step.
              </p>
            </div>
            <span className="status-chip border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08] text-[hsl(var(--brand-blue))]">
              {Math.min(revealedEdgeCount, activePathSegments.length)} / {activePathSegments.length} links active
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {activePathSegments.map((segment, index) => {
              const isRevealed = index < revealedEdgeCount;
              return (
                <div
                  key={segment.key}
                  className={cn(
                    "rounded-full border px-3 py-2 text-xs transition",
                    isRevealed
                      ? "border-[hsl(var(--brand-blue))/0.24] bg-[hsl(var(--brand-blue))/0.08] text-[hsl(var(--brand-blue))]"
                      : "border-border/70 bg-white/70 text-muted-foreground",
                  )}
                >
                  <span className="mr-2 font-semibold">{String(segment.order).padStart(2, "0")}</span>
                  <span>{segment.from}</span>
                  <span className="mx-2 opacity-70">— {segment.label} →</span>
                  <span>{segment.to}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.88),rgba(240,247,255,0.78))]">
        <svg
          viewBox={`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
          className="h-[540px] w-full touch-none"
          onWheel={(event) => {
            event.preventDefault();
            const delta = event.deltaY > 0 ? -0.08 : 0.08;
            setViewport((current) => ({
              ...current,
              scale: Math.max(0.55, Math.min(1.8, current.scale + delta)),
            }));
          }}
          onPointerDown={(event) => {
            dragRef.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              startY: event.clientY,
              originX: viewport.x,
              originY: viewport.y,
            };
          }}
          onPointerMove={(event) => {
            if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
            const dx = event.clientX - dragRef.current.startX;
            const dy = event.clientY - dragRef.current.startY;
            setViewport((current) => ({
              ...current,
              x:
                dragRef.current && typeof dragRef.current.originX === "number"
                  ? dragRef.current.originX + dx
                  : current.x + dx,
              y:
                dragRef.current && typeof dragRef.current.originY === "number"
                  ? dragRef.current.originY + dy
                  : current.y + dy,
            }));
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerLeave={() => {
            dragRef.current = null;
          }}
        >
          <defs>
            <linearGradient id="graphEdgeIdle" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(69,104,174,0.14)" />
              <stop offset="100%" stopColor="rgba(69,104,174,0.06)" />
            </linearGradient>
            <linearGradient id="graphEdgeActive" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(13,79,173,0.18)" />
              <stop offset="55%" stopColor="rgba(13,79,173,0.98)" />
              <stop offset="100%" stopColor="rgba(31,158,212,0.7)" />
            </linearGradient>
            <filter id="graphNodeGlow" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g transform={`translate(${viewport.x} ${viewport.y}) scale(${viewport.scale})`}>
            {filteredEdges.map((edge) => {
              const from = nodesById.get(edge.from);
              const to = nodesById.get(edge.to);
              if (!from || !to) return null;
              const currentEdgeKey = edgeKey(edge.from, edge.to);
              const isActive = focusEdgeSet.has(currentEdgeKey) && activeEdges.has(currentEdgeKey);
              const isVisible = focusEdgeSet.has(currentEdgeKey);
              const isRevealed = revealedActiveEdges.has(currentEdgeKey);
              const midpointX = (from.x + to.x) / 2;
              const midpointY = (from.y + to.y) / 2 - (Math.abs(to.y - from.y) > 70 ? 24 : 18);
              return (
                <g
                  key={edge.id}
                  opacity={
                    isVisible
                      ? isActive
                        ? isRevealed
                          ? 1
                          : 0.28
                        : 0.56
                      : 0.16
                  }
                >
                  <motion.path
                    d={`M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}`}
                    fill="none"
                    stroke={isActive ? "url(#graphEdgeActive)" : "url(#graphEdgeIdle)"}
                    strokeWidth={isActive ? (isRevealed ? 4.8 : 2.2) : isVisible ? 2.4 : 1.6}
                    strokeLinecap="round"
                    initial={false}
                    animate={{
                      pathLength: isActive ? (isRevealed ? 1 : 0.12) : isVisible ? 1 : 0.72,
                      opacity: isVisible ? 1 : 0.24,
                    }}
                    transition={{ duration: isActive && isRevealed ? 0.72 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                  />
                  {isActive && isRevealed ? (
                    <g>
                      <rect
                        x={midpointX - 58}
                        y={midpointY - 13}
                        width="116"
                        height="26"
                        rx="13"
                        fill="rgba(8, 24, 52, 0.9)"
                      />
                      <text
                        x={midpointX}
                        y={midpointY + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="rgba(239, 248, 255, 0.92)"
                      >
                        {edge.label}
                      </text>
                      <circle cx={midpointX - 72} cy={midpointY} r="9" fill="rgba(13,79,173,0.96)" />
                      <text
                        x={midpointX - 72}
                        y={midpointY + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="rgba(239, 248, 255, 0.96)"
                      >
                        {activePathSegments.findIndex((segment) => segment.key === currentEdgeKey) + 1}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {content.graph.nodes.map((node) => {
              const isFocused = focusNodeSet.has(node.id);
              const isActive = activeNodes.has(node.id);
              const isRevealed = revealedActiveNodes.has(node.id);
              const isSelected = selectedNodeId === node.id;
              const isImpacted = impactedNodeIds.has(node.id);
              const isBreached = breachedNodeIds.has(node.id);
              const fill =
                node.group === "shock"
                  ? "rgba(195, 58, 45, 0.94)"
                  : node.group === "issuer"
                    ? "rgba(14, 79, 173, 0.9)"
                    : node.group === "instrument"
                      ? "rgba(33, 107, 188, 0.9)"
                      : node.group === "collateral"
                        ? "rgba(26, 153, 179, 0.88)"
                        : node.group === "benchmark"
                          ? "rgba(179, 138, 40, 0.88)"
                          : "rgba(10, 32, 66, 0.88)";

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={isFocused ? 1 : 0.24}
                  onClick={() => onSelectNode(node.id)}
                  style={{ cursor: "pointer" }}
                >
                  {isActive || isSelected || isBreached ? (
                    <motion.circle
                      initial={false}
                      animate={{
                        scale: isSelected ? 2.3 : isRevealed ? 2.05 : 1.72,
                        opacity: isSelected ? 0.22 : isRevealed ? 0.18 : 0.1,
                      }}
                      r="24"
                      fill={
                        isBreached
                          ? "rgba(195,58,45,0.44)"
                          : isSelected
                            ? "rgba(14,79,173,0.32)"
                            : "rgba(14,79,173,0.22)"
                      }
                      filter="url(#graphNodeGlow)"
                    />
                  ) : null}
                  <motion.circle
                    initial={false}
                    animate={{
                      scale: isSelected ? 1.1 : isRevealed ? 1.08 : 1,
                      opacity: isFocused ? 1 : 0.7,
                    }}
                    r={isSelected ? 18 : isImpacted ? 15 : 12}
                    fill={fill}
                    stroke={
                      isBreached
                        ? "rgba(255,234,234,0.98)"
                        : isSelected
                          ? "rgba(255,255,255,0.98)"
                          : "rgba(255,255,255,0.62)"
                    }
                    strokeWidth={isSelected ? 3.5 : isImpacted ? 2.4 : 1.6}
                  />
                  <text
                    x="0"
                    y={node.group === "portfolio" ? 34 : -24}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isSelected ? "700" : "600"}
                    fill="rgba(15, 23, 42, 0.9)"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        <div className="absolute bottom-3 right-3 rounded-[18px] border border-slate-900/10 bg-white/86 p-2 shadow-subtle">
          <svg viewBox="0 0 220 120" className="h-[94px] w-[172px]">
            {content.graph.edges.map((edge) => {
              const from = nodesById.get(edge.from);
              const to = nodesById.get(edge.to);
              if (!from || !to) return null;
              return (
                <path
                  key={`mini-${edge.id}`}
                  d={`M ${((from.x - minimap.minX) / minimap.width) * 220} ${((from.y - minimap.minY) / minimap.height) * 120} L ${((to.x - minimap.minX) / minimap.width) * 220} ${((to.y - minimap.minY) / minimap.height) * 120}`}
                  stroke="rgba(18,42,82,0.18)"
                  strokeWidth="1.2"
                />
              );
            })}
            {content.graph.nodes.map((node) => (
              <circle
                key={`mini-${node.id}`}
                cx={((node.x - minimap.minX) / minimap.width) * 220}
                cy={((node.y - minimap.minY) / minimap.height) * 120}
                r="3"
                fill={activeNodes.has(node.id) ? "rgba(13,79,173,0.92)" : "rgba(18,42,82,0.42)"}
              />
            ))}
            <rect
              x={((minimap.viewLeft - minimap.minX) / minimap.width) * 220}
              y={((minimap.viewTop - minimap.minY) / minimap.height) * 120}
              width={(minimap.viewWidth / minimap.width) * 220}
              height={(minimap.viewHeight / minimap.height) * 120}
              fill="none"
              stroke="rgba(13,79,173,0.82)"
              strokeWidth="2"
              rx="8"
            />
          </svg>
        </div>
      </div>

      <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.74fr)]">
        <div className="surface-panel-soft p-4">
          <p className="eyebrow">Graph explanation</p>
          <h4 className="mt-2 text-lg font-semibold text-slate-950">
            {selectedNode?.label || step?.label || "Scenario propagation view"}
          </h4>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {explanationForNode(selectedNode, scenario, step)}
          </p>
        </div>
        <div className="surface-panel-soft p-4">
          <p className="eyebrow">Overlay legend</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="status-chip border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08] text-[hsl(var(--brand-blue))]">
              Impacted
            </span>
            <span className="status-chip border-red-200 bg-red-50 text-red-700">Breached</span>
            <span className="status-chip border-emerald-200 bg-emerald-50 text-emerald-700">Mitigated</span>
            <span className="status-chip border-amber-200 bg-amber-50 text-amber-700">Indirect</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RunLedgerCard({
  run,
  isCurrent,
  isSelected,
  isExpanded,
  isPinned,
  onSelect,
  onToggleExpand,
  onReplay,
  onCompare,
  onExport,
  onTogglePin,
  compareActive,
  selectedStepId,
  onSelectStep,
}: {
  run: InvestigationRunRecord;
  isCurrent: boolean;
  isSelected: boolean;
  isExpanded: boolean;
  isPinned: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  onReplay: () => void;
  onCompare: () => void;
  onExport: () => void;
  onTogglePin: () => void;
  compareActive: boolean;
  selectedStepId: string | null;
  onSelectStep: (stepId: string) => void;
}) {
  return (
    <motion.div
      layout
      className={cn(
        "rounded-[24px] border px-4 py-4 transition",
        isSelected
          ? "border-white/18 bg-white/10 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)]"
          : "border-white/8 bg-white/[0.05]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            {isCurrent ? (
              <span className="status-chip border-emerald-400/28 bg-emerald-500/12 text-emerald-200">
                Live run
              </span>
            ) : null}
            {isPinned ? (
              <span className="status-chip border-white/12 bg-white/10 text-white/72">Pinned</span>
            ) : null}
            <span className={cn("status-chip", statusTone(run.status).replace("bg-", "bg-").replace("text-", "text-"))}>
              {run.status}
            </span>
          </div>
          <h3 className="mt-3 text-base font-semibold text-white">{run.scenarioLabel}</h3>
          <p className="mt-1 text-xs text-white/58">
            {run.runId} • {formatTimestamp(run.startedAt)} • {formatDuration(run.totalDurationMs)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-white/62">
            <span>{run.stepCount} steps</span>
            <span>{run.citationCount} citations</span>
            <span>{run.tokenTotal} tokens</span>
            <span>{run.alarmHeadline || "Pending"}</span>
          </div>
        </button>
        <button
          type="button"
          onClick={onToggleExpand}
          className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/72"
        >
          {isExpanded ? "Hide" : "Open"}
        </button>
      </div>

      {isExpanded ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onReplay}
              className="rounded-full border border-white/12 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80"
            >
              Replay
            </button>
            <button
              type="button"
              onClick={onCompare}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
                compareActive
                  ? "border-emerald-400/28 bg-emerald-500/12 text-emerald-200"
                  : "border-white/12 bg-white/8 text-white/80",
              )}
            >
              Compare
            </button>
            <button
              type="button"
              onClick={onExport}
              className="rounded-full border border-white/12 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80"
            >
              Export evidence
            </button>
            <button
              type="button"
              onClick={onTogglePin}
              className="rounded-full border border-white/12 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80"
            >
              {isPinned ? "Unpin" : "Pin"}
            </button>
          </div>

          <div className="space-y-2">
            {run.steps.map((step) => (
              <button
                key={`${run.runId}-${step.id}`}
                type="button"
                onClick={() => onSelectStep(step.id)}
                className={cn(
                  "w-full rounded-2xl border px-3 py-3 text-left transition",
                  selectedStepId === step.id
                    ? "border-white/16 bg-white/[0.1]"
                    : "border-white/8 bg-white/[0.04]",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/42">
                    {String(step.sequence).padStart(2, "0")}
                  </span>
                  <p className="text-sm font-medium text-white">{step.label}</p>
                  <span className="text-[11px] text-white/45">{step.system}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-white/65">{step.resultPreview || step.outputSummary}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-white/48">
                  <span>{step.toolRoute || "runtime_stage"}</span>
                  <span>•</span>
                  <span>{(step.selectedSources || []).join(", ") || "runtime"}</span>
                </div>
              </button>
            ))}
          </div>

          {run.events.length > 0 ? (
            <div>
              <p className="eyebrow eyebrow-on-dark">Low-level trace</p>
              <div className="mt-2 space-y-2">
                {run.events.slice(0, 6).map((event) => (
                  <div key={event.id} className="rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/46">
                      {event.label}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-white/66">{event.message}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}

export function ControlRoomApp() {
  const [payload, setPayload] = useState<InvestigationStatePayload | null>(null);
  const [catalog, setCatalog] = useState<ScenarioCatalogResponse>(fallbackScenarioCatalogResponse);
  const [contentCache, setContentCache] = useState<Record<string, DemoContent>>(fallbackScenarioContentById);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<string>("current");
  const [selectedState, setSelectedState] = useState<ScenarioStateVariant>("baseline");
  const [followLiveStep, setFollowLiveStep] = useState(true);
  const [commandText, setCommandText] = useState("Investigate NordBank AB shock");
  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
  const [expandedRunIds, setExpandedRunIds] = useState<Record<string, boolean>>({});
  const [pinnedRunIds, setPinnedRunIds] = useState<string[]>([]);
  const [compareRunIds, setCompareRunIds] = useState<string[]>([]);
  const [focusMode, setFocusMode] = useState<GraphFocusMode>("active_propagation");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [relationshipFilters, setRelationshipFilters] = useState<string[]>([]);
  const [fitSignal, setFitSignal] = useState(0);
  const [comparePanelOpen, setComparePanelOpen] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const followLiveStepRef = useRef(true);
  const selectedRunIdRef = useRef("current");

  useEffect(() => {
    followLiveStepRef.current = followLiveStep;
  }, [followLiveStep]);

  useEffect(() => {
    selectedRunIdRef.current = selectedRunId;
  }, [selectedRunId]);

  useEffect(() => {
    const saved = window.localStorage.getItem("finance-ontology-demo:pinned-runs");
    if (saved) {
      try {
        setPinnedRunIds(JSON.parse(saved) as string[]);
      } catch {
        setPinnedRunIds([]);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "finance-ontology-demo:pinned-runs",
      JSON.stringify(pinnedRunIds),
    );
  }, [pinnedRunIds]);

  async function loadScenarioContent(scenarioId: string) {
    const response = await fetch(`/api/demo/content?scenario_id=${encodeURIComponent(scenarioId)}`, {
      cache: "no-store",
    });
    if (!response.ok) return;
    const data = (await response.json()) as DemoContentResponse;
    setContentCache((current) => ({
      ...current,
      [scenarioId]: mergeContent(data, scenarioId),
    }));
  }

  useEffect(() => {
    let disposed = false;

    async function bootstrap() {
      const [stateResponse, scenarioResponse] = await Promise.all([
        fetch("/api/investigation/state", { cache: "no-store" }),
        fetch("/api/scenarios", { cache: "no-store" }),
      ]);

      if (disposed) return;

      if (stateResponse.ok) {
        const stateData = (await stateResponse.json()) as InvestigationStatePayload;
        setPayload(stateData);
        setCommandText(stateData.investigation.commandText || "Investigate NordBank AB shock");
        setSelectedStepId(stateData.investigation.selectedStepId || stateData.investigation.currentStepId);
        setSelectedState(stateData.investigation.state || "baseline");
        setFollowLiveStep(true);
      }

      if (scenarioResponse.ok) {
        const scenarioData = (await scenarioResponse.json()) as ScenarioCatalogResponse;
        setCatalog(scenarioData);
      }
    }

    void bootstrap();
    return () => {
      disposed = true;
    };
  }, []);

  const selectedScenarioId =
    payload?.engine.selectedScenarioId || catalog.selectedScenarioId || "nordbank_credit_shock";

  useEffect(() => {
    void loadScenarioContent(selectedScenarioId);
  }, [selectedScenarioId]);

  useEffect(() => {
    const source = new EventSource("/api/investigation/stream");
    eventSourceRef.current = source;
    setConnectionState("connecting");

    source.addEventListener("open", () => {
      setConnectionState("live");
    });

    source.addEventListener("state", (event) => {
      const data = JSON.parse(event.data) as InvestigationStatePayload;
      setPayload(data);
      setCatalog((current) => ({
        ...current,
        selectedScenarioId: data.engine.selectedScenarioId,
        scenarios: data.engine.scenarios,
        taxonomy: data.engine.taxonomy,
        product: {
          label: data.engine.label,
          heroLine: data.engine.heroLine,
          summary: data.engine.summary,
          claims: current.product.claims,
        },
      }));
      setCommandText((current) => current || data.investigation.commandText);
      setSelectedStepId((current) => {
        const liveStepId = data.investigation.currentStepId || data.investigation.selectedStepId || null;
        if (!current) return liveStepId;
        if (selectedRunIdRef.current !== "current") return current;
        if (followLiveStepRef.current) return liveStepId;
        return current;
      });
      if (data.investigation.status === "running" || data.investigation.status === "completed") {
        setSelectedState(data.investigation.state || "shocked");
        setSelectedRunId("current");
      }
      setConnectionState("live");
      void loadScenarioContent(data.engine.selectedScenarioId);
    });

    source.onerror = () => {
      setConnectionState("reconnecting");
    };

    return () => {
      source.close();
      eventSourceRef.current = null;
    };
  }, []);

  const scenarioManifest = findScenario(catalog, selectedScenarioId);
  const liveRun = payload ? toRunRecord(payload) : null;
  const archivedRuns = useMemo(
    () =>
      (payload?.ledger.runs || []).filter((run) => run.runId !== liveRun?.runId),
    [liveRun?.runId, payload?.ledger.runs],
  );
  const displayRun =
    selectedRunId !== "current"
      ? archivedRuns.find((run) => run.runId === selectedRunId) || liveRun
      : liveRun;
  const displayScenarioId = displayRun?.scenarioId || selectedScenarioId;
  const displayContent = contentCache[displayScenarioId] || getFallbackScenarioContent(displayScenarioId);
  const scenario = toScenarioContent(displayContent, selectedState);
  const selectedManifest = findScenario(catalog, displayScenarioId);
  const currentStep =
    displayRun?.steps.find((step) => step.id === selectedStepId) ||
    displayRun?.steps.find((step) => step.id === payload?.investigation.currentStepId) ||
    displayRun?.steps[0] ||
    null;

  const compareRuns = compareRunIds
    .map((id) => (id === liveRun?.runId ? liveRun : archivedRuns.find((run) => run.runId === id)))
    .filter(Boolean) as InvestigationRunRecord[];

  const heroMetrics = useMemo(
    () => [
      { label: "Impacted", value: String(scenario.impactedCount).padStart(2, "0") },
      { label: "Breaches", value: String(scenario.breachCount).padStart(2, "0") },
      { label: "Direct", value: formatCompactCurrency(scenario.directImpact) },
      { label: "Indirect", value: formatCompactCurrency(scenario.indirectImpact) },
    ],
    [scenario],
  );

  const reasoningSources = currentStep?.selectedSources || [];
  const reasoningStatus = currentStep?.validationStatus || "prepared";
  const engineStageIndex = Math.max(0, (currentStep?.sequence || 1) - 1);

  async function chooseScenario(scenarioId: string) {
    const response = await fetch("/api/scenario/select", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ scenarioId }),
    });

    if (response.ok) {
      const data = (await response.json()) as InvestigationStatePayload;
      setPayload(data);
      setCatalog((current) => ({
        ...current,
        selectedScenarioId: scenarioId,
      }));
      const manifest = findScenario(catalog, scenarioId);
      setCommandText(manifest.default_command || manifest.supported_commands?.[0] || "Run scenario");
      setSelectedState("baseline");
      setSelectedRunId("current");
      setSelectedStepId(null);
      setFollowLiveStep(true);
      setSelectedNodeId(null);
      setFitSignal((current) => current + 1);
    }

    await loadScenarioContent(scenarioId);
  }

  async function runScenario(commandOverride?: string, scenarioOverride?: string) {
    const scenarioId = scenarioOverride || selectedScenarioId;
    await fetch("/api/investigation/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        scenarioId,
        command: commandOverride || commandText,
      }),
    });
    setSelectedRunId("current");
    setSelectedState("shocked");
    setFollowLiveStep(true);
    setSelectedNodeId(null);
    setFitSignal((current) => current + 1);
  }

  async function resetScenario() {
    await fetch("/api/investigation/reset", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: "{}",
    });
    setSelectedRunId("current");
    setSelectedState("baseline");
    setSelectedStepId(null);
    setFollowLiveStep(true);
    setSelectedNodeId(null);
    setFitSignal((current) => current + 1);
  }

  async function replayRun(run: InvestigationRunRecord) {
    await chooseScenario(run.scenarioId);
    await runScenario(run.commandText, run.scenarioId);
  }

  function toggleCompare(runId: string) {
    setCompareRunIds((current) => {
      if (current.includes(runId)) {
        return current.filter((item) => item !== runId);
      }
      const next = [...current, runId];
      return next.slice(-2);
    });
    setComparePanelOpen(true);
  }

  function togglePin(runId: string) {
    setPinnedRunIds((current) =>
      current.includes(runId)
        ? current.filter((item) => item !== runId)
        : [runId, ...current],
    );
  }

  function exportRun(run: InvestigationRunRecord) {
    downloadFile(
      `${run.runId}.md`,
      buildEvidenceMarkdown(run),
      "text/markdown; charset=utf-8",
    );
  }

  const suggestedCommands = selectedManifest.supported_commands || [];
  const safeControls = scenario.safeControls || [];

  return (
    <main className="min-h-screen p-3 md:p-4">
      <div className="mx-auto flex max-w-[1980px] flex-col gap-4">
        <motion.header
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="surface-panel streaming-shimmer overflow-hidden p-4 md:p-5"
        >
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(320px,0.9fr)]">
              <div className="surface-panel-soft p-5">
                <p className="eyebrow">Financial Scenario Propagation Engine</p>
                <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.05em] text-brand-gradient md:text-[42px]">
                  Inject an event. Rank the blast radius. Reveal the hidden path. Trigger owner action.
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                  A reusable scenario-analysis runtime over a stable financial graph. Warehouse ranks the blast radius, ontology explains the hidden path, IQ/Data Agent grounds the explanation, and Foundry turns it into owner action.
                </p>
              </div>

              <div className="surface-panel-soft p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("status-chip", modeTone(payload?.runtime.mode || "snapshot"))}>
                    {payload?.runtime.mode || "snapshot"}
                  </span>
                  <span className={cn("status-chip", statusTone(connectionState === "live" ? "running" : connectionState))}>
                    {connectionState}
                  </span>
                  <span className="status-chip border-border/80 bg-secondary/70 text-muted-foreground">
                    {displayContent.meta.valuationDate}
                  </span>
                  <span className={cn("status-chip", capabilityTone(selectedManifest.capability_status))}>
                    {selectedManifest.capability_status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {heroMetrics.map((metric) => (
                    <div key={metric.label} className="rounded-[22px] border border-border/70 bg-white/74 p-3 shadow-subtle">
                      <p className="eyebrow">{metric.label}</p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">{metric.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(payload?.surfaces || []).map((surface) => (
                    <span
                      key={surface.label}
                      className={cn("rounded-full border px-3 py-1 text-[11px] font-medium", surfaceTone(surface.label.toLowerCase().replace(/\s+/g, "_")))}
                    >
                      {surface.label}: {surface.detail}
                    </span>
                  ))}
                </div>
              </div>

              <div className="surface-panel-soft p-5">
                <p className="eyebrow">Command bar</p>
                <div className="mt-3 space-y-3">
                  <select
                    value={selectedScenarioId}
                    onChange={(event) => void chooseScenario(event.target.value)}
                    className="w-full rounded-2xl border border-border/80 bg-white/78 px-4 py-3 text-sm outline-none focus:border-[hsl(var(--brand-blue))/0.35]"
                  >
                    {catalog.scenarios.map((scenarioOption) => (
                      <option key={scenarioOption.scenario_id} value={scenarioOption.scenario_id}>
                        {scenarioOption.scenario_label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={commandText}
                    onChange={(event) => setCommandText(event.target.value)}
                    className="w-full rounded-2xl border border-border/80 bg-white/78 px-4 py-3 text-sm outline-none focus:border-[hsl(var(--brand-blue))/0.35]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void runScenario()}
                      className="rounded-2xl bg-[hsl(var(--brand-blue))] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Run Scenario
                    </button>
                    <button
                      type="button"
                      onClick={() => void runScenario()}
                      className="rounded-2xl border border-border/80 bg-white/72 px-4 py-2.5 text-sm font-medium text-slate-900"
                    >
                      Replay
                    </button>
                    <button
                      type="button"
                      onClick={() => void resetScenario()}
                      className="rounded-2xl border border-border/80 bg-white/72 px-4 py-2.5 text-sm font-medium text-slate-900"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setComparePanelOpen((current) => !current)}
                      className="rounded-2xl border border-border/80 bg-white/72 px-4 py-2.5 text-sm font-medium text-slate-900"
                    >
                      Compare Runs
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.78fr)]">
              <div className="surface-panel-soft p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Scenario catalog</p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                      Primary scenario families
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {catalog.taxonomy.overlays.map((overlay) => (
                      <span key={overlay.scenario_id} className="status-chip border-border/80 bg-white/72 text-muted-foreground">
                        {overlay.scenario_label}
                      </span>
                    ))}
                    {catalog.taxonomy.lenses.map((lens) => (
                      <span key={lens.scenario_id} className="status-chip border-border/80 bg-white/72 text-muted-foreground">
                        {lens.scenario_label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
                  {catalog.scenarios.map((scenarioOption) => {
                    const active = scenarioOption.scenario_id === selectedScenarioId;
                    return (
                      <button
                        key={scenarioOption.scenario_id}
                        type="button"
                        onClick={() => void chooseScenario(scenarioOption.scenario_id)}
                        className={cn(
                          "rounded-[24px] border p-4 text-left transition",
                          active
                            ? "border-[hsl(var(--brand-blue))/0.24] bg-[hsl(var(--brand-blue))/0.08] shadow-subtle"
                            : "border-border/70 bg-white/72 hover:border-[hsl(var(--brand-blue))/0.22]",
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className={cn("status-chip", capabilityTone(scenarioOption.capability_status))}>
                            {scenarioOption.capability_status}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                            {titleCase(scenarioOption.scenario_family)}
                          </span>
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-slate-950">
                          {scenarioOption.scenario_label}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {scenarioOption.catalog_summary || scenarioOption.business_meaning}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="surface-panel-soft p-4">
                <p className="eyebrow">State variants</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["baseline", "shocked", "mitigated"] as ScenarioStateVariant[]).map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedState(variant)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition",
                        selectedState === variant
                          ? "border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.1] text-[hsl(var(--brand-blue))]"
                          : "border-border/70 bg-white/72 text-muted-foreground",
                      )}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  The graph structure stays stable. These state variants only change scenario overlays, active paths, and action pressure.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {suggestedCommands.map((command) => (
                    <button
                      key={command}
                      type="button"
                      onClick={() => setCommandText(command)}
                      className="rounded-full border border-border/70 bg-white/72 px-3 py-1 text-[11px] font-medium text-slate-900"
                    >
                      {command}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {comparePanelOpen && compareRuns.length > 0 ? (
          <section className="surface-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Run comparison</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                  Compare investigation outcomes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setComparePanelOpen(false)}
                className="rounded-full border border-border/70 bg-white/72 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-900"
              >
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {compareRuns.map((run) => (
                <div key={`compare-${run.runId}`} className="surface-panel-soft p-4">
                  <p className="eyebrow">{run.scenarioLabel}</p>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-semibold text-slate-950">{formatDuration(run.totalDurationMs)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Citations</p>
                      <p className="font-semibold text-slate-950">{run.citationCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Tokens</p>
                      <p className="font-semibold text-slate-950">{run.tokenTotal}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Final alarm</p>
                      <p className="font-semibold text-slate-950">{run.alarmHeadline || "Pending"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="grid gap-4 xl:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.45fr)_minmax(360px,0.95fr)]">
          <motion.aside
            initial={false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24 }}
            className="surface-panel rail-panel overflow-hidden rounded-[30px]"
          >
            <div className="flex h-full flex-col">
              <div className="border-b border-white/10 px-4 py-4">
                <p className="eyebrow eyebrow-on-dark">Persistent investigation ledger</p>
                <h2 className="mt-1 text-lg font-semibold tracking-[-0.03em] text-white">
                  Current run + archived runs
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-4">
                {liveRun ? (
                  <RunLedgerCard
                    run={liveRun}
                    isCurrent
                    isSelected={selectedRunId === "current"}
                    isExpanded={Boolean(expandedRunIds[liveRun.runId])}
                    isPinned={pinnedRunIds.includes(liveRun.runId)}
                    onSelect={() => {
                      setSelectedRunId("current");
                      setFollowLiveStep(true);
                      setSelectedStepId(payload?.investigation.currentStepId || liveRun.steps[0]?.id || null);
                    }}
                    onToggleExpand={() =>
                      setExpandedRunIds((current) => ({
                        ...current,
                        [liveRun.runId]: !current[liveRun.runId],
                      }))
                    }
                  onReplay={() => void replayRun(liveRun)}
                  onCompare={() => toggleCompare(liveRun.runId)}
                  onExport={() => exportRun(liveRun)}
                  onTogglePin={() => togglePin(liveRun.runId)}
                  compareActive={compareRunIds.includes(liveRun.runId)}
                  selectedStepId={selectedStepId}
                  onSelectStep={(stepId) => {
                    setSelectedRunId("current");
                    setFollowLiveStep(false);
                    setSelectedStepId(stepId);
                    setFitSignal((current) => current + 1);
                  }}
                />
                ) : (
                  <div className="rounded-[24px] border border-white/8 bg-white/[0.04] px-4 py-5 text-sm leading-6 text-white/68">
                    No active run yet. Select a scenario, then launch a deterministic investigation from the command bar.
                  </div>
                )}

                <div className="mt-4 space-y-3">
                  {archivedRuns.map((run) => (
                    <RunLedgerCard
                      key={run.runId}
                      run={run}
                      isCurrent={false}
                      isSelected={selectedRunId === run.runId}
                      isExpanded={Boolean(expandedRunIds[run.runId])}
                      isPinned={pinnedRunIds.includes(run.runId)}
                      onSelect={() => {
                        setSelectedRunId(run.runId);
                        setFollowLiveStep(false);
                        setSelectedStepId(run.steps[0]?.id || null);
                        setSelectedState(run.state);
                        setSelectedNodeId(null);
                        setFitSignal((current) => current + 1);
                      }}
                      onToggleExpand={() =>
                        setExpandedRunIds((current) => ({
                          ...current,
                          [run.runId]: !current[run.runId],
                        }))
                      }
                      onReplay={() => void replayRun(run)}
                      onCompare={() => toggleCompare(run.runId)}
                      onExport={() => exportRun(run)}
                      onTogglePin={() => togglePin(run.runId)}
                      compareActive={compareRunIds.includes(run.runId)}
                      selectedStepId={selectedStepId}
                      onSelectStep={(stepId) => {
                        setSelectedRunId(run.runId);
                        setFollowLiveStep(false);
                        setSelectedStepId(stepId);
                        setSelectedState(run.state);
                        setFitSignal((current) => current + 1);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>

          <div className="flex min-w-0 flex-col gap-4">
            <motion.section
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="surface-panel p-5"
            >
              <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.82fr)]">
                <div className="surface-panel-soft p-4">
                  <p className="eyebrow">Scenario control room</p>
                  <h2 className="mt-2 text-[34px] font-semibold tracking-[-0.05em] text-slate-950">
                    {displayContent.meta.headline}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {selectedManifest.business_meaning}
                  </p>
                </div>
                <div className="surface-panel-soft p-4">
                  <p className="eyebrow">Business/operator surface</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="status-chip border-border/80 bg-secondary/70 text-muted-foreground">
                      Graph follows current step: {followLiveStep && selectedRunId === "current" ? "on" : "pinned"}
                    </span>
                    {selectedRunId === "current" && !followLiveStep ? (
                      <button
                        type="button"
                        onClick={() => {
                          setFollowLiveStep(true);
                          setSelectedStepId(payload?.investigation.currentStepId || liveRun?.steps[0]?.id || null);
                          setFitSignal((current) => current + 1);
                        }}
                        className="rounded-full border border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--brand-blue))]"
                      >
                        Follow live step
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Hero metric</p>
                      <p className="mt-1 text-2xl font-semibold text-slate-950">
                        {scenario.heroMetric}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Owner alarm</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className={cn("status-chip", statusTone(payload?.investigation.alarm.status || "pending"))}>
                          {payload?.investigation.alarm.status || "pending"}
                        </span>
                        <span className="text-sm font-semibold text-slate-950">
                          {payload?.investigation.alarm.headline || "Pending"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[22px] border border-border/70 bg-white/75 p-3">
                      <p className="eyebrow">Direct vs indirect</p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">
                        {formatCompactCurrency(scenario.directImpact)} / {formatCompactCurrency(scenario.indirectImpact)}
                      </p>
                    </div>
                    <div className="rounded-[22px] border border-border/70 bg-white/75 p-3">
                      <p className="eyebrow">Safe controls</p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">
                        {safeControls.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <GraphExplorer
                content={displayContent}
                scenario={scenario}
                step={currentStep}
                focusMode={focusMode}
                onFocusModeChange={setFocusMode}
                relationshipFilters={relationshipFilters}
                onRelationshipFiltersChange={setRelationshipFilters}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                fitSignal={fitSignal}
              />
            </motion.section>
          </div>

          <motion.aside
            initial={false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24 }}
            className="surface-panel overflow-hidden rounded-[30px]"
          >
            <div className="flex h-full flex-col">
              <div className="border-b border-border/70 px-4 py-4">
                <p className="eyebrow">Intelligence + action surface</p>
                <h2 className="mt-1 text-lg font-semibold tracking-[-0.03em] text-slate-950">
                  Reasoning, action, and timeline
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <div className="surface-panel-soft p-4">
                  <p className="eyebrow">Scenario analysis explainer</p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-950">
                    {selectedManifest.scenario_label}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {selectedManifest.catalog_summary || selectedManifest.business_meaning}
                  </p>
                  <div className="mt-4 space-y-2">
                    {surfaceRoleLegend.map((item) => (
                      <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-border/70 bg-white/78 px-3 py-3">
                        <span className={cn("status-chip", item.tone)}>{item.label}</span>
                        <p className="text-xs leading-5 text-muted-foreground">{item.role}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 surface-panel-soft p-4">
                  <p className="eyebrow">IQ reasoning plane</p>
                  <div className="mt-3 space-y-3">
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Operator command</p>
                      <p className="mt-2 text-sm leading-6 text-slate-900">
                        {displayRun?.commandText || commandText}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Selected sources</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {reasoningSources.length > 0 ? (
                          reasoningSources.map((source) => (
                            <span key={source} className="status-chip border-border/80 bg-secondary/70 text-muted-foreground">
                              {titleCase(source)}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">Runtime routing pending</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Tool route + validation</p>
                      <p className="mt-2 text-sm font-semibold text-slate-950">
                        {titleCase(currentStep?.toolRoute || "runtime_stage")}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {reasoningStatus}
                      </p>
                      {currentStep?.llmFramework ? (
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          LLM stage orchestration follows the Agent Framework workflow pattern.
                        </p>
                      ) : null}
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Query / traversal / prompt</p>
                      <p className="mt-2 text-xs leading-5 text-slate-900">
                        {currentStep?.queryText || currentStep?.promptText || currentStep?.inputSummary || "No active step selected."}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Grounded answer summary</p>
                      <p className="mt-2 text-sm leading-6 text-slate-900">
                        {currentStep?.resultPreview || currentStep?.outputSummary || "The reasoning plane will populate when the active step resolves."}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-muted-foreground">
                        {currentStep?.confidenceNote || "Operator-safe reasoning artifacts only."}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-white/78 p-3">
                      <p className="eyebrow">Citations</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(currentStep?.citations || []).length > 0 ? (
                          currentStep?.citations?.map((citation) => (
                            <span key={citation} className="rounded-full border border-border/80 bg-white px-3 py-1 text-[11px] font-medium text-slate-900">
                              {citation}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">No citations resolved yet.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 surface-panel-soft p-4">
                  <p className="eyebrow">Owner action / consequence</p>
                  <div className="mt-3 rounded-2xl border border-border/70 bg-white/78 p-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("status-chip", statusTone(payload?.investigation.alarm.status || "pending"))}>
                        {payload?.investigation.alarm.status || "pending"}
                      </span>
                      <span className="text-sm font-semibold text-slate-950">
                        {payload?.investigation.alarm.owner || "Owner pending"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-900">
                      {payload?.investigation.alarm.body || "The owner lane becomes explicit once the reasoning plane resolves."}
                    </p>
                  </div>
                  <div className="mt-3 space-y-3">
                    {scenario.actions.map((action: OwnerAction) => (
                      <div key={`${action.owner}-${action.portfolio}`} className="rounded-2xl border border-border/70 bg-white/78 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-950">{action.owner}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{action.portfolio}</p>
                          </div>
                          <span className={cn("status-chip", signalTone(action.urgency))}>{action.urgency}</span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-900">{action.action}</p>
                        <div className="mt-3 rounded-2xl border border-border/70 bg-white p-3 text-xs leading-5 text-muted-foreground">
                          <p><span className="font-semibold text-slate-900">Due:</span> {action.due}</p>
                          <p className="mt-1"><span className="font-semibold text-slate-900">If ignored:</span> {action.consequence}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 surface-panel-soft p-4">
                  <p className="eyebrow">Incident timeline</p>
                  <div className="mt-3 space-y-3">
                    {displayContent.timeline.map((event) => (
                      <div key={`${event.time}-${event.title}`} className="rounded-2xl border border-border/70 bg-white/78 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-slate-950">{event.title}</p>
                          <span className={cn("status-chip", signalTone(event.severity))}>{event.severity}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatTimestamp(event.time)}</span>
                          <span>•</span>
                          <span>{event.channel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 surface-panel-soft p-4">
                  <p className="eyebrow">How this analysis works</p>
                  <div className="mt-3 space-y-3">
                    {analysisStages.map((stage, index) => {
                      const active = index === engineStageIndex;
                      return (
                        <div
                          key={stage.id}
                          className={cn(
                            "rounded-2xl border p-3 transition",
                            active
                              ? "border-[hsl(var(--brand-blue))/0.22] bg-[hsl(var(--brand-blue))/0.08]"
                              : "border-border/70 bg-white/72",
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--brand-blue))/0.1] text-[11px] font-semibold text-[hsl(var(--brand-blue))]">
                              {index + 1}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-950">{stage.label}</p>
                              <p className="text-xs text-muted-foreground">{stage.system}</p>
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-5 text-muted-foreground">
                            <span className="font-semibold text-slate-900">Artifact:</span> {stage.artifact}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">{stage.note}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 surface-panel-soft p-4">
                  <p className="eyebrow">Safe controls</p>
                  <div className="mt-3 space-y-3">
                    {safeControls.map((control: SafeControl) => (
                      <div key={control.name} className="rounded-2xl border border-border/70 bg-white/78 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-slate-950">{control.name}</p>
                          <span className="text-sm font-semibold text-slate-950">
                            {formatCompactCurrency(control.amount)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          {control.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  );
}
