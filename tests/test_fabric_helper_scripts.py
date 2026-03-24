import base64
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock


ROOT = Path(__file__).resolve().parents[1]
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import load_lakehouse_tables as load_tables  # noqa: E402
import publish_fabric_semantics as publish  # noqa: E402
import validate_fabric_semantics as validate  # noqa: E402
import validate_foundry_fabric_tool as foundry_validate  # noqa: E402
import demo_live_probe as demo_probe  # noqa: E402


def encoded_part(payload: dict) -> dict:
    return {
        "payload": base64.b64encode(json.dumps(payload).encode("utf-8")).decode("ascii")
    }


class RequestJsonMixin:
    module = None

    def run_request(self, headers: str, body: str, payload: dict | None = None):
        recorded: dict[str, list[str]] = {}

        def fake_run(cmd, capture_output, text):
            recorded["cmd"] = cmd
            header_path = Path(cmd[cmd.index("-D") + 1])
            body_path = Path(cmd[cmd.index("-o") + 1])
            header_path.write_text(headers, encoding="utf-8")
            body_path.write_text(body, encoding="utf-8")
            return subprocess.CompletedProcess(cmd, 0, "", "")

        with mock.patch.object(self.module.subprocess, "run", side_effect=fake_run):
            result = self.module.request_json(
                "POST", "https://example.test/resource", "top-secret-token", payload
            )
        return result, recorded["cmd"]

    def assert_temp_paths_removed(self, cmd: list[str]) -> None:
        temp_paths = [
            Path(cmd[cmd.index("-D") + 1]),
            Path(cmd[cmd.index("-o") + 1]),
            Path(cmd[cmd.index("-H") + 1][1:]),
        ]
        if "--data" in cmd and cmd[cmd.index("--data") + 1].startswith("@"):
            temp_paths.append(Path(cmd[cmd.index("--data") + 1][1:]))
        for path in temp_paths:
            self.assertFalse(path.exists(), f"{path} should be deleted")

    def test_request_json_hides_token_and_cleans_temp_files(self):
        (_, _, payload), cmd = self.run_request(
            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n",
            json.dumps({"ok": True}),
            payload={"hello": "world"},
        )
        self.assertEqual(payload, {"ok": True})
        self.assertNotIn("top-secret-token", " ".join(cmd))
        self.assertTrue(cmd[cmd.index("-H") + 1].startswith("@"))
        self.assert_temp_paths_removed(cmd)

    def test_request_json_rejects_malformed_status_line(self):
        with self.assertRaisesRegex(RuntimeError, "malformed HTTP status line"):
            self.run_request("HTTP/1.1\r\n\r\n", json.dumps({"ok": True}))

    def test_request_json_rejects_non_json_success_bodies(self):
        with self.assertRaisesRegex(RuntimeError, "non-JSON response body"):
            self.run_request(
                "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n",
                "<html>not json</html>",
            )


class LoadRequestJsonTests(RequestJsonMixin, unittest.TestCase):
    module = load_tables


class PublishRequestJsonTests(RequestJsonMixin, unittest.TestCase):
    module = publish


class WaitLoopTests(unittest.TestCase):
    def test_wait_for_load_times_out_on_unrecognized_status(self):
        with mock.patch.object(
            load_tables,
            "request_json",
            return_value=(200, {}, {"status": "Stuck", "percentComplete": 50}),
        ), mock.patch.object(
            load_tables.time, "monotonic", side_effect=[0, 11]
        ), mock.patch.object(load_tables.time, "sleep"):
            with self.assertRaisesRegex(RuntimeError, "timed out after 10s"):
                load_tables.wait_for_load(
                    "ws",
                    "lake",
                    "op",
                    "table",
                    "token",
                    timeout_seconds=10,
                )

    def test_wait_for_operation_treats_cancelled_as_terminal_failure(self):
        with mock.patch.object(
            publish,
            "request_json",
            return_value=(200, {}, {"status": "Cancelled"}),
        ), mock.patch.object(publish.time, "sleep"):
            with self.assertRaisesRegex(RuntimeError, "status=Cancelled"):
                publish.wait_for_operation("op-123", "token")


class DefinitionWorkflowTests(unittest.TestCase):
    def test_get_definition_parts_reuses_inline_body_for_200_response(self):
        inline_payload = {
            "definition": {
                "parts": [
                    {
                        "path": "definition.json",
                        "payload": "abc",
                        "payloadType": "InlineBase64",
                    }
                ]
            }
        }
        with mock.patch.object(
            publish, "start_lro", return_value=("", inline_payload)
        ), mock.patch.object(
            publish, "request_json"
        ) as request_json, mock.patch.object(
            publish, "wait_for_operation"
        ) as wait_for_operation:
            parts = publish.get_definition_parts(
                "ontologies", "ontology-id", "token", workspace_id="custom-ws"
            )
        self.assertIn("definition.json", parts)
        request_json.assert_not_called()
        wait_for_operation.assert_not_called()

    def test_validate_data_agent_accepts_warehouse_tables_paths(self):
        parts = {
            "Files/Config/draft/ontology-bank_ontology_semantic/datasource.json": encoded_part(
                {"artifactId": "onto"}
            ),
            "Files/Config/published/ontology-bank_ontology_semantic/datasource.json": encoded_part(
                {"artifactId": "onto"}
            ),
            "Files/Config/draft/warehouse-tables-bank_ontology_warehouse/datasource.json": encoded_part(
                {"displayName": "bank_ontology_warehouse"}
            ),
            "Files/Config/published/warehouse-tables-bank_ontology_warehouse/datasource.json": encoded_part(
                {"displayName": "bank_ontology_warehouse"}
            ),
            "Files/Config/published/warehouse-tables-bank_ontology_warehouse/fewshots.json": encoded_part(
                {"fewShots": [1, 2, 3, 4, 5]}
            ),
            "Files/Config/published/stage_config.json": encoded_part(
                {"aiInstructions": "What changed\nWhy it propagated\nOwner action now"}
            ),
        }
        with mock.patch.object(validate, "get_definition_parts", return_value=parts):
            result = validate.validate_data_agent(
                "agent-id", "onto", "token", workspace_id="custom-ws"
            )
        self.assertEqual(result["fewshot_count"], 5)

    def test_publish_builders_use_overridden_workspace_id(self):
        graph_definition = publish.build_graph_definition(
            {"demo_run_id": "demo-run"},
            "platform",
            "lakehouse-id",
            workspace_id="custom-ws",
        )
        graph_sources = json.loads(
            base64.b64decode(graph_definition["parts"][1]["payload"]).decode("utf-8")
        )["dataSources"]
        self.assertTrue(
            all(
                "abfss://custom-ws@" in source["properties"]["path"]
                for source in graph_sources
            )
        )

        ontology_definition = publish.build_ontology_definition(
            "platform",
            "lakehouse-id",
            workspace_id="custom-ws",
            core_only=True,
        )
        bindings = [
            json.loads(base64.b64decode(part["payload"]).decode("utf-8"))
            for part in ontology_definition["parts"]
            if "/DataBindings/" in part["path"]
            or "/Contextualizations/" in part["path"]
        ]
        self.assertTrue(
            all(
                (
                    payload["dataBindingConfiguration"]["sourceTableProperties"][
                        "workspaceId"
                    ]
                    if "dataBindingConfiguration" in payload
                    else payload["dataBindingTable"]["workspaceId"]
                )
                == "custom-ws"
                for payload in bindings
            )
        )

    def test_publish_main_forwards_workspace_id_to_fabric_calls(self):
        args = mock.Mock(
            only=None,
            graph_model_id="graph-id",
            ontology_id="ontology-id",
            data_agent_id="agent-id",
            runtime_lakehouse_id="lake-id",
            warehouse_id="warehouse-id",
            workspace_id="custom-ws",
            generate_only=False,
        )
        with mock.patch.object(
            publish, "parse_args", return_value=args
        ), mock.patch.object(
            publish, "read_demo_metadata", return_value={"demo_run_id": "demo-run"}
        ), mock.patch.object(
            publish, "get_token", return_value="token"
        ), mock.patch.object(
            publish,
            "get_definition_parts",
            return_value={".platform": {"payload": "platform"}},
        ) as get_definition_parts, mock.patch.object(
            publish, "build_graph_definition", return_value={"parts": []}
        ), mock.patch.object(
            publish, "build_ontology_definition", return_value={"parts": []}
        ), mock.patch.object(
            publish, "build_data_agent_definition", return_value={"parts": []}
        ), mock.patch.object(publish, "write_output"), mock.patch.object(
            publish, "update_definition"
        ) as update_definition:
            with mock.patch("builtins.print"):
                rc = publish.main()
        self.assertEqual(rc, 0)
        for call in get_definition_parts.call_args_list:
            self.assertEqual(call.kwargs["workspace_id"], "custom-ws")
        for call in update_definition.call_args_list:
            self.assertEqual(call.kwargs["workspace_id"], "custom-ws")


class PublishMetadataTests(unittest.TestCase):
    def test_publish_paths_are_anchored_to_repo_root(self):
        self.assertTrue(publish.OUTPUT_DIR.is_absolute())
        self.assertTrue(publish.DEMO_METADATA_PATH.is_absolute())
        self.assertEqual(publish.OUTPUT_DIR, ROOT / "fabric_definitions" / "generated")
        self.assertEqual(
            publish.DEMO_METADATA_PATH, ROOT / "data" / "seed" / "demo_metadata.csv"
        )


class FoundryConfigTests(unittest.TestCase):
    def test_resolve_project_endpoint_rejects_placeholder(self):
        with self.assertRaisesRegex(
            RuntimeError, "Foundry project endpoint is not configured"
        ):
            foundry_validate.resolve_project_endpoint(
                "https://xxxxxxx.services.ai.azure.com/api/projects/admin-4912"
            )

    def test_resolve_project_connection_id_rejects_placeholder(self):
        with self.assertRaisesRegex(
            RuntimeError, "Foundry Fabric project connection ID is not configured"
        ):
            foundry_validate.resolve_project_connection_id(
                "/subscriptions/.../providers/Microsoft.CognitiveServices/accounts/xxxxxxx/projects/admin-4912/connections/fabric_dataagent_5bb8a1"
            )


class DemoLiveProbeTests(unittest.TestCase):
    def test_warehouse_direct_maps_current_view_shape(self):
        with mock.patch.object(
            demo_probe,
            "run_sql",
            side_effect=[
                [
                    ["Nordic_Income_Alpha", "8349581.0315", "DirectHolding"],
                    ["Client_Mandate_SE_01", "2757249.6478", "DirectAndHedged"],
                    ["Insurance_General_Account", "3184633.2", "IssuerGroupCollateral"],
                ],
                [["15466679.2992", "2", "3184633.2", "1"]],
            ],
        ):
            payload = demo_probe.warehouse_direct()

        self.assertEqual(payload["impact_split"][0]["impact_type"], "Direct")
        self.assertEqual(payload["impact_split"][0]["impact_amount"], "15466679.2992")
        self.assertEqual(payload["impact_split"][1]["impact_type"], "Indirect")
        self.assertEqual(payload["impact_split"][1]["portfolio_count"], "1")

    def test_read_demo_metadata_rejects_empty_csv(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            empty_csv = Path(tmpdir) / "demo_metadata.csv"
            empty_csv.write_text("demo_run_id\n", encoding="utf-8")
            with mock.patch.object(publish, "DEMO_METADATA_PATH", empty_csv):
                with self.assertRaisesRegex(ValueError, "is empty"):
                    publish.read_demo_metadata()


class RunDemoUiScriptTests(unittest.TestCase):
    def test_run_demo_ui_serves_only_ui_directory_with_relative_root(self):
        script = (SCRIPTS_DIR / "run_demo_ui.sh").read_text(encoding="utf-8")
        self.assertIn('ROOT="$(cd "$(dirname "$0")/.." && pwd)"', script)
        # The server must not use a hardcoded absolute path
        self.assertNotIn("/Users/", script)


class OntologyTypeAlignmentTests(unittest.TestCase):
    """BUG-060: Ontology property types must match Lakehouse DDL types."""

    DDL_PATH = ROOT / "sql" / "create_warehouse_tables.sql"

    def test_valuation_date_is_date_not_datetime(self):
        for entity_name, _table, _pk, _label, props in publish.ONTOLOGY_ENTITY_SPECS:
            for prop_name, prop_type in props:
                if prop_name == "valuation_date":
                    self.assertEqual(
                        prop_type,
                        "Date",
                        f"{entity_name}.valuation_date should be Date, not {prop_type}",
                    )

    def test_maturity_date_is_date_not_datetime(self):
        for entity_name, _table, _pk, _label, props in publish.ONTOLOGY_ENTITY_SPECS:
            for prop_name, prop_type in props:
                if prop_name == "maturity_date":
                    self.assertEqual(
                        prop_type,
                        "Date",
                        f"{entity_name}.maturity_date should be Date, not {prop_type}",
                    )

    def test_hop_count_and_path_rank_are_int32_not_bigint(self):
        for entity_name, _table, _pk, _label, props in publish.ONTOLOGY_ENTITY_SPECS:
            for prop_name, prop_type in props:
                if prop_name in ("hop_count", "path_rank"):
                    self.assertEqual(
                        prop_type,
                        "Int32",
                        f"{entity_name}.{prop_name} should be Int32, not {prop_type}",
                    )


class SeedDataIntegrityTests(unittest.TestCase):
    """BUG-052: All positions with benchmark-linked instruments must have bridge entries."""

    def test_p2043_has_benchmark_bridge_entry(self):
        seed_source = (SCRIPTS_DIR / "generate_seed_data.py").read_text(
            encoding="utf-8"
        )
        self.assertIn(
            '"PBM_P2043"',
            seed_source,
            "P2043 (Treasury INST_SWED_GOV_2028) must have a benchmark bridge entry",
        )
        self.assertIn("P2043_20260323", seed_source)


class DemoLiveProbeTests2(unittest.TestCase):
    """BUG-069/072: demo_live_probe model default and scenario_id ordering."""

    def test_foundry_model_default_is_valid(self):
        source = (SCRIPTS_DIR / "demo_live_probe.py").read_text(encoding="utf-8")
        self.assertNotIn('default="gpt-5-mini"', source)
        # gpt-5.4-nano is the project target; gpt-4.1-mini is acceptable fallback
        self.assertTrue(
            'default="gpt-5.4-nano"' in source or 'default="gpt-4.1-mini"' in source,
            "Model default must be gpt-5.4-nano or gpt-4.1-mini, not gpt-5-mini",
        )

    def test_screen_data_defines_scenario_id_before_use(self):
        source = (SCRIPTS_DIR / "demo_live_probe.py").read_text(encoding="utf-8")
        fn_start = source.index("def screen_data(")
        fn_body = source[fn_start:]
        scenario_def = fn_body.index("scenario_id = {")
        safe_query = fn_body.index("safe_control_explanation_view")
        self.assertLess(
            scenario_def,
            safe_query,
            "scenario_id must be defined before safe_control_explanation_view query",
        )


class GitignoreTests(unittest.TestCase):
    """BUG-020: .gitignore should exclude common sensitive patterns."""

    def test_gitignore_excludes_env_files(self):
        gitignore = (ROOT / ".gitignore").read_text(encoding="utf-8")
        self.assertIn(".env", gitignore)
        self.assertIn(".venv/", gitignore)


if __name__ == "__main__":
    unittest.main()
