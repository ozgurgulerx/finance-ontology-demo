-- Fabric Blast Radius Demo
-- Dashboard-facing views for the report and executive summary surfaces.

CREATE OR ALTER VIEW dbo.demo_metadata_view AS
SELECT
  demo_run_id,
  data_version_id,
  valuation_date,
  workspace_name,
  workspace_id,
  shock_scenario_id,
  shock_scenario_name,
  hero_metric_text,
  hero_metric_amount,
  hero_metric_currency_code,
  hero_metric_portfolio_count,
  hero_metric_elapsed_minutes,
  featured_portfolio_id,
  featured_portfolio_name,
  featured_path_label,
  run_timestamp
FROM dbo.demo_metadata;

GO

CREATE OR ALTER VIEW dbo.baseline_vs_shocked_summary_view AS
WITH target_market AS (
  SELECT
    dm.demo_run_id,
    dm.data_version_id,
    dm.valuation_date,
    dm.shock_scenario_id,
    dm.shock_scenario_name,
    ms.instrument_id,
    di.instrument_name,
    ms.pre_shock_price,
    ms.post_shock_price,
    ms.price_change_pct,
    ms.spread_bps_pre,
    ms.spread_bps_post,
    ms.spread_change_bps
  FROM dbo.demo_metadata dm
  JOIN dbo.fact_market_snapshot ms
    ON ms.valuation_date = dm.valuation_date
   AND ms.instrument_id = 'INST_NORDBANK_FRN_2029'
  JOIN dbo.dim_instrument di
    ON di.instrument_id = ms.instrument_id
),
impact_rollup AS (
  SELECT
    SUM(CASE WHEN direct_impact_flag = 1 THEN impact_amount ELSE 0 END) AS direct_impact_amount,
    SUM(CASE WHEN indirect_impact_flag = 1 THEN impact_amount ELSE 0 END) AS indirect_impact_amount,
    SUM(CASE WHEN impacted_object_type = 'Portfolio' AND impact_amount > 0 THEN 1 ELSE 0 END) AS impacted_portfolio_count
  FROM dbo.fact_shock_impact
  WHERE shock_scenario_id = 'SCN_SHOCKED'
),
breach_rollup AS (
  SELECT COUNT(*) AS breach_count
  FROM dbo.fact_limit_breach
  WHERE shock_scenario_id = 'SCN_SHOCKED'
)
SELECT
  tm.demo_run_id,
  tm.data_version_id,
  tm.valuation_date,
  tm.shock_scenario_id,
  tm.shock_scenario_name,
  tm.instrument_id,
  tm.instrument_name,
  tm.pre_shock_price,
  tm.post_shock_price,
  tm.price_change_pct,
  tm.spread_bps_pre,
  tm.spread_bps_post,
  tm.spread_change_bps,
  dm.hero_metric_text,
  dm.hero_metric_amount,
  dm.hero_metric_currency_code,
  ir.direct_impact_amount,
  ir.indirect_impact_amount,
  ir.impacted_portfolio_count,
  br.breach_count
FROM target_market tm
JOIN dbo.demo_metadata dm
  ON dm.demo_run_id = tm.demo_run_id
 AND dm.data_version_id = tm.data_version_id
 AND dm.valuation_date = tm.valuation_date
CROSS JOIN impact_rollup ir
CROSS JOIN breach_rollup br;

GO

CREATE OR ALTER VIEW dbo.baseline_vs_mitigated_summary_view AS
WITH demo_context AS (
  SELECT TOP 1
    hero_metric_portfolio_count
  FROM dbo.demo_metadata
  WHERE shock_scenario_id = 'SCN_SHOCKED'
),
scenario_rollup AS (
  SELECT
    fi.shock_scenario_id,
    SUM(
      CASE
        WHEN fi.impacted_object_type = 'Portfolio'
         AND fi.impact_channel <> 'SafeControl'
         AND fi.path_rank <= dc.hero_metric_portfolio_count
        THEN fi.impact_amount
        ELSE 0
      END
    ) AS scenario_stressed_exposure,
    SUM(
      CASE
        WHEN fi.impacted_object_type = 'Portfolio'
         AND fi.impact_channel <> 'SafeControl'
         AND fi.path_rank <= dc.hero_metric_portfolio_count
         AND fi.direct_impact_flag = 1
        THEN fi.impact_amount
        ELSE 0
      END
    ) AS scenario_direct_impact_amount,
    SUM(
      CASE
        WHEN fi.impacted_object_type = 'Portfolio'
         AND fi.impact_channel <> 'SafeControl'
         AND fi.path_rank <= dc.hero_metric_portfolio_count
         AND fi.indirect_impact_flag = 1
        THEN fi.impact_amount
        ELSE 0
      END
    ) AS scenario_indirect_impact_amount
  FROM dbo.fact_shock_impact fi
  CROSS JOIN demo_context dc
  WHERE fi.shock_scenario_id IN ('SCN_SHOCKED', 'SCN_MITIGATED')
  GROUP BY fi.shock_scenario_id
),
mitigated_rollup AS (
  SELECT
    scenario_stressed_exposure AS mitigated_stressed_exposure,
    scenario_direct_impact_amount AS mitigated_direct_impact_amount,
    scenario_indirect_impact_amount AS mitigated_indirect_impact_amount
  FROM scenario_rollup
  WHERE shock_scenario_id = 'SCN_MITIGATED'
),
shock_rollup AS (
  SELECT
    scenario_stressed_exposure AS shocked_stressed_exposure
  FROM scenario_rollup
  WHERE shock_scenario_id = 'SCN_SHOCKED'
)
SELECT
  dm.demo_run_id,
  dm.data_version_id,
  dm.valuation_date,
  sr.shocked_stressed_exposure,
  mr.mitigated_stressed_exposure,
  sr.shocked_stressed_exposure - mr.mitigated_stressed_exposure AS mitigated_delta_amount,
  mr.mitigated_direct_impact_amount,
  mr.mitigated_indirect_impact_amount
FROM dbo.demo_metadata dm
CROSS JOIN mitigated_rollup mr
CROSS JOIN shock_rollup sr;

GO

CREATE OR ALTER VIEW dbo.top_impacted_portfolios_view AS
WITH exposure_rollup AS (
  SELECT
    shock_scenario_id,
    portfolio_id,
    SUM(gross_exposure_amount) AS gross_exposure_amount,
    SUM(net_exposure_amount) AS net_exposure_amount,
    SUM(hedge_offset_amount) AS hedge_offset_amount,
    SUM(collateral_adjustment_amount) AS collateral_adjustment_amount,
    SUM(benchmark_effect_amount) AS benchmark_effect_amount,
    SUM(stressed_exposure_amount) AS stressed_exposure_amount
  FROM dbo.fact_exposure_snapshot
  GROUP BY shock_scenario_id, portfolio_id
)
SELECT
  si.shock_scenario_id,
  ds.scenario_type,
  si.path_rank,
  p.portfolio_id,
  p.portfolio_name,
  p.desk_name,
  p.mandate_name,
  si.impact_channel,
  si.hop_count,
  si.direct_impact_flag,
  si.indirect_impact_flag,
  si.impact_amount,
  si.impact_pct,
  er.gross_exposure_amount,
  er.net_exposure_amount,
  er.hedge_offset_amount,
  er.collateral_adjustment_amount,
  er.benchmark_effect_amount,
  er.stressed_exposure_amount,
  lb.breach_severity,
  l.limit_name
FROM dbo.fact_shock_impact si
JOIN dbo.dim_shock_scenario ds
  ON ds.shock_scenario_id = si.shock_scenario_id
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = si.impacted_object_id
LEFT JOIN exposure_rollup er
  ON er.shock_scenario_id = si.shock_scenario_id
 AND er.portfolio_id = p.portfolio_id
LEFT JOIN dbo.fact_limit_breach lb
  ON lb.shock_scenario_id = si.shock_scenario_id
 AND lb.portfolio_id = p.portfolio_id
LEFT JOIN dbo.dim_limit l
  ON l.limit_id = lb.limit_id
WHERE si.impacted_object_type = 'Portfolio'
  AND si.impact_channel <> 'SafeControl';

GO

CREATE OR ALTER VIEW dbo.direct_vs_indirect_impact_view AS
SELECT
  shock_scenario_id,
  SUM(CASE WHEN direct_impact_flag = 1 THEN impact_amount ELSE 0 END) AS direct_impact_amount,
  SUM(CASE WHEN indirect_impact_flag = 1 THEN impact_amount ELSE 0 END) AS indirect_impact_amount,
  SUM(CASE WHEN direct_impact_flag = 1 THEN 1 ELSE 0 END) AS direct_impact_count,
  SUM(CASE WHEN indirect_impact_flag = 1 THEN 1 ELSE 0 END) AS indirect_impact_count
FROM dbo.fact_shock_impact
WHERE impacted_object_type = 'Portfolio'
GROUP BY shock_scenario_id;

GO

CREATE OR ALTER VIEW dbo.safe_control_comparison_view AS
SELECT
  si.shock_scenario_id,
  p.portfolio_id,
  p.portfolio_name,
  si.impact_channel,
  si.impact_amount,
  si.impact_pct,
  si.explanation_text,
  CASE WHEN lb.limit_breach_id IS NULL THEN CAST(0 AS BIT) ELSE CAST(1 AS BIT) END AS breached_flag
FROM dbo.fact_shock_impact si
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = si.impacted_object_id
LEFT JOIN dbo.fact_limit_breach lb
  ON lb.shock_scenario_id = si.shock_scenario_id
 AND lb.portfolio_id = p.portfolio_id
WHERE si.impacted_object_type = 'Portfolio'
  AND si.impact_channel = 'SafeControl';

GO

CREATE OR ALTER VIEW dbo.event_timeline_view AS
WITH event_target_rollup AS (
  SELECT
    corporate_event_id,
    COUNT(target_object_id) AS affected_target_count
  FROM dbo.bridge_event_target
  GROUP BY corporate_event_id
),
ranked_event_channels AS (
  SELECT
    corporate_event_id,
    impact_channel,
    ROW_NUMBER() OVER (
      PARTITION BY corporate_event_id
      ORDER BY CASE impact_channel
        WHEN 'IssuerCredit' THEN 1
        WHEN 'SpreadWidening' THEN 2
        WHEN 'IssuerGroup' THEN 3
        WHEN 'Pricing' THEN 4
        ELSE 99
      END,
      impact_channel
    ) AS channel_rank
  FROM dbo.bridge_event_target
)
SELECT
  ce.corporate_event_id AS timeline_id,
  ce.event_timestamp AS timeline_ts,
  ce.event_name,
  ce.event_type,
  ce.event_severity,
  COALESCE(etr.affected_target_count, 0) AS affected_target_count,
  rec.impact_channel AS primary_impact_channel,
  ce.narrative_text
FROM dbo.dim_corporate_event ce
LEFT JOIN event_target_rollup etr
  ON etr.corporate_event_id = ce.corporate_event_id
LEFT JOIN ranked_event_channels rec
  ON rec.corporate_event_id = ce.corporate_event_id
 AND rec.channel_rank = 1;

GO

CREATE OR ALTER VIEW dbo.action_queue_view AS
WITH exposure_rollup AS (
  SELECT
    shock_scenario_id,
    portfolio_id,
    SUM(stressed_exposure_amount) AS stressed_exposure_amount,
    SUM(collateral_adjustment_amount) AS collateral_adjustment_amount,
    AVG(liquidity_score) AS avg_liquidity_score
  FROM dbo.fact_exposure_snapshot
  GROUP BY shock_scenario_id, portfolio_id
)
SELECT
  lb.shock_scenario_id,
  p.portfolio_id,
  p.portfolio_name,
  p.desk_name,
  l.limit_name,
  lb.measure_name,
  lb.measured_amount,
  lb.threshold_amount,
  lb.measured_ratio,
  lb.threshold_ratio,
  lb.breach_severity,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'CRO'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Treasury'
    ELSE 'PM'
  END AS owner_role,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'Before 09:30 committee'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Within 30 minutes'
    ELSE 'Before 10:00 mandate review'
  END AS due_time_expectation,
  CASE
    WHEN p.portfolio_id = 'PORT_NORDIC_INCOME_ALPHA' THEN 'Issuer concentration remains above policy tolerance'
    WHEN p.portfolio_id = 'PORT_TREASURY_LIQUIDITY' THEN 'Liquidity buffer quality deteriorates further'
    ELSE 'Client mandate stress-loss breach remains unresolved'
  END AS consequence_if_ignored,
  er.stressed_exposure_amount,
  er.collateral_adjustment_amount,
  er.avg_liquidity_score,
  lb.review_action
FROM dbo.fact_limit_breach lb
JOIN dbo.dim_portfolio p
  ON p.portfolio_id = lb.portfolio_id
JOIN dbo.dim_limit l
  ON l.limit_id = lb.limit_id
LEFT JOIN exposure_rollup er
  ON er.shock_scenario_id = lb.shock_scenario_id
 AND er.portfolio_id = lb.portfolio_id;
