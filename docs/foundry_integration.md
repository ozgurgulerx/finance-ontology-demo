# Foundry Integration

## Goal

Make the Fabric ontology visible through a concise, role-based Foundry agent scene.

## Named Agent

- Agent name: `Credit Shock Copilot`

## Knowledge Source Strategy

Use one published Fabric Data Agent endpoint as the knowledge tool for the Foundry agent.

Rules:

- keep one Foundry agent only for the stage demo
- keep prompts in English
- keep outputs concise and role-oriented
- do not depend on multi-agent orchestration

## Live Connection

- Project connection name: `fabric_dataagent_5bb8a1`
- Project connection type: `fabric_dataagent_preview`
- Live Fabric workspace: `fc271363-e244-42cf-a569-4517ddf4772e`
- Live published Data Agent artifact: `2b72d096-2dda-4686-aa79-f71aeacb5c16`

The connection keeps those IDs as hidden custom keys:

- `workspace-id`
- `artifact-id`

If Foundry still points to an older workspace or artifact, tool calls fail even when Fabric itself is healthy.

## Stage Scene

Visible sequence:

1. open `Credit Shock Copilot`
2. ask for a role briefing
3. show that the response uses the locked Fabric scenario names
4. ask the `Insurance_General_Account` follow-up
5. close on the action owner and why ontology mattered

## Required starter prompts

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Give me the treasury briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Give me the PM briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`

Required follow-up:

- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

## Required answer template

Every role briefing should follow this structure:

1. `What changed`
2. `Why it propagated`
3. `Owner action now`

## Required answer qualities

- references `NordBank AB 2029 Senior FRN`
- references at least one locked portfolio name
- distinguishes direct from indirect impact where relevant
- cites a threshold, limit, or review trigger
- stays short enough to read live

## Grounding Rules

- the Foundry answer must mirror the Fabric report rankings
- the Foundry answer must mirror the Fabric path explanation for `Insurance_General_Account`
- the Foundry answer must stay on the locked `demo_run_id`

## Validation Checklist

Before the live demo:

- confirm the operator is signed into the same tenant used for Fabric
- confirm the Fabric Data Agent endpoint is published
- confirm the Foundry agent can call the Fabric endpoint
- run the locked CRO prompt
- prefer the explicit scenario form, not `this shock`, to keep Foundry grounded on the seeded demo state
- run the `Insurance_General_Account` follow-up
- verify the answers remain grounded in the Fabric scenario
- verify the returned Fabric citation URL contains `/groups/fc271363-e244-42cf-a569-4517ddf4772e/aiskills/2b72d096-2dda-4686-aa79-f71aeacb5c16/`

## Repro Command

Run:

```bash
export FOUNDRY_PROJECT_ENDPOINT="https://<your-resource>.services.ai.azure.com/api/projects/<your-project>"
export FABRIC_PROJECT_CONNECTION_ID="/subscriptions/<sub>/resourceGroups/<rg>/providers/Microsoft.CognitiveServices/accounts/<account>/projects/<project>/connections/fabric_dataagent_5bb8a1"
python3 scripts/validate_foundry_fabric_tool.py
```

Expected:

- response status `completed`
- Fabric tool call status `completed`
- a Fabric `data_agent_url` pointing at the published `bank_ontology_agent`
- total runtime roughly `40-60` seconds per prompt

## Failure Handling

If the Foundry response is generic:

- restart the chat
- rerun only the locked prompts
- fall back to the Fabric Data Agent live view if needed

If Foundry returns `Could not find data source with workspace ID ... and artifact ID ...`:

- inspect the project connection secrets
- confirm the hidden `workspace-id` and `artifact-id` point to the live published Data Agent
- recreate or patch the connection before the next rehearsal

If latency is too high for stage use:

- show the prevalidated Foundry screenshot
- keep the report and Fabric Data Agent as the live surfaces
