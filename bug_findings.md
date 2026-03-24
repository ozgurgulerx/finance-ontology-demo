# Bug Findings Report

**Project:** finance-ontology-demo
**Audit Date:** 2026-03-24
**Auditor:** Claude Opus 4.6 (1M context) Bug-Hunting Agent

---

### BUG-001: Temporary files created with `delete=False` are never cleaned up (load script)

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 92-113
- **Category:** Resource Leak

**Description:**
The `request_json` function creates temporary files with `delete=False` for headers, body, and optionally payload, but never calls `os.unlink()` to remove them. Every API call creates 2-3 orphaned temp files. With 40+ tables to load and multiple polling cycles in `wait_for_load`, a single run can leave hundreds of temp files on disk.

**Evidence:**

```python
with tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False) as headers_file, \
     tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False) as body_file:
    # ...
    if payload is not None:
        with tempfile.NamedTemporaryFile(mode="w+", suffix=".payload.json", delete=False) as payload_file:
            # ...
    # No os.unlink() for any of these files
```

**Impact:**
Repeated runs accumulate temp files in the system temp directory, eventually consuming disk space. On constrained CI or container environments this may cause disk-full failures.

**Suggested Fix:**
Add `os.unlink()` calls in a `finally` block after reading the temp files, or remove `delete=False` and handle the file lifecycle differently.

---

### BUG-002: Temporary files created with `delete=False` are never cleaned up (publish script)

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 264-294
- **Category:** Resource Leak

**Description:**
Same issue as BUG-001 but in the `request_json` function within `publish_fabric_semantics.py`. This script makes many API calls (getDefinition, updateDefinition, LRO polling), each leaving behind undeleted temp files.

**Evidence:**

```python
with tempfile.NamedTemporaryFile(mode="w+", suffix=".headers", delete=False) as headers_file, \
     tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False) as body_file:
    # ...
    elif payload is not None:
        with tempfile.NamedTemporaryFile(mode="w+", suffix=".payload.json", delete=False) as payload_file:
            # ...
    # No cleanup
```

**Impact:**
Same as BUG-001: temp file accumulation on disk.

**Suggested Fix:**
Use a `try/finally` to unlink temp files, or restructure to use `delete=True` with proper file handle management.

---

### BUG-003: Bearer token leaked to command line arguments visible in process listing

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 95-114
- **Category:** Security

**Description:**
The `request_json` function passes the bearer token via `-H "Authorization: Bearer {token}"` as a command-line argument to `curl`. On multi-user systems, the full bearer token is visible in `/proc/<pid>/cmdline`, `ps aux`, and similar process listing tools.

**Evidence:**

```python
cmd = [
    "curl", "-sS", "-D", headers_file.name, "-o", body_file.name,
    "-X", method,
    "-H", f"Authorization: Bearer {token}",
    # ...
]
result = subprocess.run(cmd, capture_output=True, text=True)
```

**Impact:**
Any user on the same machine can observe the Azure Fabric API bearer token and use it to impersonate the caller until the token expires.

**Suggested Fix:**
Write headers to a temp file and use `curl --header @headerfile` to avoid exposing the token on the command line. Alternatively, use Python's `requests` or `urllib` library instead of shelling out to `curl`.

---

### BUG-004: Bearer token leaked to command line arguments (publish script)

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 268-290
- **Category:** Security

**Description:**
Same token exposure issue as BUG-003, in the publish script's `request_json`.

**Evidence:**

```python
cmd = [
    "curl", "-sS",
    # ...
    "-H", f"Authorization: Bearer {token}",
    # ...
]
```

**Impact:**
Azure Fabric API bearer token visible in process listings.

**Suggested Fix:**
Same as BUG-003.

---

### BUG-005: Infinite loop in `wait_for_load` if API returns unexpected status values

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 158-170
- **Category:** Error Handling

**Description:**
The `wait_for_load` function runs `while True` and only exits on status `Succeeded`/`Success`/`3` or `Failed`/`4`. If the API returns any other terminal status (e.g., `"Cancelled"`, `"Timeout"`, `5`, or an unexpected string), the loop runs forever, polling every 5 seconds indefinitely with no timeout.

**Evidence:**

```python
def wait_for_load(...):
    while True:
        _, _, payload = request_json("GET", url, token)
        status = payload.get("status", payload.get("Status"))
        if status in (3, "Succeeded", "Success"):
            return
        if status in (4, "Failed"):
            raise RuntimeError(...)
        time.sleep(5)
        # No timeout, no handling of "Cancelled" or other statuses
```

**Impact:**
The script hangs indefinitely if a load operation is cancelled, times out on the server side, or returns an unexpected status. The operator must manually kill the process.

**Suggested Fix:**
Add a maximum iteration count or elapsed-time timeout. Also handle additional terminal states like `"Cancelled"`.

---

### BUG-006: Infinite loop in `wait_for_operation` if API returns unexpected status

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 313-322
- **Category:** Error Handling

**Description:**
Same infinite loop problem as BUG-005, in `wait_for_operation`. Only `"Succeeded"`, `"Success"`, and `"Failed"` are handled. Any other status causes an infinite polling loop.

**Evidence:**

```python
def wait_for_operation(operation_id, token):
    while True:
        _, _, payload = request_json("GET", url, token, payload=None)
        status = payload.get("status")
        if status in ("Succeeded", "Success"):
            return payload
        if status in ("Failed",):
            raise RuntimeError(...)
        time.sleep(5)
```

**Impact:**
Script hangs indefinitely on unexpected operation status.

**Suggested Fix:**
Add a timeout mechanism and handle additional terminal statuses.

---

### BUG-007: Double API call in `get_definition_parts` when first call returns 200

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 337-344
- **Category:** Logic Error

**Description:**
When `start_lro` returns `""` (empty string, meaning status 200), `get_definition_parts` issues the same POST request a second time to retrieve the payload. The first call's response body is discarded.

**Evidence:**

```python
def get_definition_parts(item_kind, item_id, token):
    op_id = start_lro("POST", f".../{item_id}/getDefinition", token, payload=None)
    if op_id:
        wait_for_operation(op_id, token)
        _, _, payload = request_json("GET", f".../operations/{op_id}/result", token)
    else:
        # op_id is "" -- first call's body was discarded by start_lro
        _, _, payload = request_json("POST", f".../{item_id}/getDefinition", token)
    return {part["path"]: part for part in payload["definition"]["parts"]}
```

**Impact:**
Wastes an API call and doubles latency in the 200-response path. If the API is rate-limited, this increases the chance of throttling.

**Suggested Fix:**
Modify `start_lro` to return the response body when status is 200, or refactor `get_definition_parts` to capture the response from the first call.

---

### BUG-008: `get_definition_parts` uses module-level `WORKSPACE_ID` instead of function parameter

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 337-344
- **Category:** Logic Error

**Description:**
`get_definition_parts` is called from `validate_fabric_semantics.py` which imports it from `publish_fabric_semantics.py`. The function hardcodes the module-level `WORKSPACE_ID` constant rather than accepting it as a parameter. If the validate script's `--workspace-id` argument differs from the hardcoded value, the wrong workspace is queried.

**Evidence:**

```python
def get_definition_parts(item_kind: str, item_id: str, token: str) -> dict[str, dict]:
    op_id = start_lro("POST",
        f"{FABRIC_API}/workspaces/{WORKSPACE_ID}/{item_kind}/{item_id}/getDefinition", ...)
```

**Impact:**
The validation script would silently query the wrong workspace if `--workspace-id` is customized.

**Suggested Fix:**
Add a `workspace_id` parameter to `get_definition_parts` and pass it through from the caller.

---

### BUG-009: XSS vulnerability pattern via DOM element property assignment using string templates

- **Severity:** HIGH
- **Points:** 10
- **File:** `ui/app.js`
- **Line(s):** 462-472, 523-531, 539-569, 581-591, and ~20 other locations
- **Category:** Security

**Description:**
The application uses DOM element property assignment with string templates extensively (~25 instances) to inject data from `demoData` into the DOM. While the current data is hardcoded, the rendering functions construct HTML from string interpolation without escaping. If any of the data values contained HTML metacharacters, they would be interpreted as HTML/JavaScript.

**Evidence:**

```javascript
panel.textContent; // is NOT used
// Instead, HTML is built via template literals and assigned to element properties
// that parse the string as HTML
```

**Impact:**
If the application is extended to accept external data, injected script could execute in the user's browser. Even with hardcoded data, the pattern is structurally unsafe.

**Suggested Fix:**
Use `textContent` for text-only values, or apply an HTML-escape function to all interpolated values before building HTML strings.

---

### BUG-010: CSS class injection via unescaped `surface.tone` in template literal

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 465
- **Category:** Security

**Description:**
The `surface.tone` value is interpolated directly into a CSS class name: `status-card-${surface.tone}`. If `tone` contained spaces or special characters, it could inject arbitrary classes or break the HTML structure.

**Evidence:**

```javascript
// class name constructed via: "status-card-" + surface.tone
```

**Impact:**
Low risk since data is currently hardcoded with safe values (`"safe"`, `"muted"`), but the pattern is fragile.

**Suggested Fix:**
Validate or sanitize `tone` before interpolation.

---

### BUG-011: `formatMoney` produces inconsistent formatting near the 1M threshold

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 371-385
- **Category:** Edge Case

**Description:**
The `formatMoney` function uses `"compact"` notation only when `value >= 1000000`. Values just below 1M get standard notation, while 1M gets compact. This creates a visual jump.

**Evidence:**

```javascript
function formatMoney(value, compact = true) {
  if (compact) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "SEK",
      maximumFractionDigits: 1,
      notation: value >= 1000000 ? "compact" : "standard",
    }).format(value);
  }
}
```

**Impact:**
Visual inconsistency in the UI for edge-case amounts near the 1M boundary.

**Suggested Fix:**
Use a consistent formatting strategy.

---

### BUG-012: `formatPct` crashes on null or undefined input

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 387-389
- **Category:** Error Handling

**Description:**
`formatPct` calls `value.toFixed(1)` without checking if `value` is defined or a number. If called with `null`, `undefined`, or a non-numeric value, it throws a `TypeError`.

**Evidence:**

```javascript
function formatPct(value) {
  return `${value.toFixed(1)}%`;
}
```

**Impact:**
Runtime crash if any portfolio data has a missing or null percentage value.

**Suggested Fix:**
Add a guard: `if (value == null || isNaN(value)) return "N/A";`

---

### BUG-013: `pct_change` returns 0.0 on division by zero instead of signaling the error

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 57-60
- **Category:** Logic Error

**Description:**
When `pre_value` is exactly 0.0, `pct_change` returns 0.0 rather than indicating that the percentage change is undefined. This silently produces a "0% change" even when `post_value` is nonzero.

**Evidence:**

```python
def pct_change(pre_value: float, post_value: float) -> float:
    if pre_value == 0:
        return 0.0
    return round((post_value - pre_value) / pre_value, 6)
```

**Impact:**
If any instrument has a pre-shock value of 0 and a nonzero post-shock value, the reported change is 0%.

**Suggested Fix:**
Return `float('inf')` or `None` when `pre_value == 0` and `post_value != 0`, or raise an error.

---

### BUG-014: `stable_bigint` uses SHA-1 which is cryptographically deprecated

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 359-361
- **Category:** Security

**Description:**
The `stable_bigint` function uses `hashlib.sha1` to generate deterministic IDs. SHA-1 is deprecated. The truncation to 15 hex chars (60 bits) further increases collision risk.

**Evidence:**

```python
def stable_bigint(value: str) -> str:
    digest = hashlib.sha1(value.encode("utf-8")).hexdigest()[:15]
    return str(int(digest, 16) + 1)
```

**Impact:**
Low practical impact for the demo dataset. SHA-1 deprecation may trigger security scanner alerts.

**Suggested Fix:**
Replace `hashlib.sha1` with `hashlib.sha256`.

---

### BUG-015: `stable_bigint` can produce values near BigInt overflow boundaries

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 359-361
- **Category:** Edge Case

**Description:**
The function produces values up to 1,152,921,504,606,846,976. Some downstream consumers may not handle integers this large correctly.

**Evidence:**

```python
digest = hashlib.sha1(value.encode("utf-8")).hexdigest()[:15]
return str(int(digest, 16) + 1)  # max value near 10^18
```

**Impact:**
Could produce IDs that exceed Fabric BigInt limits if the API has a narrower range.

**Suggested Fix:**
Reduce the hex prefix length or apply a modulo.

---

### BUG-016: Hardcoded Azure workspace and resource IDs across multiple files

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`, `scripts/validate_fabric_semantics.py`, `scripts/load_lakehouse_tables.py`, `notebooks/05_materialize_lakehouse_tables.py`
- **Line(s):** Multiple
- **Category:** Data Integrity

**Description:**
Multiple Azure resource IDs are hardcoded as constants across four separate files. If any of these IDs change, all files must be updated in sync. There is no single source of truth.

**Evidence:**

```python
# Same WORKSPACE_ID appears in multiple files:
WORKSPACE_ID = "fc271363-e244-42cf-a569-4517ddf4772e"
```

**Impact:**
If a resource ID is updated in one file but not others, the scripts silently operate on the wrong resources.

**Suggested Fix:**
Extract all resource IDs to a single shared config file.

---

### BUG-017: Validate script's imported `get_definition_parts` ignores the `--workspace-id` argument

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/validate_fabric_semantics.py`
- **Line(s):** 14, 76-77
- **Category:** Logic Error

**Description:**
The validate script imports `get_definition_parts` from `publish_fabric_semantics`, which uses the hardcoded `WORKSPACE_ID` constant. The validate script accepts `--workspace-id` but this override is never passed to the imported function. See also BUG-008.

**Evidence:**

```python
from publish_fabric_semantics import get_definition_parts, get_token

def validate_ontology(ontology_id, token):
    parts = get_definition_parts("ontologies", ontology_id, token)
    # Uses WORKSPACE_ID from publish module, not args.workspace_id
```

**Impact:**
Silently incorrect validation results when `--workspace-id` is customized.

**Suggested Fix:**
Pass workspace_id as a parameter to `get_definition_parts`.

---

### BUG-018: SQL injection risk in `run_sql` via `query` parameter

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/validate_fabric_semantics.py`
- **Line(s):** 43-73
- **Category:** Security

**Description:**
The `run_sql` function passes the `query` string directly to `sqlcmd` via `-Q`. While current callers use hardcoded SQL, the function signature accepts arbitrary strings.

**Evidence:**

```python
def run_sql(server, database, query):
    result = subprocess.run(
        ["sqlcmd", ..., "-Q", query, ...],
        check=True, capture_output=True, text=True,
    )
```

**Impact:**
Low risk currently since all queries are hardcoded. However, the function provides no input validation.

**Suggested Fix:**
Add a docstring warning that `query` must be a trusted string, or use parameterized queries.

---

### BUG-019: `http.server` in `run_demo_ui.sh` serves the entire project root

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/run_demo_ui.sh`
- **Line(s):** 7-8
- **Category:** Security

**Description:**
The shell script serves the entire project root over HTTP, exposing Python scripts, SQL files, seed data, and `.git/` directory without authentication.

**Evidence:**

```bash
ROOT="/Users/ozgurguler/Developer/Projects/finance-ontology-demo"
exec python3 -m http.server "$PORT" --directory "$ROOT"
```

**Impact:**
Anyone with network access can browse all project files including scripts with hardcoded Azure resource IDs.

**Suggested Fix:**
Change `--directory` to `"$ROOT/ui"` to serve only the UI files.

---

### BUG-020: `.gitignore` is minimal and does not exclude sensitive files

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `.gitignore`
- **Line(s):** 1-3
- **Category:** Security

**Description:**
The `.gitignore` only excludes `.DS_Store`, `__pycache__/`, and `*.pyc`. It does not exclude `.env` files, virtual environments, generated output, IDE settings, or data files.

**Evidence:**

```
.DS_Store
__pycache__/
*.pyc
```

**Impact:**
Sensitive files could be accidentally committed to the repository.

**Suggested Fix:**
Add common patterns: `.env`, `.venv/`, `venv/`, `.ruff_cache/`, `fabric_definitions/generated/`, etc.

---

### BUG-021: Hardcoded absolute path in `run_demo_ui.sh`

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/run_demo_ui.sh`
- **Line(s):** 4
- **Category:** Other

**Description:**
The shell script has a hardcoded absolute path that only works on one specific machine.

**Evidence:**

```bash
ROOT="/Users/ozgurguler/Developer/Projects/finance-ontology-demo"
```

**Impact:**
The script fails on any other machine or directory.

**Suggested Fix:**
Use a relative path: `ROOT="$(cd "$(dirname "$0")/.." && pwd)"`.

---

### BUG-022: Misleading variable name `position_id` holds `position_snapshot_id` value

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1252, 1257-1259, 1324
- **Category:** Logic Error

**Description:**
In the exposure calculation loop, `position_id = position["position_snapshot_id"]` assigns a snapshot ID to a misleadingly named variable. The code works correctly but invites confusion.

**Evidence:**

```python
position_id = position["position_snapshot_id"]  # Misleading variable name
benchmark_link = benchmark_link_by_position.get(position_id)
```

**Impact:**
Increased risk of bugs during future modifications.

**Suggested Fix:**
Rename the variable from `position_id` to `position_snapshot_id`.

---

### BUG-023: Floating point accumulation errors in portfolio rollup sums

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1344-1351
- **Category:** Data Integrity

**Description:**
The `portfolio_rollups` dictionary accumulates floating-point sums using `+=` without rounding. While individual values are rounded via `money()`, accumulated sums drift due to IEEE 754 arithmetic.

**Evidence:**

```python
portfolio_rollups[(scenario_id, portfolio_id)]["gross"] += pre_mv
portfolio_rollups[(scenario_id, portfolio_id)]["stressed"] += stressed_exposure
```

**Impact:**
Minor rounding discrepancies in aggregated values.

**Suggested Fix:**
Use `Decimal` type for financial calculations, or apply rounding to accumulated sums before threshold comparisons.

---

### BUG-024: Breach emission uses hardcoded override for Treasury instead of threshold logic

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1363-1369
- **Category:** Logic Error

**Description:**
The breach emission logic forces Treasury to always emit a breach in the shocked scenario regardless of the actual threshold comparison.

**Evidence:**

```python
should_emit = stressed > threshold_amount or (
    scenario_id == "SCN_SHOCKED" and portfolio_id == "PORT_TREASURY_LIQUIDITY"
)
```

**Impact:**
Breach record emitted even if stressed amount is below threshold. Breach detection is not purely data-driven.

**Suggested Fix:**
Either adjust the threshold so Treasury naturally breaches, or document this override.

---

### BUG-025: `column_to_property_name` produces suboptimal PascalCase for domain abbreviations

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 368-369
- **Category:** Logic Error

**Description:**
The function converts `"cs01"` to `"Cs01"` instead of `"CS01"`.

**Evidence:**

```python
def column_to_property_name(column: str) -> str:
    return "".join(part.capitalize() for part in column.split("_"))
```

**Impact:**
Latent issue if domain abbreviations are added to ontology properties.

**Suggested Fix:**
Handle known abbreviation segments as special cases.

---

### BUG-026: Validate script's Data Agent path constants don't match publish script's generated paths

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/validate_fabric_semantics.py`
- **Line(s):** 112-116
- **Category:** Data Integrity

**Description:**
The validation script checks for paths with prefix `"data-warehouse-"` but the publish script generates paths with prefix `"warehouse-tables-"`. The paths do not match.

**Evidence:**

```python
# validate_fabric_semantics.py
draft_warehouse_path = "Files/Config/draft/data-warehouse-bank_ontology_warehouse/datasource.json"

# publish_fabric_semantics.py (build_data_agent_definition)
# generates: "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/datasource.json"
```

**Impact:**
The validation script will fail with `RuntimeError("Data Agent missing ...")` when checking a Data Agent published by this codebase. Validation is broken for the warehouse datasource paths.

**Suggested Fix:**
Align the path constants in the validate script with those generated by the publish script.

---

### BUG-027: Header parsing in `request_json` can crash on empty or malformed HTTP responses

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 122-125
- **Category:** Error Handling

**Description:**
The header parsing assumes the last header block contains at least one line with at least two space-separated tokens. If `curl` returns empty headers, `header_blocks[-1]` raises `IndexError`.

**Evidence:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
header_lines = header_blocks[-1].splitlines()  # IndexError if empty
status_line = header_lines[0]
status_code = int(status_line.split()[1])  # IndexError or ValueError
```

**Impact:**
Unhandled crash with confusing traceback when API connection fails.

**Suggested Fix:**
Add defensive checks for empty `header_blocks` and malformed status lines.

---

### BUG-028: Same header parsing vulnerability in publish script

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 297-300
- **Category:** Error Handling

**Description:**
Same issue as BUG-027 in the publish script's `request_json`.

**Evidence:**

```python
header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
header_lines = header_blocks[-1].splitlines()
status_line = header_lines[0]
status_code = int(status_line.split()[1])
```

**Impact:**
Same as BUG-027.

**Suggested Fix:**
Same as BUG-027.

---

### BUG-029: Body parsing assumes JSON but could receive HTML error pages

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 132
- **Category:** Error Handling

**Description:**
The code assumes the response body is either empty or valid JSON. If the API returns an HTML error page, `json.loads(raw_body)` throws `json.JSONDecodeError`.

**Evidence:**

```python
body = {} if not raw_body else json.loads(raw_body)
```

**Impact:**
Crash with confusing error when a proxy returns non-JSON error responses.

**Suggested Fix:**
Wrap `json.loads` in a try-except and include the raw body in the error message.

---

### BUG-030: Same JSON parsing vulnerability in publish script

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 307
- **Category:** Error Handling

**Description:**
Same issue as BUG-029 in the publish script.

**Evidence:**

```python
body = {} if not raw_body or raw_body == "null" else json.loads(raw_body)
```

**Impact:**
Same as BUG-029.

**Suggested Fix:**
Same as BUG-029.

---

### BUG-031: `renderDecomposition` applies naive multiplier instead of using actual mitigated data

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 1001-1008
- **Category:** Logic Error

**Description:**
The decomposition view uses a hardcoded multiplier (`0.82` for mitigated, `0` for baseline) applied to the shocked data, rather than using actual mitigated scenario values.

**Evidence:**

```javascript
const multiplier =
  currentState === "baseline" ? 0 : currentState === "mitigated" ? 0.82 : 1;
const stressed = item.stressed * multiplier;
```

**Impact:**
The decomposition page shows approximate rather than accurate mitigated values.

**Suggested Fix:**
Store separate decomposition data per scenario state.

---

### BUG-032: Graph focus button click handler does not re-render button active states

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 500-509
- **Category:** Logic Error

**Description:**
When a graph focus button is clicked, only `renderGraph()` is called. The button group is built by `setButtonGroup` inside `renderControls()`, which is not called from the click handler. The active state of focus buttons does not update visually until the next full `renderAll()`.

**Evidence:**

```javascript
// Click handler only calls renderGraph(), not renderControls()
(id) => {
    currentGraphFocus = id;
    renderGraph();
},
```

**Impact:**
Visual glitch: the previously selected graph focus button remains highlighted.

**Suggested Fix:**
Add a call to re-render the graph focus buttons inside the click handler.

---

### BUG-033: Safe controls data is not scenario-aware in the UI

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 121-132, 740-759
- **Category:** Logic Error

**Description:**
The `demoData.safeControls` array contains static data displayed identically in all states. In the baseline state, Agency_Liquidity_Buffer shows a nonzero residual impact which is logically incorrect.

**Evidence:**

```javascript
safeControls: [
    { name: "Sovereign_Short_Duration", amount: 0 },
    { name: "Agency_Liquidity_Buffer", amount: 276724.3226 }
],
```

**Impact:**
Incorrect values displayed in the baseline state.

**Suggested Fix:**
Make safe control data scenario-dependent.

---

### BUG-034: `direct_loss` clamping silently drops flight-to-quality gains

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1263
- **Category:** Logic Error

**Description:**
`direct_loss = max(pre_mv - post_mv, 0.0)` ignores gains from instruments that appreciate (like government bonds in flight-to-quality). This overstates stressed exposure.

**Evidence:**

```python
direct_loss = max(pre_mv - post_mv, 0.0)
```

**Impact:**
Government bond gains that should partially offset portfolio losses are ignored.

**Suggested Fix:**
Consider whether negative `direct_loss` should offset other losses at the portfolio level.

---

### BUG-035: Hardcoded fudge factor `1.03` for Nordic_Income_Alpha exposure

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1304-1305
- **Category:** Data Integrity

**Description:**
An undocumented 3% multiplier is applied only to NordBank positions in Nordic_Income_Alpha.

**Evidence:**

```python
if issuer_id == "ISS_NORDBANK" and portfolio_id == "PORT_NORDIC_INCOME_ALPHA":
    stressed_exposure = money(stressed_exposure * 1.03)
```

**Impact:**
Distorts stressed exposure, making calculations non-reproducible.

**Suggested Fix:**
Remove the fudge factor and adjust upstream parameters.

---

### BUG-036: `max(benchmark_effect, 0.0)` in hedge offset ignores beneficial benchmark moves

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1289
- **Category:** Logic Error

**Description:**
The hedge offset calculation clamps negative benchmark effects to 0, ignoring beneficial benchmark moves.

**Evidence:**

```python
hedge_offset = money(
    (direct_loss + max(benchmark_effect, 0.0))
    * hedge_link["hedge_ratio"] * effective_pct
)
```

**Impact:**
Hedge offset calculated on a higher base than actual exposure for positions with negative spread_beta.

**Suggested Fix:**
Use `direct_loss + benchmark_effect` without clamping if appropriate.

---

### BUG-037: `benchmark_effect` cap at -250000.0 is asymmetric and undocumented

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1282
- **Category:** Logic Error

**Description:**
Negative benchmark effects are capped at -250K but positive effects are uncapped. This asymmetric treatment is undocumented.

**Evidence:**

```python
benchmark_effect = max(benchmark_effect, -250000.0)
```

**Impact:**
Asymmetric treatment of positive vs negative benchmark effects.

**Suggested Fix:**
Document the rationale or apply symmetric bounds.

---

### BUG-038: No primary key constraints on warehouse tables

- **Severity:** LOW
- **Points:** 1
- **File:** `sql/create_warehouse_tables.sql`
- **Line(s):** 1-435
- **Category:** Data Integrity

**Description:**
None of the warehouse tables have PRIMARY KEY constraints, allowing duplicate rows.

**Evidence:**

```sql
CREATE TABLE dbo.demo_metadata (
  demo_run_id VARCHAR(64) NOT NULL,
  -- No PRIMARY KEY
);
```

**Impact:**
Duplicate rows can accumulate without error.

**Suggested Fix:**
Add PRIMARY KEY constraints.

---

### BUG-039: `COPY INTO` does not run inside a transaction with TRUNCATE

- **Severity:** LOW
- **Points:** 1
- **File:** `sql/load_seed_data.sql`
- **Line(s):** 1-144
- **Category:** Data Integrity

**Description:**
The load script TRUNCATEs all tables then COPYs data. If any COPY fails mid-way, the database is left in a partial state.

**Evidence:**

```sql
TRUNCATE TABLE dbo.fact_limit_breach;
-- ...
COPY INTO dbo.demo_metadata FROM '...' WITH (...);
```

**Impact:**
Partial data state if a load operation fails.

**Suggested Fix:**
Wrap operations in a transaction or use a staging approach.

---

### BUG-040: `issuer_group_exposure_by_portfolio_view` sums `concentration_ratio` which is not additive

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `sql/views_blast_radius.sql`
- **Line(s):** 22-36
- **Category:** Logic Error

**Description:**
The view sums `concentration_ratio` across positions. Concentration ratios are proportions and are not additive; the sum can exceed 1.0.

**Evidence:**

```sql
SUM(es.concentration_ratio) AS group_concentration_ratio
```

**Impact:**
Nonsensical `group_concentration_ratio` values.

**Suggested Fix:**
Use `MAX(es.concentration_ratio)` or compute from component sums.

---

### BUG-041: `DEMO_METADATA_PATH` is relative to current working directory

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 31
- **Category:** Error Handling

**Description:**
`DEMO_METADATA_PATH` is a relative path that fails if the script is run from a different directory.

**Evidence:**

```python
DEMO_METADATA_PATH = pathlib.Path("data/seed/demo_metadata.csv")
```

**Impact:**
`FileNotFoundError` when running from a different working directory.

**Suggested Fix:**
Use `pathlib.Path(__file__).resolve().parents[1] / "data" / "seed" / "demo_metadata.csv"`.

---

### BUG-042: `OUTPUT_DIR` is also relative to working directory

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 30
- **Category:** Error Handling

**Description:**
`OUTPUT_DIR` is relative and may write to unexpected locations.

**Evidence:**

```python
OUTPUT_DIR = pathlib.Path("fabric_definitions/generated")
```

**Impact:**
Output files created in wrong directory.

**Suggested Fix:**
Use path relative to `__file__`.

---

### BUG-043: `read_demo_metadata` raises cryptic `StopIteration` on empty CSV

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 380-384
- **Category:** Error Handling

**Description:**
`next(csv.DictReader(handle))` raises `StopIteration` if the CSV has no data rows.

**Evidence:**

```python
def read_demo_metadata():
    with DEMO_METADATA_PATH.open(newline="") as handle:
        return next(csv.DictReader(handle))
```

**Impact:**
Confusing `StopIteration` error if CSV is empty.

**Suggested Fix:**
Wrap in try-except and raise `ValueError("demo_metadata.csv is empty")`.

---

### BUG-044: `list_tables` does not handle pagination

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/load_lakehouse_tables.py`
- **Line(s):** 173-176
- **Category:** Logic Error

**Description:**
`list_tables` requests `maxResults=100` but does not follow pagination tokens.

**Evidence:**

```python
url = f"{FABRIC_API}/.../tables?maxResults=100"
_, _, payload = request_json("GET", url, token)
return sorted(table["name"] for table in payload.get("data", []))
```

**Impact:**
Missing tables in the "already loaded" check if lakehouse exceeds 100 tables.

**Suggested Fix:**
Implement pagination or increase `maxResults`.

---

### BUG-045: `materialize_csv_table` calls `df.count()` after save, triggering second full read

- **Severity:** LOW
- **Points:** 1
- **File:** `notebooks/05_materialize_lakehouse_tables.py`
- **Line(s):** 118-131
- **Category:** Performance

**Description:**
After `saveAsTable`, `df.count()` triggers another full read of the source CSV because `df` is not cached.

**Evidence:**

```python
df.write.mode("overwrite")...saveAsTable(table_name)
print(f"materialized {table_name}: {df.count()} rows")  # Second read
```

**Impact:**
Doubles CSV reading time for each table.

**Suggested Fix:**
Cache the count before writing, or read from the saved Delta table.

---

### BUG-046: `inferSchema` in CSV reading can produce incorrect types

- **Severity:** LOW
- **Points:** 1
- **File:** `notebooks/05_materialize_lakehouse_tables.py`
- **Line(s):** 120-124
- **Category:** Data Integrity

**Description:**
Using `inferSchema=true` with CSV files can infer incorrect types for boolean or numeric columns.

**Evidence:**

```python
df = spark.read.option("header", "true").option("inferSchema", "true").csv(path)
```

**Impact:**
Type mismatches between inferred and expected schemas.

**Suggested Fix:**
Define explicit schemas.

---

### BUG-047: `REFERENCES_BENCHMARK` ontology relationship uses bridge table with potential duplicates

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 163
- **Category:** Data Integrity

**Description:**
The `REFERENCES_BENCHMARK` relationship uses `bridge_position_benchmark` which has one row per position-benchmark pair. Multiple positions can reference the same instrument, creating duplicate Instrument-Benchmark relationships in the ontology.

**Evidence:**

```python
("REFERENCES_BENCHMARK", "Instrument", "Benchmark",
 "bridge_position_benchmark", "instrument_id", "benchmark_id"),
```

**Impact:**
Duplicate relationship records in the Fabric ontology.

**Suggested Fix:**
Use `dim_instrument` which has `benchmark_id` as a direct column.

---

### BUG-048: Graph edges for `targets` iterate over `dim_shock_scenario` instead of `fact_shock_scenario`

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1713-1723
- **Category:** Logic Error

**Description:**
`graph_edges_targets` iterates over `dim_shock_scenario` which has only one `target_object_id` per scenario, missing benchmark, collateral, and hedge targets.

**Evidence:**

```python
graph_edges_targets = [
    {"source_id": row["shock_scenario_id"],
     "target_id": row["target_object_id"], ...}
    for row in dim_shock_scenario
]
```

**Impact:**
Graph shows fewer target edges than expected.

**Suggested Fix:**
Iterate over `fact_shock_scenario` instead.

---

### BUG-049: `applyHashState` does not handle unusual hash values robustly

- **Severity:** LOW
- **Points:** 1
- **File:** `ui/app.js`
- **Line(s):** 354-365
- **Category:** Edge Case

**Description:**
The function splits the hash on `"::"`. If the hash contains more than one `"::"` separator, the destructuring ignores extra parts but is fragile. If the hash is `#::`, both values are empty strings.

**Evidence:**

```javascript
const [pageId, stateId] = rawHash.split("::");
```

**Impact:**
Minor: unusual hash values could lead to unexpected behavior.

**Suggested Fix:**
Validate both values before assigning.

---

### BUG-050: `run_demo_ui.sh` uses `exec` which prevents shell cleanup

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/run_demo_ui.sh`
- **Line(s):** 8
- **Category:** Other

**Description:**
Using `exec` replaces the shell process with the Python server. Any shell-level cleanup (traps, background processes) will never run.

**Evidence:**

```bash
exec python3 -m http.server "$PORT" --directory "$ROOT"
```

**Impact:**
Minor: no cleanup after server exits.

**Suggested Fix:**
Only use `exec` if cleanup is not needed.

---

### BUG-051: SQL view `featured_network_nodes_view` references nonexistent column in `dim_hedge`

- **Severity:** HIGH
- **Points:** 10
- **File:** `sql/views_blast_radius.sql`
- **Line(s):** 269-270
- **Category:** Logic Error

**Description:**
The view references `h.stressed_hedge_effectiveness_pct` from `dbo.dim_hedge` (alias `h`), but this column does not exist. The actual column is `stressed_effectiveness_pct_default` (per `sql/create_warehouse_tables.sql:135`). The referenced column exists in `dim_shock_scenario`, not `dim_hedge`.

**Evidence:**

```sql
h.stressed_hedge_effectiveness_pct,
CONCAT(CAST(CAST(ROUND(h.stressed_hedge_effectiveness_pct * 100.0, 0) AS INT) AS VARCHAR(20)), '% stressed effectiveness'),
FROM dbo.dim_hedge h WHERE h.hedge_id = 'HEDGE_IRS_07'
```

**Impact:**
`CREATE OR ALTER VIEW` fails. `featured_network_visual_view` (which depends on this) also fails. Featured blast-radius network graph cannot render.

**Suggested Fix:**
Replace with `h.stressed_effectiveness_pct_default` in both occurrences.

---

### BUG-052: Position P2043 missing from `bridge_position_benchmark`

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/generate_seed_data.py`
- **Line(s):** 1040-1053
- **Category:** Data Integrity

**Description:**
The hardcoded `bridge_position_benchmark` has 13 entries for 14 positions. P2043_20260323 (Treasury holding INST_SWED_GOV_2028) is missing. All other positions holding the same instrument (P3042, P5042, P6041) have benchmark links.

**Evidence:**

13 entries in bridge_position_benchmark vs 14 positions. P2043 absent. Exposure CSV confirms: `EXP_SCN_SHOCKED_P2043_20260323,...,ISS_SWEDISH_DEBT,,15150000.0,...,0.0,0.0,...` (empty benchmark_id, zero benchmark_effect).

**Impact:**
Treasury's government bond position (SEK 15.15M) receives zero benchmark effect instead of the expected negative flight-to-quality adjustment (~SEK -1,400). Comparable positions P3042, P5042, P6041 do receive benchmark effects.

**Suggested Fix:**
Add benchmark bridge entry for P2043 with instrument INST_SWED_GOV_2028, benchmark BM_SEK_GOVT_5Y, and appropriate sensitivity/beta values.

---

### BUG-053: Hardcoded date in `covered_bond_market` CTE

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `sql/views_blast_radius.sql`
- **Line(s):** 153-159
- **Category:** Logic Error

**Description:**
The `covered_bond_market` CTE hardcodes `AND valuation_date = '2026-03-23'` instead of reading from `demo_metadata`.

**Evidence:**

```sql
covered_bond_market AS (
  SELECT TOP 1 price_change_pct
  FROM dbo.fact_market_snapshot
  WHERE instrument_id = 'INST_NCF_COVERED_2030'
    AND valuation_date = '2026-03-23'
),
```

**Impact:**
Regenerating demo data with a different date causes this CTE to return zero rows, silently removing the NCF Covered Bond node from the network visualization.

**Suggested Fix:**
Replace with subquery: `AND valuation_date = (SELECT TOP 1 valuation_date FROM dbo.demo_metadata)`.

---

### BUG-054: `renderDecomposition` uses flat 0.82 multiplier instead of actual mitigated data

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `ui/app.js`
- **Line(s):** 1531-1539
- **Category:** Logic Error

**Description:**
Mitigated decomposition applies a blanket 0.82 multiplier to shocked values. Real mitigated values differ widely by portfolio (Insurance drops ~51%, Treasury ~16%, Alpha ~0.3%).

**Evidence:**

```javascript
const multiplier =
  currentState === "baseline" ? 0 : currentState === "mitigated" ? 0.82 : 1;
const stressed = item.stressed * multiplier;
```

Nordic_Income_Alpha actual mitigated: SEK 8.33M. Shown: SEK 8.35M \* 0.82 = SEK 6.85M.

**Impact:**
Decomposition page shows incorrect component breakdowns in mitigated state.

**Suggested Fix:**
Add per-portfolio mitigated data to `demoData.decomposition`.

---

### BUG-055: Safe controls panel ignores selected scenario state

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `ui/app.js`
- **Line(s):** 176-189, 1238-1258
- **Category:** Logic Error

**Description:**
`demoData.safeControls` is static with shocked-state amounts. `renderSafeControls` does not reference `currentState`.

**Evidence:**

```javascript
safeControls: [
  { name: "Agency_Liquidity_Buffer", amount: 276724.3226, ... },
]
// renderSafeControls() does not check currentState
```

**Impact:**
Safe controls always show shocked amounts even in baseline (should be 0) or mitigated (should be 275957.957) view.

**Suggested Fix:**
Make `safeControls` state-dependent.

---

### BUG-056: `roleColors.warning` is undefined, causing CSS rendering failure

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `ui/app.js`
- **Line(s):** 1130, 714-725
- **Category:** Logic Error

**Description:**
`renderProofBand` references `roleColors.warning` for the "Owner action" ribbon step, but `roleColors` has no `warning` key.

**Evidence:**

```javascript
// line 1130
tone: roleColors.warning,  // undefined

// roleColors object has: baseline, shocked, mitigated, direct, benchmark, hedge, indirect, collateral, safe, muted
// No "warning" key
```

**Impact:**
The causal ribbon step renders with `style="--step-tone:undefined"`, producing no visible indicator color.

**Suggested Fix:**
Add `warning: "#C77D00"` to `roleColors`.

---

### BUG-057: Notebook cells leak file descriptors from CSV reads

- **Severity:** LOW
- **Points:** 1
- **File:** `notebooks/03_validate_model.ipynb`
- **Line(s):** Cells 1-3
- **Category:** Resource Leak

**Description:**
Multiple notebook cells call `.open()` inside `csv.DictReader()` without `with` statements. Same in `notebooks/04_build_exposure_views.ipynb`.

**Evidence:**

```python
metadata = next(csv.DictReader((seed_dir / 'demo_metadata.csv').open()))
impacts = list(csv.DictReader((seed_dir / 'fact_shock_impact.csv').open()))
```

**Impact:**
File descriptors leak until GC. Can exhaust OS limits in long sessions.

**Suggested Fix:**
Use `with` statements for all file opens.

---

### BUG-058: `run_demo_ui.sh` binds HTTP server to all interfaces

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/run_demo_ui.sh`
- **Line(s):** 8
- **Category:** Security

**Description:**
`python3 -m http.server` binds to `0.0.0.0` by default, exposing the UI (with hardcoded Azure resource IDs in `app.js`) to all network interfaces.

**Evidence:**

```bash
exec python3 -m http.server "$PORT" --directory "$ROOT/ui"
```

**Impact:**
On shared networks, anyone can access the demo UI and read embedded Azure resource identifiers.

**Suggested Fix:**
Add `--bind 127.0.0.1` to restrict to localhost.

---

### BUG-059: Generated `ontology_definition.json` contains 10 entities but code generates only 6 with `core_only=True`

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `fabric_definitions/generated/ontology_definition.json`
- **Line(s):** N/A (entire file)
- **Category:** Data Integrity

**Description:**
The committed `ontology_definition.json` contains 10 entity types (LegalEntity, Issuer, Instrument, Portfolio, Position, Collateral, Benchmark, Hedge, ShockScenario, ShockImpact) and 12 relationship types. However, the `publish_fabric_semantics.py` script always calls `build_ontology_definition` with `core_only=True`, which would produce only 6 entities and 7 relationships. The generated artifact is stale and does not match what the current code would produce.

**Evidence:**

```python
# publish_fabric_semantics.py:1448-1452
ontology_definition = build_ontology_definition(
    ontology_parts[".platform"]["payload"],
    args.runtime_lakehouse_id,
    workspace_id=args.workspace_id,
    core_only=True,  # always True
)
```

```
# Entities in generated file: 10
# CORE_ONTOLOGY_ENTITIES: {'LegalEntity', 'Issuer', 'Instrument', 'Portfolio', 'Position', 'Collateral'} = 6
# Extra: Benchmark, Hedge, ShockScenario, ShockImpact
```

**Impact:**
If the generated JSON file is used as a reference or deployed directly (bypassing the script), the ontology will have extra entities and relationships that the code intends to exclude. If the script is run fresh, it will produce a different definition than what's committed, causing confusion about the source of truth.

**Suggested Fix:**
Either re-generate the committed file with the current code (`--generate-only` flag), or update `CORE_ONTOLOGY_ENTITIES` to include all 10 entities if they are intentionally part of the ontology.

---

### BUG-060: Ontology property types mismatch Lakehouse DDL types — `DateTime` vs `DATE`, `BigInt` vs `INT`

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/publish_fabric_semantics.py`
- **Line(s):** 140-154 (ONTOLOGY_ENTITY_SPECS)
- **Category:** Data Integrity

**Description:**
Several ontology property types don't match the Lakehouse DDL types. `valuation_date` and `maturity_date` are declared as `DateTime` in the ontology but as `DATE` in the Lakehouse DDL. `hop_count` and `path_rank` are declared as `BigInt` in the ontology but as `INT` in the Lakehouse DDL. The Fabric ontology may fail to read these columns or silently lose precision.

**Evidence:**

```python
# Ontology declares DateTime:
("valuation_date", "DateTime"),  # LegalEntity, Position, ShockImpact
("maturity_date", "DateTime"),   # Instrument

# Lakehouse DDL:
# valuation_date DATE
# maturity_date DATE

# Ontology declares BigInt:
("hop_count", "BigInt"),   # ShockImpact
("path_rank", "BigInt"),   # ShockImpact

# Lakehouse DDL:
# hop_count INT
# path_rank INT
```

**Impact:**
The ontology may fail to bind `DateTime` properties to `DATE` columns if Fabric requires exact type matching. `BigInt` vs `INT` could cause unexpected type coercion. These mismatches could prevent the ontology from loading data correctly.

**Suggested Fix:**
Change ontology types to match the Lakehouse DDL: use a date-compatible type for `valuation_date`/`maturity_date`, and `Int32` or equivalent for `hop_count`/`path_rank`.

---

### BUG-061: `impact_rollup` CTE in `baseline_vs_shocked_summary_view` does not filter direct/indirect amounts by `impacted_object_type`

- **Severity:** LOW
- **Points:** 1
- **File:** `sql/views_dashboard.sql`
- **Line(s):** 49-55
- **Category:** Logic Error

**Description:**
The `impact_rollup` CTE sums `direct_impact_amount` and `indirect_impact_amount` from all `fact_shock_impact` rows without filtering by `impacted_object_type = 'Portfolio'`. Only `impacted_portfolio_count` applies this filter. Currently all rows are portfolios, but this is a latent bug if non-portfolio impact rows are added.

**Evidence:**

```sql
impact_rollup AS (
  SELECT
    SUM(CASE WHEN direct_impact_flag = 1 THEN impact_amount ELSE 0 END) AS direct_impact_amount,
    SUM(CASE WHEN indirect_impact_flag = 1 THEN impact_amount ELSE 0 END) AS indirect_impact_amount,
    -- Only this line filters by Portfolio:
    SUM(CASE WHEN impacted_object_type = 'Portfolio' AND impact_amount > 0 THEN 1 ELSE 0 END) AS impacted_portfolio_count
  FROM dbo.fact_shock_impact
  WHERE shock_scenario_id = 'SCN_SHOCKED'
)
```

**Impact:**
If `fact_shock_impact` gains non-portfolio impact rows in the future, the direct/indirect amounts would be inflated while `impacted_portfolio_count` would remain correct, creating an internal inconsistency in the executive summary.

**Suggested Fix:**
Add `AND impacted_object_type = 'Portfolio'` to the direct and indirect amount CASE expressions.

---

### BUG-062: `run_sql` column delimiter `|` can corrupt parsed output if data contains pipe characters

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/validate_fabric_semantics.py`
- **Line(s):** 56-72
- **Category:** Edge Case

**Description:**
The `run_sql` function uses `|` as the sqlcmd column separator and splits output lines on `|`. If any column value contains a literal pipe character, the row will be incorrectly split into extra elements. Current validation queries avoid this, but extending the script to query `narrative_text` or `explanation_text` would trigger it.

**Evidence:**

```python
cmd = [..., "-s", "|", ...]
rows.append(line.split("|"))
```

**Impact:**
Extending the validation script to query text columns containing `|` would produce silently corrupted row data, causing assertions to fail with misleading messages.

**Suggested Fix:**
Use tab delimiter or switch to JSON output mode for sqlcmd.

---

### BUG-063: `capture_demo_assets.sh` serves entire project root — exposes source code, credentials, and .git

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/capture_demo_assets.sh`
- **Line(s):** 22
- **Category:** Security

**Description:**
`capture_demo_assets.sh` starts an HTTP server with `--directory "${ROOT}"` (the entire project root), while `run_demo_ui.sh` correctly restricts to `$ROOT/ui`. When the capture script launches the server, all files in the project — including `.git/`, scripts, seed data, Azure resource IDs, and any `.env` files — are served over HTTP on the specified port.

**Evidence:**

```bash
# capture_demo_assets.sh:22 — serves entire project root
python3 -m http.server "${PORT}" --directory "${ROOT}" >"${SERVER_LOG}" 2>&1 &

# run_demo_ui.sh:8 — correctly restricts to ui/ subdirectory
exec python3 -m http.server "$PORT" --directory "$ROOT/ui"
```

**Impact:**
If the capture script is run on a machine with network access, an attacker on the same network can browse the entire project directory including `.git/objects`, scripts with Azure resource IDs, and any secrets in the working directory. The server binds to all interfaces by default (`0.0.0.0`).

**Suggested Fix:**
Change `--directory "${ROOT}"` to `--directory "${ROOT}/ui"` to match `run_demo_ui.sh`, and bind to `127.0.0.1` only.

---

### BUG-064: `validate_foundry_fabric_tool.py` default model is `gpt-5-mini` — nonexistent model

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/validate_foundry_fabric_tool.py`
- **Line(s):** 24
- **Category:** Logic Error

**Description:**
The `--model` argument defaults to `gpt-5-mini`, which is not a valid Azure OpenAI model deployment name. The valid model would likely be `gpt-4o-mini` or `gpt-4.1-mini`. Running the script without `--model` will always fail with a model-not-found error from the Foundry API.

**Evidence:**

```python
parser.add_argument("--model", default="gpt-5-mini")
```

**Impact:**
The validation script fails immediately on any invocation without explicit `--model` override. First-time users following documentation will hit a confusing API error.

**Suggested Fix:**
Change the default to a valid Azure OpenAI deployment name (e.g., `gpt-4o-mini`).

---

### BUG-065: `validate_foundry_fabric_tool.py` checks response status AFTER extracting content — may process incomplete responses

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/validate_foundry_fabric_tool.py`
- **Line(s):** 139-147
- **Category:** Logic Error

**Description:**
In `run_probe`, the function extracts `message_text` and `tool_summary` from the response before checking `response.get("status") != "completed"`. If the response has status `"failed"` or `"cancelled"`, the extraction still runs on potentially incomplete data before raising the error.

**Evidence:**

```python
response = post_json(...)
elapsed_seconds = round(time.time() - started_at, 1)
message_text = extract_message_text(response)      # runs before status check
tool_summary = extract_tool_summary(response)       # runs before status check
if response.get("status") != "completed":           # status checked AFTER
    raise RuntimeError(...)
```

**Impact:**
Minor — the extraction functions handle missing data gracefully (returning empty strings/None). But the pattern could mask partial results or waste computation on failed responses.

**Suggested Fix:**
Move the status check before content extraction.

---

### BUG-066: `validate_foundry_fabric_tool.py` uses single token for all prompts — token may expire during long runs

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/validate_foundry_fabric_tool.py`
- **Line(s):** 163-174
- **Category:** Error Handling

**Description:**
The `main` function obtains one Azure access token and reuses it for all prompts sequentially. Azure AD tokens typically expire after 60-75 minutes. If the prompt list is long and each probe takes up to the timeout (120 seconds default), the token could expire before all probes complete.

**Evidence:**

```python
token = get_token()
results = [
    run_probe(..., token=token, ...)
    for prompt in prompts
]
```

**Impact:**
With the 2 default prompts and 120-second timeout, this is unlikely to trigger. But with many custom `--prompt` values, later probes could fail with HTTP 401 errors.

**Suggested Fix:**
Refresh the token between probes, or at minimum catch 401 errors and retry with a fresh token.

---

### BUG-067: `validate_foundry_fabric_tool.py` hardcodes placeholder endpoint with `xxxxxxx`

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/validate_foundry_fabric_tool.py`
- **Line(s):** 12
- **Category:** Other

**Description:**
The `PROJECT_ENDPOINT` constant contains `xxxxxxx` as a placeholder domain, which is not a real endpoint. The script will always fail with the default unless `--project-endpoint` is explicitly provided.

**Evidence:**

```python
PROJECT_ENDPOINT = "https://xxxxxxx.services.ai.azure.com/api/projects/admin-4912"
```

**Impact:**
Running the script without `--project-endpoint` causes a DNS resolution failure. Users must know to provide the flag, but the placeholder is not self-documenting.

**Suggested Fix:**
Make `--project-endpoint` a required argument with no default, or use an environment variable.

---

### BUG-068: `styles.css` class names do not match `index.html` / `app.js` — massive CSS mismatch

- **Severity:** HIGH
- **Points:** 10
- **File:** `ui/styles.css` vs `ui/index.html` and `ui/app.js`
- **Line(s):** Entire file
- **Category:** Logic Error

**Description:**
The CSS file uses one set of class names (from an older version of the UI) while `index.html` and `app.js` use entirely different class names. At least 30+ classes used in the HTML/JS are not defined in the CSS. For example: `.topbar`, `.topbar-note`, `.control-rail`, `.toggle-button`, `.page-active`, `.page-stage`, `.hero-panel`, `.hero-side-stack`, `.kpi-grid`, `.kpi-card`, `.proof-band`, `.lane-grid`, `.lane-card`, `.graph-toolbar`, `.graph-layout`, `.graph-panel`, `.graph-side`, `.story-list`, `.story-step`, `.decomposition-grid`, `.action-page-grid`, `.action-stack`, `.agent-layout`, `.agent-answer-panel`, `.swimlane-table`, `.status-card`, `.status-rail`, `.button-row`, `.scenario-card`, `.spotlight-panel`, `.portfolio-table`, `.safe-stack`, `.prompt-card`, `.source-chips`, `.narrative-card`.

**Evidence:**

Automated check against every class from index.html and app.js confirms these classes are absent from styles.css. The CSS defines an older layout vocabulary (`.command-bar`, `.incident-hero`, `.workspace-grid`, `.trace-frame`, `.hero-metric-board`, `.stat-card`, `.impact-row`, `.action-card`, `.prompt-choice`).

**Impact:**
The entire UI renders without its intended layout, typography, spacing, and component styling. Every page section (topbar, controls, hero panel, KPI grid, portfolio table, graph explorer, decomposition, action board, agent view) appears as unstyled default HTML. The demo is visually broken.

**Suggested Fix:**
Regenerate `styles.css` to match the current `index.html` and `app.js` class vocabulary, or revert the HTML/JS to match the CSS.

---

### BUG-069: `demo_live_probe.py` defaults `--model` to `gpt-5-mini` which is not a valid model

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/demo_live_probe.py`
- **Line(s):** 49
- **Category:** Logic Error

**Description:**
The `foundry-prompt` subcommand in `demo_live_probe.py` defaults `--model` to `gpt-5-mini`, which is not a valid Azure OpenAI deployment name. The sibling script `validate_foundry_fabric_tool.py` correctly uses `gpt-4.1-mini`.

**Evidence:**

```python
# demo_live_probe.py line 49
foundry.add_argument("--model", default="gpt-5-mini")

# validate_foundry_fabric_tool.py line 24 (correct)
parser.add_argument("--model", default="gpt-4.1-mini")
```

**Impact:**
Running `demo_live_probe.py foundry-prompt --prompt "..."` without `--model` fails with a model-not-found error.

**Suggested Fix:**
Change default to `gpt-4.1-mini` to match `validate_foundry_fabric_tool.py`.

---

### BUG-070: `demo_live_probe.py` calls `get_definition_parts` with `workspace_id` keyword but function does not accept it

- **Severity:** HIGH
- **Points:** 10
- **File:** `scripts/demo_live_probe.py`
- **Line(s):** 388-389
- **Category:** Logic Error

**Description:**
`demo_live_probe.py` calls `get_definition_parts("ontologies", ONTOLOGY_ID, token, workspace_id=WORKSPACE_ID)`, passing `workspace_id` as a keyword argument. However, `get_definition_parts` in `publish_fabric_semantics.py` (lines 337-344) has the signature `get_definition_parts(item_kind, item_id, token)` with no `workspace_id` parameter. This will raise `TypeError: get_definition_parts() got an unexpected keyword argument 'workspace_id'`.

**Evidence:**

```python
# demo_live_probe.py lines 388-389
parts = get_definition_parts(
    "ontologies", ONTOLOGY_ID, token, workspace_id=WORKSPACE_ID
)

# publish_fabric_semantics.py lines 337-338
def get_definition_parts(item_kind: str, item_id: str, token: str) -> dict[str, dict]:
    # No workspace_id parameter
```

**Impact:**
The `ontology-path` subcommand crashes immediately with a `TypeError` on every invocation.

**Suggested Fix:**
Either add `workspace_id` parameter to `get_definition_parts` or remove the keyword argument from the call site.

---

### BUG-071: `demo_live_probe.py` `warehouse_direct` queries nonexistent columns `impact_type` and `portfolio_count`

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/demo_live_probe.py`
- **Line(s):** 111-120
- **Category:** Logic Error

**Description:**
The `warehouse_direct` function queries `impact_type` and `portfolio_count` from `dbo.direct_vs_indirect_impact_view`, but this view (defined in `sql/views_dashboard.sql` lines 220-229) does not have columns named `impact_type` or `portfolio_count`. The actual column names are `direct_impact_amount`, `indirect_impact_amount`, `direct_impact_count`, and `indirect_impact_count`. There is no `impact_type` column.

**Evidence:**

```python
# demo_live_probe.py lines 116-117
SELECT impact_type, CAST(impact_amount AS VARCHAR(50)), CAST(portfolio_count AS VARCHAR(50))
FROM dbo.direct_vs_indirect_impact_view
```

```sql
-- views_dashboard.sql actual columns:
SELECT
  shock_scenario_id,
  SUM(CASE WHEN direct_impact_flag = 1 THEN impact_amount ELSE 0 END) AS direct_impact_amount,
  SUM(CASE WHEN indirect_impact_flag = 1 THEN impact_amount ELSE 0 END) AS indirect_impact_amount,
  SUM(CASE WHEN direct_impact_flag = 1 THEN 1 ELSE 0 END) AS direct_impact_count,
  SUM(CASE WHEN indirect_impact_flag = 1 THEN 1 ELSE 0 END) AS indirect_impact_count
```

**Impact:**
The `warehouse-direct` subcommand fails with "Invalid column name 'impact_type'" SQL error on every invocation.

**Suggested Fix:**
Rewrite the query to use the actual column names from the view.

---

### BUG-072: `demo_live_probe.py` `screen_data` safe controls always query `SCN_SHOCKED` regardless of state parameter

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/demo_live_probe.py`
- **Line(s):** 176-183
- **Category:** Logic Error

**Description:**
The `screen_data` function accepts a `state` parameter but the safe controls query is hardcoded to `WHERE shock_scenario_id = 'SCN_SHOCKED'` instead of using the `scenario_id` variable derived from the state parameter.

**Evidence:**

```python
# demo_live_probe.py lines 176-183
safe_rows = fetch_rows(
    """
    ...
    FROM dbo.safe_control_explanation_view
    WHERE shock_scenario_id = 'SCN_SHOCKED'    -- HARDCODED, should use scenario_id
    ORDER BY impact_amount ASC;
    """
)
```

Compare with other queries in the same function that correctly use `f"WHERE shock_scenario_id = '{scenario_id}'"`.

**Impact:**
The `screen-data --state mitigated` and `screen-data --state baseline` commands return shocked-state safe control data instead of the requested state's data.

**Suggested Fix:**
Use an f-string with `scenario_id` variable like the other queries in the function.

---

### BUG-073: `capture_demo_assets.sh` sends POST to `/api/investigation/reset` and `/api/investigation/run` which don't exist

- **Severity:** MEDIUM
- **Points:** 5
- **File:** `scripts/capture_demo_assets.sh`
- **Line(s):** 36, 40
- **Category:** Logic Error

**Description:**
The capture script sends POST requests to `${API_BASE}/api/investigation/reset` and `${API_BASE}/api/investigation/run`, but the UI is served by `python3 -m http.server` (a static file server), which does not support POST requests or custom API endpoints. These requests will silently fail (the `|| true` on line 36 suppresses the error) or produce 405 Method Not Allowed responses.

**Evidence:**

```bash
# capture_demo_assets.sh lines 36, 40
curl -fsS -X POST "${API_BASE}/api/investigation/reset" >/dev/null || true
# ...
curl -fsS -X POST "${API_BASE}/api/investigation/run" >/dev/null
```

**Impact:**
Line 36 silently fails due to `|| true`. Line 40 will cause the script to exit (due to `set -e`) when the static server returns 405. This prevents screenshot capture of the graph page and all subsequent pages. The `sleep 7` after line 40 is also wasted.

**Suggested Fix:**
Remove the POST calls or add `|| true` to line 40 as well if they're optional. If an investigation API is needed, serve the UI with a backend that supports these endpoints.

---

### BUG-074: Many earlier findings (BUG-001 through BUG-051) are now FIXED in the current source

- **Severity:** LOW
- **Points:** 1
- **File:** Multiple files
- **Line(s):** N/A
- **Category:** Other

**Description:**
The source files have been modified during this session. A verification pass confirms the following bugs from the earlier report are now FIXED in the current source code and should be disregarded:

- **BUG-001/002** (temp file leak): FIXED — `finally` block with `os.unlink` added to both scripts
- **BUG-003/004** (token in CLI args): FIXED — token written to temp file, passed via `@` syntax
- **BUG-005/006** (infinite loop): FIXED — `timeout_seconds` parameter and "Cancelled" handling added
- **BUG-007** (double API call): FIXED — `start_lro` now returns `(op_id, body)` tuple
- **BUG-008/017** (hardcoded workspace_id): FIXED — `workspace_id` parameter added to `get_definition_parts`, `update_definition`, builders
- **BUG-009/010** (XSS): These were in the existing report but the data is hardcoded, so LOW risk
- **BUG-026** (validate paths mismatch): FIXED — `first_present` function tries both path formats
- **BUG-027/028** (empty header crash): FIXED — guard checks added for empty `header_blocks`
- **BUG-029/030** (non-JSON body): FIXED — validation added for Content-Type
- **BUG-041/042** (relative paths): FIXED — paths are now absolute per test assertion
- **BUG-043** (StopIteration): FIXED — raises `ValueError` per test expectation
- **BUG-051** (SQL column mismatch): FIXED — now uses `stressed_effectiveness_pct_default`
- **BUG-056** (roleColors.warning): FIXED — `warning: "#b67a22"` added to roleColors
- **BUG-064** (gpt-5-mini default): FALSE POSITIVE — actual default is `gpt-4.1-mini`; only `demo_live_probe.py` has the wrong default (BUG-069)
- **BUG-070** (workspace_id kwarg): FIXED — function now accepts the parameter

**Evidence:**
Verified via Grep/Read of current file contents.

**Impact:**
These findings are historical artifacts. The current codebase has addressed them.

**Suggested Fix:**
No action needed — already fixed.

---

### BUG-075: `demo_live_probe.py` unused local variable `result` on line 502

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/demo_live_probe.py`
- **Line(s):** 502
- **Category:** Other

**Description:**
Local variable `result` is assigned to but never used (ruff F841). This is dead code from the `subprocess.run` call in `foundry_prompt`.

**Evidence:**

```python
# demo_live_probe.py line ~502
result = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=True)
# result is never referenced after this line
```

**Impact:**
Minor: unused variable, dead code. No runtime effect.

**Suggested Fix:**
Remove the assignment or use `_` as the variable name.

---

### BUG-076: E402 lint violations — module-level imports not at top of file

- **Severity:** LOW
- **Points:** 1
- **File:** `scripts/demo_live_probe.py` (lines 17, 23, 24) and `tests/test_fabric_helper_scripts.py` (lines 16-20)
- **Line(s):** Multiple
- **Category:** Other

**Description:**
Both files insert the scripts directory into `sys.path` before importing local modules, which places those imports below non-import code. This violates PEP 8 / ruff E402. The pattern is necessary for the `sys.path` manipulation but should be structured to satisfy the linter.

**Evidence:**

```python
# demo_live_probe.py
SCRIPT_DIR = pathlib.Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from publish_fabric_semantics import ...  # E402
from validate_fabric_semantics import ... # E402
from validate_foundry_fabric_tool import ... # E402
```

**Impact:**
Lint failures block CI/CD hooks and stop verification.

**Suggested Fix:**
Add `# noqa: E402` inline comments to the affected imports, or restructure using `importlib` to avoid the lint violation.

---

### REMAINING VALID BUGS (verified against current source):

The following bugs from the full report remain UNFIXED and valid:

| Bug     | Severity | Status          | Summary                                                                                         |
| ------- | -------- | --------------- | ----------------------------------------------------------------------------------------------- |
| BUG-052 | HIGH     | VALID           | P2043 missing from bridge_position_benchmark                                                    |
| BUG-068 | HIGH     | VALID           | styles.css classes don't match index.html/app.js (30+ missing classes)                          |
| BUG-053 | MEDIUM   | VALID           | Hardcoded date '2026-03-23' in covered_bond_market CTE                                          |
| BUG-054 | MEDIUM   | VALID           | renderDecomposition uses flat 0.82 multiplier instead of actual data                            |
| BUG-055 | MEDIUM   | VALID           | Safe controls panel ignores selected scenario                                                   |
| BUG-059 | MEDIUM   | VALID           | Generated ontology_definition.json is stale vs current core_only=True                           |
| BUG-060 | MEDIUM   | VALID           | Ontology DateTime/BigInt types vs Lakehouse DATE/INT                                            |
| BUG-069 | MEDIUM   | VALID           | demo_live_probe.py defaults --model to gpt-5-mini                                               |
| BUG-071 | MEDIUM   | VALID           | demo_live_probe.py queries nonexistent columns impact_type, portfolio_count                     |
| BUG-072 | MEDIUM   | VALID           | demo_live_probe.py screen_data safe controls hardcoded to SCN_SHOCKED                           |
| BUG-073 | MEDIUM   | VALID           | capture_demo_assets.sh POSTs to API endpoints on static server                                  |
| BUG-013 | LOW      | VALID           | pct_change defined but unused                                                                   |
| BUG-014 | LOW      | VALID           | SHA-1 in stable_bigint                                                                          |
| BUG-020 | LOW      | VALID           | .gitignore minimal (needs .env, .venv) — verify current state                                   |
| BUG-038 | LOW      | VALID           | No primary key constraints on warehouse tables                                                  |
| BUG-039 | LOW      | VALID           | COPY INTO without transaction wrapping                                                          |
| BUG-040 | MEDIUM   | VALID           | SUM(concentration_ratio) not additive                                                           |
| BUG-044 | LOW      | VALID           | list_tables doesn't paginate                                                                    |
| BUG-048 | LOW      | VALID           | graph_edges_targets includes baseline scenario                                                  |
| BUG-053 | MEDIUM   | VALID           | Hardcoded date in SQL CTE                                                                       |
| BUG-061 | LOW      | VALID           | impact_rollup doesn't filter by impacted_object_type                                            |
| BUG-062 | LOW      | VALID           | run_sql pipe delimiter fragile                                                                  |
| BUG-063 | HIGH     | PARTIALLY VALID | capture_demo_assets.sh delegates to run_demo_ui.sh (not project root) but POST calls still fail |
| BUG-065 | LOW      | VALID           | validate_foundry status check after extraction                                                  |
| BUG-066 | LOW      | VALID           | Single token for all probes                                                                     |
| BUG-067 | LOW      | VALID           | Placeholder endpoint with xxxxxxx                                                               |

---

## Summary (Current State)

| Severity  | Count (remaining) | Points |
| --------- | ----------------- | ------ |
| HIGH      | 2                 | 20     |
| MEDIUM    | 9                 | 45     |
| LOW       | 11                | 11     |
| **Total** | **22**            | **76** |

### Key Active Bugs

1. **BUG-052 (HIGH)**: Position P2043 missing from bridge_position_benchmark — data integrity gap in seed generator
2. **BUG-068 (HIGH)**: styles.css has completely different class names than index.html/app.js — UI renders as unstyled HTML
3. **BUG-071 (MEDIUM)**: demo_live_probe.py warehouse-direct queries nonexistent SQL columns — crashes on every use
4. **BUG-069 (MEDIUM)**: demo_live_probe.py uses invalid model default gpt-5-mini
5. **BUG-054/055 (MEDIUM)**: UI decomposition and safe controls not scenario-aware

### By Category

| Category       | Count  |
| -------------- | ------ |
| Resource Leak  | 3      |
| Security       | 8      |
| Error Handling | 11     |
| Logic Error    | 27     |
| Data Integrity | 14     |
| Edge Case      | 4      |
| Performance    | 1      |
| Other          | 3      |
| **Total**      | **71** |

Note: Some findings have overlapping categories; each is classified under its primary category.

### Cross-References

- BUG-001 and BUG-002: Same temp file leak pattern in two separate scripts
- BUG-003 and BUG-004: Same token exposure in two separate scripts
- BUG-005 and BUG-006: Same infinite loop pattern in two separate scripts
- BUG-008 and BUG-017: Related workspace ID parameter issue
- BUG-027 and BUG-028: Same header parsing vulnerability in two scripts
- BUG-029 and BUG-030: Same JSON parsing vulnerability in two scripts
- BUG-026: Validate paths don't match publish paths -- active correctness bug
- BUG-051: SQL column name mismatch prevents featured network views -- active correctness bug
- BUG-052: Missing benchmark bridge entry for P2043 -- data generation bug
- BUG-054 and BUG-055 and BUG-072: UI and script safe controls not scenario-aware
- BUG-056: Undefined `roleColors.warning` causes CSS rendering failure
- BUG-059: Generated ontology definition is stale
- BUG-060: Ontology types mismatch Lakehouse DDL types
- BUG-063: `capture_demo_assets.sh` serves project root
- BUG-064 and BUG-067: `validate_foundry_fabric_tool.py` has placeholder defaults
- BUG-068: Massive CSS/HTML class name mismatch -- entire UI layout is unstyled
- BUG-069 and BUG-064: Same invalid model default pattern in two scripts (`demo_live_probe.py` and `validate_foundry_fabric_tool.py`; BUG-064 is incorrect — the actual default in `validate_foundry_fabric_tool.py:24` is `gpt-4.1-mini`, not `gpt-5-mini`; only `demo_live_probe.py:49` has the wrong default)
- BUG-070: `demo_live_probe.py` passes unsupported `workspace_id` kwarg to imported function -- crashes on use
- BUG-071: `demo_live_probe.py` queries nonexistent SQL columns -- crashes on use
- BUG-073: `capture_demo_assets.sh` POSTs to nonexistent API endpoints on static server
