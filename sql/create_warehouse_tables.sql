-- Fabric Blast Radius Demo
-- Warehouse DDL
-- Run in the target Fabric Warehouse.

CREATE TABLE dbo.demo_metadata (
  demo_run_id VARCHAR(64) NOT NULL,
  data_version_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  workspace_name VARCHAR(128) NOT NULL,
  workspace_id VARCHAR(64) NOT NULL,
  shock_scenario_id VARCHAR(64) NOT NULL,
  shock_scenario_name VARCHAR(200) NOT NULL,
  hero_metric_text VARCHAR(400) NOT NULL,
  hero_metric_amount DECIMAL(20, 4) NOT NULL,
  hero_metric_currency_code VARCHAR(8) NOT NULL,
  hero_metric_portfolio_count INT NOT NULL,
  hero_metric_elapsed_minutes INT NOT NULL,
  featured_portfolio_id VARCHAR(64) NOT NULL,
  featured_portfolio_name VARCHAR(200) NOT NULL,
  featured_path_label VARCHAR(200) NOT NULL,
  run_timestamp DATETIME2(6) NOT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_legal_entity (
  legal_entity_id VARCHAR(64) NOT NULL,
  legal_entity_name VARCHAR(200) NOT NULL,
  legal_entity_type VARCHAR(64) NOT NULL,
  lei_code VARCHAR(32) NULL,
  domicile_country_code VARCHAR(8) NOT NULL,
  home_region_name VARCHAR(64) NULL,
  sector_name VARCHAR(64) NULL,
  rating_current VARCHAR(16) NULL,
  rating_outlook VARCHAR(32) NULL,
  liquidity_state VARCHAR(32) NULL,
  default_parent_legal_entity_id VARCHAR(64) NULL,
  is_internal_group_member BIT NOT NULL,
  is_counterparty BIT NOT NULL,
  display_label VARCHAR(200) NULL,
  entity_importance_score FLOAT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_issuer (
  issuer_id VARCHAR(64) NOT NULL,
  issuer_name VARCHAR(200) NOT NULL,
  legal_entity_id VARCHAR(64) NOT NULL,
  issuer_role_type VARCHAR(64) NOT NULL,
  issuer_category VARCHAR(64) NULL,
  rating_current VARCHAR(16) NULL,
  rating_watch_flag BIT NOT NULL,
  spread_bucket VARCHAR(32) NULL,
  group_name VARCHAR(128) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_counterparty (
  counterparty_id VARCHAR(64) NOT NULL,
  legal_entity_id VARCHAR(64) NOT NULL,
  counterparty_name VARCHAR(200) NOT NULL,
  counterparty_type VARCHAR(64) NOT NULL,
  credit_tier VARCHAR(32) NULL,
  netting_set_id VARCHAR(64) NULL,
  wrong_way_risk_flag BIT NOT NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_benchmark (
  benchmark_id VARCHAR(64) NOT NULL,
  benchmark_name VARCHAR(200) NOT NULL,
  benchmark_family VARCHAR(64) NOT NULL,
  tenor_code VARCHAR(32) NOT NULL,
  currency_code VARCHAR(8) NOT NULL,
  region_name VARCHAR(64) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_instrument (
  instrument_id VARCHAR(64) NOT NULL,
  instrument_name VARCHAR(200) NOT NULL,
  isin_code VARCHAR(32) NULL,
  primary_issuer_id VARCHAR(64) NOT NULL,
  instrument_type VARCHAR(64) NOT NULL,
  instrument_subtype VARCHAR(64) NULL,
  currency_code VARCHAR(8) NOT NULL,
  seniority VARCHAR(64) NULL,
  coupon_type VARCHAR(32) NULL,
  coupon_spread_bps FLOAT NULL,
  benchmark_id VARCHAR(64) NULL,
  maturity_date DATE NULL,
  issue_date DATE NULL,
  duration_years FLOAT NULL,
  dv01 FLOAT NULL,
  cs01 FLOAT NULL,
  liquidity_score FLOAT NULL,
  liquidity_score_graph FLOAT NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_portfolio (
  portfolio_id VARCHAR(64) NOT NULL,
  portfolio_name VARCHAR(200) NOT NULL,
  portfolio_type VARCHAR(64) NOT NULL,
  desk_name VARCHAR(128) NOT NULL,
  mandate_name VARCHAR(128) NULL,
  client_account_id VARCHAR(64) NULL,
  client_segment VARCHAR(64) NULL,
  base_currency_code VARCHAR(8) NOT NULL,
  liquidity_bucket VARCHAR(32) NULL,
  limit_scope_id VARCHAR(64) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_hedge (
  hedge_id VARCHAR(64) NOT NULL,
  hedge_name VARCHAR(200) NOT NULL,
  hedge_type VARCHAR(64) NOT NULL,
  hedge_instrument_id VARCHAR(64) NULL,
  hedge_counterparty_id VARCHAR(64) NULL,
  notional_amount DECIMAL(20, 4) NULL,
  hedge_ratio_default FLOAT NULL,
  effectiveness_pct_default FLOAT NULL,
  stressed_effectiveness_pct_default FLOAT NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_collateral (
  collateral_id VARCHAR(64) NOT NULL,
  collateral_name VARCHAR(200) NOT NULL,
  collateral_type VARCHAR(64) NOT NULL,
  collateral_currency_code VARCHAR(8) NULL,
  collateral_instrument_id VARCHAR(64) NULL,
  haircut_pct FLOAT NULL,
  wrong_way_risk_flag BIT NOT NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_corporate_event (
  corporate_event_id VARCHAR(64) NOT NULL,
  event_name VARCHAR(200) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  event_timestamp DATETIME2(6) NOT NULL,
  event_severity VARCHAR(32) NOT NULL,
  rating_pre VARCHAR(16) NULL,
  rating_post VARCHAR(16) NULL,
  spread_change_bps FLOAT NULL,
  narrative_text VARCHAR(4000) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_shock_scenario (
  shock_scenario_id VARCHAR(64) NOT NULL,
  shock_scenario_name VARCHAR(200) NOT NULL,
  scenario_type VARCHAR(64) NOT NULL,
  scenario_as_of_ts DATETIME2(6) NOT NULL,
  target_object_type VARCHAR(32) NOT NULL,
  target_object_id VARCHAR(64) NOT NULL,
  shock_pct FLOAT NOT NULL,
  shock_price_delta_pct FLOAT NULL,
  shock_spread_change_bps FLOAT NULL,
  benchmark_curve_shift_bps FLOAT NULL,
  collateral_impairment_pct FLOAT NULL,
  stressed_hedge_effectiveness_pct FLOAT NULL,
  scenario_status VARCHAR(32) NULL,
  scenario_notes VARCHAR(4000) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.dim_limit (
  limit_id VARCHAR(64) NOT NULL,
  limit_name VARCHAR(200) NOT NULL,
  limit_type VARCHAR(64) NOT NULL,
  scope_object_type VARCHAR(32) NOT NULL,
  scope_object_id VARCHAR(64) NOT NULL,
  currency_code VARCHAR(8) NULL,
  threshold_amount DECIMAL(20, 4) NULL,
  threshold_ratio FLOAT NULL,
  severity_band VARCHAR(32) NULL,
  description_text VARCHAR(4000) NULL,
  display_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_entity_control (
  control_relationship_id VARCHAR(64) NOT NULL,
  parent_legal_entity_id VARCHAR(64) NOT NULL,
  child_legal_entity_id VARCHAR(64) NOT NULL,
  control_type VARCHAR(64) NOT NULL,
  ownership_pct FLOAT NULL,
  effective_from_ts DATETIME2(6) NULL,
  effective_to_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_issuer_entity (
  issuer_entity_relationship_id VARCHAR(64) NOT NULL,
  issuer_id VARCHAR(64) NOT NULL,
  legal_entity_id VARCHAR(64) NOT NULL,
  issuer_role_type VARCHAR(64) NOT NULL,
  effective_from_ts DATETIME2(6) NULL,
  effective_to_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_instrument_issuer (
  instrument_issuer_relationship_id VARCHAR(64) NOT NULL,
  instrument_id VARCHAR(64) NOT NULL,
  issuer_id VARCHAR(64) NOT NULL,
  issuance_role_type VARCHAR(64) NOT NULL,
  effective_from_ts DATETIME2(6) NULL,
  effective_to_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_position (
  position_snapshot_id VARCHAR(64) NOT NULL,
  position_id VARCHAR(64) NOT NULL,
  position_display_name VARCHAR(200) NOT NULL,
  valuation_date DATE NOT NULL,
  portfolio_id VARCHAR(64) NOT NULL,
  instrument_id VARCHAR(64) NOT NULL,
  issuer_id VARCHAR(64) NULL,
  quantity DECIMAL(20, 6) NOT NULL,
  face_amount DECIMAL(20, 4) NULL,
  book_cost_amount DECIMAL(20, 4) NULL,
  market_value_amount DECIMAL(20, 4) NULL,
  market_value_graph FLOAT NULL,
  accrued_interest_amount DECIMAL(20, 4) NULL,
  currency_code VARCHAR(8) NOT NULL,
  desk_name VARCHAR(128) NOT NULL,
  mandate_name VARCHAR(128) NULL,
  direct_holding_flag BIT NOT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_position_benchmark (
  position_benchmark_relationship_id VARCHAR(64) NOT NULL,
  position_snapshot_id VARCHAR(64) NOT NULL,
  instrument_id VARCHAR(64) NOT NULL,
  benchmark_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  sensitivity_weight FLOAT NULL,
  spread_beta FLOAT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_position_hedge (
  position_hedge_relationship_id VARCHAR(64) NOT NULL,
  position_snapshot_id VARCHAR(64) NOT NULL,
  hedge_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  hedge_ratio FLOAT NULL,
  hedge_effectiveness_pct FLOAT NULL,
  stressed_hedge_effectiveness_pct FLOAT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_position_collateral (
  position_collateral_relationship_id VARCHAR(64) NOT NULL,
  position_snapshot_id VARCHAR(64) NOT NULL,
  collateral_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  allocated_collateral_value_amount DECIMAL(20, 4) NULL,
  allocated_collateral_value_graph FLOAT NULL,
  effective_haircut_pct FLOAT NULL,
  wrong_way_risk_flag BIT NOT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_collateral_instrument (
  collateral_instrument_relationship_id VARCHAR(64) NOT NULL,
  collateral_id VARCHAR(64) NOT NULL,
  instrument_id VARCHAR(64) NOT NULL,
  relationship_role_type VARCHAR(64) NOT NULL,
  effective_from_ts DATETIME2(6) NULL,
  effective_to_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_event_target (
  event_target_relationship_id VARCHAR(64) NOT NULL,
  corporate_event_id VARCHAR(64) NOT NULL,
  target_object_type VARCHAR(32) NOT NULL,
  target_object_id VARCHAR(64) NOT NULL,
  impact_channel VARCHAR(64) NULL,
  effective_from_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.bridge_counterparty_relationship (
  counterparty_relationship_id VARCHAR(64) NOT NULL,
  from_legal_entity_id VARCHAR(64) NOT NULL,
  to_legal_entity_id VARCHAR(64) NOT NULL,
  relationship_type VARCHAR(64) NOT NULL,
  exposure_direction VARCHAR(32) NULL,
  netting_set_id VARCHAR(64) NULL,
  effective_from_ts DATETIME2(6) NULL,
  effective_to_ts DATETIME2(6) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_market_snapshot (
  market_snapshot_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  instrument_id VARCHAR(64) NOT NULL,
  benchmark_id VARCHAR(64) NULL,
  currency_code VARCHAR(8) NOT NULL,
  pre_shock_price DECIMAL(20, 6) NULL,
  post_shock_price DECIMAL(20, 6) NULL,
  price_change_pct FLOAT NULL,
  spread_bps_pre FLOAT NULL,
  spread_bps_post FLOAT NULL,
  spread_change_bps FLOAT NULL,
  yield_pre_pct FLOAT NULL,
  yield_post_pct FLOAT NULL,
  benchmark_level_pre_pct FLOAT NULL,
  benchmark_level_post_pct FLOAT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_exposure_snapshot (
  exposure_snapshot_id VARCHAR(64) NOT NULL,
  shock_scenario_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  portfolio_id VARCHAR(64) NOT NULL,
  position_snapshot_id VARCHAR(64) NULL,
  issuer_id VARCHAR(64) NULL,
  benchmark_id VARCHAR(64) NULL,
  gross_exposure_amount DECIMAL(20, 4) NULL,
  net_exposure_amount DECIMAL(20, 4) NULL,
  hedge_offset_amount DECIMAL(20, 4) NULL,
  collateral_adjustment_amount DECIMAL(20, 4) NULL,
  benchmark_effect_amount DECIMAL(20, 4) NULL,
  stressed_exposure_amount DECIMAL(20, 4) NULL,
  stressed_exposure_graph FLOAT NULL,
  concentration_ratio FLOAT NULL,
  liquidity_score FLOAT NULL,
  breach_count INT NULL,
  direct_impact_flag BIT NOT NULL,
  indirect_impact_flag BIT NOT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_shock_scenario (
  shock_fact_id VARCHAR(64) NOT NULL,
  shock_scenario_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  target_object_type VARCHAR(32) NOT NULL,
  target_object_id VARCHAR(64) NOT NULL,
  transmission_channel VARCHAR(64) NOT NULL,
  pre_shock_value DECIMAL(20, 6) NULL,
  shocked_value DECIMAL(20, 6) NULL,
  shock_pct FLOAT NOT NULL,
  scenario_weight FLOAT NULL,
  shock_spread_change_bps FLOAT NULL,
  benchmark_curve_shift_bps FLOAT NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_shock_impact (
  shock_impact_id VARCHAR(64) NOT NULL,
  shock_scenario_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  impacted_object_type VARCHAR(32) NOT NULL,
  impacted_object_id VARCHAR(64) NOT NULL,
  source_object_type VARCHAR(32) NOT NULL,
  source_object_id VARCHAR(64) NOT NULL,
  impact_channel VARCHAR(64) NOT NULL,
  hop_count INT NOT NULL,
  path_rank INT NOT NULL,
  direct_impact_flag BIT NOT NULL,
  indirect_impact_flag BIT NOT NULL,
  impact_direction VARCHAR(16) NULL,
  impact_amount DECIMAL(20, 4) NULL,
  impact_amount_graph FLOAT NULL,
  impact_pct FLOAT NULL,
  impact_severity_score FLOAT NULL,
  path_text VARCHAR(4000) NULL,
  explanation_text VARCHAR(4000) NULL,
  impact_label VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);

CREATE TABLE dbo.fact_limit_breach (
  limit_breach_id VARCHAR(64) NOT NULL,
  shock_scenario_id VARCHAR(64) NOT NULL,
  valuation_date DATE NOT NULL,
  portfolio_id VARCHAR(64) NOT NULL,
  limit_id VARCHAR(64) NOT NULL,
  measure_name VARCHAR(64) NOT NULL,
  measured_amount DECIMAL(20, 4) NULL,
  threshold_amount DECIMAL(20, 4) NULL,
  measured_ratio FLOAT NULL,
  threshold_ratio FLOAT NULL,
  breach_severity VARCHAR(32) NOT NULL,
  review_action VARCHAR(200) NULL,
  inserted_at DATETIME2(6) NULL,
  updated_at DATETIME2(6) NULL
);
