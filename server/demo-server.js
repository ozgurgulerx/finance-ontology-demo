#!/usr/bin/env node

const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");
const { execFile } = require("child_process");
const { promisify } = require("util");
const {
  backendSurfaces,
  investigationSteps,
  responseSections,
  createPendingSteps,
} = require("./investigation-data");

const ROOT = path.resolve(__dirname, "..");
const UI_ROOT = path.join(ROOT, "ui");
const PORT = Number(process.argv[2] || process.env.PORT || 8123);
const serverStartedAt = new Date().toISOString();
const execFileAsync = promisify(execFile);
const LIVE_MODE = process.env.DEMO_LIVE_MODE || "hybrid";
const AGENT_MODE =
  process.env.DEMO_AGENT_MODE || (LIVE_MODE === "full-live" ? "live" : "snapshot");
const PROBE_SCRIPT = path.join(ROOT, "scripts", "demo_live_probe.py");
const SUPPORTED_COMMANDS = [
  "Investigate NordBank AB shock",
  "Explain why Insurance_General_Account is impacted",
  "Show the propagation path",
  "Replay investigation",
];

let clients = new Set();
let activeTimeouts = [];
let runInFlight = null;
let sseEventId = 0;
let liveEvidenceCache = {
  status: LIVE_MODE === "snapshot" ? "disabled" : "cold",
  steps: null,
  refreshedAt: null,
  error: null,
  promise: null,
};
let liveContentCache = {
  status: LIVE_MODE === "snapshot" ? "disabled" : "cold",
  content: null,
  refreshedAt: null,
  error: null,
  promise: null,
};

function buildInitialState() {
  return {
    runtime: {
      connected: true,
      mode: LIVE_MODE,
      agentMode: AGENT_MODE,
      serverStartedAt,
      supportedCommands: SUPPORTED_COMMANDS,
      liveEvidenceStatus: liveEvidenceCache.status,
      liveEvidenceRefreshedAt: liveEvidenceCache.refreshedAt,
      liveContentStatus: liveContentCache.status,
      liveContentRefreshedAt: liveContentCache.refreshedAt,
    },
    surfaces: backendSurfaces.map((surface) => {
      if (surface.label === "Investigation API") {
        return {
          ...surface,
          detail:
            LIVE_MODE === "snapshot"
              ? "Snapshot trace"
              : LIVE_MODE === "hybrid"
                ? "Hybrid live trace"
                : "Full live trace",
          note:
            AGENT_MODE === "live"
              ? "Warehouse and ontology are live, and agent steps call Foundry during the run."
              : "Warehouse and ontology are live. Agent steps remain snapshot-backed for stage stability.",
        };
      }
      return surface;
    }),
    investigation: {
      runId: null,
      status: "idle",
      state: "baseline",
      commandText: SUPPORTED_COMMANDS[0],
      commandKind: "investigate",
      startedAt: null,
      completedAt: null,
      totalDurationMs: 0,
      tokenTotal: 0,
      currentStepIndex: -1,
      currentStepId: null,
      currentGraphFocus: "all",
      selectedStepId: null,
      steps: createPendingSteps(),
      response: null,
      alarm: {
        status: "pending",
        owner: "CRO",
        headline: "Pending",
        body: "The investigation has not started yet.",
      },
    },
  };
}

let state = buildInitialState();

function json(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function sendEvent(res, payload, eventName = null) {
  res.write(`id: ${++sseEventId}\n`);
  if (eventName) {
    res.write(`event: ${eventName}\n`);
  }
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function currentPublicState() {
  return {
    ...state,
    runtime: {
      ...state.runtime,
      liveEvidenceStatus: liveEvidenceCache.status,
      liveEvidenceRefreshedAt: liveEvidenceCache.refreshedAt,
      liveContentStatus: liveContentCache.status,
      liveContentRefreshedAt: liveContentCache.refreshedAt,
      uptimeMs: Date.now() - Date.parse(serverStartedAt),
    },
  };
}

function broadcast() {
  const payload = currentPublicState();
  for (const client of clients) {
    sendEvent(client, payload, "state");
  }
}

function emitRuntimeEvent(eventName, payload = {}) {
  const message = {
    ...payload,
    emittedAt: new Date().toISOString(),
  };
  for (const client of clients) {
    sendEvent(client, message, eventName);
  }
}

function buildStepEventPayload(step, index) {
  if (!step) {
    return {
      runId: state.investigation.runId,
      sequence: index + 1,
      stepId: null,
      stepLabel: null,
    };
  }
  return {
    runId: state.investigation.runId,
    sequence: step.sequence || index + 1,
    stepId: step.id,
    stepLabel: step.label,
    system: step.system,
    surface: step.surface,
    status: step.status,
    durationMs: step.durationMs || 0,
    graphFocus: step.graphFocus,
    citations: step.citations?.length || 0,
    artifacts: step.artifactRefs?.length || 0,
    nodes: step.activeNodes?.length || 0,
    edges: step.activeEdges?.length || 0,
    summary: step.outputSummary || step.resultPreview || step.inputSummary || "",
  };
}

function resetInternal() {
  activeTimeouts.forEach((timeout) => clearTimeout(timeout));
  activeTimeouts = [];
  state = buildInitialState();
  runInFlight = null;
}

function normalizeCommand(commandText) {
  const normalized = String(commandText || "").trim().toLowerCase();
  if (!normalized) {
    return {
      commandText: SUPPORTED_COMMANDS[0],
      commandKind: "investigate",
      preferredStepId: "detect-shock",
    };
  }
  if (normalized.includes("insurance")) {
    return {
      commandText: "Explain why Insurance_General_Account is impacted",
      commandKind: "explain_indirect",
      preferredStepId: "explain-indirect-impact",
    };
  }
  if (normalized.includes("path") || normalized.includes("propagation")) {
    return {
      commandText: "Show the propagation path",
      commandKind: "show_path",
      preferredStepId: "traverse-issuer-group",
    };
  }
  if (normalized.includes("replay")) {
    return {
      commandText: "Replay investigation",
      commandKind: "replay",
      preferredStepId: "detect-shock",
    };
  }
  return {
    commandText: "Investigate NordBank AB shock",
    commandKind: "investigate",
    preferredStepId: "detect-shock",
  };
}

function delay(ms) {
  return new Promise((resolve) => {
    const timeout = setTimeout(resolve, ms);
    activeTimeouts.push(timeout);
  });
}

function markStep(index, status) {
  const step = state.investigation.steps[index];
  if (!step) return;
  const nowIso = new Date().toISOString();
  step.status = status;
  if (status === "running") {
    step.startedAt = nowIso;
    state.investigation.currentStepIndex = index;
    state.investigation.currentStepId = step.id;
    state.investigation.selectedStepId = step.id;
    state.investigation.currentGraphFocus = step.graphFocus;
  }
  if (status === "completed") {
    step.completedAt = nowIso;
    state.investigation.totalDurationMs = state.investigation.steps
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + item.durationMs, 0);
    state.investigation.tokenTotal = state.investigation.steps
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + (item.tokensUsed || 0), 0);
  }
}

function setAlarmProgress(stage) {
  if (stage === "pending") {
    state.investigation.alarm = {
      status: "pending",
      owner: "CRO",
      headline: "Pending",
      body: "The incident is visible, but no owner call has been raised yet.",
    };
    return;
  }
  if (stage === "under_investigation") {
    state.investigation.alarm = {
      status: "under_investigation",
      owner: "CRO",
      headline: "Under investigation",
      body: "Warehouse and ontology are confirming the blast radius before an owner call is raised.",
    };
    return;
  }
  if (stage === "owner_call_triggered") {
    state.investigation.alarm = {
      status: "live",
      owner: "CRO",
      headline: "Owner call triggered",
      body: "The owner queue is live: CRO, Treasury, and PM now have role-based actions.",
    };
  }
}

function updateResponseAndAlarm(index) {
  if (index === 3) {
    state.investigation.response = {
      title: "Indirect impact explanation",
      prompt: investigationSteps[3].promptText,
      sections: [
        {
          title: "What changed",
          body: "Insurance_General_Account moved into review even though it does not directly hold the shocked NordBank bond.",
        },
        {
          title: "Why it propagated",
          body: "The agent grounded the explanation on the issuer-group and collateral chain: NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account.",
        },
        {
          title: "Owner action now",
          body: "Keep the indirect case visible to the CRO and Treasury because it proves why ontology is required beyond table-ranked direct loss.",
        },
      ],
      citations: investigationSteps[3].citations,
    };
    setAlarmProgress("under_investigation");
  }

  if (index === 4) {
    state.investigation.response = {
      title: "CRO briefing",
      prompt: investigationSteps[4].promptText,
      sections: responseSections,
      citations: investigationSteps[4].citations,
    };
    state.investigation.alarm = {
      status: "live",
      owner: "CRO",
      headline: "Owner call triggered",
      body: "Nordic_Income_Alpha remains the formal breach, while Insurance_General_Account is the signature indirect escalation proof.",
    };
  }
}

async function runProbe(args, timeoutMs = 120000) {
  const { stdout } = await execFileAsync("python3", [PROBE_SCRIPT, ...args], {
    cwd: ROOT,
    timeout: timeoutMs,
    maxBuffer: 1024 * 1024 * 8,
  });
  return JSON.parse(stdout);
}

function cloneStep(definition) {
  return {
    ...definition,
    status: "pending",
    startedAt: null,
    completedAt: null,
  };
}

function mergeWarehouseDetect(step, payload) {
  if (!payload) return step;
  const topNames = (payload.top_impacted || [])
    .map((item) => item.portfolio_name)
    .filter(Boolean);
  step.outputSummary = payload.hero_metric_text || step.outputSummary;
  step.resultPreview = topNames.length
    ? `${topNames.join(", ")} are the first visible books in review.`
    : step.resultPreview;
  step.citations = ["dbo.demo_metadata_view", "dbo.top_impacted_portfolios_view"];
  return step;
}

function mergeWarehouseDirect(step, payload) {
  if (!payload) return step;
  const directPortfolios = (payload.portfolio_rows || [])
    .filter((item) =>
      ["DirectHolding", "DirectAndHedged"].includes(item.impact_channel),
    )
    .map((item) => item.portfolio_name);
  const indirect = (payload.impact_split || []).find(
    (item) => String(item.impact_type || "").toLowerCase() === "indirect",
  );
  step.resultPreview = directPortfolios.length
    ? `${directPortfolios.join(" and ")} remain the intuitive direct books. ${
        indirect ? `${indirect.impact_amount} still sits in indirect impact.` : ""
      }`.trim()
    : step.resultPreview;
  return step;
}

function mergeOntologyPath(step, payload) {
  if (!payload) return step;
  const pathLabels = (payload.featured_path || []).map((item) => item.display_label);
  if (pathLabels.length) {
    step.resultPreview = pathLabels.join(" -> ");
  }
  if (payload.relationships?.length) {
    step.citations = payload.relationships.filter((name) =>
      ["CONTROLS", "ISSUES", "COLLATERAL_INSTRUMENT", "SECURED_BY"].includes(name),
    );
  }
  return step;
}

function mergeFoundryStep(step, payload) {
  if (!payload) return step;
  step.durationMs = Math.max(step.durationMs, Math.round((payload.elapsed_seconds || 0) * 1000));
  step.outputSummary = payload.message_preview || step.outputSummary;
  step.resultPreview = payload.message_preview || step.resultPreview;
  step.citations = payload.data_agent_url ? [payload.data_agent_url] : step.citations;
  return step;
}

function hasLockedPathProof(text) {
  const normalized = String(text || "").toLowerCase();
  return (
    normalized.includes("nordbank") &&
    normalized.includes("nord covered funding") &&
    normalized.includes("collateral c221") &&
    normalized.includes("insurance_general_account")
  );
}

async function hydrateLiveSteps() {
  const steps = investigationSteps.map(cloneStep);

  if (LIVE_MODE === "snapshot") {
    return steps;
  }

  const [detectResult, directResult, ontologyResult] = await Promise.allSettled([
    runProbe(["warehouse-detect"], 30000),
    runProbe(["warehouse-direct"], 30000),
    runProbe(["ontology-path"], 45000),
  ]);

  if (detectResult.status === "fulfilled") {
    mergeWarehouseDetect(steps[0], detectResult.value);
  }
  if (directResult.status === "fulfilled") {
    mergeWarehouseDirect(steps[1], directResult.value);
  }
  if (ontologyResult.status === "fulfilled") {
    mergeOntologyPath(steps[2], ontologyResult.value);
  }

  return steps;
}

async function getLiveEvidenceSteps(force = false) {
  if (LIVE_MODE === "snapshot") {
    return investigationSteps.map(cloneStep);
  }

  if (!force && liveEvidenceCache.status === "ready" && liveEvidenceCache.steps) {
    return liveEvidenceCache.steps.map((step) => ({ ...step }));
  }

  if (!force && liveEvidenceCache.promise) {
    return liveEvidenceCache.promise;
  }

  liveEvidenceCache.status = "warming";
  state.runtime.liveEvidenceStatus = liveEvidenceCache.status;
  broadcast();

  liveEvidenceCache.promise = hydrateLiveSteps()
    .then((steps) => {
      liveEvidenceCache = {
        status: "ready",
        steps: steps.map((step) => ({ ...step })),
        refreshedAt: new Date().toISOString(),
        error: null,
        promise: null,
      };
      state.runtime.liveEvidenceStatus = liveEvidenceCache.status;
      state.runtime.liveEvidenceRefreshedAt = liveEvidenceCache.refreshedAt;
      broadcast();
      return steps.map((step) => ({ ...step }));
    })
    .catch((error) => {
      liveEvidenceCache = {
        status: "error",
        steps: investigationSteps.map(cloneStep),
        refreshedAt: null,
        error: String(error.message || error),
        promise: null,
      };
      state.runtime.liveEvidenceStatus = liveEvidenceCache.status;
      state.runtime.liveEvidenceRefreshedAt = liveEvidenceCache.refreshedAt;
      broadcast();
      return investigationSteps.map(cloneStep);
    });

  return liveEvidenceCache.promise;
}

async function hydrateLiveContent() {
  if (LIVE_MODE === "snapshot") {
    return null;
  }

  const [baseline, shocked, mitigated] = await Promise.all([
    runProbe(["screen-data", "--state", "baseline"], 40000),
    runProbe(["screen-data", "--state", "shocked"], 40000),
    runProbe(["screen-data", "--state", "mitigated"], 40000),
  ]);

  return {
    states: {
      baseline,
      shocked,
      mitigated,
    },
    safeControls: shocked.safeControls,
    timeline: shocked.timeline,
    featuredPath: shocked.featuredPath,
    decompositionByState: {
      baseline: baseline.decomposition,
      shocked: shocked.decomposition,
      mitigated: mitigated.decomposition,
    },
  };
}

async function getLiveDemoContent(force = false) {
  if (LIVE_MODE === "snapshot") {
    return null;
  }

  if (!force && liveContentCache.status === "ready" && liveContentCache.content) {
    return liveContentCache.content;
  }

  if (!force && liveContentCache.promise) {
    return liveContentCache.promise;
  }

  liveContentCache.status = "warming";
  broadcast();

  liveContentCache.promise = hydrateLiveContent()
    .then((content) => {
      liveContentCache = {
        status: "ready",
        content,
        refreshedAt: new Date().toISOString(),
        error: null,
        promise: null,
      };
      broadcast();
      return content;
    })
    .catch((error) => {
      liveContentCache = {
        status: "error",
        content: null,
        refreshedAt: null,
        error: String(error.message || error),
        promise: null,
      };
      broadcast();
      return null;
    });

  return liveContentCache.promise;
}

async function executeLiveAgentStep(step, promptText) {
  if (AGENT_MODE !== "live") {
    return null;
  }
  try {
    return await runProbe(["foundry-prompt", "--prompt", promptText], 180000);
  } catch (error) {
    step.errorMessage = String(error.message || error);
    step.status = "error";
    return null;
  }
}

async function runInvestigation(commandText) {
  const command = normalizeCommand(commandText);
  resetInternal();
  state.investigation.runId = `investigation_${Date.now()}`;
  state.investigation.status = "preparing";
  state.investigation.state = "shocked";
  state.investigation.commandText = command.commandText;
  state.investigation.commandKind = command.commandKind;
  state.investigation.startedAt = new Date().toISOString();
  state.investigation.currentGraphFocus = "all";
  setAlarmProgress("under_investigation");
  emitRuntimeEvent("investigation_started", {
    runId: state.investigation.runId,
    commandText: state.investigation.commandText,
    commandKind: state.investigation.commandKind,
    state: state.investigation.state,
    graphFocus: state.investigation.currentGraphFocus,
    stepId: command.preferredStepId,
    message: "Investigation run started",
  });
  broadcast();
  state.investigation.steps = await getLiveEvidenceSteps();
  state.investigation.selectedStepId = command.preferredStepId;
  state.investigation.status = "running";
  emitRuntimeEvent("trace_focus_changed", {
    runId: state.investigation.runId,
    stepId: command.preferredStepId,
    graphFocus: state.investigation.currentGraphFocus,
    message: "Trace focus prepared",
  });
  broadcast();

  for (let index = 0; index < state.investigation.steps.length; index += 1) {
    const step = state.investigation.steps[index];
    if (!step) continue;
    markStep(index, "running");
    emitRuntimeEvent("trace_step_started", {
      ...buildStepEventPayload(step, index),
      message: `${step.label} started`,
    });
    emitRuntimeEvent("trace_focus_changed", {
      runId: state.investigation.runId,
      stepId: step.id,
      graphFocus: step.graphFocus,
      message: `Focus moved to ${step.label}`,
    });
    emitRuntimeEvent("graph_nodes_activated", {
      runId: state.investigation.runId,
      stepId: step.id,
      nodeIds: step.activeNodes || [],
      count: step.activeNodes?.length || 0,
      message: `${step.activeNodes?.length || 0} graph nodes activated`,
    });
    emitRuntimeEvent("graph_edges_activated", {
      runId: state.investigation.runId,
      stepId: step.id,
      edgeIds: (step.activeEdges || []).map(([from, to]) => `${from}->${to}`),
      count: step.activeEdges?.length || 0,
      message: `${step.activeEdges?.length || 0} graph edges activated`,
    });
    broadcast();

    if (index === 3) {
      const foundryPayload = await executeLiveAgentStep(
        step,
        step.promptText,
      );
      if (foundryPayload) {
        const livePreview = foundryPayload.message_preview || "";
        const groundedPreview = hasLockedPathProof(livePreview);
        step.durationMs = Math.max(
          step.durationMs,
          Math.round((foundryPayload.elapsed_seconds || 0) * 1000),
        );
        step.citations = foundryPayload.data_agent_url ? [foundryPayload.data_agent_url] : step.citations;
        if (groundedPreview) {
          step.outputSummary = livePreview;
          step.resultPreview = livePreview;
        }
        state.investigation.response = {
          title: "Indirect impact explanation",
          prompt: step.promptText,
          sections: [
            {
              title: "What changed",
              body: "Insurance_General_Account moved into review even though it does not directly hold the shocked NordBank bond.",
            },
            {
              title: "Why it propagated",
              body:
                groundedPreview
                  ? livePreview
                  : "The indirect insurance case is explained through the exact issuer-group and collateral chain: NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account.",
            },
            {
              title: "Owner action now",
              body: "Keep the indirect case visible to the CRO and Treasury because it proves why ontology is required beyond table-ranked direct loss.",
            },
          ],
          citations: step.citations,
        };
      }
    }

    if (index === 4) {
      const foundryPayload = await executeLiveAgentStep(step, step.promptText);
      if (foundryPayload) {
        const livePreview = foundryPayload.message_preview || "";
        const groundedPreview = hasLockedPathProof(livePreview);
        step.durationMs = Math.max(
          step.durationMs,
          Math.round((foundryPayload.elapsed_seconds || 0) * 1000),
        );
        step.citations = foundryPayload.data_agent_url ? [foundryPayload.data_agent_url] : step.citations;
        if (groundedPreview) {
          step.outputSummary = livePreview;
          step.resultPreview = livePreview;
        }
        state.investigation.response = {
          title: "CRO briefing",
          prompt: step.promptText,
          sections: [
            {
              title: "What changed",
              body: responseSections[0].body,
            },
            {
              title: "Why it propagated",
              body: groundedPreview ? livePreview : responseSections[1].body,
            },
            {
              title: "Owner action now",
              body: responseSections[2].body,
            },
          ],
          citations: step.citations,
        };
      }
    }

    emitRuntimeEvent("trace_step_progress", {
      ...buildStepEventPayload(step, index),
      message: step.resultPreview || step.outputSummary || `${step.label} updated`,
    });

    await delay(Math.max(step.durationMs, 600));

    if (step.status !== "error") {
      markStep(index, "completed");
    }
    updateResponseAndAlarm(index);
    emitRuntimeEvent("trace_step_completed", {
      ...buildStepEventPayload(step, index),
      message: `${step.label} completed`,
    });
    if ((step.citations?.length || 0) > 0 || (step.artifactRefs?.length || 0) > 0) {
      emitRuntimeEvent("evidence_resolved", {
        ...buildStepEventPayload(step, index),
        message: `${step.citations?.length || 0} evidence points resolved`,
      });
    }
    emitRuntimeEvent("owner_alarm_updated", {
      runId: state.investigation.runId,
      stepId: step.id,
      status: state.investigation.alarm.status,
      owner: state.investigation.alarm.owner,
      headline: state.investigation.alarm.headline,
      body: state.investigation.alarm.body,
      message: state.investigation.alarm.headline,
    });
    if (index === 4 && state.investigation.response) {
      emitRuntimeEvent("brief_ready", {
        runId: state.investigation.runId,
        stepId: step.id,
        title: state.investigation.response.title,
        citations: state.investigation.response.citations?.length || 0,
        message: "Foundry briefing ready",
      });
    }
    broadcast();
  }

  state.investigation.status = "completed";
  state.investigation.completedAt = new Date().toISOString();
  setAlarmProgress("owner_call_triggered");
  emitRuntimeEvent("owner_alarm_updated", {
    runId: state.investigation.runId,
    stepId: state.investigation.currentStepId,
    status: state.investigation.alarm.status,
    owner: state.investigation.alarm.owner,
    headline: state.investigation.alarm.headline,
    body: state.investigation.alarm.body,
    message: state.investigation.alarm.headline,
  });
  emitRuntimeEvent("investigation_completed", {
    runId: state.investigation.runId,
    totalDurationMs: state.investigation.totalDurationMs,
    tokenTotal: state.investigation.tokenTotal,
    message: "Investigation completed",
  });
  broadcast();
  runInFlight = null;
}

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".svg":
      return "image/svg+xml";
    case ".pdf":
      return "application/pdf";
    default:
      return "application/octet-stream";
  }
}

function serveStatic(reqPath, res, method = "GET") {
  let targetPath = reqPath;
  if (targetPath === "/" || targetPath === "") {
    targetPath = "/ui/";
  }
  if (targetPath === "/ui") {
    targetPath = "/ui/";
  }
  if (targetPath === "/ui/") {
    targetPath = "/ui/index.html";
  }
  if (!targetPath.startsWith("/ui/")) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const relative = targetPath.replace(/^\/ui\//, "");
  const filePath = path.join(UI_ROOT, relative);
  if (!filePath.startsWith(UI_ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": contentType(filePath),
      "Cache-Control": "no-store",
    });
    res.end(method === "HEAD" ? undefined : data);
  });
}

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url || "/", true);
  const pathname = parsedUrl.pathname || "/";

  if (req.method === "GET" && pathname === "/api/investigation/state") {
    json(res, 200, currentPublicState());
    return;
  }

  if (req.method === "GET" && pathname === "/api/demo/content") {
    const content = await getLiveDemoContent();
    json(res, 200, {
      ready: Boolean(content),
      status: liveContentCache.status,
      refreshedAt: liveContentCache.refreshedAt,
      content,
      error: liveContentCache.error,
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/investigation/stream") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Connection: "keep-alive",
    });
    res.write(": connected\n\n");
    clients.add(res);
    sendEvent(res, currentPublicState(), "state");
    req.on("close", () => {
      clients.delete(res);
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/investigation/run") {
    const rawBody = await collectRequestBody(req);
    let payload = {};
    if (rawBody) {
      try {
        payload = JSON.parse(rawBody);
      } catch (error) {
        payload = {};
      }
    }
    if (!runInFlight) {
      runInFlight = runInvestigation(payload.command || payload.query || "").catch((error) => {
        state.investigation.status = "error";
        state.investigation.completedAt = new Date().toISOString();
        state.investigation.alarm = {
          status: "pending",
          owner: "System",
          headline: "Investigation failed",
          body: String(error.message || error),
        };
        emitRuntimeEvent("investigation_error", {
          runId: state.investigation.runId,
          message: String(error.message || error),
        });
        broadcast();
        runInFlight = null;
      });
    }
    json(res, 202, {
      ok: true,
      runId: state.investigation.runId,
      status: state.investigation.status,
      commandText: state.investigation.commandText,
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/investigation/reset") {
    await collectRequestBody(req);
    resetInternal();
    emitRuntimeEvent("investigation_reset", {
      message: "Investigation reset to baseline",
    });
    broadcast();
    json(res, 200, { ok: true, status: state.investigation.status });
    return;
  }

  if (req.method === "GET" && pathname === "/api/runtime/health") {
    json(res, 200, {
      ok: true,
      mode: state.runtime.mode,
      startedAt: state.runtime.serverStartedAt,
      liveEvidenceStatus: liveEvidenceCache.status,
      liveContentStatus: liveContentCache.status,
      runStatus: state.investigation.status,
    });
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    serveStatic(pathname, res, req.method);
    return;
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

server.listen(PORT, () => {
  process.stdout.write(`Demo server listening on http://127.0.0.1:${PORT}/ui/\n`);
  if (LIVE_MODE !== "snapshot") {
    void getLiveEvidenceSteps(true).catch(() => {});
    void getLiveDemoContent(true).catch(() => {});
  }
});
