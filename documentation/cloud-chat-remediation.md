# Cloud Chat Remediation Runbook

This runbook covers cloud configuration checks for backend dependencies.

## 1) Operational Gates

Before production deployment:
- `search_ready=true`
- `openai_ready=true`

Validate via:
```
curl -sS http://<backend>/health/deps | jq '.dependencies,.details'
```

## 2) PII Service Reachability / Auth

Symptom:
- `pii_check_failure` routing and `PII service unavailable`/`PII service error` messages.

Required state:
- Backend can reach `PII_ENDPOINT` and receive successful responses.

Validation steps:
1. Confirm runtime endpoint:
   - `kubectl exec -n g-fon deploy/g-fon-backend -- env | rg '^PII_ENDPOINT='`
2. Probe from backend pod network:
   - `kubectl exec -n g-fon deploy/g-fon-backend -- sh -lc 'curl -sS -m 5 "$PII_ENDPOINT/status"'`
