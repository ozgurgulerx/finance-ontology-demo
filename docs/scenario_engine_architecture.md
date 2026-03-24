# Scenario Engine Architecture

## Positioning

The demo is now framed as a **Financial Scenario Propagation Engine** rather than a single fixed blast-radius page.

Hero line:

`Run a market event. Trace the blast radius. Explain the hidden path. Trigger owner action.`

## Taxonomy

The engine separates four concept types:

- `primary` scenarios
- `overlay` event modifiers
- `lens` analysis views
- `state_variant` comparisons

Current primary scenarios:

- `nordbank_credit_shock`
- `stibor_repricing_shock`
- `collateral_impairment_wrong_way_risk`
- `hedge_deterioration`

Current secondary controls:

- `rating_watch_overlay`
- `issuer_group_concentration_lens`
- `baseline`
- `shocked`
- `mitigated`

## Runtime Shape

The runtime keeps one common investigation pipeline across scenarios:

1. event detection
2. Warehouse blast-radius ranking
3. direct versus indirect separation
4. ontology traversal
5. Data Agent explanation
6. Foundry owner brief

NordBank Credit Shock is the only fully live flagship path today.
STIBOR Repricing Shock runs through the same manifest-driven control room with a preview runtime profile.
Collateral and hedge profiles are visible in the catalog without overclaiming live completeness.

## Source Of Truth

Scenario manifests live in:

- [server/scenario-manifests.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/server/scenario-manifests.js)
- [ui/scenario-manifests.js](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/ui/scenario-manifests.js)

The server uses these manifests to:

- expose the catalog
- select supported commands
- build scenario-specific investigation steps
- select response sections
- keep NordBank as the hybrid/live flagship path

The UI uses them to:

- render the scenario catalog
- drive scenario selection
- switch control-room copy and prompts
- keep the same graph substrate while changing the active scenario story

## Served Surfaces

- `/ui/` serves the standalone scenario catalog and control room
- `/api/scenarios` serves engine/product taxonomy metadata
- `/api/investigation/*` serves the live runtime state and trace stream
- `/app` redirects to the separate Next frontend if needed
