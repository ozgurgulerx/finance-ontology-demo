#!/usr/bin/env python3

import argparse
import base64
import json
import pathlib
import subprocess
import sys

SCRIPT_DIR = pathlib.Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from publish_fabric_semantics import get_definition_parts, get_token  # noqa: E402


WORKSPACE_ID = "fc271363-e244-42cf-a569-4517ddf4772e"
ONTOLOGY_ID = "eba9bfa3-eead-486d-9b15-b13ec07d982a"
DATA_AGENT_ID = "2b72d096-2dda-4686-aa79-f71aeacb5c16"
WAREHOUSE_SERVER = "qfnasuqpcmdexa7rtbm3frz54y-mmjsp7ce4lhufjljiul535dxfy.datawarehouse.fabric.microsoft.com"
WAREHOUSE_DATABASE = "bank_ontology_warehouse"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workspace-id", default=WORKSPACE_ID)
    parser.add_argument("--ontology-id", default=ONTOLOGY_ID)
    parser.add_argument("--data-agent-id", default=DATA_AGENT_ID)
    parser.add_argument("--warehouse-server", default=WAREHOUSE_SERVER)
    parser.add_argument("--warehouse-database", default=WAREHOUSE_DATABASE)
    return parser.parse_args()


def decode_part(parts: dict[str, dict], path: str) -> dict:
    return json.loads(base64.b64decode(parts[path]["payload"]).decode("utf-8"))


def require(condition: bool, message: str) -> None:
    if not condition:
        raise RuntimeError(message)


def first_present(parts: dict[str, dict], candidates: list[str], label: str) -> str:
    for candidate in candidates:
        if candidate in parts:
            return candidate
    raise RuntimeError(f"Data Agent missing {label}: expected one of {candidates}")


def run_sql(server: str, database: str, query: str) -> list[list[str]]:
    result = subprocess.run(
        [
            "sqlcmd",
            "--authentication-method",
            "ActiveDirectoryAzCli",
            "-S",
            server,
            "-d",
            database,
            "-Q",
            query,
            "-C",
            "-s",
            "|",
            "-W",
            "-h",
            "-1",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    rows = []
    for line in result.stdout.splitlines():
        if not line.strip():
            continue
        if line.startswith("Statement ID:"):
            continue
        rows.append(line.split("|"))
    return rows


def validate_ontology(
    ontology_id: str, token: str, workspace_id: str = WORKSPACE_ID
) -> dict:
    parts = get_definition_parts(
        "ontologies", ontology_id, token, workspace_id=workspace_id
    )
    entity_paths = sorted(
        path
        for path in parts
        if path.startswith("EntityTypes/") and path.endswith("/definition.json")
    )
    relationship_paths = sorted(
        path
        for path in parts
        if path.startswith("RelationshipTypes/") and path.endswith("/definition.json")
    )

    require("definition.json" in parts, "Ontology missing definition.json")
    require(
        len(entity_paths) >= 6, f"Ontology entity count too low: {len(entity_paths)}"
    )
    require(
        len(relationship_paths) >= 6,
        f"Ontology relationship count too low: {len(relationship_paths)}",
    )

    entity_names = []
    for path in entity_paths:
        payload = decode_part(parts, path)
        entity_names.append(payload["name"])

    relationship_names = []
    for path in relationship_paths:
        payload = decode_part(parts, path)
        relationship_names.append(payload["name"])

    required_entities = {
        "LegalEntity",
        "Issuer",
        "Instrument",
        "Portfolio",
        "Position",
        "Collateral",
    }
    required_relationships = {
        "CONTROLS",
        "ISSUER_ROLE_OF",
        "ISSUES",
        "HOLDS",
        "POSITION_INSTRUMENT",
        "SECURED_BY",
        "COLLATERAL_INSTRUMENT",
    }

    require(
        required_entities.issubset(set(entity_names)),
        f"Ontology entities missing: {sorted(required_entities - set(entity_names))}",
    )
    require(
        required_relationships.issubset(set(relationship_names)),
        f"Ontology relationships missing: {sorted(required_relationships - set(relationship_names))}",
    )

    return {
        "ontology_id": ontology_id,
        "entity_count": len(entity_paths),
        "relationship_count": len(relationship_paths),
        "entities": entity_names,
        "relationships": relationship_names,
    }


def validate_data_agent(
    data_agent_id: str, ontology_id: str, token: str, workspace_id: str = WORKSPACE_ID
) -> dict:
    parts = get_definition_parts(
        "dataAgents", data_agent_id, token, workspace_id=workspace_id
    )
    draft_ontology_path = first_present(
        parts,
        ["Files/Config/draft/ontology-bank_ontology_semantic/datasource.json"],
        "draft ontology datasource",
    )
    published_ontology_path = first_present(
        parts,
        ["Files/Config/published/ontology-bank_ontology_semantic/datasource.json"],
        "published ontology datasource",
    )
    draft_warehouse_path = first_present(
        parts,
        [
            "Files/Config/draft/data-warehouse-bank_ontology_warehouse/datasource.json",
            "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/datasource.json",
        ],
        "draft warehouse datasource",
    )
    published_warehouse_path = first_present(
        parts,
        [
            "Files/Config/published/data-warehouse-bank_ontology_warehouse/datasource.json",
            "Files/Config/published/warehouse-tables-bank_ontology_warehouse/datasource.json",
        ],
        "published warehouse datasource",
    )
    fewshots_path = first_present(
        parts,
        [
            "Files/Config/published/data-warehouse-bank_ontology_warehouse/fewshots.json",
            "Files/Config/published/warehouse-tables-bank_ontology_warehouse/fewshots.json",
        ],
        "published warehouse fewshots",
    )
    stage_config_path = "Files/Config/published/stage_config.json"

    for path in [
        draft_ontology_path,
        published_ontology_path,
        draft_warehouse_path,
        published_warehouse_path,
        fewshots_path,
        stage_config_path,
    ]:
        require(path in parts, f"Data Agent missing {path}")

    draft_ontology = decode_part(parts, draft_ontology_path)
    published_ontology = decode_part(parts, published_ontology_path)
    draft_warehouse = decode_part(parts, draft_warehouse_path)
    published_warehouse = decode_part(parts, published_warehouse_path)
    fewshots = decode_part(parts, fewshots_path)
    stage_config = decode_part(parts, stage_config_path)

    require(
        draft_ontology["artifactId"] == ontology_id,
        f"Draft ontology artifactId mismatch: {draft_ontology['artifactId']}",
    )
    require(
        published_ontology["artifactId"] == ontology_id,
        f"Published ontology artifactId mismatch: {published_ontology['artifactId']}",
    )
    require(
        draft_warehouse["displayName"] == "bank_ontology_warehouse",
        "Draft warehouse displayName mismatch",
    )
    require(
        published_warehouse["displayName"] == "bank_ontology_warehouse",
        "Published warehouse displayName mismatch",
    )
    require(len(fewshots["fewShots"]) >= 5, "Too few warehouse few-shots")
    require(
        "What changed" in stage_config["aiInstructions"],
        "Stage config missing briefing format",
    )

    return {
        "data_agent_id": data_agent_id,
        "draft_ontology_artifact_id": draft_ontology["artifactId"],
        "published_ontology_artifact_id": published_ontology["artifactId"],
        "fewshot_count": len(fewshots["fewShots"]),
    }


def validate_warehouse(server: str, database: str) -> dict:
    summary_rows = run_sql(
        server,
        database,
        "SET NOCOUNT ON; SELECT hero_metric_text, CAST(hero_metric_amount AS VARCHAR(50)) FROM dbo.demo_metadata_view;",
    )
    featured_path_rows = run_sql(
        server,
        database,
        "SET NOCOUNT ON; SELECT CAST(step_order AS VARCHAR(10)), display_label FROM dbo.featured_path_storyboard_view ORDER BY step_order;",
    )
    top_impacted_rows = run_sql(
        server,
        database,
        "SET NOCOUNT ON; SELECT TOP 3 portfolio_name, CAST(impact_amount AS VARCHAR(50)) FROM dbo.top_impacted_portfolios_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY path_rank;",
    )
    safe_control_rows = run_sql(
        server,
        database,
        "SET NOCOUNT ON; SELECT portfolio_name, CAST(impact_amount AS VARCHAR(50)) FROM dbo.safe_control_explanation_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY impact_amount ASC;",
    )
    timeline_rows = run_sql(
        server,
        database,
        "SET NOCOUNT ON; SELECT event_name, CONVERT(VARCHAR(19), timeline_ts, 120) FROM dbo.event_timeline_view ORDER BY timeline_ts;",
    )

    require(len(summary_rows) == 1, "demo_metadata_view did not return exactly one row")
    require(
        "SEK 15.9M" in summary_rows[0][0],
        f"Unexpected hero metric text: {summary_rows[0][0]}",
    )
    require(
        len(featured_path_rows) >= 5,
        "featured_path_storyboard_view returned too few steps",
    )
    require(
        any("Insurance_General_Account" in row[1] for row in featured_path_rows),
        "Featured path missing Insurance_General_Account",
    )
    require(
        len(top_impacted_rows) >= 3,
        "top_impacted_portfolios_view returned too few rows",
    )
    require(
        any("Agency_Liquidity_Buffer" in row[0] for row in safe_control_rows),
        "Safe controls missing Agency_Liquidity_Buffer",
    )
    require(
        any("Sovereign_Short_Duration" in row[0] for row in safe_control_rows),
        "Safe controls missing Sovereign_Short_Duration",
    )
    require(
        len(timeline_rows) == 2,
        f"event_timeline_view returned unexpected row count: {len(timeline_rows)}",
    )
    require(
        any("NordBank Spread Shock" in row[0] for row in timeline_rows),
        "Timeline missing NordBank Spread Shock",
    )

    return {
        "hero_metric_text": summary_rows[0][0],
        "hero_metric_amount": summary_rows[0][1],
        "featured_path": [row[1] for row in featured_path_rows],
        "top_impacted": top_impacted_rows,
        "safe_controls": safe_control_rows,
        "timeline": timeline_rows,
    }


def main() -> int:
    args = parse_args()
    token = get_token()

    ontology = validate_ontology(
        args.ontology_id, token, workspace_id=args.workspace_id
    )
    data_agent = validate_data_agent(
        args.data_agent_id, args.ontology_id, token, workspace_id=args.workspace_id
    )
    warehouse = validate_warehouse(args.warehouse_server, args.warehouse_database)

    print(
        json.dumps(
            {"ontology": ontology, "data_agent": data_agent, "warehouse": warehouse},
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
