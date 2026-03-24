-- Fabric Blast Radius Demo
-- Example validation and demo queries against the Warehouse views.

-- 1. Executive summary for the shocked state
SELECT * FROM dbo.baseline_vs_shocked_summary_view;

-- 2. Compare shocked versus mitigated states
SELECT * FROM dbo.baseline_vs_mitigated_summary_view;

-- 3. Top impacted portfolios
SELECT TOP 5 *
FROM dbo.top_impacted_portfolios_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY path_rank;

-- 4. Direct versus indirect impact split
SELECT *
FROM dbo.direct_vs_indirect_impact_view
WHERE shock_scenario_id = 'SCN_SHOCKED';

-- 5. Why is Insurance_General_Account impacted?
SELECT *
FROM dbo.path_drill_through_detail_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
  AND portfolio_name = 'Insurance_General_Account';

-- 6. Featured path storyboard
SELECT *
FROM dbo.featured_path_storyboard_view
ORDER BY step_order;

-- 7. Featured network graph dataset
SELECT *
FROM dbo.featured_network_visual_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY row_type, emphasis_rank, record_id;

-- 8. Direct holdings of the shocked asset
SELECT *
FROM dbo.direct_holdings_by_shocked_asset_view
ORDER BY market_value_amount DESC;

-- 9. Issuer-group exposure by portfolio
SELECT *
FROM dbo.issuer_group_exposure_by_portfolio_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY stressed_exposure_amount DESC;

-- 10. Exposure decomposition by portfolio
SELECT *
FROM dbo.exposure_decomposition_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY stressed_exposure_amount DESC;

-- 11. Safe-control explanation
SELECT *
FROM dbo.safe_control_explanation_view
ORDER BY impact_amount ASC;

-- 12. Action board queue
SELECT *
FROM dbo.breach_action_view
WHERE shock_scenario_id = 'SCN_SHOCKED'
ORDER BY CASE owner_role WHEN 'CRO' THEN 1 WHEN 'Treasury' THEN 2 ELSE 3 END;

-- 13. Event timeline
SELECT *
FROM dbo.event_timeline_view
ORDER BY timeline_ts;
