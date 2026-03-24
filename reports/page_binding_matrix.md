# Page Binding Matrix

Locked runtime context:

- `demo_run_id = demo_run_20260323_0900`
- `data_version_id = data_v1_20260323`
- `valuation_date = 2026-03-23`
- workspace: `bank-ontology-demo`

## Page 1 - Shock Command Center

| Visual | Source | Required filter | Fields | Build note |
| --- | --- | --- | --- | --- |
| State strip | Disconnected bookmark control | None | `Baseline`, `Shocked`, `Mitigated` labels | Use buttons or bookmarks, not a live slicer. |
| Shock banner | `dbo.demo_metadata_view` + `dbo.baseline_vs_shocked_summary_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `hero_metric_text`, `pre_shock_price`, `post_shock_price`, `price_change_pct`, `spread_change_bps` | Banner headline stays fixed: `NordBank AB 2029 Senior FRN down 19.3%`. |
| KPI stack | `dbo.baseline_vs_shocked_summary_view` + `dbo.baseline_vs_mitigated_summary_view` | None | `direct_impact_amount`, `indirect_impact_amount`, `breach_count`, `mitigated_delta_amount` | Format in SEK millions with one decimal. |
| Top impacted portfolios | `dbo.top_impacted_portfolios_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `impact_amount`, `impact_pct`, `impact_channel`, `breach_severity`, `limit_name` | Sort by `path_rank`; show top 4 only. |
| Safe controls | `dbo.safe_control_comparison_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `impact_amount`, `impact_pct`, `explanation_text`, `breached_flag` | Show only `Sovereign_Short_Duration` and `Agency_Liquidity_Buffer`. |
| Direct vs indirect split | `dbo.direct_vs_indirect_impact_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `direct_impact_amount`, `indirect_impact_amount`, `direct_impact_count`, `indirect_impact_count` | Use a stacked bar or two-tile split, not a donut. |
| Owner action lanes | `dbo.breach_action_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `owner_role`, `portfolio_name`, `urgency_level`, `due_time_expectation`, `consequence_if_ignored`, `recommended_action` | Render as three horizontal cards in `CRO`, `Treasury`, `PM` order. |
| Event strip | `dbo.event_timeline_view` | None | `timeline_ts`, `event_name`, `event_severity`, `affected_target_count` | Keep to two visible events. |

## Page 2 - Propagation Path Explorer

| Visual | Source | Required filter | Fields | Build note |
| --- | --- | --- | --- | --- |
| Featured network graph | `dbo.featured_network_visual_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `row_type`, `node_id`, `display_label`, `node_type`, `color_role`, `x_pos`, `y_pos`, `node_radius`, `metric_text`, `source_node_id`, `target_node_id`, `source_x_pos`, `source_y_pos`, `target_x_pos`, `target_y_pos`, `relationship_label`, `edge_group` | Use [deneb_featured_graph_spec.json](/Users/ozgurguler/Developer/Projects/finance-ontology-demo/reports/deneb_featured_graph_spec.json) or a certified network visual. This should be the main Page 2 visual if custom visuals are allowed. |
| Ranked path table | `dbo.path_summary_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `path_rank`, `portfolio_name`, `impact_channel`, `impact_amount`, `hop_count`, `impact_label` | Sort by `path_rank`; keep direct and indirect portfolios on one page. |
| Path detail drill-through | `dbo.path_drill_through_detail_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `path_text`, `explanation_text`, `direct_impact_flag`, `indirect_impact_flag` | Use when clicking a ranked path row. |
| Featured path storyboard | `dbo.featured_path_storyboard_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `step_order`, `display_label`, `business_meaning` | This is the primary visual proof for `Insurance_General_Account`. |

## Page 3 - Exposure Decomposition

| Visual | Source | Required filter | Fields | Build note |
| --- | --- | --- | --- | --- |
| Portfolio selector | `dbo.exposure_decomposition_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name` | Default to `Treasury_Liquidity`. |
| Waterfall | `dbo.exposure_decomposition_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `gross_exposure_amount`, `benchmark_effect_amount`, `hedge_offset_amount`, `collateral_adjustment_amount`, `stressed_exposure_amount` | Show `gross -> benchmark -> hedge -> collateral -> stressed`. |
| Comparison grid | `dbo.exposure_decomposition_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `stressed_exposure_amount` | Limit to `Nordic_Income_Alpha`, `Treasury_Liquidity`, `Insurance_General_Account`. |

## Page 4 - Action Board

| Visual | Source | Required filter | Fields | Build note |
| --- | --- | --- | --- | --- |
| Breach queue | `dbo.action_queue_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `limit_name`, `breach_severity`, `measured_ratio`, `threshold_ratio` | Sort by urgency then due time. |
| Owner lanes | `dbo.breach_action_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `owner_role`, `recommended_action`, `due_time_expectation`, `consequence_if_ignored` | Use conditional color on `urgency_level`. |
| Safe-control reassurance | `dbo.safe_control_comparison_view` | `shock_scenario_id = 'SCN_SHOCKED'` | `portfolio_name`, `explanation_text` | Show as a narrow right-side panel. |

## Page 5 - Ask The Agent

| Visual | Source | Required filter | Fields | Build note |
| --- | --- | --- | --- | --- |
| Prompt cards | Static text from `prompts/foundry_agent_prompts.txt` | None | starter prompts | Show `CRO`, `Treasury`, `PM`. |
| Answer structure card | Static text | None | `What changed`, `Why it propagated`, `Owner action now` | Keep this on-screen during the live Foundry scene. |
| Source chips | Static text | None | `ontology`, `warehouse`, `both` | Use as small legend chips only. |

## Required page-level filters

- `Page 1` shocked bookmark: `shock_scenario_id = 'SCN_SHOCKED'`
- `Page 1` mitigated bookmark: `shock_scenario_id = 'SCN_MITIGATED'`
- `Page 2`: `shock_scenario_id = 'SCN_SHOCKED'`
- `Page 3`: `shock_scenario_id = 'SCN_SHOCKED'`
- `Page 4`: `shock_scenario_id = 'SCN_SHOCKED'`
- `Page 5`: no data filter required, but prompts must reference `NordBank AB`, `Insurance_General_Account`, and the locked `2026-03-23` incident
