# Semantic Smoke Tests

## Goal

Validate that the live Fabric deployment still supports the demo story across ontology, Warehouse, Data Agent, and Foundry-facing assets.

## One-command validation

Run:

```bash
python3 scripts/validate_fabric_semantics.py
```

Allow up to 60 seconds for the command to finish because ontology and Data Agent definition readbacks can be slow.

Expected checks:

- ontology definition exists and includes the core entity types
- ontology definition exists and includes the core relationship types
- Data Agent draft and published configs both point to the fresh ontology shell
- warehouse few-shots exist
- hero metric is still `SEK 15.9M`
- featured path still ends on `Insurance_General_Account`
- safe controls still include `Agency_Liquidity_Buffer` and `Sovereign_Short_Duration`
- timeline still returns exactly 2 events
- Foundry tool can answer both locked prompts through the live Fabric connection

## Exact live IDs

- workspace: `fc271363-e244-42cf-a569-4517ddf4772e`
- ontology: `eba9bfa3-eead-486d-9b15-b13ec07d982a`
- data agent: `2b72d096-2dda-4686-aa79-f71aeacb5c16`
- warehouse database: `bank_ontology_warehouse`

## Warehouse spot checks

Hero metric:

```sql
SELECT hero_metric_text, hero_metric_amount
FROM dbo.demo_metadata_view;
```

Featured path:

```sql
SELECT step_order, display_label, business_meaning
FROM dbo.featured_path_storyboard_view
ORDER BY step_order;
```

Top impacted portfolios:

```sql
SELECT TOP 4 portfolio_name, impact_amount, impact_channel
FROM dbo.top_impacted_portfolios_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY path_rank;
```

Safe controls:

```sql
SELECT portfolio_name, impact_amount, explanation_text
FROM dbo.safe_control_explanation_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY impact_amount ASC;
```

## Data Agent checks

Confirm the Data Agent answer stays grounded on:

- `What changed`
- `Why it propagated`
- `Owner action now`

Required prompts:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

Expected answer anchors:

- mentions `NordBank AB 2029 Senior FRN`
- mentions `Insurance_General_Account`
- cites the indirect collateral path logic
- assigns action ownership to `CRO`, `Treasury`, or `PM`

## Foundry smoke check

Run:

```bash
export FOUNDRY_PROJECT_ENDPOINT="https://<your-resource>.services.ai.azure.com/api/projects/<your-project>"
export FABRIC_PROJECT_CONNECTION_ID="/subscriptions/<sub>/resourceGroups/<rg>/providers/Microsoft.CognitiveServices/accounts/<account>/projects/<project>/connections/fabric_dataagent_5bb8a1"
python3 scripts/validate_foundry_fabric_tool.py
```

Allow up to 2 minutes. The live tool path has been completing in roughly 40-50 seconds.

If Foundry is connected, confirm:

- the answer order mirrors the Data Agent format
- the portfolio rankings match the report
- the explanation still highlights the indirect collateral path
- the returned `data_agent_url` contains:
  - workspace `fc271363-e244-42cf-a569-4517ddf4772e`
  - published data agent `2b72d096-2dda-4686-aa79-f71aeacb5c16`
- the Foundry connection in use is `fabric_dataagent_5bb8a1`

Expected prompts:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

## Failure rules

- if the hero metric text changes, stop and reseed or reload before demo day
- if `Insurance_General_Account` is missing from the featured path, do not use the ontology story live
- if timeline returns duplicate rows, refresh the dashboard view definitions
- if Data Agent no longer points to the fresh ontology shell, republish before rehearsal
- if Foundry returns `Could not find data source with workspace ID ... and artifact ID ...`, the Fabric project connection is stale and must be recreated or patched with the live `workspace-id` and published Data Agent `artifact-id`
