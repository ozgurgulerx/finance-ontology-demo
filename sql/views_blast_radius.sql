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
  SUM(es.concentration_ratio) AS group_concentration_ratio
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
  shock_scenario_id,
  impacted_object_id AS portfolio_id,
  impact_amount,
  impact_pct,
  explanation_text
FROM dbo.fact_shock_impact
WHERE impacted_object_type = 'Portfolio'
  AND impact_channel = 'SafeControl';
