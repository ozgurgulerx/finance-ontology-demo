# Fabric notebook source

# METADATA ********************

# META {
# META   "kernel_info": {
# META     "name": "synapse_pyspark"
# META   },
# META   "dependencies": {
# META     "lakehouse": {
# META       "default_lakehouse": "91981878-b790-44b9-b1d9-fea08196b10f",
# META       "default_lakehouse_name": "bank_ontology_lakehouse",
# META       "default_lakehouse_workspace_id": "fc271363-e244-42cf-a569-4517ddf4772e",
# META       "known_lakehouses": [
# META         {
# META           "id": "91981878-b790-44b9-b1d9-fea08196b10f"
# META         }
# META       ]
# META     }
# META   }
# META }

# CELL ********************

%%configure
{
  "defaultLakehouse": {
    "name": "bank_ontology_lakehouse",
    "id": "91981878-b790-44b9-b1d9-fea08196b10f",
    "workspaceId": "fc271363-e244-42cf-a569-4517ddf4772e"
  },
  "useStarterPool": true
}

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

workspace_id = "fc271363-e244-42cf-a569-4517ddf4772e"
lakehouse_id = "91981878-b790-44b9-b1d9-fea08196b10f"
lakehouse_name = "bank_ontology_lakehouse"

seed_tables = [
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

graph_tables = [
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

print(f"Lakehouse: {lakehouse_name} ({lakehouse_id})")
print(f"Seed tables: {len(seed_tables)}")
print(f"Graph tables: {len(graph_tables)}")

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

def materialize_csv_table(table_name: str) -> None:
    path = f"/lakehouse/default/Files/seed/{table_name}.csv"
    df = (
        spark.read.option("header", "true")
        .option("inferSchema", "true")
        .csv(path)
    )
    (
        df.write.mode("overwrite")
        .format("delta")
        .option("overwriteSchema", "true")
        .saveAsTable(table_name)
    )
    print(f"materialized {table_name}: {df.count()} rows")


def materialize_parquet_table(table_name: str) -> None:
    path = f"/lakehouse/default/Files/graph_exports/{table_name}.parquet"
    df = spark.read.parquet(path)
    (
        df.write.mode("overwrite")
        .format("delta")
        .option("overwriteSchema", "true")
        .saveAsTable(table_name)
    )
    print(f"materialized {table_name}: {df.count()} rows")


for table_name in seed_tables:
    materialize_csv_table(table_name)

for table_name in graph_tables:
    materialize_parquet_table(table_name)

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

summary_tables = [
    "demo_metadata",
    "fact_shock_impact",
    "fact_exposure_snapshot",
    "graph_nodes_portfolio",
    "graph_edges_collateral_instrument",
]

for table_name in summary_tables:
    print(f"{table_name}: {spark.table(table_name).count()}")
