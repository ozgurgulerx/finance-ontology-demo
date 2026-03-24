# Report Build Checklist

## Preconditions

- Warehouse views are refreshed from [views_dashboard.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_dashboard.sql) and [views_blast_radius.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_blast_radius.sql).
- Report binds to the locked runtime:
  - `demo_run_id = demo_run_20260323_0900`
  - `data_version_id = data_v1_20260323`
  - `valuation_date = 2026-03-23`
- Theme import uses [powerbi_theme.json](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/powerbi_theme.json).

## Build sequence

1. Create report pages in this order:
   - `Shock Command Center`
   - `Propagation Path Explorer`
   - `Exposure Decomposition`
   - `Action Board`
   - `Ask The Agent`
2. Apply the theme and page backgrounds before placing visuals.
3. Bind visuals using [page_binding_matrix.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/page_binding_matrix.md).
4. Create bookmarks from [bookmark_plan.md](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/bookmark_plan.md).
5. Disable interactions that can break the reveal or reorder the action lanes.

## Shock Command Center checks

- banner headline reads `NordBank AB 2029 Senior FRN down 19.3%`
- hero metric reads `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- direct impact tile reads about `SEK 15.47M`
- indirect impact tile reads about `SEK 3.18M`
- breach count reads `3`
- top impacted list order is:
  - `Nordic_Income_Alpha`
  - `Treasury_Liquidity`
  - `Insurance_General_Account`
  - `Client_Mandate_SE_01`
- safe controls show:
  - `Sovereign_Short_Duration`
  - `Agency_Liquidity_Buffer`

## Path Explorer checks

- featured network graph renders the shock node, NordBank issuer, NordBank FRN, Treasury_Liquidity, Collateral C221, and `Insurance_General_Account`
- `Insurance_General_Account` is visually highlighted as the indirect path destination
- the graph uses fixed positioning and does not visibly re-layout during interaction
- storyboard has exactly 5 steps
- final step is `Insurance_General_Account`
- the featured path label matches `Issuer group collateral path`
- ranked path table includes both direct and indirect portfolios

## Exposure Decomposition checks

- `Nordic_Income_Alpha` stressed exposure is about `SEK 8.35M`
- `Treasury_Liquidity` stressed exposure is about `SEK 4.36M`
- `Insurance_General_Account` stressed exposure is about `SEK 3.18M`
- the waterfall order is `gross -> benchmark -> hedge -> collateral -> stressed`

## Action Board checks

- `CRO` lane points to `Nordic_Income_Alpha`
- `Treasury` lane points to `Treasury_Liquidity`
- `PM` lane points to `Client_Mandate_SE_01`
- due times are visible:
  - `Before 09:30 committee`
  - `Within 30 minutes`
  - `Before 10:00 mandate review`

## Screenshot plan

- capture homepage in `State_Shocked`
- capture homepage in `State_Mitigated`
- capture the featured network graph with `Insurance_General_Account` highlighted
- capture the featured path storyboard with step 5 visible
- capture the Action Board with due time and consequence columns visible
- capture the Foundry briefing with the three-part response structure visible

## Fallback rules

- if timeline interactions feel noisy, use the static event strip only
- if Graph is unstable, keep Page 2 on the curated storyboard and path table
- if Foundry is slow, keep Page 5 visible and switch to the prepared screenshot
