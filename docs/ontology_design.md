# Ontology Design

## Purpose

This document defines the thin FIBO-aligned runtime ontology for the Fabric blast-radius demo. It is designed for three outcomes:

- show structural propagation from a shocked asset or issuer through portfolios, hedges, collateral, and limits
- keep scenario-aware money math in SQL while preserving explainable graph paths in Fabric ontology and Graph preview
- support both Fabric Data Agent and Microsoft Foundry agent consumption through the same semantic surface

This design intentionally does **not** attempt to import raw FIBO OWL/RDF into Fabric. FIBO is the design reference, while Fabric ontology is the runtime semantic layer.

## Non-goals

- full reproduction of the FIBO standard
- production-grade market risk or collateral modeling
- ontology-resident monetary calculations
- universal support for every asset class or treasury workflow

## Runtime Design Rules

- Keep the ontology thin and demo-specific.
- Treat `Issuer` as a role of `LegalEntity`, not as an orphan master record.
- Model `Position` at the `position_snapshot_id` grain so paths can be tied to a valuation date.
- Model `ShockScenario` as a scenario header and `ShockImpact` as the scenario-specific impact object used for path explanation.
- Keep canonical financial amounts in Warehouse and Lakehouse using precise numeric types.
- Expose only graph-safe derivative metrics such as `impact_amount_graph`, `stressed_exposure_graph`, `liquidity_score_graph`, and `impact_severity_score` to ontology preview and Graph.

## FIBO Alignment

| Runtime scope | Primary FIBO domain | Demo use |
| --- | --- | --- |
| Legal entities, roles, and control hierarchy | FND, BE | Parent-subsidiary traversal, issuer-group contagion |
| Instruments and issuance | SEC, FBC | Shock target, holdings, collateral instruments |
| Benchmarks and reference rates | IND | Benchmark-linked repricing |
| Hedge semantics | DER | Partial offset and stressed effectiveness |
| Corporate events and downgrade semantics | CAE | Event-driven propagation |
| Market value and spread semantics | MD | Price move, spread widening, sensitivity context |

## Entity Types

| Entity type | Source table | Key property | Display property | Required properties | Notes |
| --- | --- | --- | --- | --- | --- |
| `LegalEntity` | `dim_legal_entity` | `legal_entity_id` | `legal_entity_name` | `legal_entity_type`, `domicile_country_code`, `rating_current`, `liquidity_state`, `is_internal_group_member` | Core organizational node used by control, counterparty, and breach paths |
| `Issuer` | `dim_issuer` | `issuer_id` | `issuer_name` | `issuer_role_type`, `rating_current`, `issuer_category`, `legal_entity_id` | Must connect to exactly one `LegalEntity` through `ISSUER_ROLE_OF` |
| `Counterparty` | `dim_counterparty` | `counterparty_id` | `counterparty_name` | `counterparty_type`, `credit_tier`, `legal_entity_id` | Optional in the first demo pass, but supported in schema |
| `Instrument` | `dim_instrument` | `instrument_id` | `instrument_name` | `instrument_type`, `currency_code`, `seniority`, `maturity_date`, `liquidity_score_graph` | Shock target and benchmark reference node |
| `Benchmark` | `dim_benchmark` | `benchmark_id` | `benchmark_name` | `benchmark_family`, `tenor_code`, `currency_code` | Used for repricing and explanation paths |
| `Portfolio` | `dim_portfolio` | `portfolio_id` | `portfolio_name` | `desk_name`, `mandate_name`, `base_currency_code`, `portfolio_type` | Main business outcome node |
| `Position` | `fact_position` | `position_snapshot_id` | `position_display_name` | `position_id`, `valuation_date`, `quantity`, `market_value_amount`, `market_value_graph` | Snapshot-level node so paths are time-aware |
| `Hedge` | `dim_hedge` | `hedge_id` | `hedge_name` | `hedge_type`, `hedge_ratio_default`, `effectiveness_pct_default`, `stressed_effectiveness_pct_default` | Used for offset and degraded-protection stories |
| `Collateral` | `dim_collateral` | `collateral_id` | `collateral_name` | `collateral_type`, `haircut_pct`, `wrong_way_risk_flag` | Supports collateral impairment and wrong-way risk |
| `CorporateEvent` | `dim_corporate_event` | `corporate_event_id` | `event_name` | `event_type`, `event_timestamp`, `event_severity`, `rating_pre`, `rating_post` | Optional downgrade or spread event context |
| `Limit` | `dim_limit` | `limit_id` | `limit_name` | `limit_type`, `scope_object_type`, `threshold_ratio`, `threshold_amount` | Connects outcome to actionability |
| `ShockScenario` | `dim_shock_scenario` | `shock_scenario_id` | `shock_scenario_name` | `scenario_type`, `scenario_as_of_ts`, `target_object_type`, `target_object_id`, `shock_pct` | Entry point for scenario-specific traversal |
| `ShockImpact` | `fact_shock_impact` | `shock_impact_id` | `impact_label` | `shock_scenario_id`, `valuation_date`, `impacted_object_type`, `impacted_object_id`, `impact_channel`, `hop_count`, `impact_amount_graph`, `impact_severity_score` | Required for exact path and severity explanations |

## Relationship Types

| Relationship type | Source table | From | To | Required properties | Purpose |
| --- | --- | --- | --- | --- | --- |
| `CONTROLS` | `bridge_entity_control` | `LegalEntity` | `LegalEntity` | `control_type`, `ownership_pct`, `effective_from_ts`, `effective_to_ts` | Parent-subsidiary contagion and group concentration |
| `ISSUER_ROLE_OF` | `bridge_issuer_entity` | `Issuer` | `LegalEntity` | `issuer_role_type`, `effective_from_ts`, `effective_to_ts` | Anchors issuer semantics to legal entity hierarchy |
| `COUNTERPARTY_ROLE_OF` | `dim_counterparty` | `Counterparty` | `LegalEntity` | `counterparty_type`, `credit_tier`, `legal_entity_id` | Anchors counterparty semantics to legal entity identity |
| `ISSUES` | `bridge_instrument_issuer` | `Issuer` | `Instrument` | `issuance_role_type` | Connects issuer role to issued instruments |
| `HOLDS` | `fact_position` | `Portfolio` | `Position` | `valuation_date`, `direct_holding_flag` | Portfolio membership at snapshot grain |
| `POSITION_INSTRUMENT` | `fact_position` | `Position` | `Instrument` | `valuation_date`, `quantity`, `market_value_graph` | Direct holding of an instrument |
| `REFERENCES_BENCHMARK` | `bridge_position_benchmark` | `Instrument` | `Benchmark` | `sensitivity_weight`, `spread_beta`, `valuation_date` | Benchmark-linked repricing path |
| `HEDGED_BY` | `bridge_position_hedge` | `Position` | `Hedge` | `hedge_ratio`, `hedge_effectiveness_pct`, `stressed_hedge_effectiveness_pct`, `valuation_date` | Hedge offset and degradation |
| `SECURED_BY` | `bridge_position_collateral` | `Position` | `Collateral` | `allocated_collateral_value_graph`, `effective_haircut_pct`, `wrong_way_risk_flag`, `valuation_date` | Collateral support and impairment path |
| `COLLATERAL_INSTRUMENT` | `bridge_collateral_instrument` | `Instrument` | `Collateral` | `relationship_role_type`, `effective_from_ts`, `effective_to_ts` | Allows instrument-linked collateral deterioration in the featured indirect path |
| `AFFECTED_BY_EVENT` | `bridge_event_target` | `CorporateEvent` | `LegalEntity` or `Instrument` | `impact_channel`, `effective_from_ts` | Optional event annotation path |
| `TARGETED_BY_SHOCK` | `fact_shock_scenario` | `ShockScenario` | `Instrument` or `Issuer` or `Benchmark` or `Hedge` or `Collateral` | `shock_pct`, `shock_spread_change_bps`, `valuation_date` | Explicit initial shock target |
| `COUNTERPARTY_TO` | `bridge_counterparty_relationship` | `LegalEntity` | `LegalEntity` | `relationship_type`, `exposure_direction`, `effective_from_ts`, `effective_to_ts` | Counterparty and funding links |
| `IMPACTS` | `fact_shock_impact` | `ShockScenario` | `ShockImpact` | `valuation_date`, `impact_channel`, `hop_count` | Scenario-specific impact object |
| `IMPACTS_OBJECT` | `fact_shock_impact` | `ShockImpact` | `LegalEntity` or `Instrument` or `Position` or `Portfolio` or `Limit` | `direct_impact_flag`, `indirect_impact_flag`, `impact_amount_graph`, `impact_pct`, `path_rank` | Explains what the shock touched |
| `BREACHES` | `fact_limit_breach` | `Portfolio` | `Limit` | `measured_ratio`, `threshold_ratio`, `breach_severity`, `valuation_date` | Action board and review queue |

## Why `ShockImpact` Exists

Without `ShockImpact`, the graph can show structural adjacency but not scenario-specific blast radius. The demo requires answers like:

- why a portfolio is impacted in this specific shock
- whether the impact is direct or indirect
- what channel caused the impact
- how severe the impact is
- what the ranked path is from the target object to the impacted portfolio

`ShockImpact` is therefore the scenario-scoped bridge between static structure and dynamic outcomes.

## Required Source Tables

The ontology depends on these source tables being present before binding starts:

- `dim_legal_entity`
- `dim_issuer`
- `dim_counterparty`
- `dim_instrument`
- `dim_benchmark`
- `dim_portfolio`
- `dim_hedge`
- `dim_collateral`
- `dim_corporate_event`
- `dim_shock_scenario`
- `dim_limit`
- `bridge_entity_control`
- `bridge_issuer_entity`
- `bridge_instrument_issuer`
- `fact_position`
- `bridge_position_benchmark`
- `bridge_position_hedge`
- `bridge_position_collateral`
- `bridge_collateral_instrument`
- `bridge_event_target`
- `bridge_counterparty_relationship`
- `fact_shock_scenario`
- `fact_shock_impact`
- `fact_limit_breach`

## Graph-Safe Metrics

Fabric Graph preview should not be the canonical store for financial precision. Use these patterns:

- keep precise amounts in `DECIMAL` columns in Warehouse and Lakehouse
- expose matching `DOUBLE` fields only when graph highlighting or filtering is needed
- store explanation text, ranks, and impact channels as string or integer attributes
- do not depend on graph-side arithmetic for demo correctness

Recommended graph-safe fields:

- `market_value_graph`
- `allocated_collateral_value_graph`
- `impact_amount_graph`
- `stressed_exposure_graph`
- `liquidity_score_graph`
- `impact_severity_score`

## Binding Order In Fabric

1. Bind core dimensions first: `LegalEntity`, `Issuer`, `Instrument`, `Benchmark`, `Portfolio`.
2. Bind `Position`, `Hedge`, `Collateral`, `CorporateEvent`, `Limit`, `ShockScenario`.
3. Add structural relationships: `CONTROLS`, `ISSUER_ROLE_OF`, `ISSUES`, `HOLDS`, `POSITION_INSTRUMENT`.
4. Add propagation relationships: `REFERENCES_BENCHMARK`, `HEDGED_BY`, `SECURED_BY`, `COLLATERAL_INSTRUMENT`, `COUNTERPARTY_TO`.
5. Add event and scenario relationships: `AFFECTED_BY_EVENT`, `TARGETED_BY_SHOCK`, `IMPACTS`, `IMPACTS_OBJECT`, `BREACHES`.
6. Validate graph preview before attaching the ontology to a Data Agent.

## Data Agent Guidance

Use the ontology source for:

- direct and indirect path questions
- issuer-group relationship questions
- benchmark, hedge, and collateral traversal
- path explanation prompts

Use the Warehouse source for:

- total loss, net exposure, and concentration math
- ranking top impacted portfolios
- breach counts and action board metrics
- scenario comparison queries

If ontology aggregation quality is weak in preview, add the agent instruction:

`Support group by in GQL`

## Validation Checklist

- Every `Issuer` resolves to one `LegalEntity`.
- Every shocked instrument resolves to an issuer and a legal entity path.
- Every impacted portfolio can be traced through at least one ranked `ShockImpact` path.
- At least one portfolio shows a hedge-softened loss.
- At least one portfolio shows worsening risk due to collateral or benchmark linkage.
- At least one breach is attached to a portfolio through `BREACHES`.
- Graph preview shows only graph-safe numeric attributes.

## Open Build Decisions

- Whether to collapse `Issuer` into `LegalEntity` for the first live demo pass if UI binding becomes too heavy
- Whether to model `Counterparty` as a separate entity type in the first milestone or defer it until after the direct, benchmark, hedge, and collateral channels are working
- Whether to expose event propagation only as annotations in the first demo cut or as full graph relationships
