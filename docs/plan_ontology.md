# Plan Ontology

## 1. Objective

Implement a high-impact Fabric + Microsoft Foundry demo that shows the blast radius of a financial shock through a thin FIBO-aligned ontology, Fabric Graph, Warehouse views, Power BI visuals, and an agent experience.

The implementation goal is not just to show a graph. It is to show:

- what changed
- who is impacted
- how the shock propagated
- what the impact means in money terms
- what actions risk, treasury, and PM teams should take

## 2. Chosen Story

### Primary story

Use a single, vivid story:

`NordBank AB credit event day`

### Core event

- shocked issuer: `NordBank AB`
- shocked instrument: `NordBank AB 2029 Senior FRN`
- primary shock: price down `18%` to `22%`
- spread widening: `+180` to `+250` bps
- optional overlay: rating downgrade from `A-` to `BBB+`

### Why this is the right story

- easy to explain in under one minute
- supports direct and indirect contagion
- produces credible portfolio and limit outcomes
- makes ontology traversal feel necessary
- is compatible with current Fabric preview constraints

### Representative book slice

To make the demo representative rather than theatrical, the synthetic book must include three categories of exposure:

- directly impacted objects
- adjacent but not severely impacted objects
- unaffected controls

Required representative set:

- 1 shocked issuer group: `NordBank AB` and linked funding entities
- 2 to 3 peer issuers: for example one other Nordic bank, one insurer, one sovereign or agency issuer
- 1 similar instrument that does not breach or materially reprice
- 2 unaffected portfolios that remain inside limits
- 1 portfolio with low direct exposure but meaningful second-order impact
- 1 portfolio that is visibly protected by hedge effectiveness
- 1 portfolio that looks safe on direct holdings but worsens because of collateral or benchmark linkage

The demo must be able to answer:

- why this issuer caused a blast radius
- why similar issuers did not
- why one portfolio is safe while another is not

## 3. Recommended Scenario Set

Do not try to support many unrelated stories in v1. Build one primary story deeply, then add one comparison variant.

### Scenario 0 — Baseline / BAU

`Normal conditions before the credit event`

Purpose:

- establish the pre-shock reference state
- anchor every KPI, path, breach, and action to a visible before-state
- support consistent `baseline vs shocked vs mitigated` comparisons across report, ontology, and agents

Baseline assumptions:

- no credit shock
- no downgrade
- normal hedge effectiveness
- normal collateral haircuts
- no shock-triggered breaches beyond any intentionally seeded background noise

### Scenario A — Primary demo

`Issuer credit shock with multi-channel propagation`

Propagation channels:

- direct holdings
- issuer hierarchy / group concentration
- benchmark-linked repricing
- hedge effectiveness deterioration
- collateral impairment / wrong-way risk
- resulting limit breaches
- safe peer comparison and unaffected-control explanation

This is the main live-demo scenario.

### Scenario B — Comparison scenario

`Same shock with stronger hedge and collateral protection`

Purpose:

- show before/after mitigation
- prove that the system can explain why one portfolio is less damaged than another
- make the action board more compelling
- complete the three-state story: `baseline`, `shocked`, and `mitigated`

### Scenario C — Optional narrative enhancer

`Timeline-enhanced credit event`

Use only if time permits:

- `08:45` rating watch
- `09:10` bond repricing
- `09:25` spread widening
- `09:40` hedge deterioration
- `10:00` collateral haircut update
- `10:15` breach state published

This improves the UI and script but is not required for first delivery.

### Scenarios to defer

- counterparty default chain
- full derivative contagion / xVA story
- fully dynamic macro stress engine
- multi-issuer simultaneous crisis story

These are valid future extensions, but they reduce live-demo clarity and increase preview risk.

## 4. Demo Experience Design

### Main UX principle

The homepage should not start with the graph. It should start with business impact.
The graph is a proof layer, not the homepage.

### Incident frame

Present the demo as a real operating moment, not a static analytics tour.

Recommended operating frame:

- `09:00` morning credit and liquidity review
- a sudden `NordBank AB` credit event triggers a cross-functional escalation
- the first audience question is not “what does the graph show?”
- the first audience question is “what changed, who is exposed, and what do we do before the next committee call?”

### Recommended UI stack

- Power BI report as the control-room surface
- Warehouse-backed path views as the primary explainability surface inside the report
- Fabric ontology and Graph preview as the semantic proof layer when live preview is stable
- Fabric Data Agent as the Fabric-native Q&A layer
- Microsoft Foundry agent as the agent-facing consumption layer

### Visual direction

The frontend must feel like an executive-grade control room, not a notebook or generic BI template.

Required visual system:

- use a restrained dark neutral base with high-contrast data surfaces
- reserve red only for active shock and breach states
- use amber for watch / adjacent-risk states
- use green only for mitigated or safe-control states
- use one quiet accent color for navigation and filters, not for alerts
- establish three explicit state chips everywhere: `Baseline`, `Shocked`, `Mitigated`
- use one headline type style for incident banners and one compact type style for dense metrics
- make spacing and card rhythm consistent across all pages
- avoid visual clutter; every page should have one dominant focal element
- use bookmarks, drill-through, or page transitions so navigation feels intentional and staged

Required page composition rules:

- top strip: scenario state and headline deltas
- left side: blast radius and top impacted objects
- right side: peer comparisons and safe controls
- lower section: actions, decomposition, or path explanation depending on page

### Hero reveal contract

The demo must have one fixed, cinematic reveal sequence on the homepage.

Required reveal order:

1. `Baseline`
2. `Shocked`
3. `Mitigated`

Required reveal rules:

- the page layout must remain constant across all three states
- the same portfolios, peers, and action lanes must stay visible across the state transition
- only the values, state chips, emphasis, and action urgency should change
- the reveal must be executable with a simple staged interaction such as bookmarks, prebuilt states, or a fixed filter control
- the reveal must be stable enough to rehearse repeatedly without relying on live recalculation

### Why ontology proof moment

The demo must include an explicit, easy-to-explain proof that ontology is adding value beyond table analytics.

Required proof sequence:

1. `What changed?`
   Answer from Warehouse and report metrics.
2. `Why did it propagate to this portfolio?`
   Answer from ontology-backed path views and graph reasoning.
3. `What should the organization do now?`
   Answer from Warehouse metrics plus ontology-grounded path context.

Required question set:

- one SQL-first question:
  `Which portfolios lost the most value after the NordBank shock compared with baseline?`
- one ontology-first question:
  `Why is Insurance_General_Account impacted even though it does not directly hold the shocked bond?`
- one combined question:
  `Which portfolios need immediate review, what path caused the risk, and what action owner is responsible?`

### Signature ontology reveal

`Insurance_General_Account` must be the unforgettable proof point in the demo.

Required treatment:

- it must appear on the homepage as a surprising impacted portfolio
- it must be the featured path in the Path Explorer
- it must be the required follow-up question in Fabric Data Agent and Foundry
- the explanation must be short enough to narrate live in one breath

Required message:

- `This portfolio is not impacted because it holds the shocked bond directly. It is impacted because ontology reveals a second-order path through issuer group, collateral, and linked funding structure.`

### Required pages

#### Page 1 — Shock Command Center

Purpose:

- show the incident
- establish urgency
- summarize blast radius in money and portfolio terms

Visuals:

- shock banner
- top KPI cards
- baseline vs shocked headline delta
- direct vs indirect split
- top impacted portfolios table
- safe but adjacent peer comparison card
- unaffected portfolio card
- breach count / review queue summary
- timeline strip if available

Required hero metric:

- one enterprise headline metric must be embedded in the shock banner, for example:
  `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`

Single-glance composition rule:

- top band must show baseline, shocked, and mitigated state together
- left half must answer “where is the damage?”
- right half must answer “what remained safe and why?”
- bottom band must answer “what should happen next?”

#### Page 2 — Propagation Path Explorer

Purpose:

- show the path from the shocked object to impacted portfolios
- prove why ontology is necessary

Visuals:

- ranked path table as the primary visual
- network view or graph-like path visual as a secondary visual
- selected path narrative panel
- path rank / hop count / impact channel summary
- direct / indirect / safe-control toggle

Required featured path storyboard:

- one audience-facing causal ribbon or stepwise storyboard must show the featured path with 4 to 6 steps
- each step must use a human-readable label
- each step must include a short business meaning, not only an object name
- the storyboard must be stable even if the live Graph proof is skipped

Explainability rule:

- audience-facing explainability uses report path tables first
- live Graph is used only as supporting semantic proof when stable

#### Page 3 — Exposure Decomposition

Purpose:

- show how gross loss becomes stressed net exposure

Visuals:

- waterfall chart
- benchmark effect bar
- hedge offset bar
- collateral impairment bar
- direct vs indirect impact matrix

#### Page 4 — Action Board

Purpose:

- answer what needs attention now

Visuals:

- breached limits list
- portfolios needing review
- desks with highest stressed exposure
- recommendation panel for risk / treasury / PM
- CRO action lane
- Treasury action lane
- PM action lane

Operational action rule:

- every action must show owner, urgency, threshold crossed, and due-time expectation
- recommendation text must be generated from the action-rule layer, not hand-written per slide

Required urgency treatment:

- every action lane must show a visible time-to-decision indicator
- at least one action must show the consequence of inaction if no decision is taken before the next review point

#### Page 5 — Ask The Agent

Purpose:

- show the semantic and SQL sources being used conversationally

Visuals:

- prompt list
- expected answer shape
- source-type indicator: ontology, warehouse, or both

## 5. Architecture Decision

### Cross-surface contract

Every surface in the demo must use the same canonical identifiers and drill-through rules.

Canonical IDs:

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
- `path_rank`

Required cross-surface behavior:

- every report page, prompt pack, screenshot set, and rehearsal artifact must point to one frozen `demo_run_id`
- every seeded dataset refresh must produce a new `data_version_id`
- clicking a KPI on the report filters to one `shock_scenario_id` and `valuation_date`
- clicking a portfolio opens a portfolio-specific path view filtered by `portfolio_id`
- clicking a path row opens the detailed explanation using `shock_impact_id`
- clicking a breached limit filters the action board and agent prompts by `limit_id` and `portfolio_id`
- the Data Agent and Foundry prompt packs must reference the same scenario and portfolio names used in the report

Required shared outputs:

- one demo metadata view keyed by `demo_run_id`, `data_version_id`, and scenario
- one dashboard filter view keyed by `shock_scenario_id`
- one path summary view keyed by `shock_scenario_id`, `portfolio_id`, and `shock_impact_id`
- one action queue view keyed by `shock_scenario_id`, `portfolio_id`, and `limit_id`

### Semantic layer responsibilities

Use Fabric ontology + Graph for:

- issuer-to-entity traversal
- position path explanation
- benchmark / hedge / collateral propagation
- ranking and displaying relationship paths
- validating that the report path outputs are semantically defensible

Hard rule:

- the audience-facing explainability layer is warehouse-backed path outputs first
- live Graph is secondary proof only
- if Graph readability or stability is weak, Graph becomes backstage validation only

### SQL layer responsibilities

Use Lakehouse + Warehouse for:

- precise financial calculations
- scenario calculations
- aggregation
- portfolio ranking
- breach determination
- action-board metrics

### Agent layer responsibilities

Use Data Agent and Foundry for:

- natural-language Q&A
- path explanations
- “why is this portfolio impacted?” prompts
- “which portfolios need attention?” prompts
- “why is this similar portfolio not impacted?” prompts

### Foundry demo scene

Foundry must be visible in the demo as a real agent experience, not only as a back-end integration.

Recommended agent:

- agent name: `Credit Shock Copilot`

Required Foundry modes or starter prompts:

- `CRO briefing`
- `Treasury briefing`
- `PM briefing`

Required Foundry sequence:

1. open the `Credit Shock Copilot`
2. ask for a concise briefing for one role
3. show that the answer references the same scenario and portfolio names used in Fabric
4. ask one follow-up `why` question that relies on path reasoning
5. close by showing the agent is grounded in Fabric data, not generic financial chat

### Foundry briefing template

The Foundry answer format must mirror the control-room logic.

Required sections:

- `What changed`
- `Why it propagated`
- `Owner action now`

Required answer qualities:

- concise enough to read live
- references the locked scenario names
- references at least one owner and one threshold
- references the featured `Insurance_General_Account` path when asked

### Live-demo reliability rule

The report and SQL layer must stand on their own even if Graph preview is unstable.
Live Graph use is recommended, but the representative demo must remain coherent using report views plus narrative path tables alone.

## 6. Workspace And Resource Plan

### Target workspace

Use the existing Fabric workspace:

- `bank-ontology-demo`

### Recommended item set

Create these items in the workspace:

- one Lakehouse for raw and curated data
- one Warehouse for metric and dashboard views
- one Ontology item
- one Graph model
- one Data Agent
- one Power BI report

### Suggested names

- Lakehouse: `bank_ontology_lakehouse`
- Warehouse: `bank_ontology_warehouse`
- Ontology: `bank_ontology_semantic`
- Graph model: `bank_ontology_graph`
- Data Agent: `bank_ontology_agent`
- Report: `bank_ontology_control_room`

## 7. Build Workstreams

## 7.1 Workstream A — Environment And Preview Readiness

### Goal

Remove preview-related failure points before data and UI work starts.

### Tasks

- validate workspace capacity and region
- validate tenant settings for Ontology, Graph, Data Agent
- validate any required Copilot / Azure OpenAI / cross-geo settings
- validate Power BI custom visual policy if a network visual is needed
- confirm Foundry can consume a Fabric Data Agent in the target tenant

### Output

- environment readiness checklist
- list of manual operator prerequisites
- final go / no-go status

### Exit criteria

- all required preview switches are enabled
- the workspace is on supported capacity
- no blocked visual or agent dependency remains

## 7.2 Workstream B — Scenario And Narrative Specification

### Goal

Freeze the story before generating data.

### Tasks

- define the shocked issuer and instrument
- define impacted entities and funding vehicle structure
- define peer issuers and unaffected controls
- define 6 to 10 portfolios
- define the desks, mandates, and client accounts that matter
- define 4 to 6 propagation channels
- define 2 or 3 breaches that appear in the story
- define one mitigation comparison scenario
- define the exact timeline events if using the event strip
- define the operating incident context and owner responsibilities

### Locked demo contract

The demo scenario must be frozen before seed generation starts.

Demo title:

- `NordBank Credit Shock: From One Bond Reprice to Enterprise Action`

Locked incident timestamp:

- `March 23, 2026 09:00 CET`

Locked shock object:

- issuer: `NordBank AB`
- instrument: `NordBank AB 2029 Senior FRN`
- baseline price: `100.4`
- shocked price: `81.0`
- price move: `-19.3%`
- spread move: `+230 bps`
- rating state change: `A- watch negative -> BBB+ stressed narrative`

Locked issuer group:

- `Contoso Financial Holdings AB`
- `NordBank AB`
- `Nord Covered Funding AB`
- `NordTreasury AB`
- `Contoso Asset Management AB`

Locked peer controls:

- `SveaBank AB 2029 Senior FRN`
- `Nordic Agency Funding 2029 FRN`

Locked impacted portfolios:

- `Nordic_Income_Alpha`
- `Treasury_Liquidity`
- `Insurance_General_Account`
- `Client_Mandate_SE_01`

Locked safe-control portfolios:

- `Agency_Liquidity_Buffer`
- `Sovereign_Short_Duration`

Locked propagation paths:

1. `ShockScenario -> NordBank AB 2029 Senior FRN -> Position P1042 -> Nordic_Income_Alpha -> Issuer Concentration Limit`
2. `ShockScenario -> NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account`
3. `ShockScenario -> NordBank AB 2029 Senior FRN -> STIBOR 3M linkage -> Treasury_Liquidity position set -> Hedge effectiveness deterioration -> Liquidity review trigger`

Locked action outcomes:

- CRO action owner: issuer concentration review for `Nordic_Income_Alpha`
- Treasury action owner: collateral and liquidity review for `Treasury_Liquidity`
- PM action owner: rebalance / hedge review for `Client_Mandate_SE_01`

Locked Foundry scene:

- agent: `Credit Shock Copilot`
- first prompt: `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- follow-up prompt: `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`
- required answer format: `What changed | Why it propagated | Owner action now`

### Output

- scenario matrix
- canonical entity list
- propagation map
- expected top-portfolio ranking
- unaffected-control matrix
- peer-comparison matrix
- incident-operations matrix
- locked demo contract

### Exit criteria

- each impacted portfolio has a reason to exist in the story
- at least one portfolio is mostly direct exposure
- at least one portfolio is mostly indirect exposure
- at least one portfolio is partially protected by hedge
- at least one portfolio worsens due to collateral or benchmark linkage
- at least one similar portfolio is shown as safe for a specific reason
- at least one similar issuer is shown as adjacent but not materially impacted
- the locked scenario objects and path examples are frozen and named exactly

## 7.3 Workstream C — Data Model And Seed Data

### Goal

Create stable source tables and synthetic data that feel institution-grade.

### Data realism calibration

The synthetic data must be calibrated so a banking audience reads it as plausible.

Calibration targets:

- portfolio market values should span several distinct scales, for example liquidity books, client mandates, and insurance balance-sheet holdings
- shocked bond holdings should be material enough to matter but not so dominant that every portfolio looks obviously concentrated
- hedge ratios should usually fall in a partial-offset range, not perfect protection
- collateral haircuts should vary by collateral quality and worsen under stress
- concentration thresholds should allow a small number of meaningful breaches, not a wall of red
- liquidity scores should separate easily sold holdings from stressed funding-paper positions
- benchmark effects should be visible but not dominate the story

Required numeric behavior:

- one portfolio should show a large direct MTM hit
- one portfolio should show a moderate gross hit but a smaller net hit because of hedge offset
- one portfolio should show a moderate direct hit but a worse stressed outcome because collateral deteriorates
- one portfolio should have minimal direct exposure but still appear in the indirect-impact set
- one peer portfolio should remain below thresholds and serve as a safe control

### Tasks

- finalize table schemas
- generate seed CSVs for dimensions and bridges
- generate valuation-date position snapshots
- generate market snapshots
- generate shock scenarios
- generate exposure snapshots
- generate shock impact rows
- generate limit breach rows

### Graph export materialization

Fabric Graph should not be bound directly to ad hoc source shapes. The build must materialize graph-ready node and edge outputs from the curated model.

Required graph-ready exports:

- `graph_nodes_legal_entity.parquet`
- `graph_nodes_issuer.parquet`
- `graph_nodes_instrument.parquet`
- `graph_nodes_portfolio.parquet`
- `graph_nodes_position.parquet`
- `graph_nodes_benchmark.parquet`
- `graph_nodes_hedge.parquet`
- `graph_nodes_collateral.parquet`
- `graph_nodes_limit.parquet`
- `graph_nodes_shock_scenario.parquet`
- `graph_nodes_shock_impact.parquet`
- `graph_edges_controls.parquet`
- `graph_edges_issuer_role_of.parquet`
- `graph_edges_issues.parquet`
- `graph_edges_holds.parquet`
- `graph_edges_position_instrument.parquet`
- `graph_edges_references_benchmark.parquet`
- `graph_edges_collateral_instrument.parquet`
- `graph_edges_targets.parquet`
- `graph_edges_hedged_by.parquet`
- `graph_edges_secured_by.parquet`
- `graph_edges_impacts.parquet`
- `graph_edges_impacts_object.parquet`
- `graph_edges_breaches.parquet`

Required graph export rules:

- every node file must contain a stable ID and a human-readable `display_label`
- every edge file must contain stable source and target IDs plus relationship label
- every export must include `demo_run_id` and `data_version_id`
- every scenario-scoped export must include `shock_scenario_id`
- graph exports must be regenerated only from curated tables, not from report views
- graph exports must stay inside the locked scenario scope used on stage

### Required modeling rules

- every issuer resolves to exactly one legal entity
- every instrument resolves to an issuer
- every position resolves to one portfolio, one instrument, and one valuation date
- every shock scenario has one explicit target object
- every impacted portfolio has at least one ranked `ShockImpact` row
- all graph-bound metrics have graph-safe shadow fields

### Output

- `data/seed/*.csv`
- synthetic data notebook
- validation notebook
- graph-ready parquet exports
- graph export validation notes

### Exit criteria

- schema loads successfully in Lakehouse and Warehouse
- row counts match the scenario design
- all key paths required for the demo exist in the data
- graph-ready exports are materialized and match the locked scenario contract

## 7.4 Workstream D — SQL Metrics And Views

### Goal

Build the numeric layer for the UI and agent.

### Required views

- baseline vs shocked summary
- baseline vs mitigated summary
- delta to baseline by portfolio
- delta to baseline by issuer group
- direct holdings by shocked asset
- issuer-group exposure by portfolio
- direct vs indirect impact summary
- safe vs impacted peer comparison
- benchmark effect by portfolio
- hedge offset by portfolio
- collateral impairment by portfolio
- stressed net exposure by portfolio
- top impacted portfolios
- breached limits
- path-friendly portfolio explanation view
- path drill-through detail view
- safe-control explanation view
- action queue view

### Required calculations

- direct MTM loss
- gross exposure
- hedge-adjusted net exposure
- collateral-adjusted stressed exposure
- benchmark sensitivity effect
- issuer-group concentration ratio
- breach flags
- relative peer delta versus comparable safe portfolio
- delta versus baseline for every KPI shown on the report

### Action decision layer

The Action Board must be backed by deterministic recommendation logic, not presentational text only.

Required outputs:

- `dim_action_rule`
- `view_action_recommendation`

Required action fields:

- `action_rule_id`
- `owner_role`
- `trigger_type`
- `breach_severity`
- `liquidity_band`
- `concentration_band`
- `recommended_action`
- `urgency_level`
- `supporting_reason`
- `due_time_expectation`
- `threshold_crossed_label`

Required action behavior:

- CRO actions must be driven by stress-loss and concentration outcomes
- Treasury actions must be driven by liquidity and collateral deterioration outcomes
- PM actions must be driven by portfolio loss, hedge deterioration, and mandate pressure outcomes
- every visible action lane must trace back to rules in `view_action_recommendation`
- every action row must include owner, urgency, threshold crossed, and due time
- at least one action row must include `consequence_if_ignored`

### Output

- Lakehouse DDL
- Warehouse DDL
- load script
- dashboard views
- blast-radius views

### Exit criteria

- the top impacted portfolio ranking matches the narrative
- the decomposition math is transparent and explainable
- one comparison scenario shows visibly different outcomes
- one safe-control portfolio is clearly explainable from the same views
- every action lane on the Action Board is backed by deterministic recommendation rules

## 7.5 Workstream E — Ontology And Graph Binding

### Goal

Bind the runtime ontology to OneLake tables and validate the blast-radius paths.

### Live path budget

The live demo must respect current Graph complexity limits.

Rules:

- maximum live path length: `7` hops
- preferred live path length: `4` to `6` hops
- any explanation requiring more than `7` hops must be precomputed into warehouse-backed path outputs

Required path outputs:

- `view_path_summary`
- `view_path_detail`

### Entity set

- `LegalEntity`
- `Issuer`
- `Counterparty`
- `Instrument`
- `Benchmark`
- `Portfolio`
- `Position`
- `Hedge`
- `Collateral`
- `CorporateEvent`
- `Limit`
- `ShockScenario`
- `ShockImpact`

### Required relationship set

- `CONTROLS`
- `ISSUER_ROLE_OF`
- `COUNTERPARTY_ROLE_OF`
- `ISSUES`
- `HOLDS`
- `POSITION_INSTRUMENT`
- `REFERENCES_BENCHMARK`
- `HEDGED_BY`
- `SECURED_BY`
- `COLLATERAL_INSTRUMENT`
- `AFFECTED_BY_EVENT`
- `TARGETED_BY_SHOCK`
- `COUNTERPARTY_TO`
- `IMPACTS`
- `IMPACTS_OBJECT`
- `BREACHES`

### Binding order

1. core dimensions
2. position, hedge, collateral, event, scenario entities
3. structural relationships
4. propagation relationships
5. impact and breach relationships

### Validation tasks

- test issuer to parent-holding traversal
- test instrument to position to portfolio traversal
- test instrument to benchmark path
- test position to hedge path
- test position to collateral to instrument path
- test scenario to impacted portfolio path
- test portfolio to breach path
- confirm that all stage-demo paths stay inside the live path budget
- confirm that longer paths are available through `view_path_detail`

### Output

- working ontology
- working graph model
- screenshots and validation notes
- explicit proof that report path rows and graph paths refer to the same scenario objects

### Exit criteria

- at least 3 compelling multi-hop paths work either live in Graph or through validated report path outputs
- impacted portfolios can be explained from the shocked object
- graph preview returns stable results for the selected nodes
- if graph preview is unstable, report path outputs still support the main demo story
- all critical live paths are within the agreed hop budget

## 7.6 Workstream F — Power BI Control Room

### Goal

Build the executive visual layer.

### Design principles

- homepage starts with impact, not topology
- red shock state is visible immediately
- typography and spacing should feel intentional, not notebook-like
- every page should answer one business question
- the graph proof moment should be isolated to one dedicated page
- the UI must show both impact and non-impact so the story feels representative
- baseline, shocked, and mitigated states must be visually comparable
- the report must look presentation-grade even when exported to screenshots
- the homepage must deliver one immediate wow moment before any drill-through

### Data products for the report

- demo metadata view
- KPI view
- top impacted portfolio view
- direct vs indirect impact view
- path summary view
- path drill-through detail view
- featured path storyboard view
- exposure decomposition view
- breach action view
- event timeline view
- safe-control comparison view

### Visual implementation strategy

- use standard Power BI visuals for KPI, matrix, heatmap, waterfall, table, and timeline-like layouts
- use a network visual only if tenant settings allow it cleanly
- treat the curated path explorer table as the primary implementation, not merely fallback
- if a network visual becomes risky, use a side-by-side Fabric Graph screenshot / live tab as supporting proof only
- use consistent state chips, visual tokens, and incident banners across all pages
- design the report so the first page can serve as a single hero screenshot
- rehearse one locked homepage reveal using `Baseline -> Shocked -> Mitigated`
- make the featured path storyboard visually stronger than the raw path table

### Graph readability rule

- all graph-facing source tables must carry human-readable `display_label` values
- audience-facing graph views must never depend on raw IDs
- if Graph preview still looks too technical or raw, use it for backstage validation only
- the audience-facing explainability layer remains the report path tables and narrative panes

### Output

- `reports/visual_spec.md`
- report layout definition
- report build notes
- hero screenshot plan
- homepage reveal choreography

### Exit criteria

- the first page tells the story in under 15 seconds
- the graph page supports at least one “why” question live
- the action board supports an executive close
- the homepage can explain both “why these portfolios are hot” and “why these controls are safe”
- the Foundry scene can be shown in under 60 seconds without extra setup
- the homepage reveal produces a clear before/after/mitigated visual impact
- the featured path storyboard can explain `Insurance_General_Account` without needing the live Graph

## 7.7 Workstream G — Data Agent And Foundry

### Goal

Make the ontology usable by agents, not just humans.

### Fabric Data Agent tasks

- attach ontology source
- attach warehouse source
- add required warehouse example queries
- add optional ontology few-shots only if they improve quality
- add agent instructions for graph aggregation if needed
- validate prompt routing across ontology and SQL questions

### Operator and prompt policy

The stage-safe agent policy must reflect current product limits.

- use English prompts, instructions, and example queries only
- keep prompts narrow and request concise ranked outputs such as top 3, top 5, or one path explanation
- avoid prompts like “show all impacted rows” because chat responses are capped and summarized
- start a fresh chat when switching from one scenario or portfolio context to another if prior turns might bias results
- use a same-tenant signed-in user identity for Fabric and Foundry validation
- validate that the operator has the required Fabric permissions and Foundry AI Developer RBAC before rehearsal
- assume one Fabric Data Agent knowledge source per Foundry agent and design the Foundry demo around that constraint

### Foundry tasks

- publish the Fabric Data Agent endpoint
- connect it to a Foundry agent
- define Foundry prompt pack
- validate that Foundry answers remain grounded in Fabric sources
- create one role-based starter prompt set for `CRO`, `Treasury`, and `PM`
- validate one visible briefing flow for stage use

### Required prompt classes

- direct holdings
- indirect exposure
- path explanation
- top impacted portfolios
- breach review
- mitigation comparison
- “what changed after the event?”
- safe-control comparison
- “why is this similar portfolio not impacted?”
- `give me the CRO briefing for this shock`
- `Give me the treasury briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Give me the PM briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Why did Insurance_General_Account move into review if it does not directly hold NordBank AB 2029 Senior FRN?`

### Output

- prompt pack
- Data Agent configuration
- Foundry integration document
- Foundry stage-demo script
- Foundry briefing template

### Exit criteria

- at least 10 prompts answer correctly in Fabric
- at least 8 prompts answer correctly through Foundry
- at least 3 prompts explicitly explain path semantics
- at least 2 prompts correctly explain why a peer portfolio or issuer remained outside the blast radius
- prompt outputs remain consistent for the same `demo_run_id` and `data_version_id`

## 7.8 Workstream H — Demo Script And Go-Live

### Goal

Turn the build into a smooth 5-minute demo.

### Demo sequence

1. announce the shock
2. show business blast radius
3. run the homepage hero reveal from `Baseline` to `Shocked` to `Mitigated`
4. open the propagation view
5. explain one direct path
6. explain the featured indirect `Insurance_General_Account` path
7. show decomposition math
8. show breached limits and action queue
9. ask the agent a high-value question
10. close with why ontology beats table-only analytics

### Rehearsal tasks

- create screenshot backup plan
- create one 60-second walkthrough capture plan
- test live-refresh behavior
- test navigation flow
- test prompt latency
- test fallback path if graph UI is unstable
- confirm all rehearsal assets use the same `demo_run_id` and `data_version_id`
- rehearse the homepage reveal until it is visually clean and deterministic
- rehearse the featured `Insurance_General_Account` explanation until it can be delivered in one concise narration

### Output

- demo script
- operator checklist
- go-live checklist
- hero screenshot
- short walkthrough capture plan
- one-page executive summary plan

### Exit criteria

- full run completes in under 7 minutes
- no page depends on ad hoc explanation to make sense
- backup screenshots exist for all critical moments
- a shareable hero screen and concise post-demo artifact set are ready

## 7.9 Manual Operator Click Paths

These steps must be documented exactly in the final runbook so a human operator can complete the remaining Fabric and Foundry UI work without interpretation.

### Workspace and item creation click path

1. Open Fabric and enter workspace `bank-ontology-demo`.
2. Select `New item`.
3. Create or confirm the Lakehouse item `bank_ontology_lakehouse`.
4. Create or confirm the Warehouse item `bank_ontology_warehouse`.
5. Upload or generate the curated data and graph-ready exports in the workspace.

### Ontology click path

1. In workspace `bank-ontology-demo`, select `New item`.
2. Create the ontology item `bank_ontology_semantic`.
3. Add the OneLake tables or files that correspond to the curated source tables.
4. Bind entity types in the locked order from the ontology design.
5. Bind relationship types in the locked order from the ontology design.
6. Validate that the entity display labels are human-readable.
7. Save the ontology and run preview validation.

### Graph click path

1. In workspace `bank-ontology-demo`, select `New item`.
2. Create the graph model `bank_ontology_graph`.
3. Add the graph-ready node parquet files.
4. Add the graph-ready edge parquet files.
5. Confirm that the graph source files match the locked `demo_run_id` and `data_version_id`.
6. Validate the three locked propagation paths.
7. Capture fallback screenshots if the live graph is stable enough.

### Data Agent click path

1. In workspace `bank-ontology-demo`, select `New item`.
2. Create the Data Agent `bank_ontology_agent`.
3. Attach the ontology source.
4. Attach the warehouse source.
5. Add the required warehouse example queries.
6. Add any optional ontology few-shots only if already validated.
7. Save the agent.
8. Run the locked prompt pack in Fabric.
9. Publish the Data Agent endpoint.

### Foundry click path

1. Open Microsoft Foundry in the same tenant and identity context.
2. Open or create the agent `Credit Shock Copilot`.
3. Add the published Fabric Data Agent endpoint as the knowledge tool.
4. Add the role-based starter prompts for `CRO`, `Treasury`, and `PM`.
5. Run the locked stage prompts.
6. Confirm that the responses reference the same scenario and portfolio names used in Fabric.

### Report click path

1. Open the Power BI report surface for `bank_ontology_control_room`.
2. Bind the report pages to the locked views for KPI, path, decomposition, action, and safe controls.
3. Verify that the homepage matches the single-glance composition rule.
4. Verify that drill-through uses the locked canonical IDs.
5. Capture the hero screenshot and fallback screenshots.

## 7.10 Acceptance Test Pack

The demo is not ready until the exact acceptance tests below pass against the frozen `demo_run_id`.

### Fabric data acceptance

- `baseline vs shocked summary` returns the locked price and spread move for `NordBank AB 2029 Senior FRN`
- `top impacted portfolios` returns the locked impacted portfolio set
- `safe-control comparison` returns `Agency_Liquidity_Buffer` and `Sovereign_Short_Duration` as non-breached controls

### Ontology and path acceptance

- the direct path to `Nordic_Income_Alpha` resolves
- the indirect collateral path to `Insurance_General_Account` resolves
- the benchmark / hedge path to `Treasury_Liquidity` resolves
- all live-demo paths remain within the agreed hop budget

### Report acceptance

- homepage shows `Baseline`, `Shocked`, and `Mitigated`
- homepage shows at least one impacted portfolio and one safe control
- action board shows owner, urgency, threshold crossed, and due time
- path explorer explains `Insurance_General_Account` without relying on raw IDs

### Fabric Data Agent acceptance

Run these exact prompts:

- `Which portfolios lost the most value after the NordBank shock compared with baseline?`
- `Why is Insurance_General_Account impacted even though it does not directly hold the shocked bond?`
- `Which portfolios need immediate review, what path caused the risk, and what action owner is responsible?`

Expected outcomes:

- the answer references the locked scenario names
- the answer distinguishes direct and indirect impact where appropriate
- the answer stays aligned to the report rankings and action owners

### Foundry acceptance

Run these exact prompts through `Credit Shock Copilot`:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

Expected outcomes:

- the agent references the same scenario and portfolio names used in Fabric
- the CRO briefing mentions the concentration-driven action owner
- the follow-up answer uses path reasoning rather than generic financial commentary

### Stop criteria

Do not run the live demo if any of the following fail:

- locked scenario names differ across report, ontology, Data Agent, and Foundry
- path explanations depend on raw IDs or unstable graph output
- the homepage cannot show both impacted and safe-control states
- the Foundry briefing is generic or not grounded in the Fabric scenario

## 8. Detailed Delivery Sequence

### Phase 1 — Planning and design

Build:

- `docs/plan_ontology.md`
- `docs/ontology_design.md`
- `docs/architecture.md`
- `docs/visual_design.md`
- `docs/fabric_runbook.md`
- `docs/foundry_integration.md`

### Phase 2 — Data foundation

Build:

- Lakehouse DDL
- Warehouse DDL
- seed CSVs
- synthetic data generator notebook
- model validation notebook
- graph-ready parquet exports

### Phase 3 — Metric and path layer

Build:

- load scripts
- dashboard views
- blast-radius views
- path summary views
- breach summary views
- action recommendation views

### Phase 4 — Fabric semantic setup

Build:

- ontology item
- graph model
- bindings
- graph validation
- graph export validation

### Phase 5 — UI and agent layer

Build:

- Power BI report
- Data Agent setup
- Foundry agent hookup
- prompt packs
- operator click-path checklist
- acceptance test pack

### Phase 6 — Demo hardening

Build:

- screenshot backups
- demo script
- go-live checklist
- troubleshooting notes
- hero screenshot
- short walkthrough capture
- executive summary
- final acceptance-test signoff

## 9. Manual vs Automated Boundaries

### Automated

- seed generation
- CSV creation
- DDL generation
- SQL view generation
- validation notebooks
- report specification documents
- prompt packs

### Manual in Fabric UI

- ontology item creation
- graph model creation
- entity and relationship binding
- report assembly
- Data Agent source attachment
- Data Agent publish step
- Foundry agent hookup
- final screenshot capture

### Verify only

- tenant settings
- capacity status
- preview feature availability
- visual policy availability
- Foundry endpoint connectivity

## 10. Risks And Mitigations

### Risk 1 — Graph preview instability

Mitigation:

- keep the graph model small and curated
- highlight only 8 to 15 nodes in the main story
- prepare screenshot fallback

### Risk 2 — Network visual is blocked or weak

Mitigation:

- make Power BI command center independent of the graph visual
- use a path table and narrative pane as fallback

### Risk 3 — Agent answers drift toward generic text

Mitigation:

- use a strong warehouse example-query pack
- keep prompt classes tight
- test and prune weak prompts
- constrain the demo to English and short ranked prompts

### Risk 4 — Too much financial complexity

Mitigation:

- prefer clear formulas over realism-maximal formulas
- keep one primary issuer shock
- defer xVA-like complexity

### Risk 5 — Demo drift between report, graph, and agent

Mitigation:

- freeze a single `demo_run_id` for each rehearsal and live demo
- stamp every seeded dataset with `data_version_id`
- verify report, path views, prompt pack, and screenshots against the same frozen build

### Risk 6 — Ontology becomes too broad

Mitigation:

- enforce the thin FIBO-aligned slice
- do not add extra entity types without a demo reason

### Risk 7 — Demo looks theatrical instead of representative

Mitigation:

- include safe controls and peer comparisons in the synthetic book
- show unaffected portfolios on the homepage
- require explanations for both impact and non-impact

### Risk 8 — Ontology value is not obvious to the audience

Mitigation:

- include an explicit `why ontology` proof sequence in the live script
- require at least one ontology-first question that table analytics cannot explain cleanly
- show combined metric plus path plus action reasoning in one flow

### Risk 10 — Demo is correct but not memorable

Mitigation:

- lock one hero reveal on the homepage
- promote `Insurance_General_Account` into the featured surprise-impact moment
- require one enterprise headline metric in the incident banner
- use a Foundry briefing template that mirrors the control-room story

### Risk 9 — Foundry feels bolted on instead of integral

Mitigation:

- use one named Foundry agent with role-based briefings
- make Foundry a visible stage moment, not a backstage integration check
- keep the Foundry scene short, concrete, and tied to the same scenario IDs and portfolio names

## 11. Acceptance Criteria

The implementation is done when all of the following are true:

- the `NordBank AB` shock story works end to end
- the `baseline`, `shocked`, and `mitigated` states are all visible and comparable
- the top impacted portfolios and limit breaches are visible on the homepage
- unaffected control portfolios and peer issuers are also visible and explainable
- at least one direct and one indirect path are explainable live
- the `why ontology` proof sequence is clear and easy to narrate
- the homepage reveal creates a visible wow moment
- the `Insurance_General_Account` path is memorable and easy to explain
- the numeric decomposition is coherent and transparent
- the ontology shows scenario-aware impact through `ShockScenario` and `ShockImpact`
- the Fabric Data Agent answers the main prompt pack correctly
- the Foundry agent can use the Fabric-backed knowledge source
- the Foundry agent is visible as a meaningful briefing surface in the demo
- the full demo can be run reliably with backups
- all live-demo assets are frozen under one `demo_run_id`
- the locked acceptance test pack passes in Fabric and Foundry

## 12. Immediate Next Actions

Build next in this order:

1. `data/seed/*.csv`
2. `notebooks/01_generate_synthetic_data.ipynb`
3. `sql/load_seed_data.sql`
4. graph-ready parquet exports
5. `sql/views_blast_radius.sql`
6. `sql/views_dashboard.sql`
7. `docs/visual_design.md`
8. `docs/fabric_runbook.md`
9. acceptance test checklist
10. `docs/foundry_integration.md`

## 13. Decision Summary

The implementation should optimize for one thing:

`A single issuer shock that becomes an executive-grade control-room story with explainable graph paths and agent-ready answers.`

That is the highest-signal version of the demo that current Fabric and Foundry capabilities can support cleanly.
