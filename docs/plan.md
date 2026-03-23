# plan.md — Fabric Blast Radius Demo (Thin FIBO-Aligned)

## 1) Objective

Build a **high-signal, visually impressive Microsoft Fabric demo** that shows the **blast radius of an asset value shock** across a financial ecosystem.

The demo should also be consumable by a **Microsoft Foundry agent** through a published Fabric Data Agent endpoint so the ontology can be used by agents, not only by humans in Fabric UI.

The demo must answer questions like:
- What happens if the value of asset `X` drops by `Y%`?
- Which portfolios are impacted directly?
- Which portfolios are impacted indirectly through issuer hierarchy, benchmarks, hedges, collateral, or counterparty chains?
- Which desks or mandates breach limits after the shock?
- What is the exact propagation path from the shocked asset to each impacted portfolio or entity?
- What should risk, treasury, or PM teams pay attention to immediately?

This must feel like **ontology-grounded financial reasoning over Fabric**, not generic BI over a few tables.

---

## 2) Core Demo Thesis

The best version of this demo is a **Shock Propagation Control Room**.

A single shock event starts at one asset or issuer and propagates through:
- issuer hierarchy
- instrument holdings
- benchmark dependencies
- hedge relationships
- collateral dependencies
- counterparty links
- portfolio aggregation
- exposure / stress / liquidity / concentration metrics

The audience should see:
1. **what changed**
2. **what it touched**
3. **how it propagated**
4. **what it means in money terms**
5. **why ontology + graph is required**

---

## 3) Platform Constraints and Modeling Principles

### Mandatory constraints
- Do **not** try to import raw FIBO OWL/RDF directly into Fabric Graph.
- Treat FIBO as the **design source**, not the runtime import format.
- Model the runtime graph as a **thin FIBO-aligned ontology** over curated OneLake data.
- Use Fabric ontology + Fabric Graph for traversal / reasoning paths, but keep the blast-radius logic explicitly tied to a named shock scenario and valuation timestamp.
- Use Warehouse or Lakehouse SQL for numeric aggregation, stress calculations, and example queries.
- Treat Ontology, Graph, Data Agent, and Foundry integration as **preview-dependent** features with explicit prerequisite and validation steps.
- Validate tenant settings before build starts, including the preview switches needed for Ontology, Graph, and Data Agent. If Foundry consumption is in scope, validate the required AI / cross-geo tenant settings for that path as well.
- Keep graph-bound numeric properties graph-safe. If a property must be surfaced in Graph / ontology preview, prefer `DOUBLE` or a scaled integer / text shadow field over `DECIMAL`.
- Assume ontology construction is partly **manual in Fabric UI** because ontology is preview and not every step is public-API-driven.

### Design principle
Build a **thin runtime model** aligned to the parts of FIBO actually needed for the shock scenario.
Do **not** mirror the entire FIBO standard.
Do **not** allow orphan semantic roles. If `Issuer` is modeled separately from `LegalEntity`, connect every issuer back to exactly one legal entity.

### FIBO-aligned domain slice
Use these domains as design references:
- **FND** — foundational concepts, organizations, contracts
- **BE** — business entities, parent/subsidiary structure
- **FBC** — common financial business concepts
- **SEC** — securities and issuance
- **IND** — benchmarks and reference rates
- **DER** — only for hedge / derivatives propagation
- **CAE** — only for event-driven shock propagation
- **MD** — only for market-value / spread / sensitivity semantics

---

## 4) Recommended Demo Story

### Demo title
**Asset Shock Blast Radius — From One Price Move to Enterprise Impact**

### Recommended scenario
Use a memorable Nordic / European synthetic scenario.

#### Core story
- Parent holding company: `Contoso Financial Holdings AB`
- Group entities:
  - `NordBank AB`
  - `NordTreasury AB`
  - `Contoso Asset Management AB`
  - `Nord Covered Funding AB`
- Shocked entity / issuer: `NordBank AB`
- Shocked asset:
  - `NordBank AB 2029 Senior FRN`
- Reference benchmark:
  - `STIBOR 3M`
- Linked instruments:
  - covered bond
  - subordinated note
  - CDS or swap hedge instrument
- Portfolios:
  - `Treasury_Liquidity`
  - `Nordic_Income_Alpha`
  - `Client_Mandate_SE_01`
  - `Insurance_General_Account`
- Triggering event:
  - sudden widening in issuer spread and market value drop
  - optional rating downgrade event
- Propagation paths:
  - direct holding exposure
  - benchmark-linked repricing sensitivity
  - hedge effectiveness change
  - collateral impairment / wrong-way risk
  - parent / subsidiary concentration view
  - VaR / concentration / liquidity threshold breach

### Why this story works
It shows:
- direct impact
- indirect impact
- graph reasoning
- business semantics
- operational next steps

This is much stronger than a plain “issuer downgrade” dashboard because it turns the ontology into a **causal navigation layer**.

---

## 5) Visual Design Goal

The demo must be **very visual** and feel like a control room, not a notebook walkthrough.

### Required visual moments
1. **Shock banner / hero card**
   - “NordBank AB 2029 Senior FRN down 18.4% intraday”
   - red shock badge
   - issuer rating / spread / liquidity state

2. **Propagation graph**
   - network graph showing node expansion from shocked instrument outward
   - color code by entity type
   - edge style by relationship type
   - node halo or heat by impact severity

3. **Blast radius summary tiles**
   - affected portfolios
   - impacted market value
   - stressed exposure delta
   - top breached limits
   - direct vs indirect affected positions

4. **Path explanation panel**
   - selected impacted portfolio
   - plain-English explanation of the path
   - example:
     `NordBank AB 2029 Senior FRN -> held by Position P1042 -> in Nordic_Income_Alpha -> partially hedged by IRS_Hedge_07 -> collateral linked to Nord Covered Funding AB -> exposure concentration breach at desk Nordic Credit`

5. **Waterfall / Sankey / bridge chart**
   - shock amount -> direct mark-to-market loss -> hedge offset -> collateral adjustment -> stressed net exposure

6. **Top impacted portfolios heatmap**
   - rows = portfolios
   - columns = gross exposure, net exposure, stress loss, liquidity score, breach count

7. **Timeline / event strip**
   - pre-shock
   - shock
   - event annotation
   - post-shock state

8. **Natural-language side panel**
   - Fabric Data Agent answers questions using ontology + warehouse

### Preferred implementation
- Power BI report inside Fabric for control-room visuals
- Fabric ontology preview for graph walkthrough
- Fabric Data Agent for question answering
- optional notebook only for backstage validation, not main-stage demo

---

## 6) What Data Is Required

The demo needs enough data to support both **reasoning** and **money math**.

### A. Core reference/master data
Required:
- legal entities
- parent / subsidiary hierarchy
- issuers
- counterparties
- instruments
- portfolios
- positions
- desks / mandates / client accounts (optional but recommended)
- benchmarks / reference rates
- hedges
- collateral assets
- corporate / rating / shock events

### B. Market and risk data
Required:
- current market value
- prior market value
- spread / yield / price changes
- duration / DV01 / CS01 where applicable
- benchmark sensitivity weights
- hedge ratio / hedge effectiveness
- collateral value and haircut
- liquidity score
- concentration limits
- VaR or simplified stress metric

### C. Relationship/bridge data
Required:
- entity control relationships
- issuer -> instrument
- portfolio -> position
- position -> instrument
- instrument -> benchmark
- position -> hedge
- position -> collateral
- event -> target
- counterparty links where relevant
- optional guarantee / backing chain

### D. Time-aware data
Required for exact propagation claims:
- exposure snapshots by date
- market price snapshots by date
- event timestamps
- shock scenario IDs
- post-shock recalculated stress state

---

## 7) Public vs Synthetic Data Strategy

### Use public data only where it helps credibility
Possible public ingredients:
- benchmark names and rate families (for example STIBOR / EURIBOR)
- realistic bond naming patterns
- generic rating ladder semantics
- public market conventions for FRNs, covered bonds, subordinated debt

### Everything else can be synthetic
Generate synthetic but realistic data for:
- entity hierarchy
- positions
- portfolio holdings
- hedge chains
- collateral chains
- exposure snapshots
- breaches
- P&L/stress effects

### Synthetic data requirements
Synthetic data must:
- look institution-grade, not toy-grade
- include enough rows for a real graph feel
- remain small enough to explain live
- include at least one non-obvious second-order path
- include at least one case where direct exposure is low but indirect impact is meaningful
- include at least one portfolio whose gross loss is softened by a hedge
- include at least one portfolio whose risk worsens because of collateral or benchmark linkage

---

## 8) Best Data Model for the Demo

Build both a **graph-friendly semantic model** and a **warehouse-friendly numeric model**.

### Core tables
#### Dimensions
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

#### Facts / bridges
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
- `fact_market_snapshot`
- `fact_exposure_snapshot`
- `fact_shock_scenario`
- `fact_shock_impact`
- `fact_limit_breach`

### Recommended semantic grain
- one row per legal entity
- one row per instrument
- one row per portfolio
- one row per position per valuation date
- one row per shock scenario per instrument / issuer / benchmark / date
- one row per impacted object per shock scenario / valuation date in `fact_shock_impact`

### Modeling rule
Treat `Issuer` as a role anchored to a legal entity, not as a free-floating master record. If the demo keeps both `Issuer` and `LegalEntity`, the `bridge_issuer_entity` table is mandatory because issuer-group traversal, collateral deterioration, and concentration logic all depend on that connection.

---

## 9) Thin Fabric Ontology Design

### Entity types
Create these entity types:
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

### Relationship types
Create these relationship types:
- `CONTROLS` (`LegalEntity -> LegalEntity`)
- `ISSUES` (`Issuer -> Instrument`)
- `ISSUER_ROLE_OF` (`Issuer -> LegalEntity`)
- `HOLDS` (`Portfolio -> Position`)
- `POSITION_INSTRUMENT` (`Position -> Instrument`)
- `REFERENCES_BENCHMARK` (`Instrument -> Benchmark`)
- `HEDGED_BY` (`Position -> Hedge`)
- `SECURED_BY` (`Position -> Collateral`)
- `COLLATERAL_INSTRUMENT` (`Collateral -> Instrument`)
- `AFFECTED_BY_EVENT` (`LegalEntity|Instrument -> CorporateEvent`)
- `TARGETED_BY_SHOCK` (`Instrument|Issuer|Benchmark -> ShockScenario`)
- `IMPACTS` (`ShockScenario -> ShockImpact`)
- `IMPACTS_OBJECT` (`ShockImpact -> LegalEntity|Instrument|Position|Portfolio|Limit`)
- `BREACHES` (`Portfolio -> Limit`)
- `COUNTERPARTY_TO` (`LegalEntity -> LegalEntity`)
- `BACKED_BY` or `GUARANTEED_BY` only if it improves the scenario materially

### Ontology responsibilities
Ontology should handle:
- semantic traversal
- path explanation for a selected shock scenario and timestamp
- multi-hop relationship reasoning
- entity-centric natural language grounding
- graph-safe impact context for selected nodes and edges

### Keep out of ontology where possible
Do **not** rely on ontology for fixed-precision monetary calculations.
Keep those in Warehouse/Lakehouse SQL and expose them to the Data Agent through a structured source.
If a metric is useful in Graph for highlighting or filtering, publish a graph-safe derivative field instead of the canonical monetary calculation field.

---

## 10) Fabric Architecture

### Prerequisites
- Fabric workspace on an enabled capacity
- preview switches validated for Ontology, Graph, and Data Agent
- any required Copilot / Azure OpenAI / AI cross-geo tenant settings validated before live setup
- allow time for tenant-setting propagation before operator validation

### Layering
#### OneLake / Lakehouse
- raw seed CSVs
- curated delta/parquet tables
- optional notebook-based generation

#### Warehouse
- SQL tables / views for:
  - exposure aggregation
  - stress recomputation
  - direct vs indirect impact rollups
  - breach summary views
  - top impacted portfolios
  - path-friendly summary tables

#### Ontology
- manually built from OneLake tables or bootstrapped from a semantic model if that accelerates setup
- keys, display properties, and relationship bindings defined in Fabric UI
- scenario-aware bindings for `ShockScenario` and `ShockImpact`

#### Graph Preview
- used to visually show entity instances and propagation paths
- used with graph-safe numeric attributes only

#### Data Agent
- source 1: ontology
- source 2: warehouse
- warehouse few-shots required for joins, aggregations, and stress logic
- ontology few-shots optional and should be validated empirically rather than assumed unavailable
- add agent instruction `Support group by in GQL` if ontology-source aggregation is used

#### Power BI / Fabric report
- executive visual layer for main-stage demo

#### Microsoft Foundry
- consume the published Fabric Data Agent endpoint from a Foundry agent
- use identity-aware access where possible so answers respect Fabric permissions
- validate the end-to-end path from Foundry prompt to Fabric-grounded answer before demo day

---

## 11) Specific Demo Questions to Support

The demo must support these categories of questions.

### Direct impact
- Show all direct holdings of the shocked asset.
- Which portfolios lost the most market value from this asset move?
- What is the total direct exposure by desk?

### Indirect impact
- Which portfolios are indirectly exposed through issuer hierarchy?
- Which positions are affected via benchmark linkage?
- Which exposures changed because hedge effectiveness deteriorated?
- Which positions are exposed through collateral linked to the same issuer group?

### Event-driven reasoning
- What changed after the rating event?
- Show the downstream impact of the downgrade on all linked portfolios.
- Explain how the event propagated from issuer to portfolio.

### Action-oriented questions
- Which limits were breached after the shock?
- Which portfolios need immediate review today?
- Which impacted portfolios are only partially protected by hedges?

### Explainability questions
- Explain the path from `NordBank AB` to `Client_Mandate_SE_01`.
- Why is `Insurance_General_Account` impacted if it does not directly hold the shocked bond?

---

## 12) Best Synthetic Scenario Design

Use one primary shock and a few controlled propagation channels.

### Primary shock
- shocked instrument drops by 18–22%
- issuer spread widens sharply
- optional rating downgrade from `A-` to `BBB+`

### Propagation channels
#### Channel 1 — direct holding
Portfolio directly holds the FRN.

#### Channel 2 — issuer family concentration
A portfolio has exposure to a covered bond issued by a subsidiary funding vehicle ultimately controlled by the same parent.

#### Channel 3 — benchmark linkage
One or more positions reference `STIBOR_3M`; spread/benchmark sensitivity alters valuation.

#### Channel 4 — hedge chain
A hedge partially offsets direct price shock, but effectiveness declines under stressed conditions.

#### Channel 5 — collateral / wrong-way risk
Collateral value deteriorates because the collateral issuer belongs to the same stressed group.

#### Channel 6 — policy breach
A portfolio crosses a concentration or stress-loss threshold.

### Why this is ideal
This creates a graph that is understandable live but still rich enough that plain SQL feels brittle and ontology-driven reasoning feels necessary.
It also creates a clear separation between structural contagion paths in the ontology and scenario-scoped money math in Warehouse.

---

## 13) Minimum Seed Data Size

Seed enough data to feel real.

### Recommended minimums
- legal entities: 12–20
- issuers: 6–10
- instruments: 20–35
- benchmarks: 3–5
- portfolios: 6–10
- positions: 80–150
- hedges: 10–20
- collateral records: 20–40
- corporate events: 5–10
- shock scenarios: 3–6
- exposure snapshots: 200–400 rows
- limit breaches: 10–20 rows

### Live demo subset
In the front-end, highlight only the most interesting 8–15 nodes and top 3–5 impacted portfolios.

---

## 14) Deliverables Codex Must Generate

Create this repo structure:

```text
fabric_blast_radius_demo/
  README.md
  GO_LIVE_CHECKLIST.md
  docs/
    architecture.md
    ontology_design.md
    fabric_runbook.md
    foundry_integration.md
    visual_design.md
    demo_script.md
    troubleshooting.md
  data/
    seed/
      legal_entities.csv
      entity_control.csv
      issuers.csv
      counterparties.csv
      instruments.csv
      benchmarks.csv
      portfolios.csv
      positions.csv
      hedges.csv
      collateral.csv
      position_benchmarks.csv
      position_hedges.csv
      position_collateral.csv
      corporate_events.csv
      event_targets.csv
      market_snapshots.csv
      shock_scenarios.csv
      exposure_snapshot.csv
      limits.csv
      limit_breaches.csv
  sql/
    create_lakehouse_tables.sql
    create_warehouse_tables.sql
    load_seed_data.sql
    views_blast_radius.sql
    views_dashboard.sql
    blast_radius_queries.sql
  notebooks/
    01_generate_synthetic_data.ipynb
    02_load_seed_data.ipynb
    03_validate_model.ipynb
    04_build_exposure_views.ipynb
  reports/
    report_mock_layout.md
    visual_spec.md
  prompts/
    operator_checklist.txt
    demo_questions.txt
    foundry_agent_prompts.txt
    codex_build_notes.txt
  screenshots/
    .gitkeep
```

---

## 15) What Codex Must Build First

### Phase 1 — Planning artifacts
Generate:
- `README.md`
- `docs/architecture.md`
- `docs/ontology_design.md`
- `docs/visual_design.md`
- `docs/fabric_runbook.md`

### Phase 2 — Data generation
Generate:
- exact schemas
- synthetic data generator notebook / script
- seed CSVs
- exposure / shock / breach logic

### Phase 3 — SQL and semantic layer
Generate:
- lakehouse DDL
- warehouse DDL
- load scripts
- views for direct / indirect impact
- top impacted portfolio view
- path-friendly explanation views

### Phase 4 — Fabric operator runbook
Generate exact human instructions for:
- preview prerequisite validation
- workspace validation
- capacity check
- ontology creation
- entity type creation
- relationship binding
- preview validation
- data agent creation
- data agent publish / endpoint validation
- Foundry connectivity validation
- warehouse example queries
- screenshot capture plan

### Phase 5 — Demo layer
Generate:
- report layout spec
- 5-minute demo script
- demo Q&A prompt pack
- go-live checklist

### Phase 6 — Foundry integration
Generate:
- `docs/foundry_integration.md`
- published Fabric Data Agent consumption steps
- Foundry agent instructions and routing notes
- end-to-end validation prompts for the Foundry path

---

## 16) Numeric Logic to Include

Codex must implement simplified but believable stress logic.

### Required calculations
- direct MTM loss from shocked asset price change
- issuer-level gross and net exposure
- hedge-adjusted net exposure
- collateral-adjusted stressed exposure
- benchmark sensitivity effect
- concentration ratio by issuer group
- breach flags

### Simple formulas are acceptable
Use transparent formulas, for example:
- `direct_loss = quantity * (post_shock_price - pre_shock_price)`
- `hedge_offset = direct_loss * hedge_ratio * hedge_effectiveness_pct`
- `collateral_adjusted_exposure = max(net_exposure - effective_collateral_value, 0)`
- `stressed_exposure = direct_loss + benchmark_loss_component + collateral_impairment_component - hedge_offset`

### Important
Favor **explainability** over financial-engineering perfection.
This is a demo, not a production risk engine.

---

## 17) Visual Output Spec for Codex

Codex should create a report spec that includes:

### Page 1 — Shock command center
- KPI cards
- top impacted portfolios
- event banner
- direct vs indirect impact split

### Page 2 — Propagation graph
- network graph or custom visual spec
- node drill-through behavior
- selected path explanation pane

### Page 3 — Exposure decomposition
- waterfall / Sankey / stacked bar
- direct loss, hedge offset, collateral effect, benchmark effect

### Page 4 — Action board
- breached limits
- review queue
- top vulnerable portfolios
- “what needs attention today” view

### Page 5 — Ask the agent
- example natural-language prompts
- expected answer behavior

---

## 18) Fabric Data Agent Guidance

### Source strategy
Use exactly two main sources:
1. **Ontology source** for semantic traversal
2. **Warehouse source** for SQL generation and numeric accuracy

### Example query strategy
- Add example queries to Warehouse as a requirement.
- Treat ontology example queries as optional and validate whether they improve the live demo.
- Use warehouse examples to teach the agent joins, aggregations, and stress logic.
- Add the agent instruction `Support group by in GQL` if ontology aggregation behavior needs help in preview.

### Agent question packs
Codex must generate:
- 12 warehouse example queries
- 3-5 optional ontology example queries for validation
- 15 live demo natural-language prompts
- expected answer pattern for each prompt
- whether each prompt should rely on ontology, warehouse, or both
- whether each prompt should also be tested through the Foundry path

---

## 19) Manual vs Automated Boundaries

Every step must be marked as one of:
- `AUTOMATED`
- `MANUAL_IN_FABRIC_UI`
- `VERIFY_ONLY`

### Must remain manual in plan unless API is proven
- tenant setting enablement / preview availability checks
- ontology item creation
- entity type creation
- relationship binding in Fabric UI
- data agent source attachment
- data agent publish / endpoint capture
- Foundry agent hookup
- ontology preview validation
- screenshot capture

### Can be automated
- workspace / capacity inspection
- synthetic data generation
- CSV creation
- SQL DDL/DML
- views
- notebook validation
- report layout spec generation
- question packs
- documentation

---

## 20) What Success Looks Like

The final demo should let a presenter do this sequence:
1. announce a shock on one instrument or issuer
2. show the propagation graph expanding outward
3. show the monetary blast radius in tiles and charts
4. ask the data agent which portfolios are impacted and why
5. click one portfolio and explain the exact relationship path
6. show which limits breached and which teams need action
7. conclude that ontology-grounded Fabric reasoning beats table-only analytics

---

## 21) Key Non-Negotiables for Codex

- Be concrete.
- Produce runnable files, not vague prose.
- Use deterministic names with underscores.
- Prefer curated OneLake tables over abstract theory.
- Keep ontology thin.
- Keep money math in SQL.
- Keep scenario/time context explicit in both graph and SQL artifacts.
- Keep visuals executive-grade.
- Include validation after each build step.
- Include Foundry validation, not only Fabric UI validation.
- Include screenshot instructions for the human operator.

---

## 22) Immediate Next Step for Codex

After creating this file, Codex should generate next:
1. `docs/ontology_design.md`
2. `sql/create_lakehouse_tables.sql`
3. `sql/create_warehouse_tables.sql`
4. `data/seed/*.csv`
5. `notebooks/01_generate_synthetic_data.ipynb`
6. `docs/foundry_integration.md`

Start with the schema and seed data first, because the ontology, Data Agent, and Foundry path are useless without stable source tables and scenario-aware identifiers.
