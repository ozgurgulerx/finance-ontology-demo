# Live Demo Progression

## Purpose

This file explains how the current live demo is expected to run:

- what the presenter does on screen
- what the audience sees
- what the local orchestrator and Fabric-backed services are doing in the background

It reflects the current standalone UI, local orchestration server, live Fabric workspace, ontology, Data Agent, and optional Foundry-backed agent mode.

## Launch Modes

### Recommended mode

```bash
DEMO_LIVE_MODE=hybrid ./scripts/run_demo_ui.sh
```

What this means:

- screen content is served from the local demo server
- Warehouse-backed screen payloads are loaded live from Fabric and cached
- ontology-backed trace evidence is loaded live from Fabric and cached
- agent steps use the locked response structure for speed and stability

This is the best mode for a stage demo.

### Full live mode

```bash
DEMO_LIVE_MODE=full-live DEMO_AGENT_MODE=live ./scripts/run_demo_ui.sh
```

What this means:

- everything from hybrid mode still applies
- step 4 and step 5 also make live Foundry calls during the investigation run
- this is slower but fully grounded end to end

Use this mode when you explicitly want the agent call itself to be part of the live proof.

## Primary URL

Default:

```text
http://localhost:8123/ui/#home::baseline
```

If `8123` is occupied, use the alternate port you launched the server on.

## What The Demo Is Showing

The story is still:

- `NordBank AB 2029 Senior FRN` reprices down `19.3%`
- `SEK 15.9M` stressed exposure surfaces
- three portfolios move into review
- the signature ontology reveal is that `Insurance_General_Account` is impacted without directly holding the shocked bond

The current UI has four layers working together:

1. server-driven screen content
2. live investigation trace
3. animated graph / traversal surface
4. optional live Foundry briefing

## Startup Sequence

When the presenter launches the demo server:

1. the local Node server starts
2. the server begins warming two caches in the background:
   - `liveEvidenceCache`
   - `liveContentCache`
3. those caches call [demo_live_probe.py](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/demo_live_probe.py)
4. the probe script reads live Fabric-backed data:
   - Warehouse summary views
   - Warehouse decomposition / action / timeline views
   - ontology definition and featured path proof
5. the UI boots and immediately requests:
   - `GET /api/investigation/state`
   - `GET /api/demo/content`
6. the UI also opens:
   - `GET /api/investigation/stream`
     via Server-Sent Events

What the presenter should do before the audience arrives:

- let the server warm until the status rail shows live evidence as `ready`
- only then start the first investigation run

## Presenter Flow

### 1. Baseline

Open:

```text
#home::baseline
```

Presenter action:

- show the calm reference state
- explain that the network already exists, but nothing is in review yet

Audience sees:

- baseline hero state
- no stressed exposure surfaced
- no active owner queue

Background:

- the UI is already server-driven at this point
- the baseline screen content is being served by the local demo server
- the live investigation stream is idle

### 2. Shock reveal

Presenter action:

- click `Shocked`

Audience sees:

- `NordBank AB 2029 Senior FRN down 19.3%`
- `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- the top impacted portfolios
- safe controls
- action lanes

Background:

- the `shocked` state content comes from the screen-content cache
- that cache was populated from live Fabric Warehouse views, not from the original client constant

Relevant data sources:

- `dbo.demo_metadata_view`
- `dbo.baseline_vs_shocked_summary_view`
- `dbo.top_impacted_portfolios_view`
- `dbo.safe_control_explanation_view`
- `dbo.event_timeline_view`
- `dbo.exposure_decomposition_view`
- `dbo.breach_action_view`

### 3. Live investigation

Open:

```text
#graph::shocked
```

Presenter action:

- click `Run Fabric Investigation`

Audience sees:

- the status rail switches to a live run
- the graph begins advancing step by step
- the right rail starts showing the current operation, evidence, durations, and references
- the alarm stays pending until the final step

Background:

- UI sends `POST /api/investigation/run`
- the server creates a new `runId`
- the investigation state changes:
  - `idle -> preparing -> running -> completed`
- the UI receives updates from `EventSource("/api/investigation/stream")`

## The 5 Investigation Steps

### Step 1. Detect shock

Presenter says:

- `The system first confirms the incident and the initial blast radius.`

Audience sees:

- the first trace step turns active
- the graph highlights the shocked instrument and initial impacted books

Background:

- system: `Fabric Warehouse`
- live evidence:
  - hero metric
  - top impacted ranking
  - timeline anchors
- trace shows:
  - query purpose
  - result preview
  - citations to Warehouse views

### Step 2. Rank direct impact

Presenter says:

- `Now it separates the obvious direct books from the non-obvious cases.`

Audience sees:

- direct holdings light up
- `Nordic_Income_Alpha` and `Client_Mandate_SE_01` look intuitive

Background:

- system: `Fabric Warehouse`
- live evidence:
  - direct vs indirect split
  - impacted portfolio ranking
- purpose:
  - prove that the insurance case is not explained by table-only direct holdings

### Step 3. Traverse issuer-group path

Presenter says:

- `This is the ontology moment.`

Audience sees:

- the graph walks:
  - `NordBank AB`
  - `Nord Covered Funding AB`
  - `NCF Covered Bond 2030`
  - `Collateral C221`
  - `Insurance_General_Account`

Background:

- system: `Fabric Ontology`
- live evidence:
  - ontology entity/relationship definition is confirmed from the deployed ontology shell
  - featured path labels are loaded from the live storyboard view
- trace shows relationship evidence such as:
  - `CONTROLS`
  - `ISSUES`
  - `COLLATERAL_INSTRUMENT`

### Step 4. Explain indirect impact

Presenter says:

- `Now the agent explains the cause in plain language.`

Audience sees:

- the response panel fills in
- the hidden insurance explanation becomes explicit

Background in hybrid mode:

- the server uses the locked explanation structure for speed
- the trace still shows the real prompt and the ontology-backed cause chain

Background in full-live mode:

- system: `Foundry -> Fabric Data Agent`
- live prompt:
  - `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`
- the step duration reflects the real live call
- citations include the live Data Agent URL

### Step 5. Raise owner alarm

Presenter says:

- `This is where analysis becomes action.`

Audience sees:

- final response becomes the role-based briefing
- alarm card changes to:
  - `CRO call triggered`

Background in hybrid mode:

- the server uses the locked briefing structure for stability

Background in full-live mode:

- system: `Foundry + Action Queue`
- live prompt:
  - `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- the returned message becomes the final briefing state

## Follow-On Pages

After the main investigation run, the presenter can move into the secondary drill-down pages.

### Decomposition

Open:

```text
#decomposition::shocked
```

Purpose:

- show how direct loss, benchmark effect, hedge offset, and collateral adjustment add up

Background:

- screen data is coming from live `dbo.exposure_decomposition_view`

### Action board

Open:

```text
#action::shocked
```

Purpose:

- show owner, urgency, due time, and consequence

Background:

- screen data is coming from live `dbo.breach_action_view`

### Agent page

Open:

```text
#agent::shocked
```

Purpose:

- show the final role-based prompt pack and briefing structure

Background:

- in hybrid mode this is still a staged explanation surface
- in full-live mode it aligns directly with the live Foundry-backed run

## What Is Live Today

### Live in hybrid mode

- investigation run lifecycle
- trace streaming
- live Warehouse screen data
- live ontology evidence
- live screen cache for shocked and mitigated pages

### Live only in full-live mode

- Foundry-backed step 4
- Foundry-backed step 5

### Still curated

- graph layout coordinates and visual composition
- some baseline-state reference wording
- the overall narrative choreography

That is intentional. The demo is now server-driven and operationally live, but still curated enough to remain legible on stage.

## Recommended Presenter Script

1. `This is the calm baseline.`
2. click `Shocked`
3. `Now the event is live.`
4. click `Run Fabric Investigation`
5. narrate the five steps as the trace rail progresses
6. stop on `CRO call triggered`
7. move to decomposition and action pages only after the main explanation lands
8. if needed, end with the live Foundry prompt

## Bottom Line

The current demo is no longer just a static dashboard shell.

It is now:

- a server-driven control room
- with live Fabric-backed screen payloads
- a live investigation trace
- ontology-backed traversal proof
- and an optional fully live Foundry agent path
