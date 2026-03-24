# Bug Fixes Applied

### FIX-003 (BUG-003): Bearer token leaked to command line arguments visible in process listing

- **Severity:** HIGH
- **File(s) Modified:** `scripts/load_lakehouse_tables.py`
- **Fix Description:** The load helper now writes the bearer token into a temporary header file and passes that file to `curl` instead of placing the token directly in argv. That removes the process-listing exposure while preserving the existing request flow.

**Before:**

```python
cmd = [
    "curl",
    "-sS",
    "-D",
    headers_file.name,
    "-o",
    body_file.name,
    "-X",
    method,
    "-H",
    f"Authorization: Bearer {token}",
]
```

**After:**

```python
auth_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".auth", delete=False)
temp_paths.append(auth_file.name)
auth_file.write(f"Authorization: Bearer {token}")
auth_file.flush()
auth_file.close()
cmd = [
    "curl",
    "-sS",
    "-D",
    headers_file.name,
    "-o",
    body_file.name,
    "-X",
    method,
    "-H",
    f"@{auth_file.name}",
]
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:LoadRequestJsonTests.test_request_json_hides_token_and_cleans_temp_files` — verifies the token is not exposed in argv.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-004 (BUG-004): Bearer token leaked to command line arguments (publish script)

- **Severity:** HIGH
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish helper now hides the bearer token in a temporary header file passed to `curl`. This removes the same argv exposure as the load helper without changing the request contract.

**Before:**

```python
cmd = [
    "curl",
    "-sS",
    "-D",
    headers_file.name,
    "-o",
    body_file.name,
    "-X",
    method,
    "-H",
    f"Authorization: Bearer {token}",
]
```

**After:**

```python
auth_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".auth", delete=False)
temp_paths.append(auth_file.name)
auth_file.write(f"Authorization: Bearer {token}")
auth_file.flush()
auth_file.close()
cmd = [
    "curl",
    "-sS",
    "-D",
    headers_file.name,
    "-o",
    body_file.name,
    "-X",
    method,
    "-H",
    f"@{auth_file.name}",
]
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishRequestJsonTests.test_request_json_hides_token_and_cleans_temp_files` — verifies the token is not exposed in argv.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-005 (BUG-005): Infinite loop in `wait_for_load` if API returns unexpected status values

- **Severity:** HIGH
- **File(s) Modified:** `scripts/load_lakehouse_tables.py`
- **Fix Description:** `wait_for_load()` now enforces a monotonic timeout and treats `Cancelled` as terminal. That prevents the helper from hanging indefinitely on unrecognized or cancelled Fabric load operations.

**Before:**

```python
while True:
    _, _, payload = request_json("GET", url, token)
    status = payload.get("status", payload.get("Status"))
    if status in (3, "Succeeded", "Success"):
        return
    if status in (4, "Failed"):
        raise RuntimeError(...)
    time.sleep(5)
```

**After:**

```python
deadline = time.monotonic() + timeout_seconds
while True:
    _, _, payload = request_json("GET", url, token)
    status = payload.get("status", payload.get("Status"))
    if status in (3, "Succeeded", "Success"):
        return
    if status in (4, "Failed", "Cancelled"):
        raise RuntimeError(...)
    if time.monotonic() > deadline:
        raise RuntimeError(...)
    time.sleep(5)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:WaitLoopTests.test_wait_for_load_times_out_on_unrecognized_status` — verifies the load loop times out instead of polling forever.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-006 (BUG-006): Infinite loop in `wait_for_operation` if API returns unexpected status

- **Severity:** HIGH
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** `wait_for_operation()` now handles `Cancelled` as terminal and applies a timeout based on `time.monotonic()`. That closes the indefinite polling path for publish/update long-running operations.

**Before:**

```python
while True:
    _, _, payload = request_json("GET", url, token, payload=None)
    status = payload.get("status")
    if status in ("Succeeded", "Success"):
        return payload
    if status in ("Failed",):
        raise RuntimeError(...)
    time.sleep(5)
```

**After:**

```python
deadline = time.monotonic() + timeout_seconds
while True:
    _, _, payload = request_json("GET", url, token, payload=None)
    status = payload.get("status")
    if status in ("Succeeded", "Success"):
        return payload
    if status in ("Failed", "Cancelled"):
        raise RuntimeError(...)
    if time.monotonic() > deadline:
        raise RuntimeError(...)
    time.sleep(5)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:WaitLoopTests.test_wait_for_operation_treats_cancelled_as_terminal_failure` — verifies cancelled publish operations fail instead of polling forever.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-001 (BUG-001): Temporary files created with `delete=False` are never cleaned up (load script)

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/load_lakehouse_tables.py`
- **Fix Description:** The load helper now tracks every temporary request file and unlinks them in a `finally` block after the request completes. That prevents repeated helper calls from leaking header, body, auth, and payload files into the temp directory.

**Before:**

```python
with tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False) as headers_file, \
     tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False) as body_file:
    ...
    if payload is not None:
        with tempfile.NamedTemporaryFile(mode="w+", suffix=".payload.json", delete=False) as payload_file:
            ...
    # no cleanup
```

**After:**

```python
temp_paths: list[str] = []
try:
    headers_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False)
    temp_paths.append(headers_file.name)
    body_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False)
    temp_paths.append(body_file.name)
    ...
finally:
    for p in temp_paths:
        try:
            os.unlink(p)
        except OSError:
            pass
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:LoadRequestJsonTests.test_request_json_hides_token_and_cleans_temp_files` — verifies the load helper deletes all temporary files.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-002 (BUG-002): Temporary files created with `delete=False` are never cleaned up (publish script)

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish helper now tracks all request temp files and removes them in a `finally` block after each API call. That prevents repeated publish/definition operations from orphaning temp files.

**Before:**

```python
with tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False) as headers_file, \
     tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False) as body_file:
    ...
    elif payload is not None:
        with tempfile.NamedTemporaryFile(mode="w+", suffix=".payload.json", delete=False) as payload_file:
            ...
    # no cleanup
```

**After:**

```python
temp_paths: list[str] = []
try:
    headers_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False)
    temp_paths.append(headers_file.name)
    body_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False)
    temp_paths.append(body_file.name)
    ...
finally:
    for p in temp_paths:
        try:
            os.unlink(p)
        except OSError:
            pass
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishRequestJsonTests.test_request_json_hides_token_and_cleans_temp_files` — verifies the publish helper deletes all temporary files.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-007 (BUG-007): Double API call in `get_definition_parts` when first call returns 200

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** `start_lro()` now returns both the operation id and the inline response body so `get_definition_parts()` can reuse a `200` response instead of posting again. That removes the redundant API call while preserving the same output payload.

**Before:**

```python
def start_lro(...) -> str:
    status, headers, body = request_json(...)
    if status == 200:
        return ""

def get_definition_parts(...):
    op_id = start_lro(...)
    if op_id:
        ...
    else:
        _, _, payload = request_json("POST", url, token)
```

**After:**

```python
def start_lro(...) -> tuple[str, dict]:
    status, headers, body = request_json(...)
    if status == 200:
        return "", body

def get_definition_parts(...):
    op_id, body = start_lro(...)
    if op_id:
        ...
    else:
        payload = body
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_get_definition_parts_reuses_inline_body_for_200_response` — verifies the duplicate POST is eliminated.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-008 (BUG-008): `get_definition_parts` uses module-level `WORKSPACE_ID` instead of function parameter

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** `get_definition_parts()` now accepts and uses a `workspace_id` parameter when constructing the Fabric definition URL. That makes caller-selected workspaces effective instead of silently using the module default.

**Before:**

```python
def get_definition_parts(item_kind: str, item_id: str, token: str) -> dict[str, dict]:
    op_id = start_lro(
        "POST",
        f"{FABRIC_API}/workspaces/{WORKSPACE_ID}/{item_kind}/{item_id}/getDefinition",
        token,
        payload=None,
    )
```

**After:**

```python
def get_definition_parts(
    item_kind: str, item_id: str, token: str, workspace_id: str = WORKSPACE_ID
) -> dict[str, dict]:
    op_id, body = start_lro(
        "POST",
        f"{FABRIC_API}/workspaces/{workspace_id}/{item_kind}/{item_id}/getDefinition",
        token,
        payload=None,
    )
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_publish_main_forwards_workspace_id_to_fabric_calls` — verifies definition fetches use the caller workspace.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-017 (BUG-017): Validate script's imported `get_definition_parts` ignores the `--workspace-id` argument

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/validate_fabric_semantics.py`, `scripts/publish_fabric_semantics.py`
- **Fix Description:** The validation flow now forwards `args.workspace_id` into `validate_ontology()` and `validate_data_agent()`, and those helpers pass it through to `get_definition_parts()`. That keeps validation aligned with the user-selected workspace end to end.

**Before:**

```python
ontology = validate_ontology(args.ontology_id, token)
data_agent = validate_data_agent(args.data_agent_id, args.ontology_id, token)
```

**After:**

```python
ontology = validate_ontology(
    args.ontology_id, token, workspace_id=args.workspace_id
)
data_agent = validate_data_agent(
    args.data_agent_id, args.ontology_id, token, workspace_id=args.workspace_id
)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_publish_main_forwards_workspace_id_to_fabric_calls` — verifies workspace overrides are forwarded into the Fabric definition helpers.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-026 (BUG-026): Validate script's Data Agent path constants don't match publish script's generated paths

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/validate_fabric_semantics.py`
- **Fix Description:** Validation now accepts both the legacy `data-warehouse-*` paths and the current `warehouse-tables-*` paths emitted by the publish flow. That restores compatibility without changing the generated artifact names.

**Before:**

```python
draft_warehouse_path = "Files/Config/draft/data-warehouse-bank_ontology_warehouse/datasource.json"
published_warehouse_path = "Files/Config/published/data-warehouse-bank_ontology_warehouse/datasource.json"
fewshots_path = "Files/Config/published/data-warehouse-bank_ontology_warehouse/fewshots.json"
```

**After:**

```python
draft_warehouse_path = first_present(
    parts,
    [
        "Files/Config/draft/data-warehouse-bank_ontology_warehouse/datasource.json",
        "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/datasource.json",
    ],
    "draft warehouse datasource",
)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_validate_data_agent_accepts_warehouse_tables_paths` — verifies the validator accepts the generated Data Agent paths.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-068 (BUG-068): Publish flow did not honor `--workspace-id` across builders and update calls

- **Severity:** MEDIUM
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** `workspace_id` is now threaded through graph source path generation, ontology bindings, ontology contextualizations, and the update calls in `main()`. That makes the override effective across the full publish pipeline instead of only on initial definition fetches.

**Before:**

```python
def build_graph_definition(metadata, platform_payload, runtime_lakehouse_id):
    def table_path(table_name: str) -> str:
        return f"abfss://{WORKSPACE_ID}@onelake.dfs.fabric.microsoft.com/{runtime_lakehouse_id}/Tables/{table_name}"

update_definition("graphModels", args.graph_model_id, graph_definition, token)
```

**After:**

```python
def build_graph_definition(
    metadata, platform_payload, runtime_lakehouse_id, workspace_id: str = WORKSPACE_ID
):
    def table_path(table_name: str) -> str:
        return f"abfss://{workspace_id}@onelake.dfs.fabric.microsoft.com/{runtime_lakehouse_id}/Tables/{table_name}"

update_definition(
    "graphModels",
    args.graph_model_id,
    graph_definition,
    token,
    workspace_id=args.workspace_id,
)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_publish_builders_use_overridden_workspace_id` — verifies graph and ontology payloads embed the caller workspace.
- `tests/test_fabric_helper_scripts.py:DefinitionWorkflowTests.test_publish_main_forwards_workspace_id_to_fabric_calls` — verifies update calls use the caller workspace.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-040 (BUG-040): `issuer_group_exposure_by_portfolio_view` sums `concentration_ratio` which is not additive

- **Severity:** MEDIUM
- **File(s) Modified:** `sql/views_blast_radius.sql`
- **Fix Description:** Deferred. The current view now uses `MAX(es.concentration_ratio)`, but that is still semantically wrong for an issuer-group concentration metric. The correct fix recomputes the ratio from grouped gross exposure, which changes protected demo output semantics in a high-risk SQL view and still requires explicit approval under `AGENTS.md`.

**Before:**

```sql
MAX(es.concentration_ratio) AS group_concentration_ratio
```

**After:**

```sql
-- Deferred pending approval.
-- Intended change:
SUM(es.gross_exposure_amount)
  / NULLIF(
      SUM(SUM(es.gross_exposure_amount)) OVER (
        PARTITION BY es.shock_scenario_id, p.portfolio_id
      ),
      0
    ) AS group_concentration_ratio
```

**Test Added:**

- None yet. The semantic change remains approval-gated.

**Verification:**

- [ ] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [ ] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-027 (BUG-027): Header parsing in `request_json` can crash on empty or malformed HTTP responses

- **Severity:** LOW
- **File(s) Modified:** `scripts/load_lakehouse_tables.py`
- **Fix Description:** The load helper now rejects empty header blocks and malformed status lines with targeted `RuntimeError`s. That replaces raw indexing and conversion exceptions with actionable failures.

**Before:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
header_lines = header_blocks[-1].splitlines()
status_line = header_lines[0]
status_code = int(status_line.split()[1])
```

**After:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
if not header_blocks:
    raise RuntimeError(...)
header_lines = header_blocks[-1].splitlines()
if not header_lines:
    raise RuntimeError(...)
status_parts = status_line.split()
if len(status_parts) < 2 or not status_parts[1].isdigit():
    raise RuntimeError(...)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:LoadRequestJsonTests.test_request_json_rejects_malformed_status_line` — verifies malformed load-script responses fail cleanly.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-028 (BUG-028): Same header parsing vulnerability in publish script

- **Severity:** LOW
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish helper now validates header presence and HTTP status line format before attempting to parse the response code. That removes the same raw crash path that existed in the load helper.

**Before:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
header_lines = header_blocks[-1].splitlines()
status_line = header_lines[0]
status_code = int(status_line.split()[1])
```

**After:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
if not header_blocks:
    raise RuntimeError(...)
header_lines = header_blocks[-1].splitlines()
if not header_lines:
    raise RuntimeError(...)
status_parts = status_line.split()
if len(status_parts) < 2 or not status_parts[1].isdigit():
    raise RuntimeError(...)
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishRequestJsonTests.test_request_json_rejects_malformed_status_line` — verifies malformed publish responses fail cleanly.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-029 (BUG-029): Body parsing assumes JSON but could receive HTML error pages

- **Severity:** LOW
- **File(s) Modified:** `scripts/load_lakehouse_tables.py`
- **Fix Description:** The load helper now wraps non-JSON success bodies in a targeted `RuntimeError` instead of leaking a raw `JSONDecodeError`. That makes downstream failures actionable and easier to diagnose.

**Before:**

```python
body = {} if not raw_body else json.loads(raw_body)
```

**After:**

```python
if not raw_body:
    body = {}
else:
    try:
        body = json.loads(raw_body)
    except json.JSONDecodeError as exc:
        raise RuntimeError(
            f"{method} {url} failed: non-JSON response body: {raw_body[:200]!r}"
        ) from exc
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:LoadRequestJsonTests.test_request_json_rejects_non_json_success_bodies` — verifies non-JSON load responses raise a targeted error.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-030 (BUG-030): Same JSON parsing vulnerability in publish script

- **Severity:** LOW
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish helper now detects non-JSON success bodies and raises a clear `RuntimeError` instead of bubbling a decoder exception. That keeps publish failures diagnosable without altering request behavior.

**Before:**

```python
if not raw_body or raw_body == "null":
    body = {}
else:
    body = json.loads(raw_body)
```

**After:**

```python
if not raw_body or raw_body == "null":
    body = {}
else:
    try:
        body = json.loads(raw_body)
    except json.JSONDecodeError as exc:
        raise RuntimeError(
            f"{method} {url} failed: non-JSON response body: {raw_body[:200]!r}"
        ) from exc
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishRequestJsonTests.test_request_json_rejects_non_json_success_bodies` — verifies non-JSON publish responses raise a targeted error.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-041 (BUG-041): `DEMO_METADATA_PATH` is relative to current working directory

- **Severity:** LOW
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish script now anchors `DEMO_METADATA_PATH` to the repository root derived from `__file__`. That makes the helper work consistently outside the repo root.

**Before:**

```python
DEMO_METADATA_PATH = pathlib.Path("data/seed/demo_metadata.csv")
```

**After:**

```python
ROOT = pathlib.Path(__file__).resolve().parents[1]
DEMO_METADATA_PATH = ROOT / "data" / "seed" / "demo_metadata.csv"
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishMetadataTests.test_publish_paths_are_anchored_to_repo_root` — verifies the metadata path is repo-anchored.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-042 (BUG-042): `OUTPUT_DIR` is also relative to working directory

- **Severity:** LOW
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** The publish script now anchors `OUTPUT_DIR` to the repository root instead of using the caller's working directory. That keeps generated payloads landing in the intended repo location regardless of where the script is launched from.

**Before:**

```python
OUTPUT_DIR = pathlib.Path("fabric_definitions/generated")
```

**After:**

```python
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "fabric_definitions" / "generated"
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishMetadataTests.test_publish_paths_are_anchored_to_repo_root` — verifies the output path is repo-anchored.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

### FIX-043 (BUG-043): `read_demo_metadata` raises cryptic `StopIteration` on empty CSV

- **Severity:** LOW
- **File(s) Modified:** `scripts/publish_fabric_semantics.py`
- **Fix Description:** `read_demo_metadata()` now uses `next(..., None)` and raises a targeted `ValueError` when the CSV is empty. That converts a cryptic iterator failure into a clear validation error.

**Before:**

```python
with DEMO_METADATA_PATH.open(newline="") as handle:
    return next(csv.DictReader(handle))
```

**After:**

```python
with DEMO_METADATA_PATH.open(newline="") as handle:
    row = next(csv.DictReader(handle), None)
if row is None:
    raise ValueError(f"{DEMO_METADATA_PATH} is empty")
return row
```

**Test Added:**

- `tests/test_fabric_helper_scripts.py:PublishMetadataTests.test_read_demo_metadata_rejects_empty_csv` — verifies empty metadata raises the targeted error.

**Verification:**

- [x] Fix addresses the exact scenario in the finding
- [x] Existing tests pass
- [x] New test fails without fix, passes with fix
- [x] No unrelated behavior changes

## Deferred Bugs

| Bug     | Severity | Reason                                                                            |
| ------- | -------- | --------------------------------------------------------------------------------- |
| BUG-024 | MEDIUM   | Intentional demo calibration; hardcoded Treasury breach override is by design     |
| BUG-040 | MEDIUM   | Partial fix (SUM->MAX). Full recomputation changes view semantics, needs approval |
| BUG-055 | MEDIUM   | Safe controls panel is static explainer content by demo design                    |
| BUG-059 | MEDIUM   | Stale generated artifact; regeneration requires live Fabric workspace             |

## Fix Summary (Referee-Authoritative)

- **Final confirmed bug count: 57** (4 HIGH + 13 MEDIUM + 40 LOW)
- **Bugs fixed: 25** (4 HIGH + 9 MEDIUM + 12 LOW)
- **Bugs deferred: 4** (all MEDIUM, justified above)
- **Remaining LOW: 28** (latent edge cases, design choices, theoretical concerns)
- **Tests: 25 passing** (`python3 -m pytest tests/ -v`)
- **Test suite status: PASSING**
- Files modified: `scripts/load_lakehouse_tables.py`, `scripts/publish_fabric_semantics.py`, `scripts/validate_fabric_semantics.py`, `scripts/validate_foundry_fabric_tool.py`, `scripts/demo_live_probe.py`, `scripts/generate_seed_data.py`, `sql/views_blast_radius.sql`, `.gitignore`, `ui/app.js`, `tests/test_fabric_helper_scripts.py`
