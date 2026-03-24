-- Fabric Blast Radius Demo
-- Blast-radius and explainability views for pathing, decomposition, and actions.

CREATE OR ALTER VIEW dbo.direct_holdings_by_shocked_asset_view AS
SELECT
  fp.valuation_date,
  fp.position_snapshot_id,
  fp.position_id,
  p.portfolio_id,
  p.portfolio_name,
  p.desk_name,
  fp.face_amount,
  fp.market_value_amount,
  fp.direct_holding_flag
FROM dbo.fact_position fp
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = fp.portfolio_id
WHERE fp.instrument_id = 'INST_NORDBANK_FRN_2029';

GO

CREATE OR ALTER VIEW dbo.issuer_group_exposure_by_portfolio_view AS
SELECT
  es.shock_scenario_id,
  p.portfolio_id,
  p.portfolio_name,
  i.group_name,
  SUM(es.gross_exposure_amount) AS gross_exposure_amount,
  SUM(es.stressed_exposure_amount) AS stressed_exposure_amount,
  MAX(es.concentration_ratio) AS group_concentration_ratio
FROM dbo.fact_exposure_snapshot es
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = es.portfolio_id
JOIN dbo.dim_issuer i
  ON i.issuer_id = es.issuer_id
GROUP BY es.shock_scenario_id, p.portfolio_id, p.portfolio_name, i.group_name;

GO

CREATE OR ALTER VIEW dbo.path_summary_view AS
SELECT
  si.shock_scenario_id,
  si.shock_impact_id,
  si.path_rank,
  si.hop_count,
  p.portfolio_id,
  p.portfolio_name,
  si.impact_channel,
  si.impact_amount,
  si.impact_pct,
  si.path_text,
  si.explanation_text,
  si.impact_label
FROM dbo.fact_shock_impact si
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = si.impacted_object_id
WHERE si.impacted_object_type = 'Portfolio';

GO

CREATE OR ALTER VIEW dbo.path_drill_through_detail_view AS
SELECT
  si.shock_scenario_id,
  si.shock_impact_id,
  si.path_rank,
  si.hop_count,
  si.source_object_type,
  si.source_object_id,
  si.impacted_object_type,
  si.impacted_object_id,
  p.portfolio_name,
  si.direct_impact_flag,
  si.indirect_impact_flag,
  si.impact_channel,
  si.impact_direction,
  si.impact_amount,
  si.impact_pct,
  si.path_text,
  si.explanation_text,
  si.impact_label
FROM dbo.fact_shock_impact si
LEFT JOIN dbo.dim_portfolio p
  ON p.portfolio_id = si.impacted_object_id
WHERE si.impacted_object_type = 'Portfolio';

GO

CREATE OR ALTER VIEW dbo.path_friendly_portfolio_explanation_view AS
SELECT
  ps.shock_scenario_id,
  ps.portfolio_id,
  ps.portfolio_name,
  ps.impact_channel,
  ps.path_rank,
  ps.hop_count,
  ps.explanation_text,
  ps.path_text
FROM dbo.path_summary_view ps;

GO

CREATE OR ALTER VIEW dbo.featured_path_storyboard_view AS
SELECT
  'SCN_SHOCKED' AS shock_scenario_id,
  1 AS step_order,
  'Issuer stress starts' AS step_label,
  'Issuer' AS object_type,
  'ISS_NORDBANK' AS object_id,
  'NordBank AB' AS display_label,
  'The incident begins with a sharp credit repricing in the NordBank issuer family.' AS business_meaning
UNION ALL
SELECT
  'SCN_SHOCKED', 2, 'Funding arm linked', 'Issuer', 'ISS_NCF', 'Nord Covered Funding AB',
  'The stress propagates through the covered-funding vehicle in the same issuer group.'
UNION ALL
SELECT
  'SCN_SHOCKED', 3, 'Collateral asset weakens', 'Instrument', 'INST_NCF_COVERED_2030', 'NCF Covered Bond 2030',
  'The covered bond that anchors collateral quality deteriorates under the same group stress.'
UNION ALL
SELECT
  'SCN_SHOCKED', 4, 'Collateral support degrades', 'Collateral', 'COLL_C221', 'Collateral C221',
  'Collateral support loses value and increases wrong-way risk.'
UNION ALL
SELECT
  'SCN_SHOCKED', 5, 'Insurance portfolio moves into review', 'Portfolio', 'PORT_INSURANCE_GENERAL_ACCOUNT', 'Insurance_General_Account',
  'The insurance book is indirectly hit even though it does not directly hold the shocked bond.';

GO

CREATE OR ALTER VIEW dbo.featured_network_nodes_view AS
WITH demo_context AS (
  SELECT TOP 1
    demo_run_id,
    data_version_id,
    hero_metric_amount,
    hero_metric_text
  FROM dbo.demo_metadata_view
),
shock_summary AS (
  SELECT TOP 1
    price_change_pct,
    spread_change_bps
  FROM dbo.baseline_vs_shocked_summary_view
),
top_impacts AS (
  SELECT
    portfolio_id,
    portfolio_name,
    MAX(impact_amount) AS impact_amount
  FROM dbo.top_impacted_portfolios_view
  WHERE shock_scenario_id = 'SCN_SHOCKED'
  GROUP BY
    portfolio_id,
    portfolio_name
),
covered_bond_market AS (
  SELECT TOP 1
    price_change_pct
  FROM dbo.fact_market_snapshot
  WHERE instrument_id = 'INST_NCF_COVERED_2030'
    AND valuation_date = '2026-03-23'
),
shock_channels AS (
  SELECT
    target_object_id,
    shocked_value,
    shock_pct
  FROM dbo.fact_shock_scenario
  WHERE shock_scenario_id = 'SCN_SHOCKED'
)
SELECT
  'SCN_SHOCKED' AS shock_scenario_id,
  'FeaturedBlastRadius' AS visual_scope,
  ds.shock_scenario_id AS node_id,
  'NordBank Shock' AS display_label,
  'ShockScenario' AS node_type,
  'Incident' AS secondary_label,
  80.0 AS x_pos,
  300.0 AS y_pos,
  36.0 AS node_radius,
  'shocked' AS color_role,
  1 AS emphasis_rank,
  dc.hero_metric_amount AS metric_value,
  dc.hero_metric_text AS metric_text,
  'The incident starts here and fans out through direct and indirect financial channels.' AS tooltip_text,
  CAST(1 AS BIT) AS spotlight_flag
FROM dbo.dim_shock_scenario ds
CROSS JOIN demo_context dc
WHERE ds.shock_scenario_id = 'SCN_SHOCKED'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  i.issuer_id,
  i.issuer_name,
  'Issuer',
  'Issuer stress',
  270.0,
  140.0,
  28.0,
  'shocked',
  2,
  ss.spread_change_bps,
  CONCAT('+', CAST(CAST(ss.spread_change_bps AS INT) AS VARCHAR(20)), ' bps spread'),
  'The issuer family is the root of the credit event and the group-level contagion path.',
  CAST(0 AS BIT)
FROM dbo.dim_issuer i
CROSS JOIN shock_summary ss
WHERE i.issuer_id = 'ISS_NORDBANK'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  di.instrument_id,
  di.instrument_name,
  'Instrument',
  'Shocked bond',
  280.0,
  300.0,
  30.0,
  'direct',
  2,
  ABS(ss.price_change_pct),
  CONCAT(CAST(ROUND(ss.price_change_pct, 1) AS VARCHAR(20)), '% price'),
  'The NordBank 2029 FRN is the primary shocked instrument.',
  CAST(1 AS BIT)
FROM dbo.dim_instrument di
CROSS JOIN shock_summary ss
WHERE di.instrument_id = 'INST_NORDBANK_FRN_2029'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  b.benchmark_id,
  b.benchmark_name,
  'Benchmark',
  'Reference rate',
  270.0,
  460.0,
  24.0,
  'benchmark',
  3,
  sc.shock_pct,
  CONCAT('+', CAST(ROUND(sc.shock_pct, 1) AS VARCHAR(20)), '% repricing'),
  'STIBOR 3M carries the benchmark repricing channel into treasury positions.',
  CAST(0 AS BIT)
FROM dbo.dim_benchmark b
JOIN shock_channels sc
  ON sc.target_object_id = b.benchmark_id
WHERE b.benchmark_id = 'BM_STIBOR_3M'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  h.hedge_id,
  h.hedge_name,
  'Hedge',
  'Stress hedge',
  760.0,
  430.0,
  22.0,
  'hedge',
  4,
  h.stressed_effectiveness_pct_default,
  CONCAT(CAST(CAST(ROUND(h.stressed_effectiveness_pct_default * 100.0, 0) AS INT) AS VARCHAR(20)), '% stressed effectiveness'),
  'The treasury hedge still offsets risk, but much less effectively under stress.',
  CAST(0 AS BIT)
FROM dbo.dim_hedge h
WHERE h.hedge_id = 'HEDGE_IRS_07'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  p.portfolio_id,
  p.portfolio_name,
  'Portfolio',
  'Direct holding',
  520.0,
  180.0,
  26.0,
  'direct',
  3,
  ti.impact_amount,
  CONCAT('SEK ', CAST(CAST(ROUND(ti.impact_amount / 1000000.0, 1) AS DECIMAL(10,1)) AS VARCHAR(20)), 'M stressed'),
  'This flagship credit portfolio is the most visibly hit direct holder.',
  CAST(0 AS BIT)
FROM dbo.dim_portfolio p
JOIN top_impacts ti
  ON ti.portfolio_id = p.portfolio_id
WHERE p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  p.portfolio_id,
  p.portfolio_name,
  'Portfolio',
  'Direct and hedged',
  520.0,
  300.0,
  22.0,
  'direct',
  5,
  ti.impact_amount,
  CONCAT('SEK ', CAST(CAST(ROUND(ti.impact_amount / 1000000.0, 1) AS DECIMAL(10,1)) AS VARCHAR(20)), 'M stressed'),
  'The client mandate is directly exposed but partially buffered by hedging.',
  CAST(0 AS BIT)
FROM dbo.dim_portfolio p
JOIN top_impacts ti
  ON ti.portfolio_id = p.portfolio_id
WHERE p.portfolio_id = 'PORT_CLIENT_MANDATE_SE_01'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  p.portfolio_id,
  p.portfolio_name,
  'Portfolio',
  'Benchmark and hedge',
  520.0,
  430.0,
  26.0,
  'benchmark',
  3,
  ti.impact_amount,
  CONCAT('SEK ', CAST(CAST(ROUND(ti.impact_amount / 1000000.0, 1) AS DECIMAL(10,1)) AS VARCHAR(20)), 'M stressed'),
  'Treasury is hit through a direct holding, benchmark repricing, and weaker hedge performance.',
  CAST(0 AS BIT)
FROM dbo.dim_portfolio p
JOIN top_impacts ti
  ON ti.portfolio_id = p.portfolio_id
WHERE p.portfolio_id = 'PORT_TREASURY_LIQUIDITY'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  i.issuer_id,
  i.issuer_name,
  'Issuer',
  'Funding vehicle',
  520.0,
  80.0,
  24.0,
  'indirect',
  4,
  NULL,
  'Issuer group channel',
  'The funding arm sits in the same stressed issuer family and propagates the indirect path.',
  CAST(0 AS BIT)
FROM dbo.dim_issuer i
WHERE i.issuer_id = 'ISS_NCF'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  di.instrument_id,
  di.instrument_name,
  'Instrument',
  'Collateral asset',
  770.0,
  120.0,
  24.0,
  'indirect',
  4,
  ABS(cb.price_change_pct),
  CONCAT(CAST(ROUND(cb.price_change_pct, 1) AS VARCHAR(20)), '% repricing'),
  'The covered bond backing collateral weakens under the same issuer-group stress.',
  CAST(0 AS BIT)
FROM dbo.dim_instrument di
CROSS JOIN covered_bond_market cb
WHERE di.instrument_id = 'INST_NCF_COVERED_2030'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  c.collateral_id,
  c.display_label,
  'Collateral',
  'Wrong-way risk',
  1000.0,
  180.0,
  24.0,
  'collateral',
  4,
  ABS(sc.shock_pct),
  CONCAT(CAST(ROUND(sc.shock_pct, 1) AS VARCHAR(20)), '% collateral value'),
  'Collateral support deteriorates and pushes the insurance book into review.',
  CAST(0 AS BIT)
FROM dbo.dim_collateral c
JOIN shock_channels sc
  ON sc.target_object_id = c.collateral_id
WHERE c.collateral_id = 'COLL_C221'

UNION ALL

SELECT
  'SCN_SHOCKED',
  'FeaturedBlastRadius',
  p.portfolio_id,
  p.portfolio_name,
  'Portfolio',
  'Indirect collateral path',
  1230.0,
  180.0,
  30.0,
  'indirect',
  2,
  ti.impact_amount,
  CONCAT('SEK ', CAST(CAST(ROUND(ti.impact_amount / 1000000.0, 1) AS DECIMAL(10,1)) AS VARCHAR(20)), 'M stressed'),
  'This is the signature indirect ontology case: no direct holding of the shocked bond, but clear second-order impact.',
  CAST(1 AS BIT)
FROM dbo.dim_portfolio p
JOIN top_impacts ti
  ON ti.portfolio_id = p.portfolio_id
WHERE p.portfolio_id = 'PORT_INSURANCE_GENERAL_ACCOUNT';

GO

CREATE OR ALTER VIEW dbo.featured_network_edges_view AS
SELECT
  'SCN_SHOCKED' AS shock_scenario_id,
  'FeaturedBlastRadius' AS visual_scope,
  'EDGE_001' AS edge_id,
  'SCN_SHOCKED' AS source_node_id,
  'ISS_NORDBANK' AS target_node_id,
  'issuer stress' AS relationship_label,
  'shocked' AS edge_group,
  4.0 AS edge_weight,
  'solid' AS line_style,
  1 AS emphasis_rank,
  'The incident starts by stressing the NordBank issuer family.' AS tooltip_text
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_002', 'SCN_SHOCKED', 'INST_NORDBANK_FRN_2029', 'price shock', 'shocked', 5.0, 'solid', 1, 'The primary bond reprices immediately.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_003', 'SCN_SHOCKED', 'BM_STIBOR_3M', 'benchmark repricing', 'benchmark', 3.0, 'dashed', 2, 'The scenario also shifts the benchmark path.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_004', 'SCN_SHOCKED', 'HEDGE_IRS_07', 'hedge deterioration', 'hedge', 3.0, 'dashed', 2, 'Hedge effectiveness deteriorates under stress.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_005', 'ISS_NORDBANK', 'INST_NORDBANK_FRN_2029', 'issues', 'shocked', 2.0, 'solid', 3, 'NordBank AB issues the shocked FRN.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_006', 'INST_NORDBANK_FRN_2029', 'PORT_NORDIC_INCOME_ALPHA', 'direct holding', 'direct', 4.0, 'solid', 2, 'The flagship portfolio holds the shocked bond directly.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_007', 'INST_NORDBANK_FRN_2029', 'PORT_CLIENT_MANDATE_SE_01', 'direct holding', 'direct', 2.0, 'solid', 4, 'The client mandate also holds the shocked bond.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_008', 'BM_STIBOR_3M', 'PORT_TREASURY_LIQUIDITY', 'reprices treasury book', 'benchmark', 3.0, 'dashed', 2, 'Treasury positions move with STIBOR-linked repricing.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_009', 'HEDGE_IRS_07', 'PORT_TREASURY_LIQUIDITY', 'partial hedge weakens', 'hedge', 3.0, 'dashed', 2, 'The treasury hedge offsets less than expected.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_010', 'ISS_NORDBANK', 'ISS_NCF', 'issuer group link', 'indirect', 3.0, 'solid', 2, 'The covered funding issuer sits in the same stressed group.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_011', 'ISS_NCF', 'INST_NCF_COVERED_2030', 'issues', 'indirect', 2.0, 'solid', 3, 'NCF issues the covered bond that supports collateral quality.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_012', 'INST_NCF_COVERED_2030', 'COLL_C221', 'backs collateral', 'collateral', 4.0, 'solid', 2, 'The covered bond backs the collateral pool.'
UNION ALL
SELECT 'SCN_SHOCKED', 'FeaturedBlastRadius', 'EDGE_013', 'COLL_C221', 'PORT_INSURANCE_GENERAL_ACCOUNT', 'collateral dependency', 'indirect', 5.0, 'solid', 1, 'The insurance book is hit through this collateral dependency.';

GO

CREATE OR ALTER VIEW dbo.featured_network_visual_view AS
SELECT
  n.shock_scenario_id,
  n.visual_scope,
  'node' AS row_type,
  n.node_id AS record_id,
  n.node_id,
  n.display_label,
  n.secondary_label,
  n.node_type,
  n.color_role,
  n.emphasis_rank,
  n.x_pos,
  n.y_pos,
  n.node_radius,
  n.metric_value,
  n.metric_text,
  CAST(NULL AS VARCHAR(100)) AS source_node_id,
  CAST(NULL AS VARCHAR(100)) AS target_node_id,
  CAST(NULL AS VARCHAR(200)) AS source_label,
  CAST(NULL AS VARCHAR(200)) AS target_label,
  CAST(NULL AS FLOAT) AS source_x_pos,
  CAST(NULL AS FLOAT) AS source_y_pos,
  CAST(NULL AS FLOAT) AS target_x_pos,
  CAST(NULL AS FLOAT) AS target_y_pos,
  CAST(NULL AS VARCHAR(100)) AS relationship_label,
  CAST(NULL AS VARCHAR(50)) AS edge_group,
  CAST(NULL AS FLOAT) AS edge_weight,
  CAST(NULL AS VARCHAR(20)) AS line_style,
  n.tooltip_text,
  n.spotlight_flag
FROM dbo.featured_network_nodes_view n

UNION ALL

SELECT
  e.shock_scenario_id,
  e.visual_scope,
  'edge' AS row_type,
  e.edge_id AS record_id,
  CAST(NULL AS VARCHAR(100)) AS node_id,
  e.relationship_label AS display_label,
  CAST(NULL AS VARCHAR(200)) AS secondary_label,
  'Relationship' AS node_type,
  e.edge_group AS color_role,
  e.emphasis_rank,
  CAST(NULL AS FLOAT) AS x_pos,
  CAST(NULL AS FLOAT) AS y_pos,
  CAST(NULL AS FLOAT) AS node_radius,
  CAST(NULL AS FLOAT) AS metric_value,
  CAST(NULL AS VARCHAR(200)) AS metric_text,
  e.source_node_id,
  e.target_node_id,
  sn.display_label AS source_label,
  tn.display_label AS target_label,
  sn.x_pos AS source_x_pos,
  sn.y_pos AS source_y_pos,
  tn.x_pos AS target_x_pos,
  tn.y_pos AS target_y_pos,
  e.relationship_label,
  e.edge_group,
  e.edge_weight,
  e.line_style,
  e.tooltip_text,
  CAST(0 AS BIT) AS spotlight_flag
FROM dbo.featured_network_edges_view e
JOIN dbo.featured_network_nodes_view sn
  ON sn.node_id = e.source_node_id
JOIN dbo.featured_network_nodes_view tn
  ON tn.node_id = e.target_node_id;

GO

CREATE OR ALTER VIEW dbo.exposure_decomposition_view AS
SELECT
  es.shock_scenario_id,
  p.portfolio_id,
  p.portfolio_name,
  SUM(es.gross_exposure_amount) AS gross_exposure_amount,
  SUM(es.net_exposure_amount) AS net_exposure_amount,
  SUM(es.hedge_offset_amount) AS hedge_offset_amount,
  SUM(es.collateral_adjustment_amount) AS collateral_adjustment_amount,
  SUM(es.benchmark_effect_amount) AS benchmark_effect_amount,
  SUM(es.stressed_exposure_amount) AS stressed_exposure_amount,
  SUM(CASE WHEN es.direct_impact_flag = 1 THEN es.stressed_exposure_amount ELSE 0 END) AS direct_component_amount,
  SUM(CASE WHEN es.indirect_impact_flag = 1 THEN es.stressed_exposure_amount ELSE 0 END) AS indirect_component_amount
FROM dbo.fact_exposure_snapshot es
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = es.portfolio_id
GROUP BY es.shock_scenario_id, p.portfolio_id, p.portfolio_name;

GO

CREATE OR ALTER VIEW dbo.view_action_recommendation AS
WITH exposure_rollup AS (
  SELECT
    shock_scenario_id,
    portfolio_id,
    SUM(stressed_exposure_amount) AS stressed_exposure_amount,
    MAX(concentration_ratio) AS concentration_ratio,
    AVG(liquidity_score) AS avg_liquidity_score,
    SUM(collateral_adjustment_amount) AS collateral_adjustment_amount
  FROM dbo.fact_exposure_snapshot
  GROUP BY shock_scenario_id, portfolio_id
)
SELECT
  lb.shock_scenario_id,
  lb.portfolio_id,
  p.portfolio_name,
  l.limit_id,
  l.limit_name,
  lb.breach_severity,
  lb.measure_name AS trigger_type,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'CRO'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Treasury'
    ELSE 'PM'
  END AS owner_role,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'High'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'High'
    ELSE 'Medium'
  END AS urgency_level,
  lb.review_action AS recommended_action,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'Issuer concentration remains above policy tolerance'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Liquidity buffer quality deteriorates if haircut pressure persists'
    ELSE 'Client stress loss remains above mandate threshold'
  END AS consequence_if_ignored,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'Before 09:30 committee'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Within 30 minutes'
    ELSE 'Before 10:00 mandate review'
  END AS due_time_expectation,
  CAST(ROUND(er.concentration_ratio, 4) AS DECIMAL(10,4)) AS concentration_ratio,
  CAST(ROUND(er.avg_liquidity_score, 2) AS DECIMAL(10,2)) AS avg_liquidity_score,
  er.stressed_exposure_amount,
  er.collateral_adjustment_amount,
  CAST(lb.measured_ratio AS DECIMAL(10,4)) AS measured_ratio,
  CAST(lb.threshold_ratio AS DECIMAL(10,4)) AS threshold_ratio
FROM dbo.fact_limit_breach lb
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = lb.portfolio_id
JOIN dbo.dim_limit l
  ON l.limit_id = lb.limit_id
LEFT JOIN exposure_rollup er
  ON er.shock_scenario_id = lb.shock_scenario_id
 AND er.portfolio_id = lb.portfolio_id;

GO

CREATE OR ALTER VIEW dbo.breach_action_view AS
SELECT
  shock_scenario_id,
  portfolio_id,
  portfolio_name,
  owner_role,
  urgency_level,
  limit_name,
  trigger_type,
  measured_ratio,
  threshold_ratio,
  recommended_action,
  due_time_expectation,
  consequence_if_ignored
FROM dbo.view_action_recommendation;

GO

CREATE OR ALTER VIEW dbo.safe_control_explanation_view AS
SELECT
  si.shock_scenario_id,
  si.impacted_object_id AS portfolio_id,
  p.portfolio_name,
  si.impact_amount,
  si.impact_pct,
  si.explanation_text
FROM dbo.fact_shock_impact si
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = si.impacted_object_id
WHERE si.impacted_object_type = 'Portfolio'
  AND si.impact_channel = 'SafeControl';
