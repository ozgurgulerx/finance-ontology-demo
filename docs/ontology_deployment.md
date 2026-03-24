# Ontology Deployment

This file captures the exact working method that was used to deploy and validate the live ontology, Data Agent, and Foundry connection for the bank ontology demo.

It is intended as a local operator runbook, not a generic product guide.

## Live IDs

- Workspace: `fc271363-e244-42cf-a569-4517ddf4772e`
- Runtime Lakehouse: `202cafd3-8f30-4cad-99c4-539d23385ba9`
- Warehouse: `c4d5518f-7a07-4849-8368-001f14a618e3`
- Ontology: `eba9bfa3-eead-486d-9b15-b13ec07d982a`
- Data Agent: `2b72d096-2dda-4686-aa79-f71aeacb5c16`
- GraphModel: `84932e20-4252-4de6-9348-44b4adfd7fde`
- Foundry project endpoint: `https://xxxxxxx.services.ai.azure.com/api/projects/admin-4912`
- Foundry Fabric connection: `fabric_dataagent_5bb8a1`

## What Succeeded

The stable deployment path was:

1. load the Warehouse and runtime Lakehouse
2. publish the reduced core ontology to a fresh ontology shell
3. publish the Data Agent with the fresh ontology shell as both draft and published ontology source
4. repair the Foundry Fabric connection so it points to the live published Data Agent
5. validate the end-to-end prompt path through Foundry

## 1. Validate the live Fabric semantic layer

Run:

```bash
python3 scripts/validate_fabric_semantics.py
```

Expected:

- ontology includes the core entities and relationships
- Data Agent draft and published configs both point to `eba9bfa3-eead-486d-9b15-b13ec07d982a`
- hero metric is `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- featured path ends at `Insurance_General_Account`

## 2. Verify the live Data Agent item

Run:

```bash
FABRIC_TOKEN=$(az account get-access-token --resource https://api.fabric.microsoft.com --query accessToken -o tsv)
curl -sS -H "Authorization: Bearer $FABRIC_TOKEN" \
  "https://api.fabric.microsoft.com/v1/workspaces/fc271363-e244-42cf-a569-4517ddf4772e/dataAgents/2b72d096-2dda-4686-aa79-f71aeacb5c16"
```

Expected:

- `type` is `DataAgent`
- `displayName` is `bank_ontology_agent`
- `workspaceId` is `fc271363-e244-42cf-a569-4517ddf4772e`

## 3. Inspect the Foundry Fabric connection

The Foundry tool uses hidden connection keys. The account-level and project-level connection should both point to the live Data Agent.

Run:

```bash
az rest --method post \
  --uri "https://management.azure.com/subscriptions/6a539906-6ce2-4e3b-84ee-89f701de18d8/resourceGroups/rg-admin-4912/providers/Microsoft.CognitiveServices/accounts/xxxxxxx/connections/fabric_dataagent_5bb8a1/listsecrets?api-version=2025-04-01-preview"
```

Run:

```bash
az rest --method post \
  --uri "https://management.azure.com/subscriptions/6a539906-6ce2-4e3b-84ee-89f701de18d8/resourceGroups/rg-admin-4912/providers/Microsoft.CognitiveServices/accounts/xxxxxxx/projects/admin-4912/connections/fabric_dataagent_5bb8a1/listsecrets?api-version=2025-04-01-preview"
```

Expected hidden keys:

- `workspace-id = fc271363-e244-42cf-a569-4517ddf4772e`
- `artifact-id = 2b72d096-2dda-4686-aa79-f71aeacb5c16`

## 4. Repair the Foundry connection if it is stale

The failure symptom was:

```text
Could not find data source with workspace ID cfbb82a5-799e-421b-b2cc-8a164b17a849 and artifact ID ...
```

That meant the Fabric connection still pointed to an older workspace and artifact.

Create the patch file:

```bash
cat <<'EOF' >/tmp/fabric_connection_patch.json
{
  "properties": {
    "authType": "CustomKeys",
    "category": "CustomKeys",
    "credentials": {
      "keys": {
        "workspace-id": "fc271363-e244-42cf-a569-4517ddf4772e",
        "artifact-id": "2b72d096-2dda-4686-aa79-f71aeacb5c16"
      }
    },
    "group": "AzureAI",
    "isDefault": true,
    "isSharedToAll": false,
    "metadata": {
      "type": "fabric_dataagent_preview"
    },
    "peRequirement": "NotRequired",
    "peStatus": "NotApplicable",
    "sharedUserList": [],
    "target": "-",
    "useWorkspaceManagedIdentity": false
  }
}
EOF
```

Patch the account-level connection:

```bash
az rest --method patch \
  --uri "https://management.azure.com/subscriptions/6a539906-6ce2-4e3b-84ee-89f701de18d8/resourceGroups/rg-admin-4912/providers/Microsoft.CognitiveServices/accounts/xxxxxxx/connections/fabric_dataagent_5bb8a1?api-version=2025-04-01-preview" \
  --body @/tmp/fabric_connection_patch.json
```

Then re-check the secrets with the two `listsecrets` calls above.

## 5. Validate the Foundry Fabric tool end to end

Run:

```bash
python3 scripts/validate_foundry_fabric_tool.py
```

Default prompts:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`
- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

Expected:

- response status `completed`
- Fabric tool call status `completed`
- Fabric tool output status `completed`
- `data_agent_url` contains:
  - `/groups/fc271363-e244-42cf-a569-4517ddf4772e/`
  - `/aiskills/2b72d096-2dda-4686-aa79-f71aeacb5c16/`
- runtime is roughly `40-60` seconds per prompt

## 6. Direct REST probe used during deployment

This was the exact response shape used to verify the repaired connection:

```bash
TOKEN=$(az account get-access-token --scope https://ai.azure.com/.default --query accessToken -o tsv)
curl -sS --max-time 120 -w "\nHTTP_STATUS:%{http_code}\n" \
  -X POST "https://xxxxxxx.services.ai.azure.com/api/projects/admin-4912/openai/v1/responses" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data @- <<'EOF'
{
  "model": "gpt-5-mini",
  "input": "Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?",
  "tool_choice": "required",
  "tools": [
    {
      "type": "fabric_dataagent_preview",
      "fabric_dataagent_preview": {
        "project_connections": [
          {
            "project_connection_id": "/subscriptions/6a539906-6ce2-4e3b-84ee-89f701de18d8/resourceGroups/rg-admin-4912/providers/Microsoft.CognitiveServices/accounts/xxxxxxx/projects/admin-4912/connections/fabric_dataagent_5bb8a1"
          }
        ]
      }
    }
  ]
}
EOF
```

The successful response included:

- `status = completed`
- `fabric_dataagent_preview_call.status = completed`
- `fabric_dataagent_preview_call_output.status = completed`
- a Fabric URL pointing to the live published Data Agent thread

## 7. Graph status

Graph is not the deployment blocker now.

Current state:

- graph shell exists
- data sources are attached
- Fabric GraphModel readback still drops `graphDefinition.json` and `stylingConfiguration.json`

Decision:

- use Warehouse-backed graph views or the standalone UI graph as the demo surface
- keep Fabric Graph as backstage proof until the service readback stabilizes
