#!/usr/bin/env python3

import argparse
import base64
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import uuid


FABRIC_API = "https://api.fabric.microsoft.com/v1"
ROOT = pathlib.Path(__file__).resolve().parents[1]
WORKSPACE_ID = "fc271363-e244-42cf-a569-4517ddf4772e"
GRAPH_MODEL_ID = "bd479700-da52-4418-ad58-c19d6d7cab3c"
ONTOLOGY_ID = "eba9bfa3-eead-486d-9b15-b13ec07d982a"
DATA_AGENT_ID = "2b72d096-2dda-4686-aa79-f71aeacb5c16"
RUNTIME_LAKEHOUSE_ID = "202cafd3-8f30-4cad-99c4-539d23385ba9"
WAREHOUSE_ID = "c4d5518f-7a07-4849-8368-001f14a618e3"
WAREHOUSE_SERVER = "qfnasuqpcmdexa7rtbm3frz54y-mmjsp7ce4lhufjljiul535dxfy.datawarehouse.fabric.microsoft.com"
WAREHOUSE_DATABASE = "bank_ontology_warehouse"

DATA_AGENT_SCHEMA_URL = "https://developer.microsoft.com/json-schemas/fabric/item/dataAgent/definition/dataAgent/2.1.0/schema.json"
STAGE_CONFIG_SCHEMA_URL = "https://developer.microsoft.com/json-schemas/fabric/item/dataAgent/definition/stageConfiguration/1.0.0/schema.json"
FEWSHOTS_SCHEMA_URL = "https://developer.microsoft.com/json-schemas/fabric/item/dataAgent/definition/fewShots/1.0.0/schema.json"
PUBLISH_INFO_SCHEMA_URL = "https://developer.microsoft.com/json-schemas/fabric/item/dataAgent/definition/publishInfo/1.0.0/schema.json"

OUTPUT_DIR = ROOT / "fabric_definitions" / "generated"
DEMO_METADATA_PATH = ROOT / "data" / "seed" / "demo_metadata.csv"

GRAPH_NODE_SPECS = [
    {
        "table": "graph_nodes_shock_scenario",
        "alias": "ShockScenario_nodeType",
        "label": "ShockScenario",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "shock_scenario_id": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 0, "y": 0},
        "size": 54,
    },
    {
        "table": "graph_nodes_instrument",
        "alias": "Instrument_nodeType",
        "label": "Instrument",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "issuer_id": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 220, "y": -20},
        "size": 48,
    },
    {
        "table": "graph_nodes_benchmark",
        "alias": "Benchmark_nodeType",
        "label": "Benchmark",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "currency_code": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 220, "y": 160},
        "size": 38,
    },
    {
        "table": "graph_nodes_hedge",
        "alias": "Hedge_nodeType",
        "label": "Hedge",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "hedge_type": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 460, "y": 160},
        "size": 38,
    },
    {
        "table": "graph_nodes_collateral",
        "alias": "Collateral_nodeType",
        "label": "Collateral",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "collateral_type": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 460, "y": -160},
        "size": 40,
    },
    {
        "table": "graph_nodes_issuer",
        "alias": "Issuer_nodeType",
        "label": "Issuer",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "rating_current": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 30, "y": -180},
        "size": 40,
    },
    {
        "table": "graph_nodes_legal_entity",
        "alias": "LegalEntity_nodeType",
        "label": "LegalEntity",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "rating_current": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": -200, "y": -120},
        "size": 42,
    },
    {
        "table": "graph_nodes_position",
        "alias": "Position_nodeType",
        "label": "Position",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "portfolio_id": "STRING",
            "instrument_id": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 470, "y": 0},
        "size": 36,
    },
    {
        "table": "graph_nodes_portfolio",
        "alias": "Portfolio_nodeType",
        "label": "Portfolio",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "desk_name": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 690, "y": 0},
        "size": 50,
    },
    {
        "table": "graph_nodes_limit",
        "alias": "Limit_nodeType",
        "label": "Limit",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "limit_type": "STRING",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 900, "y": 0},
        "size": 38,
    },
    {
        "table": "graph_nodes_shock_impact",
        "alias": "ShockImpact_nodeType",
        "label": "ShockImpact",
        "properties": {
            "id": "STRING",
            "display_label": "STRING",
            "node_type": "STRING",
            "shock_scenario_id": "STRING",
            "impact_amount_graph": "FLOAT",
            "demo_run_id": "STRING",
            "data_version_id": "STRING",
        },
        "position": {"x": 250, "y": 340},
        "size": 44,
    },
]

GRAPH_EDGE_SPECS = [
    (
        "graph_edges_targets",
        "TARGETED_BY_SHOCK_edgeType",
        "TARGETED_BY_SHOCK",
        "ShockScenario_nodeType",
        "Instrument_nodeType",
        ["relationship_label", "shock_scenario_id", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_controls",
        "CONTROLS_edgeType",
        "CONTROLS",
        "LegalEntity_nodeType",
        "LegalEntity_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_issuer_role_of",
        "ISSUER_ROLE_OF_edgeType",
        "ISSUER_ROLE_OF",
        "Issuer_nodeType",
        "LegalEntity_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_issues",
        "ISSUES_edgeType",
        "ISSUES",
        "Issuer_nodeType",
        "Instrument_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_holds",
        "HOLDS_edgeType",
        "HOLDS",
        "Portfolio_nodeType",
        "Position_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_position_instrument",
        "POSITION_INSTRUMENT_edgeType",
        "POSITION_INSTRUMENT",
        "Position_nodeType",
        "Instrument_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_references_benchmark",
        "REFERENCES_BENCHMARK_edgeType",
        "REFERENCES_BENCHMARK",
        "Instrument_nodeType",
        "Benchmark_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_hedged_by",
        "HEDGED_BY_edgeType",
        "HEDGED_BY",
        "Position_nodeType",
        "Hedge_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_secured_by",
        "SECURED_BY_edgeType",
        "SECURED_BY",
        "Position_nodeType",
        "Collateral_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_collateral_instrument",
        "COLLATERAL_INSTRUMENT_edgeType",
        "COLLATERAL_INSTRUMENT",
        "Instrument_nodeType",
        "Collateral_nodeType",
        ["relationship_label", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_impacts",
        "IMPACTS_edgeType",
        "IMPACTS",
        "ShockScenario_nodeType",
        "ShockImpact_nodeType",
        ["relationship_label", "shock_scenario_id", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_impacts_object",
        "IMPACTS_OBJECT_edgeType",
        "IMPACTS_OBJECT",
        "ShockImpact_nodeType",
        "Portfolio_nodeType",
        ["relationship_label", "shock_scenario_id", "demo_run_id", "data_version_id"],
    ),
    (
        "graph_edges_breaches",
        "BREACHES_edgeType",
        "BREACHES",
        "Portfolio_nodeType",
        "Limit_nodeType",
        ["relationship_label", "shock_scenario_id", "demo_run_id", "data_version_id"],
    ),
]

ONTOLOGY_ENTITY_SPECS = [
    (
        "LegalEntity",
        "dim_legal_entity",
        "legal_entity_id",
        "display_label",
        [
            ("legal_entity_id", "String"),
            ("display_label", "String"),
            ("legal_entity_name", "String"),
            ("legal_entity_type", "String"),
            ("domicile_country_code", "String"),
            ("rating_current", "String"),
            ("liquidity_state", "String"),
            ("is_internal_group_member", "Boolean"),
            ("entity_importance_score", "Double"),
        ],
    ),
    (
        "Issuer",
        "dim_issuer",
        "issuer_id",
        "display_label",
        [
            ("issuer_id", "String"),
            ("display_label", "String"),
            ("issuer_name", "String"),
            ("legal_entity_id", "String"),
            ("issuer_role_type", "String"),
            ("issuer_category", "String"),
            ("rating_current", "String"),
            ("rating_watch_flag", "Boolean"),
            ("group_name", "String"),
        ],
    ),
    (
        "Counterparty",
        "dim_counterparty",
        "counterparty_id",
        "display_label",
        [
            ("counterparty_id", "String"),
            ("display_label", "String"),
            ("counterparty_name", "String"),
            ("legal_entity_id", "String"),
            ("counterparty_type", "String"),
            ("credit_tier", "String"),
            ("wrong_way_risk_flag", "Boolean"),
        ],
    ),
    (
        "Instrument",
        "dim_instrument",
        "instrument_id",
        "display_label",
        [
            ("instrument_id", "String"),
            ("display_label", "String"),
            ("instrument_name", "String"),
            ("primary_issuer_id", "String"),
            ("instrument_type", "String"),
            ("instrument_subtype", "String"),
            ("currency_code", "String"),
            ("seniority", "String"),
            ("benchmark_id", "String"),
            ("maturity_date", "DateTime"),
            ("coupon_spread_bps", "Double"),
            ("liquidity_score_graph", "Double"),
        ],
    ),
    (
        "Benchmark",
        "dim_benchmark",
        "benchmark_id",
        "display_label",
        [
            ("benchmark_id", "String"),
            ("display_label", "String"),
            ("benchmark_name", "String"),
            ("benchmark_family", "String"),
            ("tenor_code", "String"),
            ("currency_code", "String"),
        ],
    ),
    (
        "Portfolio",
        "dim_portfolio",
        "portfolio_id",
        "display_label",
        [
            ("portfolio_id", "String"),
            ("display_label", "String"),
            ("portfolio_name", "String"),
            ("portfolio_type", "String"),
            ("desk_name", "String"),
            ("mandate_name", "String"),
            ("base_currency_code", "String"),
            ("liquidity_bucket", "String"),
        ],
    ),
    (
        "Position",
        "fact_position",
        "position_snapshot_id",
        "position_display_name",
        [
            ("position_snapshot_id", "String"),
            ("position_display_name", "String"),
            ("position_id", "String"),
            ("valuation_date", "DateTime"),
            ("portfolio_id", "String"),
            ("instrument_id", "String"),
            ("quantity", "Double"),
            ("market_value_amount", "Double"),
            ("market_value_graph", "Double"),
            ("direct_holding_flag", "Boolean"),
        ],
    ),
    (
        "Hedge",
        "dim_hedge",
        "hedge_id",
        "display_label",
        [
            ("hedge_id", "String"),
            ("display_label", "String"),
            ("hedge_name", "String"),
            ("hedge_type", "String"),
            ("hedge_instrument_id", "String"),
            ("notional_amount", "Double"),
            ("hedge_ratio_default", "Double"),
            ("effectiveness_pct_default", "Double"),
            ("stressed_effectiveness_pct_default", "Double"),
        ],
    ),
    (
        "Collateral",
        "dim_collateral",
        "collateral_id",
        "display_label",
        [
            ("collateral_id", "String"),
            ("display_label", "String"),
            ("collateral_name", "String"),
            ("collateral_type", "String"),
            ("collateral_instrument_id", "String"),
            ("haircut_pct", "Double"),
            ("wrong_way_risk_flag", "Boolean"),
        ],
    ),
    (
        "CorporateEvent",
        "dim_corporate_event",
        "corporate_event_id",
        "display_label",
        [
            ("corporate_event_id", "String"),
            ("display_label", "String"),
            ("event_name", "String"),
            ("event_type", "String"),
            ("event_timestamp", "DateTime"),
            ("event_severity", "String"),
            ("rating_pre", "String"),
            ("rating_post", "String"),
            ("spread_change_bps", "Double"),
        ],
    ),
    (
        "Limit",
        "dim_limit",
        "limit_id",
        "display_label",
        [
            ("limit_id", "String"),
            ("display_label", "String"),
            ("limit_name", "String"),
            ("limit_type", "String"),
            ("scope_object_type", "String"),
            ("threshold_amount", "Double"),
            ("threshold_ratio", "Double"),
            ("severity_band", "String"),
        ],
    ),
    (
        "ShockScenario",
        "dim_shock_scenario",
        "shock_scenario_id",
        "display_label",
        [
            ("shock_scenario_id", "String"),
            ("display_label", "String"),
            ("shock_scenario_name", "String"),
            ("scenario_type", "String"),
            ("scenario_as_of_ts", "DateTime"),
            ("target_object_type", "String"),
            ("target_object_id", "String"),
            ("shock_pct", "Double"),
            ("shock_spread_change_bps", "Double"),
            ("benchmark_curve_shift_bps", "Double"),
            ("collateral_impairment_pct", "Double"),
            ("stressed_hedge_effectiveness_pct", "Double"),
            ("scenario_status", "String"),
        ],
    ),
    (
        "ShockImpact",
        "fact_shock_impact",
        "shock_impact_id",
        "impact_label",
        [
            ("shock_impact_id", "String"),
            ("impact_label", "String"),
            ("shock_scenario_id", "String"),
            ("valuation_date", "DateTime"),
            ("impacted_object_type", "String"),
            ("impacted_object_id", "String"),
            ("impact_channel", "String"),
            ("hop_count", "BigInt"),
            ("path_rank", "BigInt"),
            ("direct_impact_flag", "Boolean"),
            ("indirect_impact_flag", "Boolean"),
            ("impact_amount_graph", "Double"),
            ("impact_pct", "Double"),
            ("impact_severity_score", "Double"),
            ("explanation_text", "String"),
        ],
    ),
]

ONTOLOGY_RELATIONSHIP_SPECS = [
    (
        "CONTROLS",
        "LegalEntity",
        "LegalEntity",
        "bridge_entity_control",
        "parent_legal_entity_id",
        "child_legal_entity_id",
    ),
    (
        "ISSUER_ROLE_OF",
        "Issuer",
        "LegalEntity",
        "bridge_issuer_entity",
        "issuer_id",
        "legal_entity_id",
    ),
    (
        "COUNTERPARTY_ROLE_OF",
        "Counterparty",
        "LegalEntity",
        "dim_counterparty",
        "counterparty_id",
        "legal_entity_id",
    ),
    (
        "ISSUES",
        "Issuer",
        "Instrument",
        "bridge_instrument_issuer",
        "issuer_id",
        "instrument_id",
    ),
    (
        "HOLDS",
        "Portfolio",
        "Position",
        "fact_position",
        "portfolio_id",
        "position_snapshot_id",
    ),
    (
        "POSITION_INSTRUMENT",
        "Position",
        "Instrument",
        "fact_position",
        "position_snapshot_id",
        "instrument_id",
    ),
    (
        "REFERENCES_BENCHMARK",
        "Instrument",
        "Benchmark",
        "dim_instrument",
        "instrument_id",
        "benchmark_id",
    ),
    (
        "HEDGED_BY",
        "Position",
        "Hedge",
        "bridge_position_hedge",
        "position_snapshot_id",
        "hedge_id",
    ),
    (
        "SECURED_BY",
        "Position",
        "Collateral",
        "bridge_position_collateral",
        "position_snapshot_id",
        "collateral_id",
    ),
    (
        "COLLATERAL_INSTRUMENT",
        "Instrument",
        "Collateral",
        "bridge_collateral_instrument",
        "instrument_id",
        "collateral_id",
    ),
    (
        "EVENT_AFFECTS_LEGAL_ENTITY",
        "CorporateEvent",
        "LegalEntity",
        "bridge_event_target",
        "corporate_event_id",
        "target_object_id",
    ),
    (
        "EVENT_AFFECTS_ISSUER",
        "CorporateEvent",
        "Issuer",
        "bridge_event_target",
        "corporate_event_id",
        "target_object_id",
    ),
    (
        "EVENT_AFFECTS_INSTRUMENT",
        "CorporateEvent",
        "Instrument",
        "bridge_event_target",
        "corporate_event_id",
        "target_object_id",
    ),
    (
        "TARGETS_INSTRUMENT",
        "ShockScenario",
        "Instrument",
        "fact_shock_scenario",
        "shock_scenario_id",
        "target_object_id",
    ),
    (
        "TARGETS_BENCHMARK",
        "ShockScenario",
        "Benchmark",
        "fact_shock_scenario",
        "shock_scenario_id",
        "target_object_id",
    ),
    (
        "TARGETS_COLLATERAL",
        "ShockScenario",
        "Collateral",
        "fact_shock_scenario",
        "shock_scenario_id",
        "target_object_id",
    ),
    (
        "TARGETS_HEDGE",
        "ShockScenario",
        "Hedge",
        "fact_shock_scenario",
        "shock_scenario_id",
        "target_object_id",
    ),
    (
        "COUNTERPARTY_TO",
        "LegalEntity",
        "LegalEntity",
        "bridge_counterparty_relationship",
        "from_legal_entity_id",
        "to_legal_entity_id",
    ),
    (
        "IMPACTS",
        "ShockScenario",
        "ShockImpact",
        "fact_shock_impact",
        "shock_scenario_id",
        "shock_impact_id",
    ),
    (
        "IMPACTS_PORTFOLIO",
        "ShockImpact",
        "Portfolio",
        "fact_shock_impact",
        "shock_impact_id",
        "impacted_object_id",
    ),
    ("BREACHES", "Portfolio", "Limit", "fact_limit_breach", "portfolio_id", "limit_id"),
]

CORE_ONTOLOGY_ENTITIES = {
    "LegalEntity",
    "Issuer",
    "Instrument",
    "Portfolio",
    "Position",
    "Collateral",
}

CORE_ONTOLOGY_RELATIONSHIPS = {
    "CONTROLS",
    "ISSUER_ROLE_OF",
    "ISSUES",
    "HOLDS",
    "POSITION_INSTRUMENT",
    "SECURED_BY",
    "COLLATERAL_INSTRUMENT",
}

WAREHOUSE_VIEW_DESCRIPTIONS = {
    "demo_metadata_view": "Demo metadata and hero banner content.",
    "baseline_vs_shocked_summary_view": "Executive summary of the shocked state versus baseline.",
    "baseline_vs_mitigated_summary_view": "Comparison of shocked versus mitigated blast radius.",
    "top_impacted_portfolios_view": "Top impacted portfolios excluding safe controls.",
    "direct_vs_indirect_impact_view": "Split of direct and indirect impact channels.",
    "path_drill_through_detail_view": "Detailed path explanations per impacted portfolio.",
    "featured_path_storyboard_view": "Featured indirect path for Insurance_General_Account.",
    "direct_holdings_by_shocked_asset_view": "Direct holdings of the shocked NordBank bond.",
    "issuer_group_exposure_by_portfolio_view": "Issuer-group concentration and stressed exposure by portfolio.",
    "exposure_decomposition_view": "Decomposed stressed exposure including hedge and collateral effects.",
    "safe_control_explanation_view": "Why safe-control portfolios remain low impact.",
    "breach_action_view": "Owner-specific action queue for breached limits.",
    "event_timeline_view": "Event timeline for the credit shock incident.",
}

WAREHOUSE_FEWSHOTS = [
    (
        "What are the headline shock metrics?",
        "SELECT * FROM dbo.baseline_vs_shocked_summary_view;",
    ),
    (
        "How much does mitigation improve the top impacted portfolio set?",
        "SELECT * FROM dbo.baseline_vs_mitigated_summary_view;",
    ),
    (
        "Which portfolios are most impacted after the NordBank shock?",
        "SELECT TOP 5 * FROM dbo.top_impacted_portfolios_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY path_rank;",
    ),
    (
        "Explain why Insurance_General_Account is impacted.",
        "SELECT * FROM dbo.path_drill_through_detail_view WHERE shock_scenario_id = 'SCN_SHOCKED' AND portfolio_name = 'Insurance_General_Account';",
    ),
    (
        "Show the featured collateral path storyboard.",
        "SELECT * FROM dbo.featured_path_storyboard_view ORDER BY step_order;",
    ),
    (
        "Show direct holdings of the shocked asset.",
        "SELECT * FROM dbo.direct_holdings_by_shocked_asset_view ORDER BY market_value_amount DESC;",
    ),
    (
        "Show issuer-group concentration by portfolio.",
        "SELECT * FROM dbo.issuer_group_exposure_by_portfolio_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY stressed_exposure_amount DESC;",
    ),
    (
        "Show stressed exposure decomposition by portfolio.",
        "SELECT * FROM dbo.exposure_decomposition_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY stressed_exposure_amount DESC;",
    ),
    (
        "Which portfolios need immediate action?",
        "SELECT * FROM dbo.breach_action_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY CASE owner_role WHEN 'CRO' THEN 1 WHEN 'Treasury' THEN 2 ELSE 3 END;",
    ),
    (
        "Show the event timeline.",
        "SELECT * FROM dbo.event_timeline_view ORDER BY timeline_ts;",
    ),
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workspace-id", default=WORKSPACE_ID)
    parser.add_argument("--graph-model-id", default=GRAPH_MODEL_ID)
    parser.add_argument("--ontology-id", default=ONTOLOGY_ID)
    parser.add_argument("--data-agent-id", default=DATA_AGENT_ID)
    parser.add_argument("--runtime-lakehouse-id", default=RUNTIME_LAKEHOUSE_ID)
    parser.add_argument("--warehouse-id", default=WAREHOUSE_ID)
    parser.add_argument("--warehouse-server", default=WAREHOUSE_SERVER)
    parser.add_argument("--warehouse-database", default=WAREHOUSE_DATABASE)
    parser.add_argument("--only", choices=["graph", "ontology", "data-agent"])
    parser.add_argument("--generate-only", action="store_true")
    return parser.parse_args()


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
        if payload is None and method.upper() == "POST":
            cmd.extend(["--data", ""])
        elif payload is not None:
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
        raise RuntimeError(
            f"{method} {url} failed: malformed response headers from curl"
        )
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
    if not raw_body or raw_body == "null":
        body = {}
    else:
        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                f"{method} {url} failed: non-JSON response body: {raw_body[:200]!r}"
            ) from exc
    return status_code, headers, body


def wait_for_operation(
    operation_id: str, token: str, timeout_seconds: int = 600
) -> dict:
    url = f"{FABRIC_API}/operations/{operation_id}"
    deadline = time.monotonic() + timeout_seconds
    while True:
        _, _, payload = request_json("GET", url, token, payload=None)
        status = payload.get("status")
        if status in ("Succeeded", "Success"):
            return payload
        if status in ("Failed", "Cancelled"):
            raise RuntimeError(
                f"Operation {operation_id} failed (status={status}): {json.dumps(payload)}"
            )
        if time.monotonic() > deadline:
            raise RuntimeError(
                f"Operation {operation_id} timed out after {timeout_seconds}s (last status={status})"
            )
        time.sleep(5)


def start_lro(
    method: str, url: str, token: str, payload: dict | None = None
) -> tuple[str, dict]:
    """Returns (operation_id, body). operation_id is empty string if status 200."""
    status, headers, body = request_json(method, url, token, payload)
    if status == 200:
        return "", body
    if status != 202:
        raise RuntimeError(f"Unexpected status {status} for {url}: {json.dumps(body)}")
    operation_id = (
        headers.get("x-ms-operation-id")
        or headers.get("location", "").rstrip("/").split("/")[-1]
    )
    if not operation_id:
        raise RuntimeError(f"Operation header missing for {url}")
    return operation_id, body


def get_definition_parts(
    item_kind: str, item_id: str, token: str, workspace_id: str = WORKSPACE_ID
) -> dict[str, dict]:
    op_id, body = start_lro(
        "POST",
        f"{FABRIC_API}/workspaces/{workspace_id}/{item_kind}/{item_id}/getDefinition",
        token,
        payload=None,
    )
    if op_id:
        wait_for_operation(op_id, token)
        _, _, payload = request_json(
            "GET", f"{FABRIC_API}/operations/{op_id}/result", token, payload=None
        )
    else:
        payload = body
    return {part["path"]: part for part in payload["definition"]["parts"]}


def update_definition(
    item_kind: str,
    item_id: str,
    payload: dict,
    token: str,
    workspace_id: str = WORKSPACE_ID,
) -> None:
    url = f"{FABRIC_API}/workspaces/{workspace_id}/{item_kind}/{item_id}/updateDefinition?updateMetadata=true"
    op_id, _ = start_lro("POST", url, token, {"definition": payload})
    if op_id:
        wait_for_operation(op_id, token)


def b64_json(value: dict) -> str:
    raw = json.dumps(value, separators=(",", ":"), ensure_ascii=True)
    return base64.b64encode(raw.encode("utf-8")).decode("ascii")


def stable_bigint(value: str) -> str:
    digest = hashlib.sha1(value.encode("utf-8")).hexdigest()[:15]
    return str(int(digest, 16) + 1)


def stable_uuid(value: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, value))


def column_to_property_name(column: str) -> str:
    return "".join(part.capitalize() for part in column.split("_"))


def make_part(path: str, payload: dict | str, encoded: bool = False) -> dict:
    if encoded:
        enc_payload = payload
    else:
        assert isinstance(payload, dict)
        enc_payload = b64_json(payload)
    return {
        "path": path,
        "payload": enc_payload,
        "payloadType": "InlineBase64",
    }


def read_demo_metadata() -> dict[str, str]:
    import csv

    with DEMO_METADATA_PATH.open(newline="") as handle:
        row = next(csv.DictReader(handle), None)
    if row is None:
        raise ValueError(f"{DEMO_METADATA_PATH} is empty")
    return row


def build_graph_definition(
    metadata: dict[str, str],
    platform_payload: str,
    runtime_lakehouse_id: str,
    workspace_id: str = WORKSPACE_ID,
) -> dict:
    def table_path(table_name: str) -> str:
        return f"abfss://{workspace_id}@onelake.dfs.fabric.microsoft.com/{runtime_lakehouse_id}/Tables/{table_name}"

    data_sources = []
    for spec in GRAPH_NODE_SPECS:
        data_sources.append(
            {
                "name": spec["table"],
                "type": "DeltaTable",
                "properties": {"path": table_path(spec["table"])},
            }
        )
    for table_name, *_rest in GRAPH_EDGE_SPECS:
        data_sources.append(
            {
                "name": table_name,
                "type": "DeltaTable",
                "properties": {"path": table_path(table_name)},
            }
        )

    node_tables = []
    node_types = []
    styles = {}
    positions = {}
    for spec in GRAPH_NODE_SPECS:
        node_tables.append(
            {
                "id": f"{spec['table']}_{stable_uuid(spec['table'])}",
                "nodeTypeAlias": spec["alias"],
                "dataSourceName": spec["table"],
                "propertyMappings": [
                    {"propertyName": prop, "sourceColumn": prop}
                    for prop in spec["properties"]
                ],
                "filter": {
                    "operator": "Equal",
                    "columnName": "demo_run_id",
                    "value": metadata["demo_run_id"],
                },
            }
        )
        node_types.append(
            {
                "alias": spec["alias"],
                "labels": [spec["label"]],
                "primaryKeyProperties": ["id"],
                "properties": [
                    {"name": name, "type": value_type}
                    for name, value_type in spec["properties"].items()
                ],
            }
        )
        positions[spec["alias"]] = spec["position"]
        styles[spec["alias"]] = {"size": spec["size"]}

    edge_tables = []
    edge_types = []
    for (
        table_name,
        alias,
        label,
        source_alias,
        target_alias,
        property_names,
    ) in GRAPH_EDGE_SPECS:
        prop_mappings = [
            {"propertyName": name, "sourceColumn": name} for name in property_names
        ]
        prop_types = [{"name": name, "type": "STRING"} for name in property_names]
        edge_tables.append(
            {
                "id": f"{table_name}_{stable_uuid(table_name)}",
                "edgeTypeAlias": alias,
                "dataSourceName": table_name,
                "sourceNodeKeyColumns": ["source_id"],
                "targetNodeKeyColumns": ["target_id"],
                "propertyMappings": prop_mappings,
                "filter": {
                    "operator": "Equal",
                    "columnName": "demo_run_id",
                    "value": metadata["demo_run_id"],
                },
            }
        )
        edge_types.append(
            {
                "alias": alias,
                "labels": [label],
                "sourceNodeType": {"alias": source_alias},
                "destinationNodeType": {"alias": target_alias},
                "properties": prop_types,
            }
        )
        styles[alias] = {"size": 24}

    return {
        "format": "json",
        "parts": [
            make_part(".platform", platform_payload, encoded=True),
            make_part("dataSources.json", {"dataSources": data_sources}),
            make_part(
                "graphDefinition.json",
                {
                    "schemaVersion": "1.0.0",
                    "nodeTables": node_tables,
                    "edgeTables": edge_tables,
                },
            ),
            make_part(
                "graphType.json",
                {
                    "schemaVersion": "1.0.0",
                    "nodeTypes": node_types,
                    "edgeTypes": edge_types,
                },
            ),
            make_part(
                "stylingConfiguration.json",
                {
                    "schemaVersion": "1.0.0",
                    "modelLayout": {
                        "positions": positions,
                        "styles": styles,
                        "pan": {"x": 0, "y": 0},
                        "zoomLevel": 1,
                    },
                },
            ),
        ],
    }


def build_ontology_definition(
    platform_payload: str,
    runtime_lakehouse_id: str,
    workspace_id: str = WORKSPACE_ID,
    core_only: bool = True,
) -> dict:
    entity_specs_by_name = {
        name: {"table": table, "key": key, "display": display, "properties": props}
        for name, table, key, display, props in ONTOLOGY_ENTITY_SPECS
        if not core_only or name in CORE_ONTOLOGY_ENTITIES
    }
    entity_ids = {
        name: stable_bigint(f"entity:{name}") for name in entity_specs_by_name
    }
    property_ids = {
        name: {
            column: stable_bigint(f"property:{name}:{column}")
            for column, _type in spec["properties"]
        }
        for name, spec in entity_specs_by_name.items()
    }

    parts = [
        make_part(".platform", platform_payload, encoded=True),
        make_part("definition.json", {}),
    ]

    for entity_name, spec in entity_specs_by_name.items():
        entity_id = entity_ids[entity_name]
        props = [
            {
                "id": property_ids[entity_name][column],
                "name": column_to_property_name(column),
                "redefines": None,
                "baseTypeNamespaceType": None,
                "valueType": value_type,
            }
            for column, value_type in spec["properties"]
        ]
        entity_payload = {
            "id": entity_id,
            "namespace": "usertypes",
            "baseEntityTypeId": None,
            "name": entity_name,
            "entityIdParts": [property_ids[entity_name][spec["key"]]],
            "displayNamePropertyId": property_ids[entity_name][spec["display"]],
            "namespaceType": "Custom",
            "visibility": "Visible",
            "properties": props,
        }
        binding_payload = {
            "id": stable_uuid(f"binding:{entity_name}"),
            "dataBindingConfiguration": {
                "dataBindingType": "NonTimeSeries",
                "propertyBindings": [
                    {
                        "sourceColumnName": column,
                        "targetPropertyId": property_ids[entity_name][column],
                    }
                    for column, _value_type in spec["properties"]
                ],
                "sourceTableProperties": {
                    "sourceType": "LakehouseTable",
                    "workspaceId": workspace_id,
                    "itemId": runtime_lakehouse_id,
                    "sourceTableName": spec["table"],
                    "sourceSchema": "dbo",
                },
            },
        }
        parts.append(
            make_part(f"EntityTypes/{entity_id}/definition.json", entity_payload)
        )
        parts.append(
            make_part(
                f"EntityTypes/{entity_id}/DataBindings/{binding_payload['id']}.json",
                binding_payload,
            )
        )

    for (
        rel_name,
        source_entity,
        target_entity,
        table_name,
        source_col,
        target_col,
    ) in ONTOLOGY_RELATIONSHIP_SPECS:
        if core_only and rel_name not in CORE_ONTOLOGY_RELATIONSHIPS:
            continue
        if (
            source_entity not in entity_specs_by_name
            or target_entity not in entity_specs_by_name
        ):
            continue
        rel_id = stable_bigint(f"relationship:{rel_name}")
        rel_payload = {
            "namespace": "usertypes",
            "id": rel_id,
            "name": rel_name,
            "namespaceType": "Custom",
            "source": {"entityTypeId": entity_ids[source_entity]},
            "target": {"entityTypeId": entity_ids[target_entity]},
        }
        ctxt_id = stable_uuid(f"context:{rel_name}")
        ctxt_payload = {
            "id": ctxt_id,
            "dataBindingTable": {
                "workspaceId": workspace_id,
                "itemId": runtime_lakehouse_id,
                "sourceTableName": table_name,
                "sourceSchema": "dbo",
                "sourceType": "LakehouseTable",
            },
            "sourceKeyRefBindings": [
                {
                    "sourceColumnName": source_col,
                    "targetPropertyId": property_ids[source_entity][
                        entity_specs_by_name[source_entity]["key"]
                    ],
                }
            ],
            "targetKeyRefBindings": [
                {
                    "sourceColumnName": target_col,
                    "targetPropertyId": property_ids[target_entity][
                        entity_specs_by_name[target_entity]["key"]
                    ],
                }
            ],
        }
        parts.append(
            make_part(f"RelationshipTypes/{rel_id}/definition.json", rel_payload)
        )
        parts.append(
            make_part(
                f"RelationshipTypes/{rel_id}/Contextualizations/{ctxt_id}.json",
                ctxt_payload,
            )
        )

    return {"parts": parts}


def build_data_agent_definition(
    platform_payload: str, ontology_id: str, warehouse_id: str, workspace_id: str
) -> dict:
    ai_instructions = (
        "You are Credit Shock Copilot for the NordBank credit shock demo. "
        "Use the warehouse source for numeric accuracy, rankings, and action queues. "
        "Use the ontology source for relationship traversal and indirect impact explanations. "
        "Answer in English. Keep answers concise and structure them as: What changed, Why it propagated, Owner action now. "
        "When the question is about Insurance_General_Account, explain the indirect path through NordBank AB, Nord Covered Funding AB, NCF Covered Bond 2030, Collateral C221, and Insurance_General_Account. "
        "Support group by in GQL."
    )

    warehouse_elements = [
        {
            "id": stable_uuid("warehouse-schema:dbo"),
            "display_name": "dbo",
            "type": "warehouse_tables.schema",
            "is_selected": True,
            "children": [
                {
                    "id": stable_uuid(f"warehouse-table:{table_name}"),
                    "display_name": table_name,
                    "type": "warehouse_tables.table",
                    "is_selected": True,
                    "description": WAREHOUSE_VIEW_DESCRIPTIONS[table_name],
                }
                for table_name in WAREHOUSE_VIEW_DESCRIPTIONS
            ],
        }
    ]

    warehouse_datasource = {
        "$schema": "1.0.0",
        "artifactId": warehouse_id,
        "workspaceId": workspace_id,
        "displayName": "bank_ontology_warehouse",
        "type": "data_warehouse",
        "userDescription": "Numeric warehouse for the Fabric bank ontology blast radius demo.",
        "dataSourceInstructions": "Use this source for metrics, impacted portfolio rankings, decompositions, limit actions, and baseline versus shocked or mitigated comparisons.",
        "elements": warehouse_elements,
    }

    ontology_datasource = {
        "$schema": "1.0.0",
        "artifactId": ontology_id,
        "workspaceId": workspace_id,
        "displayName": "bank_ontology_semantic",
        "type": "ontology",
        "userDescription": "Thin runtime ontology for the Fabric bank ontology blast radius demo.",
        "dataSourceInstructions": "Use this source for path reasoning, issuer hierarchy traversal, collateral chains, benchmark linkage, and indirect impact explanations.",
    }

    warehouse_fewshots = {
        "$schema": "1.0.0",
        "fewShots": [
            {
                "id": stable_uuid(f"fewshot:{question}"),
                "question": question,
                "query": query,
            }
            for question, query in WAREHOUSE_FEWSHOTS
        ],
    }

    stage_config = {
        "$schema": STAGE_CONFIG_SCHEMA_URL,
        "aiInstructions": ai_instructions,
    }
    data_agent_json = {"$schema": DATA_AGENT_SCHEMA_URL}
    publish_info = {
        "$schema": PUBLISH_INFO_SCHEMA_URL,
        "description": "Published configuration for Credit Shock Copilot.",
    }

    return {
        "parts": [
            make_part(".platform", platform_payload, encoded=True),
            make_part("Files/Config/data_agent.json", data_agent_json),
            make_part("Files/Config/draft/stage_config.json", stage_config),
            make_part(
                "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/datasource.json",
                warehouse_datasource,
            ),
            make_part(
                "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/fewshots.json",
                warehouse_fewshots,
            ),
            make_part(
                "Files/Config/draft/ontology-bank_ontology_semantic/datasource.json",
                ontology_datasource,
            ),
            make_part("Files/Config/published/stage_config.json", stage_config),
            make_part(
                "Files/Config/published/warehouse-tables-bank_ontology_warehouse/datasource.json",
                warehouse_datasource,
            ),
            make_part(
                "Files/Config/published/warehouse-tables-bank_ontology_warehouse/fewshots.json",
                warehouse_fewshots,
            ),
            make_part(
                "Files/Config/published/ontology-bank_ontology_semantic/datasource.json",
                ontology_datasource,
            ),
            make_part("Files/Config/publish_info.json", publish_info),
        ]
    }


def write_output(name: str, payload: dict) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUTPUT_DIR / name
    path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    args = parse_args()
    metadata = read_demo_metadata()
    token = get_token()

    graph_definition = None
    ontology_definition = None
    data_agent_definition = None

    if args.only in (None, "graph"):
        graph_parts = get_definition_parts(
            "graphModels",
            args.graph_model_id,
            token,
            workspace_id=args.workspace_id,
        )
        graph_definition = build_graph_definition(
            metadata,
            graph_parts[".platform"]["payload"],
            args.runtime_lakehouse_id,
            workspace_id=args.workspace_id,
        )
        write_output("graph_model_definition.json", graph_definition)

    if args.only in (None, "ontology"):
        ontology_parts = get_definition_parts(
            "ontologies", args.ontology_id, token, workspace_id=args.workspace_id
        )
        ontology_definition = build_ontology_definition(
            ontology_parts[".platform"]["payload"],
            args.runtime_lakehouse_id,
            workspace_id=args.workspace_id,
            core_only=True,
        )
        write_output("ontology_definition.json", ontology_definition)

    if args.only in (None, "data-agent"):
        data_agent_parts = get_definition_parts(
            "dataAgents", args.data_agent_id, token, workspace_id=args.workspace_id
        )
        data_agent_definition = build_data_agent_definition(
            data_agent_parts[".platform"]["payload"],
            args.ontology_id,
            args.warehouse_id,
            args.workspace_id,
        )
        write_output("data_agent_definition.json", data_agent_definition)

    if args.generate_only:
        print("Generated definition payloads only.", flush=True)
        return 0

    if args.only in (None, "graph"):
        assert graph_definition is not None
        update_definition(
            "graphModels",
            args.graph_model_id,
            graph_definition,
            token,
            workspace_id=args.workspace_id,
        )
        print("GraphModel definition updated.", flush=True)

    if args.only in (None, "ontology"):
        assert ontology_definition is not None
        update_definition(
            "ontologies",
            args.ontology_id,
            ontology_definition,
            token,
            workspace_id=args.workspace_id,
        )
        print("Ontology definition updated.", flush=True)

    if args.only in (None, "data-agent"):
        assert data_agent_definition is not None
        update_definition(
            "dataAgents",
            args.data_agent_id,
            data_agent_definition,
            token,
            workspace_id=args.workspace_id,
        )
        print("Data Agent definition updated.", flush=True)

    return 0


if __name__ == "__main__":
    sys.exit(main())
