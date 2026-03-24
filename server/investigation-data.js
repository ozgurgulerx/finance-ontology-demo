const engineConfig = require("./scenario-manifests.js");

const DEFAULT_SCENARIO_ID = engineConfig.defaultScenarioId;

const backendSurfaces = [
  {
    label: "Warehouse",
    detail: "Live query checked",
    tone: "safe",
    note: "Hero metric, impacted ranking, and decomposition are grounded on Fabric Warehouse views.",
  },
  {
    label: "Ontology",
    detail: "Live core shell",
    tone: "safe",
    note: "Structural traversal is aligned to the deployed ontology shell and financial graph substrate.",
  },
  {
    label: "Data Agent",
    detail: "Published",
    tone: "safe",
    note: "The published Fabric Data Agent is the explanation surface for indirect impact.",
  },
  {
    label: "Foundry",
    detail: "Live connection",
    tone: "safe",
    note: "Foundry converts the grounded explanation into owner-ready action.",
  },
  {
    label: "Investigation API",
    detail: "Streaming trace",
    tone: "safe",
    note: "This run is driven by the local orchestrator with server-side trace events.",
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function enrichStep(step) {
  const enriched = { ...step };
  const kind = String(enriched.kind || "");

  if (!enriched.selectedSources) {
    if (kind === "warehouse_query") enriched.selectedSources = ["warehouse"];
    else if (kind === "ontology_traversal") enriched.selectedSources = ["ontology"];
    else if (kind === "data_agent_call") enriched.selectedSources = ["warehouse", "ontology"];
    else if (kind === "foundry_call" || kind === "action_emit") {
      enriched.selectedSources = ["warehouse", "ontology", "data_agent"];
    } else {
      enriched.selectedSources = [];
    }
  }

  if (!enriched.toolRoute) {
    if (kind === "warehouse_query") enriched.toolRoute = "sql_view_resolution";
    else if (kind === "ontology_traversal") enriched.toolRoute = "ontology_relationship_traversal";
    else if (kind === "data_agent_call") enriched.toolRoute = "fabric_data_agent_grounded_explanation";
    else if (kind === "foundry_call" || kind === "action_emit") {
      enriched.toolRoute = "foundry_owner_brief";
    } else {
      enriched.toolRoute = "runtime_stage";
    }
  }

  if (!enriched.validationStatus) {
    if (kind === "warehouse_query") enriched.validationStatus = "warehouse_views_validated";
    else if (kind === "ontology_traversal") enriched.validationStatus = "ontology_path_validated";
    else if (kind === "data_agent_call") enriched.validationStatus = "grounded_fabric_sources";
    else if (kind === "foundry_call" || kind === "action_emit") {
      enriched.validationStatus = "role_brief_generated";
    } else {
      enriched.validationStatus = "prepared";
    }
  }

  if (!enriched.confidenceNote) {
    if (kind === "warehouse_query") {
      enriched.confidenceNote =
        "Deterministic warehouse views back the ranking and decomposition output.";
    } else if (kind === "ontology_traversal") {
      enriched.confidenceNote =
        "Traversal is grounded on the deployed ontology shell and constrained relationship types.";
    } else if (kind === "data_agent_call") {
      enriched.confidenceNote =
        "Explanation is grounded on Fabric Warehouse and ontology sources, not free-form generation.";
    } else if (kind === "foundry_call" || kind === "action_emit") {
      enriched.confidenceNote =
        "Owner action is derived from the grounded scenario evidence and structured briefing template.";
    }
  }

  if (!enriched.workflowNode) {
    if (kind === "data_agent_call") enriched.workflowNode = "grounded_explanation";
    else if (kind === "foundry_call" || kind === "action_emit") {
      enriched.workflowNode = "owner_action_brief";
    } else if (kind === "ontology_traversal") enriched.workflowNode = "hidden_path_traversal";
    else enriched.workflowNode = "warehouse_ranking";
  }

  if (
    (kind === "data_agent_call" || kind === "foundry_call" || kind === "action_emit") &&
    !enriched.llmFramework
  ) {
    enriched.llmFramework = "microsoft_agent_framework_pattern";
  }

  return enriched;
}

function getScenarioManifest(scenarioId = DEFAULT_SCENARIO_ID) {
  return engineConfig.scenarios[scenarioId] || engineConfig.scenarios[DEFAULT_SCENARIO_ID];
}

function getScenarioCatalog() {
  return engineConfig.scenarioOrder
    .map((scenarioId) => {
      const scenario = engineConfig.scenarios[scenarioId];
      if (!scenario) return null;
      return {
        scenario_id: scenario.scenario_id,
        scenario_label: scenario.scenario_label,
        scenario_family: scenario.scenario_family,
        scenario_kind: scenario.scenario_kind,
        capability_status: scenario.capability_status,
        business_meaning: scenario.business_meaning,
        catalog_summary: scenario.catalog_summary,
        supported_overlays: scenario.supported_overlays || [],
        supported_lenses: scenario.supported_lenses || [],
        supported_state_variants: scenario.supported_state_variants || [],
        live_capability: scenario.live_capability || "snapshot_preview",
        shock_magnitude: scenario.shock_magnitude,
        seed_entity: scenario.seed_entity,
        seed_instrument: scenario.seed_instrument,
        shock_type: scenario.shock_type,
        currency: scenario.currency,
        explanation_prompt_template: scenario.explanation_prompt_template,
        owner_action_template: scenario.owner_action_template,
        graph_focus_states: scenario.graph_focus_states || [],
        supported_commands: scenario.supported_commands || [],
        default_command: scenario.default_command,
      };
    })
    .filter(Boolean);
}

function getSupportedCommands(scenarioId = DEFAULT_SCENARIO_ID) {
  return clone(getScenarioManifest(scenarioId).supported_commands || []);
}

function getDefaultCommand(scenarioId = DEFAULT_SCENARIO_ID) {
  const manifest = getScenarioManifest(scenarioId);
  return manifest.default_command || manifest.supported_commands?.[0] || "Run investigation";
}

function getResponseSections(scenarioId = DEFAULT_SCENARIO_ID) {
  return clone(getScenarioManifest(scenarioId).response_sections || []);
}

function getIntermediateResponseSections(scenarioId = DEFAULT_SCENARIO_ID) {
  return clone(getScenarioManifest(scenarioId).intermediate_response_sections || []);
}

function getInvestigationSteps(scenarioId = DEFAULT_SCENARIO_ID) {
  return clone(getScenarioManifest(scenarioId).investigation_steps || []).map(enrichStep);
}

function createPendingSteps(scenarioId = DEFAULT_SCENARIO_ID) {
  return getInvestigationSteps(scenarioId).map((step) => ({
    ...step,
    status: "pending",
    startedAt: null,
    completedAt: null,
  }));
}

module.exports = {
  DEFAULT_SCENARIO_ID,
  backendSurfaces,
  engineConfig,
  getScenarioManifest,
  getScenarioCatalog,
  getSupportedCommands,
  getDefaultCommand,
  getResponseSections,
  getIntermediateResponseSections,
  getInvestigationSteps,
  createPendingSteps,
};
