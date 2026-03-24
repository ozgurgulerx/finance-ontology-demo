# Demo Day Runbook

## Primary Surface

Use the standalone UI as the primary presentation surface.

Primary URL:

```text
http://localhost:8123/ui/#home::baseline
```

Supporting live surfaces:

- Foundry project with the repaired Fabric connection
- Fabric Data Agent only as backup
- Fabric Graph only as backstage proof
- local investigation orchestrator API on the same UI origin

## Tabs To Open Before The Audience Arrives

1. Standalone UI
   - `http://localhost:8123/ui/#home::baseline`
2. Foundry project tab
3. Fabric Data Agent tab
4. Local screenshot fallback folder

## Launch

From repo root:

```bash
./scripts/run_demo_ui.sh
```

Recommended live mode:

```bash
DEMO_LIVE_MODE=hybrid ./scripts/run_demo_ui.sh
```

Let the server warm the live evidence cache before the audience arrives. The status rail in the UI should show live evidence as `ready` before you launch the first investigation.

Optional full-live mode:

```bash
DEMO_LIVE_MODE=full-live DEMO_AGENT_MODE=live ./scripts/run_demo_ui.sh
```

Optional asset refresh:

```bash
./scripts/capture_demo_assets.sh
```

## Exact Demo Flow

### 1. Baseline

Open:

```text
http://localhost:8123/ui/#home::baseline
```

Say:

`This is the reference state before the credit event. The network already exists, but no portfolio is in review yet.`

### 2. Shock Reveal

Click `Shocked`.

Say:

`At 09:00, NordBank AB 2029 Senior FRN repriced down 19.3% and pushed SEK 15.9M of stressed exposure into review across three portfolios in 25 minutes.`

Point to:

- `Nordic_Income_Alpha`
- `Treasury_Liquidity`
- `Insurance_General_Account`

### 3. Live Investigation

Open:

```text
http://localhost:8123/ui/#graph::shocked
```

Click:

- `Run Fabric Investigation`

Say:

`Now I am not going to explain this manually. I am going to run the investigation and let the system show what Warehouse, ontology, the Data Agent, and Foundry are doing.`

Trace the steps as they complete:

- `Detect shock`
- `Rank direct impact`
- `Traverse issuer-group path`
- `Explain indirect impact`
- `Raise owner alarm`

Then narrate the signature path:

`NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account`

### 4. Money Math

Open:

```text
http://localhost:8123/ui/#decomposition::shocked
```

Say:

`Warehouse does the money math. Ontology explains why the money moved where it did.`

Point to:

- `Nordic_Income_Alpha`
- `Treasury_Liquidity`
- `Insurance_General_Account`

### 5. Action Queue

Open:

```text
http://localhost:8123/ui/#action::shocked
```

Say:

`This is no longer a dashboard. It is an action queue.`

Point to:

- `CRO`
- `Treasury`
- `PM`

### 6. Foundry

Open:

```text
http://localhost:8123/ui/#agent::shocked
```

Then ask in Foundry:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`

Then ask:

- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

Say:

`Warehouse ranked the damage. Ontology explained the hidden path. Foundry turned it into a role-based briefing.`

## Timing

- baseline and reveal: `60s`
- impacted portfolios: `45s`
- path explorer: `75s`
- decomposition: `45s`
- action board: `45s`
- Foundry: `60s`
- close: `15s`

Target total:

- `5 to 6 minutes`

## Fallbacks

If Foundry is slow:

- keep the UI on `Ask The Agent`
- narrate using the locked answer structure
- fall back to the live Fabric Data Agent

If the graph page feels busy:

- keep `Indirect Collateral Path` selected
- narrate the 5-step storyboard only

If anything goes wrong with the live browser:

- use screenshots from [screenshots](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/screenshots)
- the graph fallback is [04_graph_shocked.png](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/screenshots/04_graph_shocked.png), captured from `#graph::shocked::investigation`
