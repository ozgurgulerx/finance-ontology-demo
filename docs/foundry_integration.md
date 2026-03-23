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

## Stage Scene

Visible sequence:

1. open `Credit Shock Copilot`
2. ask for a role briefing
3. show that the response uses the locked Fabric scenario names
4. ask the `Insurance_General_Account` follow-up
5. close on the action owner and why ontology mattered

## Required starter prompts

- `Give me the CRO briefing for this shock`
- `Give me the treasury briefing for this shock`
- `Give me the PM briefing for this shock`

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
- run the `Insurance_General_Account` follow-up
- verify the answers remain grounded in the Fabric scenario

## Failure Handling

If the Foundry response is generic:

- restart the chat
- rerun only the locked prompts
- fall back to the Fabric Data Agent live view if needed

If latency is too high for stage use:

- show the prevalidated Foundry screenshot
- keep the report and Fabric Data Agent as the live surfaces
