# Demo Trace Plan

## Goal

Reshape the blast-radius demo from a static dashboard walkthrough into a guided incident investigation with visible system traces.

The target experience is:

1. start in `Baseline`
2. click into `Shocked`
3. trigger one ready-made investigation
4. watch the demo progress through `1 -> 2 -> 3 -> 4 -> 5`
5. see, in parallel:
   - the story outcome on the left
   - graph traversal in the center
   - Fabric / ontology / Data Agent / Foundry trace steps on the right
6. end with an owner-facing alarm and briefing

This plan keeps the current locked scenario:

- incident: `09:00` credit and liquidity review
- issuer: `NordBank AB`
- shocked instrument: `NordBank AB 2029 Senior FRN`
- signature indirect case: `Insurance_General_Account`

## Why This Change

The current demo proves the backend exists, but the presentation layer still hides too much of the reasoning.

What the new version must make obvious:

- Fabric is actually involved
- Warehouse and ontology play different roles
- the Data Agent is not magic; it is grounded on Fabric sources
- Foundry turns the grounded answer into an operating brief
- the indirect insurance impact is discovered through traversal, not hand-waved narration

## Reference Patterns To Reuse

### 1. `g-fon` trace pattern

Reuse the evidence-trace approach from:

- `/Users/ozgurguler/Developer/Projects/g-fon/src/components/evidence/tool-trace-tab.tsx`
- `/Users/ozgurguler/Developer/Projects/g-fon/src/components/evidence/tool-trace-item.tsx`

What to borrow:

- vertical trace rail with one row per step
- status-driven visuals: `running`, `completed`, `error`
- per-step metadata:
  - tool / system name
  - duration
  - token count if relevant
  - concise input summary
  - concise output summary
- aggregate footer:
  - total steps
  - total duration
  - total tokens

### 2. Agent Framework concepts

Use the concepts in [agent-framework.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/documentation/agent-framework.md) as the server-side execution model.

Relevant concepts to mirror:

- run-scoped middleware for tracing
- workflow events:
  - run start
  - node start
  - node complete
  - node error
- sequential orchestration
- shared run context
- OpenTelemetry-style spans

Important constraint:

- we do not need to adopt the .NET Agent Framework runtime now
- we do need to adopt its execution model so the demo has a server-side trace contract rather than only client-side animation

## Target Demo Story

### Scene 1. Stable baseline

The operator starts on:

- `Baseline`

The UI should say:

- the network exists
- nothing is in review
- the incident has not fired

### Scene 2. Shock reveal

The operator clicks:

- `Shocked`

The UI should immediately show:

- `NordBank AB 2029 Senior FRN down 19.3%`
- `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- the three key portfolios
- the two safe controls

### Scene 3. Investigation launch

The operator clicks:

- `Run Fabric Investigation`

This becomes the main moment of the demo.

The system should then advance through five locked steps:

1. detect the shock
2. rank the blast radius
3. traverse the hidden path
4. explain the indirect impact
5. return the owner alarm

### Scene 4. Explainability payoff

The UI must make one thing unforgettable:

- `Insurance_General_Account` is not directly holding the shocked bond
- it becomes risky because ontology reveals the issuer-group and collateral path

### Scene 5. Operational close

The final screen state should show:

- owner action lanes
- the Foundry-style briefing
- the alarm card

The close line remains:

- `Warehouse ranked the damage. Ontology explained the path. The agent turned it into an action call.`

## Target Runtime Architecture

Add a lightweight server-side orchestration layer between the static UI and the Fabric-backed assets.

### New layer: Investigation Orchestrator

Purpose:

- own one investigation run
- emit trace events in order
- expose step-by-step state to the UI
- hold the exact query / prompt / traversal summaries used in the demo

Recommended implementation shape:

- small local service in this repo
- serves the UI and investigation APIs
- supports a single locked incident run plus reset

Recommended transport:

- Server-Sent Events for the running trace stream
- JSON endpoints for current state and replay

Recommended routes:

- `POST /api/investigation/run`
- `POST /api/investigation/reset`
- `GET /api/investigation/state`
- `GET /api/investigation/stream`

## Trace Contract

Define a richer version of the `g-fon` `ToolTraceStep`.

### Core trace record

Each step should include:

- `id`
- `sequence`
- `label`
- `system`
- `surface`
- `status`
- `started_at`
- `completed_at`
- `duration_ms`
- `tokens_used`
- `input_summary`
- `output_summary`

### Demo-specific trace fields

Add:

- `kind`
  - `warehouse_query`
  - `ontology_traversal`
  - `data_agent_call`
  - `foundry_call`
  - `action_emit`
- `query_text`
- `prompt_text`
- `result_preview`
- `citations`
- `graph_focus`
- `active_nodes`
- `active_edges`
- `artifact_refs`
- `error_message`

### Investigation run envelope

Each run should include:

- `run_id`
- `demo_run_id`
- `data_version_id`
- `shock_scenario_id`
- `state`
  - `baseline`
  - `shocked`
  - `mitigated`
- `started_at`
- `completed_at`
- `total_duration_ms`
- `step_count`
- `token_total`
- `final_outcome`

## Locked 5-Step Investigation

### Step 1. Detect shock

System:

- `Fabric Warehouse`

Purpose:

- show the incident banner, event strip, hero metric, and initial ranking

Trace payload should show:

- Warehouse view names used
- human-readable SQL summary
- result preview with the three portfolios and headline metric

### Step 2. Confirm direct path

System:

- `Fabric Warehouse`

Purpose:

- separate obvious direct holdings from non-obvious cases

Trace payload should show:

- the direct-holdings query or its summarized SQL
- result preview for `Nordic_Income_Alpha` and `Client_Mandate_SE_01`

### Step 3. Traverse issuer-group path

System:

- `Fabric Ontology`

Purpose:

- walk from `NordBank AB` to `Nord Covered Funding AB` to `NCF Covered Bond 2030`

Trace payload should show:

- traversal objective
- relationship types used:
  - `CONTROLS`
  - `ISSUES`
  - `SECURED_BY` or equivalent collateral linkage
- active nodes and edges

### Step 4. Explain indirect impact

System:

- `Fabric Data Agent`

Purpose:

- explain why `Insurance_General_Account` is impacted

Trace payload should show:

- exact prompt used
- source selection:
  - ontology for path semantics
  - warehouse for quantitative grounding
- grounded answer summary
- citations

### Step 5. Raise alarm

System:

- `Foundry + Action Queue`

Purpose:

- transform the grounded explanation into a role-based call

Trace payload should show:

- the Foundry briefing prompt
- sectioned output:
  - `What changed`
  - `Why it propagated`
  - `Owner action now`
- the final owner alarm emitted to the UI

## UI Changes Required

### 1. Reframe the app as a live investigation console

Current problem:

- it still reads like a dashboard plus a side story

Target:

- the UI is one investigation workspace

Required layout:

- left:
  - incident state
  - result cards
  - owner alarm
- center:
  - animated graph / traversal canvas
- right:
  - trace rail and response console

### 2. Replace “page switching” with guided progression

Keep the five pages if needed for drill-down, but the main flow should stay on one guided investigation surface.

Recommended top-level modes:

- `Incident`
- `Investigation`
- `Actions`
- `Agent`

Preferred default:

- land on `Incident`
- trigger the full run from there
- jump to a dedicated `Investigation` scene during playback

### 3. Build a trace rail modeled on `g-fon`

The right rail should show:

- status icon
- step title
- system label
- duration
- tokens if applicable
- input summary
- output summary

It should also have:

- footer totals
- current step highlight
- replay support

### 4. Add a visible “what Fabric is doing now” console

This is separate from the trace rail.

The console should rotate between:

- SQL view / query summary
- ontology traversal summary
- Data Agent prompt and citations
- Foundry briefing prompt

The console is not for raw logs; it is for operator-readable system evidence.

### 5. Make graph traversal animated and causal

The graph should not simply highlight a static subgraph.

It should animate:

- shock node activation
- direct path lighting
- issuer-group traversal
- collateral dependency reveal
- insurance portfolio alert state

### 6. Keep the alarm visible during the run

The alarm card should evolve:

- pending
- under investigation
- owner call triggered

This is the operational payoff.

## Server-Side Implementation Plan

### Phase 1. Trace schema and sample run contract

Create:

- `server/tracing/types.ts`
- `server/tracing/demo-run.ts`

Define:

- trace step type
- investigation run type
- step event model

Deliverable:

- one canonical JSON run payload for the locked shocked scenario

### Phase 2. Investigation orchestrator

Create:

- `server/investigation/orchestrator.ts`

Responsibilities:

- start a run
- emit step start / complete events
- maintain shared run state
- expose current graph focus and evidence payloads

Execution model:

- sequential workflow
- one node per locked step
- middleware-style trace capture around each node

### Phase 3. Fabric evidence adapters

Create lightweight adapters for:

- Warehouse evidence
- ontology traversal evidence
- Data Agent evidence
- Foundry evidence

Important distinction:

- first version can replay validated live outputs from the locked scenario
- second version can optionally re-hit live endpoints

This avoids making the demo dependent on live preview latency while still keeping the evidence authentic.

Suggested files:

- `server/adapters/warehouse.ts`
- `server/adapters/ontology.ts`
- `server/adapters/data-agent.ts`
- `server/adapters/foundry.ts`

### Phase 4. API and streaming

Create:

- `server/index.ts`

Add:

- investigation start endpoint
- state endpoint
- SSE trace stream endpoint

The UI should subscribe once and render incremental progress.

### Phase 5. UI integration

Refactor the current standalone UI so that:

- `demoData` remains the fallback
- primary mode uses the orchestrator API
- the graph, console, and alarm all advance from server events

### Phase 6. Replay and fallback

Add:

- `Replay last investigation`
- `Reset to baseline`
- `Use snapshot mode`

This keeps the demo stable on stage.

## Query And Prompt Evidence Strategy

The user wants to show what is being done, not just the answer.

So each step should expose one operator-readable evidence panel.

### Warehouse evidence

Show:

- view name
- query purpose
- top rows summary

Do not show:

- long raw SQL blocks by default

### Ontology evidence

Show:

- traversal start node
- traversal goal
- relationship types used
- path found

Do not show:

- low-level internal JSON unless opened explicitly

### Data Agent evidence

Show:

- prompt
- source mode:
  - `warehouse`
  - `ontology`
  - `both`
- answer summary
- citations

### Foundry evidence

Show:

- role-specific prompt
- returned sections
- owner action emitted

## Animation Plan

Animations should clarify sequence, not decorate the screen.

Required animations:

- baseline to shocked banner transition
- trace-step activation pulse
- graph-edge illumination in step order
- console line reveal per step
- alarm escalation state change

Avoid:

- continuous looping effects
- full-screen motion
- simultaneous animations in more than one focal region

## Demo Script Update

Replace the current page-tour script with a tighter flow:

1. `This is the stable baseline.`
2. click `Shocked`
3. `Now I am not going to explain this manually. I am going to run the investigation.`
4. click `Run Fabric Investigation`
5. narrate the trace as the system moves:
   - Warehouse detects
   - Warehouse separates direct from indirect
   - ontology traverses the hidden path
   - Data Agent explains the cause
   - Foundry returns the owner call
6. stop on the final alarm and answer panel

## Rollout Order

1. define trace schema
2. implement orchestrator with snapshot-backed evidence
3. wire trace rail and console into the UI
4. bind graph animation to trace events
5. validate end-to-end with the locked scenario
6. optionally add live re-query mode for backstage validation

## Acceptance Criteria

The redesign is complete when:

- one click launches a 5-step investigation
- the UI visibly shows which system is active at each step
- the right rail shows a real trace, not static bullet text
- the graph traversal progresses in step with the trace
- the Data Agent answer is shown as grounded evidence
- the Foundry-style owner alarm is the final state
- the operator can replay and reset without reloading the page
- snapshot mode remains available if live services are slow

## Recommended Immediate Next Build

1. create the trace schema and orchestrator contract
2. swap the current client-only investigation steps to server-emitted events
3. rebuild the graph page as the main investigation surface
4. move the current separate pages into secondary drill-downs

