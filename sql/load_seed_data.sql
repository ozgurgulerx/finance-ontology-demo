-- Fabric Blast Radius Demo
-- Warehouse seed-data load script
-- Source paths use OneLake Files/seed in the demo Lakehouse.
-- Update these only if the workspace or lakehouse IDs change.

-- Source workspace id: fc271363-e244-42cf-a569-4517ddf4772e
-- Source lakehouse id: 91981878-b790-44b9-b1d9-fea08196b10f

TRUNCATE TABLE dbo.fact_limit_breach;
TRUNCATE TABLE dbo.fact_shock_impact;
TRUNCATE TABLE dbo.fact_shock_scenario;
TRUNCATE TABLE dbo.fact_exposure_snapshot;
TRUNCATE TABLE dbo.fact_market_snapshot;
TRUNCATE TABLE dbo.bridge_counterparty_relationship;
TRUNCATE TABLE dbo.bridge_event_target;
TRUNCATE TABLE dbo.bridge_collateral_instrument;
TRUNCATE TABLE dbo.bridge_position_collateral;
TRUNCATE TABLE dbo.bridge_position_hedge;
TRUNCATE TABLE dbo.bridge_position_benchmark;
TRUNCATE TABLE dbo.fact_position;
TRUNCATE TABLE dbo.bridge_instrument_issuer;
TRUNCATE TABLE dbo.bridge_issuer_entity;
TRUNCATE TABLE dbo.bridge_entity_control;
TRUNCATE TABLE dbo.dim_limit;
TRUNCATE TABLE dbo.dim_shock_scenario;
TRUNCATE TABLE dbo.dim_corporate_event;
TRUNCATE TABLE dbo.dim_collateral;
TRUNCATE TABLE dbo.dim_hedge;
TRUNCATE TABLE dbo.dim_portfolio;
TRUNCATE TABLE dbo.dim_instrument;
TRUNCATE TABLE dbo.dim_benchmark;
TRUNCATE TABLE dbo.dim_counterparty;
TRUNCATE TABLE dbo.dim_issuer;
TRUNCATE TABLE dbo.dim_legal_entity;
TRUNCATE TABLE dbo.demo_metadata;

COPY INTO dbo.demo_metadata
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/demo_metadata.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_legal_entity
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_legal_entity.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_issuer
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_issuer.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_counterparty
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_counterparty.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_benchmark
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_benchmark.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_instrument
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_instrument.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_portfolio
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_portfolio.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_hedge
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_hedge.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_collateral
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_collateral.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_corporate_event
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_corporate_event.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_shock_scenario
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_shock_scenario.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.dim_limit
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/dim_limit.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_entity_control
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_entity_control.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_issuer_entity
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_issuer_entity.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_instrument_issuer
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_instrument_issuer.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_position
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_position.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_position_benchmark
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_position_benchmark.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_position_hedge
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_position_hedge.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_position_collateral
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_position_collateral.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_collateral_instrument
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_collateral_instrument.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_event_target
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_event_target.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.bridge_counterparty_relationship
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/bridge_counterparty_relationship.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_market_snapshot
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_market_snapshot.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_exposure_snapshot
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_exposure_snapshot.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_shock_scenario
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_shock_scenario.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_shock_impact
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_shock_impact.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);

COPY INTO dbo.fact_limit_breach
FROM 'https://onelake.dfs.fabric.microsoft.com/fc271363-e244-42cf-a569-4517ddf4772e/91981878-b790-44b9-b1d9-fea08196b10f/Files/seed/fact_limit_breach.csv'
WITH (FILE_TYPE = 'CSV', FIRSTROW = 2);
