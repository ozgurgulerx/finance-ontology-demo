-- Fabric Blast Radius Demo
-- Lakehouse DDL
-- Run in a Fabric notebook SQL cell or Spark SQL context attached to the target Lakehouse.

CREATE OR REPLACE TABLE demo_metadata (
  demo_run_id STRING,
  data_version_id STRING,
  valuation_date DATE,
  workspace_name STRING,
  workspace_id STRING,
  shock_scenario_id STRING,
  shock_scenario_name STRING,
  hero_metric_text STRING,
  hero_metric_amount DECIMAL(20, 4),
  hero_metric_currency_code STRING,
  hero_metric_portfolio_count INT,
  hero_metric_elapsed_minutes INT,
  featured_portfolio_id STRING,
  featured_portfolio_name STRING,
  featured_path_label STRING,
  run_timestamp TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE dim_legal_entity (
  legal_entity_id STRING,
  legal_entity_name STRING,
  legal_entity_type STRING,
  lei_code STRING,
  domicile_country_code STRING,
  home_region_name STRING,
  sector_name STRING,
  rating_current STRING,
  rating_outlook STRING,
  liquidity_state STRING,
  default_parent_legal_entity_id STRING,
  is_internal_group_member BOOLEAN,
  is_counterparty BOOLEAN,
  display_label STRING,
  entity_importance_score DOUBLE,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_issuer (
  issuer_id STRING,
  issuer_name STRING,
  legal_entity_id STRING,
  issuer_role_type STRING,
  issuer_category STRING,
  rating_current STRING,
  rating_watch_flag BOOLEAN,
  spread_bucket STRING,
  group_name STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_counterparty (
  counterparty_id STRING,
  legal_entity_id STRING,
  counterparty_name STRING,
  counterparty_type STRING,
  credit_tier STRING,
  netting_set_id STRING,
  wrong_way_risk_flag BOOLEAN,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_benchmark (
  benchmark_id STRING,
  benchmark_name STRING,
  benchmark_family STRING,
  tenor_code STRING,
  currency_code STRING,
  region_name STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_instrument (
  instrument_id STRING,
  instrument_name STRING,
  isin_code STRING,
  primary_issuer_id STRING,
  instrument_type STRING,
  instrument_subtype STRING,
  currency_code STRING,
  seniority STRING,
  coupon_type STRING,
  coupon_spread_bps DOUBLE,
  benchmark_id STRING,
  maturity_date DATE,
  issue_date DATE,
  duration_years DOUBLE,
  dv01 DOUBLE,
  cs01 DOUBLE,
  liquidity_score DOUBLE,
  liquidity_score_graph DOUBLE,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_portfolio (
  portfolio_id STRING,
  portfolio_name STRING,
  portfolio_type STRING,
  desk_name STRING,
  mandate_name STRING,
  client_account_id STRING,
  client_segment STRING,
  base_currency_code STRING,
  liquidity_bucket STRING,
  limit_scope_id STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_hedge (
  hedge_id STRING,
  hedge_name STRING,
  hedge_type STRING,
  hedge_instrument_id STRING,
  hedge_counterparty_id STRING,
  notional_amount DECIMAL(20, 4),
  hedge_ratio_default DOUBLE,
  effectiveness_pct_default DOUBLE,
  stressed_effectiveness_pct_default DOUBLE,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_collateral (
  collateral_id STRING,
  collateral_name STRING,
  collateral_type STRING,
  collateral_currency_code STRING,
  collateral_instrument_id STRING,
  haircut_pct DOUBLE,
  wrong_way_risk_flag BOOLEAN,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_corporate_event (
  corporate_event_id STRING,
  event_name STRING,
  event_type STRING,
  event_timestamp TIMESTAMP,
  event_severity STRING,
  rating_pre STRING,
  rating_post STRING,
  spread_change_bps DOUBLE,
  narrative_text STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_shock_scenario (
  shock_scenario_id STRING,
  shock_scenario_name STRING,
  scenario_type STRING,
  scenario_as_of_ts TIMESTAMP,
  target_object_type STRING,
  target_object_id STRING,
  shock_pct DOUBLE,
  shock_price_delta_pct DOUBLE,
  shock_spread_change_bps DOUBLE,
  benchmark_curve_shift_bps DOUBLE,
  collateral_impairment_pct DOUBLE,
  stressed_hedge_effectiveness_pct DOUBLE,
  scenario_status STRING,
  scenario_notes STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE dim_limit (
  limit_id STRING,
  limit_name STRING,
  limit_type STRING,
  scope_object_type STRING,
  scope_object_id STRING,
  currency_code STRING,
  threshold_amount DECIMAL(20, 4),
  threshold_ratio DOUBLE,
  severity_band STRING,
  description_text STRING,
  display_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE bridge_entity_control (
  control_relationship_id STRING,
  parent_legal_entity_id STRING,
  child_legal_entity_id STRING,
  control_type STRING,
  ownership_pct DOUBLE,
  effective_from_ts TIMESTAMP,
  effective_to_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE bridge_issuer_entity (
  issuer_entity_relationship_id STRING,
  issuer_id STRING,
  legal_entity_id STRING,
  issuer_role_type STRING,
  effective_from_ts TIMESTAMP,
  effective_to_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE bridge_instrument_issuer (
  instrument_issuer_relationship_id STRING,
  instrument_id STRING,
  issuer_id STRING,
  issuance_role_type STRING,
  effective_from_ts TIMESTAMP,
  effective_to_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE fact_position (
  position_snapshot_id STRING,
  position_id STRING,
  position_display_name STRING,
  valuation_date DATE,
  portfolio_id STRING,
  instrument_id STRING,
  issuer_id STRING,
  quantity DECIMAL(20, 6),
  face_amount DECIMAL(20, 4),
  book_cost_amount DECIMAL(20, 4),
  market_value_amount DECIMAL(20, 4),
  market_value_graph DOUBLE,
  accrued_interest_amount DECIMAL(20, 4),
  currency_code STRING,
  desk_name STRING,
  mandate_name STRING,
  direct_holding_flag BOOLEAN,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE bridge_position_benchmark (
  position_benchmark_relationship_id STRING,
  position_snapshot_id STRING,
  instrument_id STRING,
  benchmark_id STRING,
  valuation_date DATE,
  sensitivity_weight DOUBLE,
  spread_beta DOUBLE,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE bridge_position_hedge (
  position_hedge_relationship_id STRING,
  position_snapshot_id STRING,
  hedge_id STRING,
  valuation_date DATE,
  hedge_ratio DOUBLE,
  hedge_effectiveness_pct DOUBLE,
  stressed_hedge_effectiveness_pct DOUBLE,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE bridge_position_collateral (
  position_collateral_relationship_id STRING,
  position_snapshot_id STRING,
  collateral_id STRING,
  valuation_date DATE,
  allocated_collateral_value_amount DECIMAL(20, 4),
  allocated_collateral_value_graph DOUBLE,
  effective_haircut_pct DOUBLE,
  wrong_way_risk_flag BOOLEAN,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE bridge_collateral_instrument (
  collateral_instrument_relationship_id STRING,
  collateral_id STRING,
  instrument_id STRING,
  relationship_role_type STRING,
  effective_from_ts TIMESTAMP,
  effective_to_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE bridge_event_target (
  event_target_relationship_id STRING,
  corporate_event_id STRING,
  target_object_type STRING,
  target_object_id STRING,
  impact_channel STRING,
  effective_from_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE bridge_counterparty_relationship (
  counterparty_relationship_id STRING,
  from_legal_entity_id STRING,
  to_legal_entity_id STRING,
  relationship_type STRING,
  exposure_direction STRING,
  netting_set_id STRING,
  effective_from_ts TIMESTAMP,
  effective_to_ts TIMESTAMP,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA;

CREATE OR REPLACE TABLE fact_market_snapshot (
  market_snapshot_id STRING,
  valuation_date DATE,
  instrument_id STRING,
  benchmark_id STRING,
  currency_code STRING,
  pre_shock_price DECIMAL(20, 6),
  post_shock_price DECIMAL(20, 6),
  price_change_pct DOUBLE,
  spread_bps_pre DOUBLE,
  spread_bps_post DOUBLE,
  spread_change_bps DOUBLE,
  yield_pre_pct DOUBLE,
  yield_post_pct DOUBLE,
  benchmark_level_pre_pct DOUBLE,
  benchmark_level_post_pct DOUBLE,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE fact_exposure_snapshot (
  exposure_snapshot_id STRING,
  shock_scenario_id STRING,
  valuation_date DATE,
  portfolio_id STRING,
  position_snapshot_id STRING,
  issuer_id STRING,
  benchmark_id STRING,
  gross_exposure_amount DECIMAL(20, 4),
  net_exposure_amount DECIMAL(20, 4),
  hedge_offset_amount DECIMAL(20, 4),
  collateral_adjustment_amount DECIMAL(20, 4),
  benchmark_effect_amount DECIMAL(20, 4),
  stressed_exposure_amount DECIMAL(20, 4),
  stressed_exposure_graph DOUBLE,
  concentration_ratio DOUBLE,
  liquidity_score DOUBLE,
  breach_count INT,
  direct_impact_flag BOOLEAN,
  indirect_impact_flag BOOLEAN,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE fact_shock_scenario (
  shock_fact_id STRING,
  shock_scenario_id STRING,
  valuation_date DATE,
  target_object_type STRING,
  target_object_id STRING,
  transmission_channel STRING,
  pre_shock_value DECIMAL(20, 6),
  shocked_value DECIMAL(20, 6),
  shock_pct DOUBLE,
  scenario_weight DOUBLE,
  shock_spread_change_bps DOUBLE,
  benchmark_curve_shift_bps DOUBLE,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE fact_shock_impact (
  shock_impact_id STRING,
  shock_scenario_id STRING,
  valuation_date DATE,
  impacted_object_type STRING,
  impacted_object_id STRING,
  source_object_type STRING,
  source_object_id STRING,
  impact_channel STRING,
  hop_count INT,
  path_rank INT,
  direct_impact_flag BOOLEAN,
  indirect_impact_flag BOOLEAN,
  impact_direction STRING,
  impact_amount DECIMAL(20, 4),
  impact_amount_graph DOUBLE,
  impact_pct DOUBLE,
  impact_severity_score DOUBLE,
  path_text STRING,
  explanation_text STRING,
  impact_label STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);

CREATE OR REPLACE TABLE fact_limit_breach (
  limit_breach_id STRING,
  shock_scenario_id STRING,
  valuation_date DATE,
  portfolio_id STRING,
  limit_id STRING,
  measure_name STRING,
  measured_amount DECIMAL(20, 4),
  threshold_amount DECIMAL(20, 4),
  measured_ratio DOUBLE,
  threshold_ratio DOUBLE,
  breach_severity STRING,
  review_action STRING,
  inserted_at TIMESTAMP,
  updated_at TIMESTAMP
) USING DELTA
PARTITIONED BY (valuation_date);
