# Network Visual Spec

## Goal

Show the blast radius as a curated, audience-facing graph inside the report UI without depending on Fabric Graph preview.

## Recommended implementation

- preferred: Deneb with [deneb_featured_graph_spec.json](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/deneb_featured_graph_spec.json)
- acceptable fallback: a certified network visual bound to the same curated dataset
- do not use a dynamic force layout on stage

## Data source

Bind the visual to:

- `dbo.featured_network_visual_view`

Required filter:

- `shock_scenario_id = 'SCN_SHOCKED'`

## Visual design rules

- fixed node positions only
- no physics-based re-layout during interaction
- highlight `Insurance_General_Account` and `NordBank Shock`
- show both direct and indirect channels on one canvas
- use curved or straight stable links, never animated links
- keep the graph to one locked subgraph, not the full graph export universe

## Required nodes

- `NordBank Shock`
- `NordBank AB`
- `NordBank AB 2029 Senior FRN`
- `STIBOR 3M`
- `IRS_Hedge_07`
- `Nordic_Income_Alpha`
- `Treasury_Liquidity`
- `Client_Mandate_SE_01`
- `Nord Covered Funding AB`
- `NCF Covered Bond 2030`
- `Collateral C221`
- `Insurance_General_Account`

## Required edge story

- shock to issuer
- shock to shocked bond
- shock to benchmark
- shock to hedge
- direct holding edges to `Nordic_Income_Alpha` and `Client_Mandate_SE_01`
- benchmark and hedge edges into `Treasury_Liquidity`
- issuer-group and collateral edges into `Insurance_General_Account`

## Color rules

- `shocked`: `#B42318`
- `direct`: `#C84C2A`
- `benchmark`: `#C2912A`
- `hedge`: `#1F7A8C`
- `indirect`: `#7A5CBE`
- `collateral`: `#8C4F66`

## Operator notes

- keep the graph on Page 2 beside or above the storyboard, not as the only artifact
- if custom visuals are disabled, stay on the storyboard and ranked path table
- do not allow user filtering that removes the `Insurance_General_Account` node from the graph
