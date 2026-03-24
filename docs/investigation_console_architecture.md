# Investigation Console Architecture

## Purpose

The standalone demo is now a single `Shock Investigation Console`, not a page tour.

It preserves the locked NordBank scenario and keeps the same backend services, but changes the
presentation model so the operator launches one deterministic run and the audience can watch the
runtime proof chain unfold.

## Runtime Layers

### 1. Demo server

[demo-server.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/demo-server.js)
owns the investigation run.

It:

- serves the UI
- warms live content and live evidence caches
- accepts a constrained operator command
- executes the five locked investigation steps
- updates alarm state during the run
- streams current run state over Server-Sent Events

Key endpoints:

- `POST /api/investigation/run`
- `POST /api/investigation/reset`
- `GET /api/investigation/state`
- `GET /api/investigation/stream`
- `GET /api/demo/content`

### 2. Probe layer

[demo_live_probe.py](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/demo_live_probe.py)
hydrates the runtime from Fabric-backed assets.

It provides:

- Warehouse shock and ranking evidence
- Warehouse direct vs indirect evidence
- ontology traversal evidence
- screen-content payloads for `baseline`, `shocked`, and `mitigated`
- optional live Foundry/Data Agent prompts in full-live mode

### 3. Primary UI surface

[index.html](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/index.html),
[styles.css](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/styles.css),
and [app.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/app.js)
render one 3-column live console:

- left: business/operator surface
- center: graph / propagation surface
- right: trace rail + evidence console

The old page pills remain as secondary replay views only.

## Investigation Model

The run is deterministic and always uses the same five steps:

1. `Detect shock` via `Fabric Warehouse`
2. `Rank direct impact` via `Fabric Warehouse`
3. `Traverse issuer-group path` via `Fabric Ontology`
4. `Explain indirect impact` via `Fabric Data Agent`
5. `Raise owner alarm` via `Foundry + Action Queue`

Each step carries a structured trace object with:

- id / sequence / label / system / status
- duration and tokens
- query or prompt text
- result preview
- citations
- active graph nodes and edges
- artifact references

## UI Binding Model

### Left column

Driven by:

- current state payload from `/api/demo/content`
- current run state from `/api/investigation/state`

It answers:

- what changed
- who is affected
- how much is direct vs indirect
- whether the owner alarm is still pending or already triggered

### Center column

Driven by:

- the active investigation step
- cumulative completed steps

The graph is not static:

- completed steps remain visible at reduced intensity
- the current step pulses
- the indirect insurance path is revealed in sequence

### Right column

Split into:

- `Trace Rail`
- `Evidence Console`

The trace rail shows the live step sequence.
The evidence console shows the selected step’s query, prompt, traversal intent, result preview,
citations, artifacts, and grounded response sections where applicable.

## Demo Modes

### Snapshot

- deterministic
- no live cache warming
- stage-safe replay of the runtime model

### Hybrid

- live Warehouse and ontology-backed evidence
- stable response structure for agent steps
- recommended stage mode

### Full-live

- hybrid behavior plus live Data Agent / Foundry calls in steps 4 and 5
- slower but fully live

## Outcome

The operator now clicks one command and the audience can follow this sentence on screen:

`Warehouse ranked the blast radius. Ontology revealed the hidden path. The Data Agent explained it. Foundry turned it into owner action.`
