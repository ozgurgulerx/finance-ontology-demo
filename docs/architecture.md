# Fabric Blast Radius Demo Architecture

## Objective

Build a stable Microsoft Fabric demo that shows how a single credit shock propagates across a representative bank ecosystem and why ontology-backed reasoning is required to explain the blast radius.

## Locked Scenario

- Incident: `09:00` morning credit and liquidity review
- Group: `Contoso Financial Holdings AB`
- Shocked issuer: `NordBank AB`
- Shocked instrument: `NordBank AB 2029 Senior FRN`
- Baseline price: `100.4`
- Shocked price: `81.0`
- Price move: `-19.3%`
- Spread move: `+230 bps`
- Featured surprise portfolio: `Insurance_General_Account`

## Workspace Topology

Workspace:

- Name: `bank-ontology-demo`
- Workspace ID: `fc271363-e244-42cf-a569-4517ddf4772e`
- Region: `Sweden Central`

Items:

- Lakehouse: `bank_ontology_lakehouse`
- Warehouse: `bank_ontology_warehouse`
- Ontology: `bank_ontology_semantic`
- Graph model: `bank_ontology_graph`
- Data Agent: `bank_ontology_agent`
- Report: `bank_ontology_control_room`
- Foundry agent: `Credit Shock Copilot`

## Architecture Principles

- Keep the ontology thin and FIBO-aligned, not FIBO-complete.
- Keep money math in the Warehouse.
- Treat the report as the primary audience-facing explainability surface.
- Treat Fabric Graph as supporting semantic proof only.
- Freeze every demo artifact to one `demo_run_id` and one `data_version_id`.

## Layered Design

### 1. Seed and curated data

Storage:

- `data/seed/*.csv` for deterministic source inputs
- curated Lakehouse Delta tables
- graph-ready parquet exports for Graph binding

Responsibilities:

- encode the locked scenario
- encode baseline, shocked, and mitigated states
- encode impacted, adjacent, and safe-control portfolios

### 2. Lakehouse

Purpose:

- hold curated dimension, bridge, and fact tables
- support notebook-based validation and graph export generation

Primary tables:

- operational metadata: demo metadata for the frozen scenario and hero metric
- dimensions: legal entities, issuers, instruments, portfolios, hedges, collateral, benchmarks, limits, events, scenarios
- facts: positions, market snapshots, exposure snapshots, shock impacts, limit breaches
- bridges: entity control, issuer role, instrument issuer, benchmark linkage, hedge linkage, collateral linkage, event targets

### 3. Warehouse

Purpose:

- perform deterministic numeric calculations
- produce report and agent-ready views

Required outputs:

- `demo_metadata_view`
- `baseline_vs_shocked_summary_view`
- `baseline_vs_mitigated_summary_view`
- `top_impacted_portfolios_view`
- `direct_vs_indirect_impact_view`
- `path_summary_view`
- `path_detail_view`
- `featured_path_storyboard_view`
- `exposure_decomposition_view`
- `breach_action_view`
- `event_timeline_view`
- `safe_control_comparison_view`
- `action_queue_view`

### 4. Ontology

Purpose:

- provide semantic bindings for entities and relationships
- validate that the report path outputs are defensible
- support ontology-grounded agent answers

Core entity types:

- `LegalEntity`
- `Issuer`
- `Instrument`
- `Portfolio`
- `Position`
- `Benchmark`
- `Hedge`
- `Collateral`
- `ShockScenario`
- `ShockImpact`
- `Limit`

Core relationship types:

- `CONTROLS`
- `ISSUER_ROLE_OF`
- `ISSUES`
- `HOLDS`
- `POSITION_INSTRUMENT`
- `REFERENCES_BENCHMARK`
- `HEDGED_BY`
- `SECURED_BY`
- `TARGETED_BY_SHOCK`
- `IMPACTS`
- `BREACHES`

### 5. Graph

Purpose:

- validate the three locked propagation paths
- provide optional live semantic proof during the demo

Binding rule:

- Graph reads only from graph-ready parquet exports
- every node carries a human-readable `display_label`
- any path over seven hops must be precomputed into Warehouse path views

### 6. Report

Purpose:

- act as the main control-room UI
- answer what changed, what is affected, and what action is needed

Pages:

- Shock Command Center
- Propagation Path Explorer
- Exposure Decomposition
- Action Board
- Ask the Agent

### 7. Agents

Fabric Data Agent:

- ontology source for path semantics
- warehouse source for numeric grounding

Foundry:

- one named agent: `Credit Shock Copilot`
- one visible scene: role-based briefing plus one path-based follow-up

## Cross-Surface Contract

The following identifiers must remain stable across Lakehouse, Warehouse, report, ontology, Graph, Data Agent, Foundry, screenshots, and rehearsals:

- `demo_run_id`
- `data_version_id`
- `shock_scenario_id`
- `valuation_date`
- `legal_entity_id`
- `issuer_id`
- `instrument_id`
- `portfolio_id`
- `position_snapshot_id`
- `limit_id`
- `shock_impact_id`

## Locked Propagation Paths

### Direct path

`ShockScenario -> NordBank AB 2029 Senior FRN -> Position P1042 -> Nordic_Income_Alpha -> Issuer Concentration Limit`

### Indirect featured path

`ShockScenario -> NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account`

### Benchmark and hedge path

`ShockScenario -> NordBank AB 2029 Senior FRN -> STIBOR 3M linkage -> Treasury_Liquidity position set -> Hedge effectiveness deterioration -> Liquidity review trigger`

## Demo Operating Model

The demo must prove three things in sequence:

1. Warehouse ranks what changed.
2. Ontology explains why it propagated.
3. Foundry turns that into a role-based action briefing.

## Deployment Order

1. Build and load seed data.
2. Create Lakehouse and Warehouse objects.
3. Materialize graph-ready parquet exports.
4. Bind ontology and Graph.
5. Create report views and visuals.
6. Attach Data Agent sources.
7. Publish the Data Agent endpoint and connect Foundry.
8. Run acceptance tests against the frozen `demo_run_id`.
