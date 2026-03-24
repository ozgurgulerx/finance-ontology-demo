# Financial Scenario Propagation Engine

This repo contains the implementation package for a Microsoft Fabric demo positioned as a bounded **Financial Scenario Propagation Engine**.

Hero line:

`Run a market event. Trace the blast radius. Explain the hidden path. Trigger owner action.`

The engine currently supports a bounded family of scenario types:
- credit stress
- benchmark repricing
- collateral impairment / wrong-way risk
- hedge deterioration

It does not claim arbitrary free-form simulation, Monte Carlo stress testing, or portfolio optimization.

## Flagship Scenario

- issuer: `NordBank AB`
- shocked instrument: `NordBank AB 2029 Senior FRN`
- baseline price: `100.4`
- shocked price: `81.0`
- price move: `-19.3%`
- spread move: `+230 bps`
- featured indirect portfolio: `Insurance_General_Account`
- hero metric: `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`

NordBank Credit Shock remains the strongest end-to-end path and the main proof of ontology value.

## Scenario Catalog

Primary scenario families:
- `NordBank Credit Shock` — implemented, flagship
- `STIBOR Repricing Shock` — preview-capable, benchmark-led treasury path
- `Collateral Impairment / Wrong-Way Risk` — preview profile
- `Hedge Deterioration` — preview profile

Secondary controls:
- `Rating Watch Overlay`
- `Issuer-Group Concentration Lens`
- `Baseline`
- `Shocked`
- `Mitigated`

## Current Repo Contents

- planning and design docs under [docs](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs)
- deterministic seed data under [data/seed](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed)
- graph-ready exports under [graph_exports](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/graph_exports)
- DDL and view SQL under [sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql)
- notebook entrypoints under [notebooks](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/notebooks)
- report and prompt scaffolding under [reports](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports) and [prompts](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/prompts)

## Build Order

1. Generate or regenerate the deterministic seed data.
2. Create the Lakehouse and Warehouse tables.
3. Upload the seed CSVs to the Lakehouse `Files/seed` folder.
4. Run the Warehouse load script.
5. Create the report-facing views.
6. Bind ontology and Graph using the curated tables and graph exports.
7. Attach the Data Agent sources and validate the Foundry path.

## Fast Start

Generate the local assets:

```bash
python3 scripts/generate_seed_data.py
```

Review the generated metadata:

- [demo_metadata.csv](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed/demo_metadata.csv)
- [fact_shock_impact.csv](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed/fact_shock_impact.csv)
- [graph_export_validation.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/graph_exports/graph_export_validation.md)

Run the new frontend control room:

```bash
DEMO_LIVE_MODE=hybrid ./scripts/run_frontend_demo.sh
```

Then open:

```text
http://127.0.0.1:3000
```

The primary demo surface is now the Next frontend `Financial Scenario Propagation Engine`:

- top command bar: scenario selection, mode, controls
- left column: persistent investigation ledger
- center column: zoomable causal graph explorer
- right column: IQ reasoning plane, owner action, and timeline

The old `/ui/` shell is now secondary only.

## Key Documents

- architecture: [architecture.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/architecture.md)
- ontology design: [ontology_design.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/ontology_design.md)
- runbook: [fabric_runbook.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/fabric_runbook.md)
- Foundry integration: [foundry_integration.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/foundry_integration.md)
- visual direction: [visual_design.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/visual_design.md)
- live demo script: [demo_script.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/demo_script.md)
- live runtime progression: [demo_live.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/demo_live.md)
- investigation console architecture: [investigation_console_architecture.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/investigation_console_architecture.md)
- frontend engine architecture: [frontend_engine_architecture.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/docs/frontend_engine_architecture.md)

## SQL Artifacts

- Lakehouse DDL: [create_lakehouse_tables.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/create_lakehouse_tables.sql)
- Warehouse DDL: [create_warehouse_tables.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/create_warehouse_tables.sql)
- Warehouse load script: [load_seed_data.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/load_seed_data.sql)
- report and semantic views: [views_dashboard.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_dashboard.sql), [views_blast_radius.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_blast_radius.sql)
- validation and demo queries: [blast_radius_queries.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/blast_radius_queries.sql)

## Fabric Workspace

Current workspace:

- workspace: `bank-ontology-demo`
- workspace id: `fc271363-e244-42cf-a569-4517ddf4772e`
- lakehouse: `bank_ontology_lakehouse`
- warehouse: `bank_ontology_warehouse`
- ontology: `bank_ontology_semantic`
- graph model: `bank_ontology_graph`
- data agent: `bank_ontology_agent`

## Status

The local implementation package is now present. Remaining work is Fabric-side loading, binding, report assembly, and agent validation.
