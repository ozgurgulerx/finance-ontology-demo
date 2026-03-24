# Troubleshooting

## Lakehouse and Warehouse

### Seed files load but row counts look wrong

Checks:

- verify the CSV files in [data/seed](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed) were regenerated from the current script
- verify the correct Lakehouse `Files/seed` path was used
- verify `FIRSTROW = 2` in the Warehouse load statements

### `demo_metadata` is empty

Checks:

- confirm [demo_metadata.csv](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed/demo_metadata.csv) was uploaded
- confirm the `dbo.demo_metadata` table exists before running the load script

## Ontology and Graph

### The `Insurance_General_Account` path cannot be traversed

Checks:

- confirm `bridge_collateral_instrument.csv` is loaded
- confirm `graph_edges_collateral_instrument.parquet` is present
- confirm the `COLLATERAL_INSTRUMENT` relationship is bound

### Shock targets do not bind cleanly

Checks:

- confirm [fact_shock_scenario.csv](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed/fact_shock_scenario.csv) targets only modeled object types
- confirm `TARGETED_BY_SHOCK` accepts `Instrument`, `Benchmark`, `Collateral`, and `Hedge` in the current ontology binding

### Graph looks too raw on stage

Response:

- switch to the report path storyboard
- use the graph only as backstage proof
- or use the standalone UI graph by launching [run_demo_ui.sh](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/run_demo_ui.sh) and opening `/ui/`

## Report

### Report shell creation via API fails

Response:

- Fabric returns `MissingDefinition` for bare `Report` item creation
- create `bank_ontology_control_room` in the Power BI or Fabric UI unless a real report definition package is available
- use [page_binding_matrix.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/page_binding_matrix.md) and [bookmark_plan.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/bookmark_plan.md) to assemble the pages manually

### Hero metric disagrees with drill-through

Checks:

- confirm the report hero reads from `demo_metadata_view`
- confirm the row uses `shock_scenario_id = SCN_SHOCKED`
- confirm the report is on the same `demo_run_id`

### Safe controls do not appear

Checks:

- validate `safe_control_comparison_view`
- confirm `Agency_Liquidity_Buffer` and `Sovereign_Short_Duration` were loaded

## Data Agent and Foundry

### Agent gives generic answers

Response:

- restart the chat
- use only the locked prompts
- confirm the ontology and warehouse sources are both attached

### Foundry says `Could not find data source with workspace ID ... and artifact ID ...`

Response:

- the Foundry Fabric connection is stale
- inspect the connection secrets for `fabric_dataagent_5bb8a1`
- confirm the hidden keys point to:
  - workspace `fc271363-e244-42cf-a569-4517ddf4772e`
  - artifact `2b72d096-2dda-4686-aa79-f71aeacb5c16`
- rerun [validate_foundry_fabric_tool.py](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/validate_foundry_fabric_tool.py)

### Foundry is too slow

Response:

- use Fabric Data Agent live
- show the prepared Foundry screenshot as a backup
- expect roughly `40-50` seconds for a healthy end-to-end Foundry Fabric-tool call

## Standalone UI

### The local UI does not open

Checks:

- run `./scripts/run_demo_ui.sh`
- open `http://localhost:8123/ui/`
- if port `8123` is already used by another local service, pass a different port such as `./scripts/run_demo_ui.sh 8131`
- do not use a plain static server for the primary demo now; the live investigation flow needs the local orchestrator API

### The UI graph is too dense

Response:

- open `Path Explorer`
- switch graph focus to `Indirect Collateral Path`
- keep the featured storyboard visible beside the graph
