# Fabric Runbook

## Goal

Provide the operator with exact deployment steps for the Fabric-side demo assets.

## Workspace

- Workspace name: `bank-ontology-demo`
- Workspace ID: `fc271363-e244-42cf-a569-4517ddf4772e`
- Region: `Sweden Central`

## Required Items

- `bank_ontology_lakehouse`
- `bank_ontology_warehouse`
- `bank_ontology_semantic`
- `bank_ontology_graph`
- `bank_ontology_agent`
- `bank_ontology_control_room`

## Tenant and preview prerequisites

Confirm before any rehearsal:

- Ontology preview is enabled
- Graph preview is enabled
- Data Agent preview is enabled
- Foundry access is enabled for the same tenant
- Copilot / Azure OpenAI prerequisites are satisfied for Fabric agent use

Note:

- preview and tenant changes can take time to propagate
- rehearse only after the settings are visible in the target workspace

## Lakehouse deployment

1. Open workspace `bank-ontology-demo`.
2. Create or confirm `bank_ontology_lakehouse`.
3. Run [create_lakehouse_tables.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/create_lakehouse_tables.sql) in a Lakehouse-compatible SQL context.
4. Load the seed CSVs into the curated tables.
5. Validate row counts and key IDs against the locked scenario.

## Warehouse deployment

1. Create or confirm `bank_ontology_warehouse`.
2. Run [create_warehouse_tables.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/create_warehouse_tables.sql).
3. Load the curated seed data into Warehouse tables.
4. Create the report-facing views.
5. Validate that the `demo_run_id` and `data_version_id` match the Lakehouse.

## Graph export deployment

Required outputs:

- node parquet files
- edge parquet files
- validation notes

Checks:

- every file carries stable IDs
- every node file contains `display_label`
- every scenario-bound export contains `shock_scenario_id`
- every export carries `demo_run_id` and `data_version_id`

## Ontology deployment

1. Create `bank_ontology_semantic`.
2. Bind entities from curated OneLake tables.
3. Bind relationships in the locked order.
4. Validate human-readable labels.
5. Validate the three locked paths.

## Graph deployment

1. Create `bank_ontology_graph`.
2. Attach graph-ready parquet node files.
3. Attach graph-ready parquet edge files.
4. Validate:
   - direct path
   - indirect featured path
   - benchmark and hedge path
5. If the live graph looks raw or unstable, capture fallback proof and use the report path explorer as the audience-facing surface.

## Data Agent deployment

1. Create `bank_ontology_agent`.
2. Attach ontology source.
3. Attach warehouse source.
4. Add warehouse example queries.
5. Add optional ontology few-shots only if validated.
6. Run the locked prompt pack.
7. Publish the endpoint.

## Report deployment

1. Create or open `bank_ontology_control_room`.
2. Bind the report to the curated Warehouse views.
3. Build the five locked pages.
4. Configure the homepage reveal.
5. Validate drill-through using canonical IDs.
6. Capture the hero screenshot.

## Acceptance checkpoints

Before rehearsal:

- Baseline, Shocked, and Mitigated states all render
- `Insurance_General_Account` appears as the featured indirect case
- safe controls remain visible on the homepage
- action lanes show owner, threshold, urgency, and due time
- Foundry prompt outputs reference the same scenario names as Fabric

## Fallback rules

If Graph is unstable:

- do not use it as the primary explanation surface
- switch to the report path storyboard and screenshots

If Foundry is slow or inconsistent:

- use Fabric Data Agent live
- keep the Foundry hero screenshot as backup

If report interactions drift from the locked scenario:

- stop and refresh only to the frozen `demo_run_id`
