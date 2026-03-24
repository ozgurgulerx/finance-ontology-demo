#!/usr/bin/env python3

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time


FABRIC_API = "https://api.fabric.microsoft.com/v1"

CSV_TABLES = [
    "demo_metadata",
    "dim_legal_entity",
    "dim_issuer",
    "dim_counterparty",
    "dim_benchmark",
    "dim_instrument",
    "dim_portfolio",
    "dim_hedge",
    "dim_collateral",
    "dim_corporate_event",
    "dim_shock_scenario",
    "dim_limit",
    "bridge_entity_control",
    "bridge_issuer_entity",
    "bridge_instrument_issuer",
    "fact_position",
    "bridge_position_benchmark",
    "bridge_position_hedge",
    "bridge_position_collateral",
    "bridge_collateral_instrument",
    "bridge_event_target",
    "bridge_counterparty_relationship",
    "fact_market_snapshot",
    "fact_exposure_snapshot",
    "fact_shock_scenario",
    "fact_shock_impact",
    "fact_limit_breach",
]

PARQUET_TABLES = [
    "graph_nodes_benchmark",
    "graph_nodes_collateral",
    "graph_nodes_hedge",
    "graph_nodes_instrument",
    "graph_nodes_issuer",
    "graph_nodes_legal_entity",
    "graph_nodes_limit",
    "graph_nodes_portfolio",
    "graph_nodes_position",
    "graph_nodes_shock_impact",
    "graph_nodes_shock_scenario",
    "graph_edges_breaches",
    "graph_edges_collateral_instrument",
    "graph_edges_controls",
    "graph_edges_hedged_by",
    "graph_edges_holds",
    "graph_edges_impacts",
    "graph_edges_impacts_object",
    "graph_edges_issuer_role_of",
    "graph_edges_issues",
    "graph_edges_position_instrument",
    "graph_edges_references_benchmark",
    "graph_edges_secured_by",
    "graph_edges_targets",
]


def get_token() -> str:
    result = subprocess.run(
        [
            "az",
            "account",
            "get-access-token",
            "--resource",
            "https://api.fabric.microsoft.com",
            "--query",
            "accessToken",
            "-o",
            "tsv",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return result.stdout.strip()


def request_json(
    method: str, url: str, token: str, payload: dict | None = None
) -> tuple[int, dict, dict]:
    temp_paths: list[str] = []
    try:
        headers_file = tempfile.NamedTemporaryFile(
            mode="w+", suffix=".headers", delete=False
        )
        temp_paths.append(headers_file.name)
        body_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False)
        temp_paths.append(body_file.name)
        # Write auth header to a temp file so the token is not visible in process listings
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
            "-H",
            "Content-Type: application/json",
        ]
        if payload is not None:
            payload_file = tempfile.NamedTemporaryFile(
                mode="w+", suffix=".payload.json", delete=False
            )
            temp_paths.append(payload_file.name)
            payload_file.write(json.dumps(payload))
            payload_file.flush()
            payload_file.close()
            cmd.extend(["--data", f"@{payload_file.name}"])
        cmd.append(url)
        headers_file.close()
        body_file.close()
        result = subprocess.run(cmd, capture_output=True, text=True)
        with open(headers_file.name) as f:
            raw_headers = f.read()
        with open(body_file.name) as f:
            raw_body = f.read().strip()
    finally:
        for p in temp_paths:
            try:
                os.unlink(p)
            except OSError:
                pass
    if result.returncode != 0:
        raise RuntimeError(f"{method} {url} failed: {result.stderr.strip()}")
    header_blocks = [block for block in raw_headers.split("\r\n\r\n") if block.strip()]
    if not header_blocks:
        raise RuntimeError(f"{method} {url} failed: empty response headers from curl")
    header_lines = header_blocks[-1].splitlines()
    if not header_lines:
        raise RuntimeError(f"{method} {url} failed: malformed response headers from curl")
    status_line = header_lines[0]
    status_parts = status_line.split()
    if len(status_parts) < 2 or not status_parts[1].isdigit():
        raise RuntimeError(
            f"{method} {url} failed: malformed HTTP status line: {status_line!r}"
        )
    status_code = int(status_parts[1])
    headers: dict[str, str] = {}
    for line in header_lines[1:]:
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        headers[key.strip().lower()] = value.strip()
    if status_code >= 400:
        raise RuntimeError(f"{method} {url} failed: {status_code} {raw_body}")
    if not raw_body:
        body = {}
    else:
        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                f"{method} {url} failed: non-JSON response body: {raw_body[:200]!r}"
            ) from exc
    return status_code, headers, body


def submit_load(
    workspace_id: str,
    lakehouse_id: str,
    table_name: str,
    relative_path: str,
    fmt: str,
    token: str,
) -> str:
    payload = {
        "relativePath": relative_path,
        "pathType": "File",
        "mode": "Overwrite",
        "formatOptions": {"format": fmt},
    }
    if fmt == "Csv":
        payload["formatOptions"]["header"] = True
        payload["formatOptions"]["delimiter"] = ","
    url = f"{FABRIC_API}/workspaces/{workspace_id}/lakehouses/{lakehouse_id}/tables/{table_name}/load"
    status, headers, _ = request_json("POST", url, token, payload)
    if status != 202:
        raise RuntimeError(f"Unexpected status {status} for table {table_name}")
    location = headers.get("location")
    if not location:
        raise RuntimeError(
            f"Load operation for {table_name} did not return a Location header"
        )
    return location.rstrip("/").split("/")[-1]


def wait_for_load(
    workspace_id: str,
    lakehouse_id: str,
    operation_id: str,
    table_name: str,
    token: str,
    timeout_seconds: int = 600,
) -> None:
    url = f"{FABRIC_API}/operations/{operation_id}"
    deadline = time.monotonic() + timeout_seconds
    while True:
        _, _, payload = request_json("GET", url, token)
        status = payload.get("status", payload.get("Status"))
        percent = payload.get("percentComplete", payload.get("PercentComplete"))
        if status in (3, "Succeeded", "Success"):
            print(f"{table_name}: loaded ({percent}%)", flush=True)
            return
        if status in (4, "Failed", "Cancelled"):
            raise RuntimeError(
                f"{table_name}: load failed (status={status}): {json.dumps(payload)}"
            )
        if time.monotonic() > deadline:
            raise RuntimeError(
                f"{table_name}: timed out after {timeout_seconds}s (last status={status})"
            )
        print(f"{table_name}: loading ({percent}%)", flush=True)
        time.sleep(5)


def list_tables(workspace_id: str, lakehouse_id: str, token: str) -> list[str]:
    url = f"{FABRIC_API}/workspaces/{workspace_id}/lakehouses/{lakehouse_id}/tables?maxResults=100"
    _, _, payload = request_json("GET", url, token)
    return sorted(table["name"] for table in payload.get("data", []))


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--workspace-id", default="fc271363-e244-42cf-a569-4517ddf4772e"
    )
    parser.add_argument("--lakehouse-id", required=True)
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    token = get_token()
    existing_tables = set(list_tables(args.workspace_id, args.lakehouse_id, token))
    for table_name in CSV_TABLES:
        if table_name in existing_tables:
            print(f"{table_name}: already loaded", flush=True)
            continue
        op_id = submit_load(
            args.workspace_id,
            args.lakehouse_id,
            table_name,
            f"Files/seed/{table_name}.csv",
            "Csv",
            token,
        )
        wait_for_load(args.workspace_id, args.lakehouse_id, op_id, table_name, token)
    for table_name in PARQUET_TABLES:
        if table_name in existing_tables:
            print(f"{table_name}: already loaded", flush=True)
            continue
        op_id = submit_load(
            args.workspace_id,
            args.lakehouse_id,
            table_name,
            f"Files/graph_exports/{table_name}.parquet",
            "Parquet",
            token,
        )
        wait_for_load(args.workspace_id, args.lakehouse_id, op_id, table_name, token)
    tables = list_tables(args.workspace_id, args.lakehouse_id, token)
    print(f"Lakehouse tables: {len(tables)}", flush=True)
    print("\n".join(tables), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
