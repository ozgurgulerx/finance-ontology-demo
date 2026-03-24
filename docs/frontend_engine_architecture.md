# Frontend Engine Architecture

## Purpose

The primary presentation surface is now the Next frontend under [frontend](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/frontend), not the older static `/ui/` shell.

The product is framed as a **Financial Scenario Propagation Engine**:

- scenario catalog in the command layer
- persistent investigation ledger on the left
- zoomable causal graph explorer in the center
- IQ reasoning, owner action, and timeline on the right

## Runtime split

### Backend orchestrator

The Node server in [demo-server.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/demo-server.js) remains the source of truth for:

- scenario selection
- investigation execution
- SSE step streaming
- low-level trace event emission
- current run state
- archived run ledger

### Next frontend

The Next app proxies the orchestrator and renders:

- scenario catalog
- command bar
- persistent run ledger
- graph explorer
- grounded reasoning plane
- action/timeline surfaces

The main component is [control-room-app.tsx](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/frontend/components/control-room-app.tsx).

## Scenario model

Scenario routing is driven by scenario manifests exposed by:

- [scenario-manifests.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/scenario-manifests.js)
- [investigation-data.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/investigation-data.js)

Primary scenarios:

- NordBank Credit Shock
- STIBOR Repricing Shock
- Collateral Impairment / Wrong-Way Risk
- Hedge Deterioration

NordBank remains the fully implemented flagship.
STIBOR is the first additional runnable path.
Collateral and hedge remain preview-capable manifests.

## Trace model

Each step carries structured runtime artifacts:

- system
- tool route
- selected sources
- query or prompt text
- citations
- graph focus
- active nodes and edges
- validation status
- confidence note

The backend also emits lower-level events such as:

- `trace_step_started`
- `trace_tool_selected`
- `trace_input_bound`
- `graph_nodes_activated`
- `graph_edges_activated`
- `trace_step_completed`
- `evidence_resolved`
- `brief_ready`

Those events are archived into the investigation ledger so a completed run can still be replayed and inspected.

## LLM execution model

LLM-related stages are wrapped in [agent-framework-runtime.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/agent-framework-runtime.js).

This does **not** claim the full .NET Agent Framework runtime is embedded in this repo.
It does apply the same workflow pattern to LLM stages:

- named workflow node
- step-scoped context
- structured tracing
- explicit tool route
- explicit selected sources
- operator-safe reasoning artifacts

That pattern is used for:

- Fabric Data Agent explanation
- Foundry owner briefing

## Graph model

The financial graph stays structurally stable.
Scenarios activate overlays instead of rebuilding the graph.

The graph explorer supports:

- active-path focus
- selected-step focus
- selected-portfolio focus
- relationship filters
- pan / zoom
- fit-to-path
- minimap

## Run modes

- `snapshot`: deterministic fallback
- `hybrid`: live Warehouse + ontology evidence with stable explanation/output
- `full-live`: optional live Data Agent / Foundry calls

Recommended demo mode remains `hybrid`.

## Primary launch path

Use:

```bash
DEMO_LIVE_MODE=hybrid ./scripts/run_frontend_demo.sh
```

Then open:

```text
http://127.0.0.1:3000
```
