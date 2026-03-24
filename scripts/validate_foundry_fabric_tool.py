#!/usr/bin/env python3

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request


PROJECT_ENDPOINT = (
    os.getenv("FOUNDRY_PROJECT_ENDPOINT")
    or os.getenv("AZURE_AI_PROJECT_ENDPOINT")
    or os.getenv("PROJECT_ENDPOINT")
    or ""
)
PROJECT_CONNECTION_ID = (
    os.getenv("FABRIC_PROJECT_CONNECTION_ID")
    or os.getenv("FOUNDRY_PROJECT_CONNECTION_ID")
    or os.getenv("PROJECT_CONNECTION_ID")
    or os.getenv("MCP_PROJECT_CONNECTION_ID")
    or ""
)
DEFAULT_PROMPTS = [
    "Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.",
    "Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?",
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--project-endpoint", default=PROJECT_ENDPOINT or None)
    parser.add_argument(
        "--project-connection-id", default=PROJECT_CONNECTION_ID or None
    )
    parser.add_argument("--model", default="gpt-5.4-nano")
    parser.add_argument("--timeout", type=int, default=120)
    parser.add_argument("--prompt", action="append", dest="prompts")
    return parser.parse_args()


def is_placeholder(value: str | None) -> bool:
    normalized = str(value or "").strip()
    return (
        not normalized
        or "xxxxxxx" in normalized.lower()
        or "<" in normalized
        or "your-project" in normalized.lower()
    )


def resolve_project_endpoint(candidate: str | None = None) -> str:
    endpoint = str(candidate or PROJECT_ENDPOINT).strip()
    if is_placeholder(endpoint):
        raise RuntimeError(
            "Foundry project endpoint is not configured. Set FOUNDRY_PROJECT_ENDPOINT "
            "or pass --project-endpoint."
        )
    return endpoint


def resolve_project_connection_id(candidate: str | None = None) -> str:
    connection_id = str(candidate or PROJECT_CONNECTION_ID).strip()
    if is_placeholder(connection_id):
        raise RuntimeError(
            "Foundry Fabric project connection ID is not configured. Set "
            "FABRIC_PROJECT_CONNECTION_ID or pass --project-connection-id."
        )
    return connection_id


def get_token() -> str:
    result = subprocess.run(
        [
            "az",
            "account",
            "get-access-token",
            "--scope",
            "https://ai.azure.com/.default",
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


def post_json(url: str, token: str, payload: dict, timeout: int) -> dict:
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raw_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code}: {raw_body}") from exc


def extract_message_text(payload: dict) -> str:
    for item in payload.get("output", []):
        if item.get("type") != "message":
            continue
        for content in item.get("content", []):
            if content.get("type") == "output_text":
                return content.get("text", "")
    return ""


def extract_tool_summary(payload: dict) -> dict:
    summary = {
        "tool_call_status": None,
        "tool_output_status": None,
        "data_agent_url": None,
    }
    for item in payload.get("output", []):
        if item.get("type") == "fabric_dataagent_preview_call":
            summary["tool_call_status"] = item.get("status")
        if item.get("type") == "fabric_dataagent_preview_call_output":
            summary["tool_output_status"] = item.get("status")
            raw_output = item.get("output")
            if not raw_output:
                continue
            try:
                decoded = json.loads(raw_output)
            except json.JSONDecodeError:
                continue
            for document in decoded.get("documents", []):
                metadata = document.get("metadata")
                if not metadata:
                    continue
                try:
                    metadata_obj = json.loads(metadata)
                except json.JSONDecodeError:
                    continue
                data_agent_url = metadata_obj.get("data_agent_url")
                if data_agent_url:
                    summary["data_agent_url"] = data_agent_url
                    break
    return summary


def run_probe(
    project_endpoint: str,
    project_connection_id: str,
    model: str,
    prompt: str,
    token: str,
    timeout: int,
) -> dict:
    started_at = time.time()
    payload = {
        "model": model,
        "input": prompt,
        "tool_choice": "required",
        "tools": [
            {
                "type": "fabric_dataagent_preview",
                "fabric_dataagent_preview": {
                    "project_connections": [
                        {
                            "project_connection_id": project_connection_id,
                        }
                    ]
                },
            }
        ],
    }
    response = post_json(
        f"{project_endpoint}/openai/v1/responses", token, payload, timeout
    )
    elapsed_seconds = round(time.time() - started_at, 1)
    message_text = extract_message_text(response)
    tool_summary = extract_tool_summary(response)
    if response.get("status") != "completed":
        raise RuntimeError(f"Foundry response status was {response.get('status')}")
    if tool_summary["tool_call_status"] != "completed":
        raise RuntimeError(
            f"Fabric tool call status was {tool_summary['tool_call_status']}"
        )
    if tool_summary["tool_output_status"] != "completed":
        raise RuntimeError(
            f"Fabric tool output status was {tool_summary['tool_output_status']}"
        )
    if not tool_summary["data_agent_url"]:
        raise RuntimeError("Fabric tool output did not include a data agent URL")
    return {
        "prompt": prompt,
        "response_id": response.get("id"),
        "status": response.get("status"),
        "elapsed_seconds": elapsed_seconds,
        "data_agent_url": tool_summary["data_agent_url"],
        "message_preview": message_text[:600],
    }


def main() -> int:
    args = parse_args()
    prompts = args.prompts or DEFAULT_PROMPTS
    project_endpoint = resolve_project_endpoint(args.project_endpoint)
    project_connection_id = resolve_project_connection_id(args.project_connection_id)
    token = get_token()
    results = [
        run_probe(
            project_endpoint=project_endpoint,
            project_connection_id=project_connection_id,
            model=args.model,
            prompt=prompt,
            token=token,
            timeout=args.timeout,
        )
        for prompt in prompts
    ]
    print(
        json.dumps(
            {
                "project_endpoint": project_endpoint,
                "project_connection_id": project_connection_id,
                "model": args.model,
                "results": results,
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
