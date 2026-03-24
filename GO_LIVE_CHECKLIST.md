# Go Live Checklist

## Data

- regenerate seeds from [generate_seed_data.py](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/generate_seed_data.py) if the scenario changed
- confirm `demo_run_id = demo_run_20260323_0900`
- confirm `data_version_id = data_v1_20260323`
- upload all files from [data/seed](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/data/seed) to the Lakehouse `Files/seed` folder
- upload all files from [graph_exports](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/graph_exports) to the graph source folder

## Warehouse

- run [create_warehouse_tables.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/create_warehouse_tables.sql)
- run [load_seed_data.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/load_seed_data.sql)
- run [views_dashboard.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_dashboard.sql)
- run [views_blast_radius.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/views_blast_radius.sql)
- verify [blast_radius_queries.sql](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/sql/blast_radius_queries.sql) against the loaded Warehouse

## Ontology and Graph

- confirm the ontology item exists and opens
- confirm the graph model exists and opens
- bind `COLLATERAL_INSTRUMENT` and `TARGETED_BY_SHOCK`
- validate the three locked paths
- keep graph screenshots as fallback

## Presentation Surface

- launch the standalone UI with [run_demo_ui.sh](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/run_demo_ui.sh)
- homepage shows `Baseline`, `Shocked`, `Mitigated`
- hero metric matches `SEK 15.9M`
- `Insurance_General_Account` is visible as the featured indirect case
- safe controls appear on the homepage
- action board shows owner, urgency, due time, threshold, and consequence of inaction
- `Path Explorer` is usable as the audience-facing graph surface

## Agent

- run the Fabric Data Agent prompt pack
- run the Foundry role briefings
- verify the Foundry answer follows `What changed | Why it propagated | Owner action now`
- prefer the explicit NordBank prompt wording, not `this shock`
- keep a Foundry screenshot ready in case live latency is poor

## Stage Readiness

- run [capture_demo_assets.sh](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/scripts/capture_demo_assets.sh)
- hero screen screenshot captured
- path explorer screenshot captured
- action board screenshot captured
- agent screenshot captured
- PDF fallback captured
- backup navigation order rehearsed
- live demo completes in under 7 minutes
