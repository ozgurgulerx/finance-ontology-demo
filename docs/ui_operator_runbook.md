# UI Operator Runbook

## Goal

Use the standalone `Shock Investigation Console` as the primary presentation surface, with the
local investigation orchestrator driving the trace rail, graph progression, evidence console, and
alarm evolution.

## Files

- [index.html](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/index.html)
- [styles.css](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/styles.css)
- [app.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/app.js)

## Launch

From the repo root, run:

```bash
./scripts/run_demo_ui.sh
```

Default mode:

- `DEMO_LIVE_MODE=hybrid`
- live Warehouse and ontology evidence
- snapshot-backed agent steps for stage stability

Optional full-live mode:

```bash
DEMO_LIVE_MODE=full-live DEMO_AGENT_MODE=live ./scripts/run_demo_ui.sh
```

Use full-live mode only when you want the agent steps to call Foundry during the investigation run. It is slower but fully grounded end to end.

Then open:

```text
http://localhost:8123/ui/
```

Before the first investigation, confirm the status rail shows live evidence as `ready` when running in `hybrid` or `full-live` mode. The server warms Warehouse and ontology evidence on startup so the first run does not stall in `Preparing`.

Useful deep links:

```text
http://localhost:8123/ui/#home::baseline
http://localhost:8123/ui/#home::shocked
http://localhost:8123/ui/#home::mitigated
http://localhost:8123/ui/#graph::shocked
http://localhost:8123/ui/#graph::shocked::investigation
http://localhost:8123/ui/#action::shocked
http://localhost:8123/ui/#agent::shocked
```

Do not use a plain static file server for the primary demo now. The live investigation flow depends on the local orchestrator API exposed by [run_demo_ui.sh](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/run_demo_ui.sh).

## Presentation flow

1. Start on `Baseline`.
2. Point out that the 3-column console is already visible:
   - left = business impact
   - center = graph propagation
   - right = runtime trace and evidence
3. Click `Shocked`.
4. Point to:
   - `SEK 15.9M`
   - `Nordic_Income_Alpha`
   - `Treasury_Liquidity`
   - `Insurance_General_Account`
5. Click `Run Investigation`.
6. Let the live console progress through the five locked steps:
   - Warehouse detects the shock
   - Warehouse separates direct impact
   - Ontology traverses the hidden path
   - Data Agent explains the indirect case
   - Foundry raises the owner action
7. Keep the audience on the main console until the final `Owner call triggered` state.
8. Use the page pills only after that as secondary replay views.

Exact Foundry prompt:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`

Required follow-up:

- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

## Demo notes

- snapshot mode is deterministic and fully stage-safe
- hybrid mode is the recommended mode for the live console
- the main console is now the primary demo surface
- the trace rail is clickable; selecting a step changes the evidence console without interrupting the run
- the graph uses cumulative completed-step lighting plus an active-step pulse
- keep Fabric Graph as backstage proof only

## Fallback

- if browser zoom causes label overlap, set zoom to `90%`
- if the graph page feels busy, switch focus to `Indirect Collateral Path`
- if Foundry is slow, keep the `Ask The Agent` page visible and continue with the scripted answer structure
- screenshot fallbacks live in [screenshots](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/screenshots)
