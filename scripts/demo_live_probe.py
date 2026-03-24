#!/usr/bin/env python3

import argparse
import base64
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time

SCRIPT_DIR = pathlib.Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from publish_fabric_semantics import (  # noqa: E402
    ONTOLOGY_ID,
    WORKSPACE_ID,
    get_definition_parts,
    get_token,
)
from validate_fabric_semantics import WAREHOUSE_DATABASE, WAREHOUSE_SERVER, run_sql  # noqa: E402
from validate_foundry_fabric_tool import (  # noqa: E402
    extract_message_text,
    extract_tool_summary,
    PROJECT_ENDPOINT,
    PROJECT_CONNECTION_ID,
    get_token as get_foundry_token,
    resolve_project_connection_id,
    resolve_project_endpoint,
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command", required=True)

    subparsers.add_parser("warehouse-detect")
    subparsers.add_parser("warehouse-direct")
    subparsers.add_parser("ontology-path")
    screen = subparsers.add_parser("screen-data")
    screen.add_argument(
        "--state",
        choices=["baseline", "shocked", "mitigated"],
        required=True,
    )

    foundry = subparsers.add_parser("foundry-prompt")
    foundry.add_argument("--prompt", required=True)
    foundry.add_argument("--model", default="gpt-5.4-nano")
    foundry.add_argument("--timeout", type=int, default=120)
    foundry.add_argument("--project-endpoint", default=PROJECT_ENDPOINT or None)
    foundry.add_argument(
        "--project-connection-id", default=PROJECT_CONNECTION_ID or None
    )

    return parser.parse_args()


def warehouse_detect() -> dict:
    hero_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        "SET NOCOUNT ON; SELECT hero_metric_text, CAST(hero_metric_amount AS VARCHAR(50)) FROM dbo.demo_metadata_view;",
    )
    top_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        """
        SET NOCOUNT ON;
        SELECT TOP 3 portfolio_name, CAST(impact_amount AS VARCHAR(50)), impact_channel
        FROM dbo.top_impacted_portfolios_view
        WHERE shock_scenario_id = 'SCN_SHOCKED'
        ORDER BY path_rank;
        """,
    )
    timeline_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        """
        SET NOCOUNT ON;
        SELECT event_name, CONVERT(VARCHAR(19), timeline_ts, 120)
        FROM dbo.event_timeline_view
        ORDER BY timeline_ts;
        """,
    )
    return {
        "hero_metric_text": hero_rows[0][0],
        "hero_metric_amount": hero_rows[0][1],
        "top_impacted": [
            {
                "portfolio_name": row[0],
                "impact_amount": row[1],
                "impact_channel": row[2],
            }
            for row in top_rows
        ],
        "timeline": [
            {"event_name": row[0], "timeline_ts": row[1]} for row in timeline_rows
        ],
    }


def warehouse_direct() -> dict:
    direct_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        """
        SET NOCOUNT ON;
        SELECT portfolio_name, CAST(impact_amount AS VARCHAR(50)), impact_channel
        FROM dbo.top_impacted_portfolios_view
        WHERE shock_scenario_id = 'SCN_SHOCKED'
        ORDER BY path_rank;
        """,
    )
    split_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        """
        SET NOCOUNT ON;
        SELECT
          CAST(direct_impact_amount AS VARCHAR(50)),
          CAST(direct_impact_count AS VARCHAR(50)),
          CAST(indirect_impact_amount AS VARCHAR(50)),
          CAST(indirect_impact_count AS VARCHAR(50))
        FROM dbo.direct_vs_indirect_impact_view
        WHERE shock_scenario_id = 'SCN_SHOCKED'
        """,
    )
    split_row = split_rows[0] if split_rows else ["0", "0", "0", "0"]
    return {
        "portfolio_rows": [
            {
                "portfolio_name": row[0],
                "impact_amount": row[1],
                "impact_channel": row[2],
            }
            for row in direct_rows
        ],
        "impact_split": [
            {
                "impact_type": "Direct",
                "impact_amount": split_row[0],
                "portfolio_count": split_row[1],
            },
            {
                "impact_type": "Indirect",
                "impact_amount": split_row[2],
                "portfolio_count": split_row[3],
            },
        ],
    }


def fetch_rows(query: str) -> list[list[str]]:
    return run_sql(WAREHOUSE_SERVER, WAREHOUSE_DATABASE, query)


def screen_data(state: str) -> dict:
    scenario_id = {
        "baseline": "SCN_BASELINE",
        "shocked": "SCN_SHOCKED",
        "mitigated": "SCN_MITIGATED",
    }[state]

    metadata_rows = fetch_rows(
        """
        SET NOCOUNT ON;
        SELECT
          hero_metric_text,
          CAST(hero_metric_amount AS VARCHAR(50)),
          CAST(hero_metric_portfolio_count AS VARCHAR(50)),
          CAST(hero_metric_elapsed_minutes AS VARCHAR(50)),
          featured_portfolio_name,
          featured_path_label
        FROM dbo.demo_metadata_view;
        """
    )
    path_rows = fetch_rows(
        """
        SET NOCOUNT ON;
        SELECT CAST(step_order AS VARCHAR(10)), display_label, business_meaning
        FROM dbo.featured_path_storyboard_view
        ORDER BY step_order;
        """
    )
    timeline_rows = fetch_rows(
        """
        SET NOCOUNT ON;
        SELECT event_name, CONVERT(VARCHAR(19), timeline_ts, 120), event_severity, primary_impact_channel
        FROM dbo.event_timeline_view
        ORDER BY timeline_ts;
        """
    )
    safe_rows = fetch_rows(
        f"""
        SET NOCOUNT ON;
        SELECT portfolio_name, CAST(impact_amount AS VARCHAR(50)), explanation_text
        FROM dbo.safe_control_explanation_view
        WHERE shock_scenario_id = '{scenario_id}'
        ORDER BY impact_amount ASC;
        """
    )
    shock_summary_rows = fetch_rows(
        """
        SET NOCOUNT ON;
        SELECT
          CAST(pre_shock_price AS VARCHAR(50)),
          CAST(post_shock_price AS VARCHAR(50)),
          CAST(price_change_pct AS VARCHAR(50)),
          CAST(spread_change_bps AS VARCHAR(50)),
          CAST(impacted_portfolio_count AS VARCHAR(50)),
          CAST(breach_count AS VARCHAR(50)),
          CAST(direct_impact_amount AS VARCHAR(50)),
          CAST(indirect_impact_amount AS VARCHAR(50))
        FROM dbo.baseline_vs_shocked_summary_view;
        """
    )
    mitigated_summary_rows = fetch_rows(
        """
        SET NOCOUNT ON;
        SELECT
          CAST(shocked_stressed_exposure AS VARCHAR(50)),
          CAST(mitigated_stressed_exposure AS VARCHAR(50)),
          CAST(mitigated_delta_amount AS VARCHAR(50)),
          CAST(mitigated_direct_impact_amount AS VARCHAR(50)),
          CAST(mitigated_indirect_impact_amount AS VARCHAR(50))
        FROM dbo.baseline_vs_mitigated_summary_view;
        """
    )

    scenario_id = {
        "baseline": "SCN_BASELINE",
        "shocked": "SCN_SHOCKED",
        "mitigated": "SCN_MITIGATED",
    }[state]

    top_rows = fetch_rows(
        f"""
        SET NOCOUNT ON;
        SELECT
          portfolio_name,
          CAST(impact_amount AS VARCHAR(50)),
          CAST(impact_pct AS VARCHAR(50)),
          impact_channel,
          COALESCE(limit_name, '')
        FROM dbo.top_impacted_portfolios_view
        WHERE shock_scenario_id = '{scenario_id}'
        ORDER BY path_rank;
        """
    )
    decomposition_rows = fetch_rows(
        f"""
        SET NOCOUNT ON;
        SELECT
          portfolio_name,
          CAST(gross_exposure_amount AS VARCHAR(50)),
          CAST(benchmark_effect_amount AS VARCHAR(50)),
          CAST(hedge_offset_amount AS VARCHAR(50)),
          CAST(collateral_adjustment_amount AS VARCHAR(50)),
          CAST(stressed_exposure_amount AS VARCHAR(50))
        FROM dbo.exposure_decomposition_view
        WHERE shock_scenario_id = '{scenario_id}'
          AND portfolio_name IN ('Nordic_Income_Alpha', 'Treasury_Liquidity', 'Insurance_General_Account')
        ORDER BY CASE portfolio_name
          WHEN 'Nordic_Income_Alpha' THEN 1
          WHEN 'Treasury_Liquidity' THEN 2
          ELSE 3
        END;
        """
    )
    action_rows = fetch_rows(
        f"""
        SET NOCOUNT ON;
        SELECT
          owner_role,
          portfolio_name,
          due_time_expectation,
          urgency_level,
          consequence_if_ignored,
          recommended_action
        FROM dbo.breach_action_view
        WHERE shock_scenario_id = '{scenario_id}'
        ORDER BY CASE owner_role
          WHEN 'CRO' THEN 1
          WHEN 'Treasury' THEN 2
          ELSE 3
        END;
        """
    )

    metadata = metadata_rows[0]
    shock_summary = shock_summary_rows[0]
    mitigated_summary = mitigated_summary_rows[0]

    if state == "baseline":
        hero_metric = "No stressed exposure surfaced before the incident"
        hero_metric_amount = 0.0
        impacted_count = 0
        breach_count = 0
        direct_impact = 0.0
        indirect_impact = 0.0
        price_text = f"{float(shock_summary[0]):.1f} clean price"
        spread_text = "145 bps spread"
        mitigation_text = "Business-as-usual reference state"
    elif state == "shocked":
        hero_metric = metadata[0]
        hero_metric_amount = float(metadata[1])
        impacted_count = int(metadata[2])
        breach_count = int(float(shock_summary[5]))
        direct_impact = float(shock_summary[6])
        indirect_impact = float(shock_summary[7])
        price_text = f"{float(shock_summary[1]):.1f} clean price"
        spread_text = f"+{int(round(float(shock_summary[3])))} bps spread"
        mitigation_text = "Three portfolios moved into review after the shock."
    else:
        hero_metric_amount = float(mitigated_summary[1])
        hero_metric = (
            f"SEK {hero_metric_amount / 1000000.0:.1f}M stressed exposure remains after mitigation, "
            f"down SEK {float(mitigated_summary[2]) / 1000000.0:.1f}M from the shocked state"
        )
        impacted_count = int(metadata[2])
        breach_count = len(action_rows)
        direct_impact = float(mitigated_summary[3])
        indirect_impact = float(mitigated_summary[4])
        price_text = f"{float(shock_summary[1]):.1f} clean price"
        spread_text = f"+{int(round(float(shock_summary[3])))} bps spread"
        mitigation_text = "Treasury drops out of the breach queue, but the direct credit hit remains material."

    return {
        "state": state,
        "heroMetric": hero_metric,
        "heroMetricAmount": hero_metric_amount,
        "impactedCount": impacted_count,
        "breachCount": breach_count,
        "directImpact": direct_impact,
        "indirectImpact": indirect_impact,
        "priceText": price_text,
        "spreadText": spread_text,
        "mitigationText": mitigation_text,
        "topPortfolios": [
            {
                "name": row[0],
                "amount": float(row[1]),
                "pct": float(row[2]) * 100.0,
                "channel": row[3],
                "limit": row[4] or "No direct breach, but moved into review",
            }
            for row in top_rows
        ],
        "actions": [
            {
                "owner": row[0],
                "portfolio": row[1],
                "due": row[2],
                "urgency": row[3],
                "consequence": row[4],
                "action": row[5],
            }
            for row in action_rows
        ],
        "safeControls": [
            {
                "name": row[0],
                "amount": float(row[1]),
                "explanation": row[2],
            }
            for row in safe_rows
        ],
        "timeline": [
            {
                "title": row[0],
                "time": row[1],
                "severity": row[2],
                "channel": row[3],
            }
            for row in timeline_rows
        ],
        "featuredPath": [
            {
                "label": row[1],
                "meaning": row[2],
            }
            for row in path_rows
        ],
        "decomposition": [
            {
                "portfolio": row[0],
                "gross": float(row[1]),
                "benchmark": float(row[2]),
                "hedge": float(row[3]),
                "collateral": float(row[4]),
                "stressed": float(row[5]),
                "note": {
                    "Nordic_Income_Alpha": "Largest direct bond holding and clearest concentration breach.",
                    "Treasury_Liquidity": "Benchmark repricing and weaker hedge performance drive the treasury story.",
                    "Insurance_General_Account": "The indirect collateral dependency is the signature ontology proof in the demo.",
                }.get(row[0], ""),
            }
            for row in decomposition_rows
        ],
    }


def ontology_path() -> dict:
    token = get_token()
    parts = get_definition_parts(
        "ontologies", ONTOLOGY_ID, token, workspace_id=WORKSPACE_ID
    )

    entity_names = []
    relationship_names = []
    for path, part in parts.items():
        if path.startswith("EntityTypes/") and path.endswith("/definition.json"):
            payload = json.loads(base64.b64decode(part["payload"]).decode("utf-8"))
            entity_names.append(payload["name"])
        if path.startswith("RelationshipTypes/") and path.endswith("/definition.json"):
            payload = json.loads(base64.b64decode(part["payload"]).decode("utf-8"))
            relationship_names.append(payload["name"])

    featured_path_rows = run_sql(
        WAREHOUSE_SERVER,
        WAREHOUSE_DATABASE,
        """
        SET NOCOUNT ON;
        SELECT CAST(step_order AS VARCHAR(10)), display_label, business_meaning
        FROM dbo.featured_path_storyboard_view
        ORDER BY step_order;
        """,
    )
    return {
        "ontology_id": ONTOLOGY_ID,
        "entity_count": len(entity_names),
        "relationship_count": len(relationship_names),
        "relationships": sorted(relationship_names),
        "featured_path": [
            {
                "step_order": row[0],
                "display_label": row[1],
                "business_meaning": row[2],
            }
            for row in featured_path_rows
        ],
    }


def foundry_prompt(
    prompt: str,
    model: str,
    timeout: int,
    project_endpoint: str | None = None,
    project_connection_id: str | None = None,
) -> dict:
    resolved_project_endpoint = resolve_project_endpoint(project_endpoint)
    resolved_project_connection_id = resolve_project_connection_id(
        project_connection_id
    )
    token = get_foundry_token()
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
                            "project_connection_id": resolved_project_connection_id,
                        }
                    ]
                },
            }
        ],
    }

    temp_paths: list[str] = []
    try:
        headers_file = tempfile.NamedTemporaryFile(
            mode="w+", suffix=".headers", delete=False
        )
        temp_paths.append(headers_file.name)
        body_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".body", delete=False)
        temp_paths.append(body_file.name)
        auth_file = tempfile.NamedTemporaryFile(mode="w+", suffix=".auth", delete=False)
        temp_paths.append(auth_file.name)
        payload_file = tempfile.NamedTemporaryFile(
            mode="w+", suffix=".payload.json", delete=False
        )
        temp_paths.append(payload_file.name)

        auth_file.write(f"Authorization: Bearer {token}")
        auth_file.flush()
        auth_file.close()

        payload_file.write(json.dumps(payload))
        payload_file.flush()
        payload_file.close()

        started_at = time.time()
        subprocess.run(
            [
                "curl",
                "-sS",
                "-D",
                headers_file.name,
                "-o",
                body_file.name,
                "-X",
                "POST",
                "-H",
                f"@{auth_file.name}",
                "-H",
                "Content-Type: application/json",
                "--data",
                f"@{payload_file.name}",
                f"{resolved_project_endpoint}/openai/v1/responses",
            ],
            capture_output=True,
            text=True,
            timeout=timeout,
            check=True,
        )

        with open(body_file.name) as handle:
            response = json.load(handle)
    finally:
        for temp_path in temp_paths:
            try:
                os.unlink(temp_path)
            except OSError:
                pass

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
        "elapsed_seconds": round(time.time() - started_at, 1),
        "data_agent_url": tool_summary["data_agent_url"],
        "message_preview": message_text[:600],
    }


def main() -> int:
    args = parse_args()

    if args.command == "warehouse-detect":
        payload = warehouse_detect()
    elif args.command == "warehouse-direct":
        payload = warehouse_direct()
    elif args.command == "ontology-path":
        payload = ontology_path()
    elif args.command == "screen-data":
        payload = screen_data(args.state)
    elif args.command == "foundry-prompt":
        payload = foundry_prompt(
            args.prompt,
            args.model,
            args.timeout,
            args.project_endpoint,
            args.project_connection_id,
        )
    else:
        raise RuntimeError(f"Unsupported command: {args.command}")

    print(json.dumps(payload, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
