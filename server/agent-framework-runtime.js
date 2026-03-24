const FRAMEWORK_LABEL = "microsoft_agent_framework_pattern";

function buildWorkflowContext(step, scenarioId, promptText) {
  return {
    framework: FRAMEWORK_LABEL,
    workflowNode: step.workflowNode || "llm_stage",
    scenarioId,
    stepId: step.id,
    stepLabel: step.label,
    selectedSources: step.selectedSources || [],
    toolRoute: step.toolRoute || "fabric_data_agent_grounded_explanation",
    promptText,
    validationStatus: step.validationStatus || "grounded_fabric_sources",
    confidenceNote:
      step.confidenceNote ||
      "Structured reasoning artifacts are emitted without exposing hidden chain-of-thought.",
  };
}

async function runWorkflowNode({ step, scenarioId, promptText, invoke, emitEvent }) {
  const context = buildWorkflowContext(step, scenarioId, promptText);
  emitEvent?.("agent_workflow_node_started", {
    stepId: step.id,
    scenarioId,
    system: step.system,
    surface: step.surface,
    toolRoute: context.toolRoute,
    selectedSources: context.selectedSources,
    promptText: context.promptText,
    validationStatus: context.validationStatus,
    confidenceNote: context.confidenceNote,
    message: `${context.workflowNode} started`,
  });

  const started = Date.now();
  const payload = await invoke();
  const durationMs = Date.now() - started;

  emitEvent?.("agent_workflow_node_completed", {
    stepId: step.id,
    scenarioId,
    system: step.system,
    surface: step.surface,
    toolRoute: context.toolRoute,
    selectedSources: context.selectedSources,
    promptText: context.promptText,
    validationStatus: context.validationStatus,
    confidenceNote: context.confidenceNote,
    durationMs,
    message: `${context.workflowNode} completed`,
  });

  return {
    payload,
    durationMs,
    ...context,
  };
}

module.exports = {
  FRAMEWORK_LABEL,
  runWorkflowNode,
};
