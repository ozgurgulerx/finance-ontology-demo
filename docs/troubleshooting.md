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

## Report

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

### Foundry is too slow

Response:

- use Fabric Data Agent live
- show the prepared Foundry screenshot as a backup
