(function attachScenarioEngine(root, factory) {
  const exported = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }
  if (typeof window !== "undefined") {
    window.scenarioEngineConfig = exported;
  } else if (root) {
    root.scenarioEngineConfig = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function createScenarioEngineConfig() {
  const product = {
    label: "Financial Scenario Propagation Engine",
    heroLine: "Run a market event. Trace the blast radius. Explain the hidden path. Trigger owner action.",
    summary:
      "A bounded scenario propagation engine grounded in Fabric Warehouse evidence, ontology traversal, Data Agent explanation, and Foundry owner action.",
    claims: [
      "event-driven blast-radius analysis",
      "ontology-grounded hidden-path explanation",
      "direct and indirect exposure tracing",
      "owner action generation",
    ],
  };

  const taxonomy = {
    primaryScenarioFamilies: [
      { id: "credit_shock", label: "Credit stress" },
      { id: "benchmark_repricing", label: "Benchmark repricing" },
      { id: "collateral_impairment", label: "Collateral impairment / wrong-way risk" },
      { id: "hedge_deterioration", label: "Hedge deterioration" },
    ],
    overlays: [
      {
        scenario_id: "rating_watch_overlay",
        scenario_label: "Rating Watch Overlay",
        scenario_family: "event_overlay",
        scenario_kind: "overlay",
        capability_status: "implemented",
        business_meaning: "Adds a rating-led precursor event before the main propagation run.",
      },
    ],
    lenses: [
      {
        scenario_id: "issuer_group_concentration_lens",
        scenario_label: "Issuer-Group Concentration Lens",
        scenario_family: "analysis_lens",
        scenario_kind: "lens",
        capability_status: "implemented",
        business_meaning: "Highlights parent/subsidiary contagion and concentration by group, not just direct holding.",
      },
    ],
    stateVariants: [
      {
        scenario_id: "baseline",
        scenario_label: "Baseline",
        scenario_family: "state_variant",
        scenario_kind: "state_variant",
        capability_status: "implemented",
      },
      {
        scenario_id: "shocked",
        scenario_label: "Shocked",
        scenario_family: "state_variant",
        scenario_kind: "state_variant",
        capability_status: "implemented",
      },
      {
        scenario_id: "mitigated",
        scenario_label: "Mitigated",
        scenario_family: "state_variant",
        scenario_kind: "state_variant",
        capability_status: "implemented",
      },
    ],
  };

  function createScenario(definition) {
    return definition;
  }

  const scenarios = {
    nordbank_credit_shock: createScenario({
      scenario_id: "nordbank_credit_shock",
      scenario_label: "NordBank Credit Shock",
      scenario_family: "credit_shock",
      scenario_kind: "primary",
      capability_status: "implemented",
      seed_entity: "NordBank AB",
      seed_instrument: "NordBank AB 2029 Senior FRN",
      shock_type: "issuer_credit_repricing",
      shock_magnitude: "-19.3% price / +230 bps spread",
      currency: "SEK",
      timeline_events: ["Rating Watch", "Spread shock", "Collateral stress", "Owner escalation"],
      direct_exposure_query: "dbo.top_impacted_portfolios_view",
      indirect_traversal_rules: ["CONTROLS", "ISSUES", "COLLATERAL_INSTRUMENT", "SECURED_BY"],
      benchmark_shift_bps: 0,
      collateral_impairment_pct: 14,
      wrong_way_risk_flag: true,
      hedge_effectiveness_baseline: 0.78,
      hedge_effectiveness_stressed: 0.42,
      supported_overlays: ["rating_watch_overlay"],
      supported_lenses: ["issuer_group_concentration_lens"],
      supported_state_variants: ["baseline", "shocked", "mitigated"],
      business_meaning:
        "Flagship scenario: a single-name credit event that surfaces direct loss, indirect collateral contagion, and owner action.",
      catalog_summary:
        "Flagship end-to-end investigation. Preserves the Insurance_General_Account hidden-path reveal.",
      explanation_prompt_template:
        "Explain why Insurance_General_Account is impacted even though it does not directly hold the shocked bond.",
      owner_action_template:
        "Return a role-based owner brief with What changed, Why it propagated, and Owner action now.",
      graph_focus_states: ["all", "direct", "indirect", "treasury"],
      live_capability: "hybrid_live",
      supported_commands: [
        "Investigate NordBank AB shock",
        "Explain why Insurance_General_Account is impacted",
        "Show the propagation path",
        "Replay investigation",
      ],
      default_command: "Investigate NordBank AB shock",
      prompts: [
        {
          id: "cro",
          label: "CRO briefing",
          prompt:
            "Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.",
        },
        {
          id: "insurance",
          label: "Why insurance?",
          prompt:
            "Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?",
        },
        {
          id: "treasury",
          label: "Treasury view",
          prompt:
            "Give me the treasury briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.",
        },
        {
          id: "pm",
          label: "PM view",
          prompt:
            "Give me the PM briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.",
        },
      ],
      response_sections: [
        {
          title: "What changed",
          body: "NordBank AB 2029 Senior FRN repriced down 19.3% and surfaced SEK 15.9M of stressed exposure across three portfolios in 25 minutes.",
        },
        {
          title: "Why it propagated",
          body: "The direct loss is obvious in Nordic_Income_Alpha and Client_Mandate_SE_01, but the hidden insurance case appears because ontology follows the issuer-group and collateral chain from NordBank AB into Insurance_General_Account.",
        },
        {
          title: "Owner action now",
          body: "Escalate Nordic_Income_Alpha to the CRO before the 09:30 committee, review Treasury_Liquidity collateral quality before 09:45, and keep Client_Mandate_SE_01 under PM action before the 10:00 mandate review.",
        },
      ],
      intermediate_response_sections: [
        {
          title: "What changed",
          body: "Insurance_General_Account moved into review even though it does not directly hold the shocked NordBank bond.",
        },
        {
          title: "Why it propagated",
          body: "The agent grounded the explanation on the issuer-group and collateral chain: NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account.",
        },
        {
          title: "Owner action now",
          body: "Keep the indirect case visible to the CRO and Treasury because it proves why ontology is required beyond table-ranked direct loss.",
        },
      ],
      proof_keywords: ["nordbank", "nord covered funding", "collateral c221", "insurance_general_account"],
      investigation_steps: [
        {
          id: "detect-shock",
          sequence: 1,
          label: "Detect shock",
          system: "Fabric Warehouse",
          surface: "warehouse",
          kind: "warehouse_query",
          durationMs: 920,
          tokensUsed: 0,
          inputSummary: "Read the locked shocked scenario and homepage evidence views.",
          outputSummary: "Hero metric resolves to SEK 15.9M and three portfolios move into review.",
          queryText:
            "SELECT hero_metric_text, hero_metric_amount FROM dbo.demo_metadata_view; SELECT TOP 3 portfolio_name, impact_amount FROM dbo.top_impacted_portfolios_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY path_rank;",
          resultPreview:
            "Nordic_Income_Alpha, Treasury_Liquidity, and Insurance_General_Account are the first visible books in review.",
          citations: ["dbo.demo_metadata_view", "dbo.top_impacted_portfolios_view"],
          artifactRefs: ["SCN_SHOCKED", "demo_run_20260323_0900"],
          graphFocus: "all",
          activeNodes: [
            "SCN_SHOCKED",
            "INST_NORDBANK_FRN_2029",
            "PORT_NORDIC_INCOME_ALPHA",
            "PORT_TREASURY_LIQUIDITY",
            "PORT_INSURANCE_GENERAL_ACCOUNT",
          ],
          activeEdges: [["SCN_SHOCKED", "INST_NORDBANK_FRN_2029"]],
        },
        {
          id: "rank-direct-impact",
          sequence: 2,
          label: "Rank direct impact",
          system: "Fabric Warehouse",
          surface: "warehouse",
          kind: "warehouse_query",
          durationMs: 980,
          tokensUsed: 0,
          inputSummary: "Separate obvious direct holdings from non-obvious cases.",
          outputSummary:
            "Nordic_Income_Alpha and Client_Mandate_SE_01 are direct bond paths. Insurance_General_Account still lacks a direct holding explanation.",
          queryText:
            "SELECT portfolio_name, impact_channel, impact_amount FROM dbo.top_impacted_portfolios_view WHERE shock_scenario_id = 'SCN_SHOCKED' ORDER BY path_rank; SELECT * FROM dbo.direct_vs_indirect_impact_view WHERE shock_scenario_id = 'SCN_SHOCKED';",
          resultPreview:
            "The direct NordBank FRN books are intuitive. The insurance case is still unexplained by table-only logic.",
          citations: ["dbo.top_impacted_portfolios_view", "dbo.direct_vs_indirect_impact_view"],
          artifactRefs: ["INST_NORDBANK_FRN_2029", "PORT_CLIENT_MANDATE_SE_01"],
          graphFocus: "direct",
          activeNodes: [
            "SCN_SHOCKED",
            "INST_NORDBANK_FRN_2029",
            "PORT_NORDIC_INCOME_ALPHA",
            "PORT_CLIENT_MANDATE_SE_01",
          ],
          activeEdges: [
            ["SCN_SHOCKED", "INST_NORDBANK_FRN_2029"],
            ["INST_NORDBANK_FRN_2029", "PORT_NORDIC_INCOME_ALPHA"],
            ["INST_NORDBANK_FRN_2029", "PORT_CLIENT_MANDATE_SE_01"],
          ],
        },
        {
          id: "traverse-issuer-group",
          sequence: 3,
          label: "Traverse issuer-group path",
          system: "Fabric Ontology",
          surface: "ontology",
          kind: "ontology_traversal",
          durationMs: 1120,
          tokensUsed: 0,
          inputSummary:
            "Start from NordBank AB and follow the issuer-group and issuance chain toward the collateral path.",
          outputSummary:
            "Ontology resolves NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 as the hidden structural route.",
          queryText:
            "Traverse CONTROLS / ISSUES / COLLATERAL_INSTRUMENT relationships from ISS_NORDBANK toward the collateral-linked issued instrument.",
          resultPreview:
            "The hidden path becomes intelligible only once the covered-funding vehicle is traversed.",
          citations: ["CONTROLS", "ISSUES", "COLLATERAL_INSTRUMENT"],
          artifactRefs: ["ISS_NORDBANK", "ISS_NCF", "INST_NCF_COVERED_2030"],
          graphFocus: "indirect",
          activeNodes: ["ISS_NORDBANK", "ISS_NCF", "INST_NCF_COVERED_2030"],
          activeEdges: [
            ["ISS_NORDBANK", "ISS_NCF"],
            ["ISS_NCF", "INST_NCF_COVERED_2030"],
          ],
        },
        {
          id: "explain-indirect-impact",
          sequence: 4,
          label: "Explain indirect impact",
          system: "Fabric Data Agent",
          surface: "data_agent",
          kind: "data_agent_call",
          durationMs: 1310,
          tokensUsed: 612,
          inputSummary:
            "Use ontology-grounded relationships and warehouse facts to explain why Insurance_General_Account is in review.",
          outputSummary:
            "Insurance_General_Account is impacted through Collateral C221 and the issuer-group path, not through a direct bond holding.",
          promptText:
            "For the NordBank AB 2029 Senior FRN shock on 2026-03-23, explain specifically why Insurance_General_Account is impacted even though it does not directly hold the shocked bond. Use only grounded Fabric evidence from the current run. Name the exact path NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account, and answer in three short sections: What changed, Path found, Why it matters.",
          resultPreview:
            "The agent grounds the explanation on the collateral dependency and links it back to the shocked issuer family.",
          citations: [
            "aiskills/2b72d096-2dda-4686-aa79-f71aeacb5c16",
            "Insurance_General_Account",
            "Collateral C221",
          ],
          artifactRefs: ["COLL_C221", "PORT_INSURANCE_GENERAL_ACCOUNT"],
          graphFocus: "indirect",
          activeNodes: [
            "ISS_NORDBANK",
            "ISS_NCF",
            "INST_NCF_COVERED_2030",
            "COLL_C221",
            "PORT_INSURANCE_GENERAL_ACCOUNT",
          ],
          activeEdges: [
            ["ISS_NORDBANK", "ISS_NCF"],
            ["ISS_NCF", "INST_NCF_COVERED_2030"],
            ["INST_NCF_COVERED_2030", "COLL_C221"],
            ["COLL_C221", "PORT_INSURANCE_GENERAL_ACCOUNT"],
          ],
        },
        {
          id: "raise-owner-alarm",
          sequence: 5,
          label: "Raise owner alarm",
          system: "Foundry + Action Queue",
          surface: "foundry",
          kind: "foundry_call",
          durationMs: 1180,
          tokensUsed: 428,
          inputSummary:
            "Turn the grounded explanation into a role-based briefing and owner-ready escalation.",
          outputSummary:
            "The incident resolves into CRO, Treasury, and PM lanes with the insurance case as the signature indirect escalation proof.",
          promptText:
            "Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.",
          resultPreview:
            "Foundry returns a briefing that mirrors the control-room logic and raises the CRO call.",
          citations: ["fabric_dataagent_5bb8a1", "Credit Shock Copilot"],
          artifactRefs: ["PORT_NORDIC_INCOME_ALPHA", "PORT_TREASURY_LIQUIDITY", "PORT_INSURANCE_GENERAL_ACCOUNT"],
          graphFocus: "indirect",
          activeNodes: [
            "PORT_NORDIC_INCOME_ALPHA",
            "PORT_TREASURY_LIQUIDITY",
            "PORT_INSURANCE_GENERAL_ACCOUNT",
          ],
          activeEdges: [
            ["COLL_C221", "PORT_INSURANCE_GENERAL_ACCOUNT"],
            ["INST_NORDBANK_FRN_2029", "PORT_NORDIC_INCOME_ALPHA"],
            ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"],
          ],
        },
      ],
    }),
    stibor_repricing_shock: createScenario({
      scenario_id: "stibor_repricing_shock",
      scenario_label: "STIBOR Repricing Shock",
      scenario_family: "benchmark_repricing",
      scenario_kind: "primary",
      capability_status: "preview",
      seed_entity: "STIBOR 3M",
      seed_instrument: "Treasury benchmark-linked set",
      shock_type: "benchmark_repricing",
      shock_magnitude: "+85 bps curve move",
      currency: "SEK",
      timeline_events: ["Fixing surprise", "Treasury repricing", "Hedge review", "Owner escalation"],
      direct_exposure_query: "dbo.top_impacted_portfolios_view",
      indirect_traversal_rules: ["REFERENCES_BENCHMARK", "HEDGED_BY"],
      benchmark_shift_bps: 85,
      collateral_impairment_pct: 0,
      wrong_way_risk_flag: false,
      hedge_effectiveness_baseline: 0.78,
      hedge_effectiveness_stressed: 0.55,
      supported_overlays: ["rating_watch_overlay"],
      supported_lenses: [],
      supported_state_variants: ["baseline", "shocked", "mitigated"],
      business_meaning:
        "Benchmark-led propagation that shows treasury and hedge sensitivity without changing the structural graph.",
      catalog_summary:
        "Preview scenario. Reuses the engine pipeline to show benchmark-linked blast radius and treasury action.",
      explanation_prompt_template:
        "Explain why Treasury_Liquidity becomes the primary book after the STIBOR repricing shock.",
      owner_action_template:
        "Return a treasury-focused owner brief with What changed, Why it propagated, and Owner action now.",
      graph_focus_states: ["all", "treasury", "direct"],
      live_capability: "snapshot_preview",
      supported_commands: [
        "Investigate STIBOR repricing shock",
        "Explain why Treasury_Liquidity is impacted",
        "Show the propagation path",
        "Replay investigation",
      ],
      default_command: "Investigate STIBOR repricing shock",
      prompts: [
        {
          id: "treasury",
          label: "Treasury briefing",
          prompt:
            "Give me the treasury briefing for the STIBOR Repricing Shock. Use the sections What changed, Why it propagated, and Owner action now.",
        },
        {
          id: "path",
          label: "Why treasury?",
          prompt:
            "Explain the benchmark-linked propagation path from STIBOR 3M into Treasury_Liquidity.",
        },
        {
          id: "cro",
          label: "Control summary",
          prompt:
            "Summarize the STIBOR Repricing Shock for the CRO with direct vs indirect implications.",
        },
      ],
      response_sections: [
        {
          title: "What changed",
          body: "STIBOR 3M repriced higher and surfaced SEK 9.4M of funding-sensitive exposure across treasury-linked books.",
        },
        {
          title: "Why it propagated",
          body: "Warehouse ranked the benchmark-linked books first, while ontology kept the benchmark-to-hedge-to-book path explicit so treasury impact remained easy to justify.",
        },
        {
          title: "Owner action now",
          body: "Treasury owns the first call: validate hedge coverage, confirm liquidity buffer tolerance, and brief the CRO on any residual benchmark-linked sensitivity.",
        },
      ],
      intermediate_response_sections: [
        {
          title: "What changed",
          body: "Treasury_Liquidity moved into review because the benchmark moved before the hedge stack could fully absorb the repricing.",
        },
        {
          title: "Why it propagated",
          body: "The active path runs STIBOR 3M -> Treasury_Liquidity with a weaker hedge leg on IRS_Hedge_07, making the treasury book the first operating consequence.",
        },
        {
          title: "Owner action now",
          body: "Keep the treasury lane live while benchmark sensitivity and hedge effectiveness are rechecked.",
        },
      ],
      proof_keywords: ["stibor", "treasury_liquidity", "irs_hedge_07"],
      investigation_steps: [
        {
          id: "detect-shock",
          sequence: 1,
          label: "Detect curve shock",
          system: "Fabric Warehouse",
          surface: "warehouse",
          kind: "warehouse_query",
          durationMs: 840,
          tokensUsed: 0,
          inputSummary: "Read the shocked benchmark scenario and treasury-sensitive books.",
          outputSummary: "Benchmark-linked exposure appears across Treasury_Liquidity and supporting books.",
          queryText:
            "SELECT scenario_label, hero_metric_text FROM benchmark_scenario_view WHERE scenario_id = 'SCN_STIBOR_SHOCK';",
          resultPreview:
            "Treasury_Liquidity, Client_Mandate_SE_01, and Nordic_Income_Alpha are the first benchmark-sensitive books surfaced.",
          citations: ["benchmark_scenario_view", "benchmark_top_books_view"],
          artifactRefs: ["BM_STIBOR_3M", "SCN_STIBOR_SHOCK"],
          graphFocus: "treasury",
          activeNodes: ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY", "HEDGE_IRS_07"],
          activeEdges: [["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"]],
        },
        {
          id: "rank-direct-impact",
          sequence: 2,
          label: "Separate benchmark-sensitive books",
          system: "Fabric Warehouse",
          surface: "warehouse",
          kind: "warehouse_query",
          durationMs: 960,
          tokensUsed: 0,
          inputSummary: "Distinguish immediate benchmark-linked books from secondary treasury effects.",
          outputSummary: "Treasury_Liquidity becomes the intuitive first book; secondary books are smaller and easier to contextualize.",
          queryText:
            "SELECT portfolio_name, stressed_exposure FROM benchmark_top_books_view WHERE scenario_id = 'SCN_STIBOR_SHOCK';",
          resultPreview:
            "Treasury_Liquidity is clearly the largest benchmark-linked book before the ontology leg starts.",
          citations: ["benchmark_top_books_view", "benchmark_split_view"],
          artifactRefs: ["PORT_TREASURY_LIQUIDITY"],
          graphFocus: "treasury",
          activeNodes: ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY", "HEDGE_IRS_07"],
          activeEdges: [
            ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"],
            ["HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          ],
        },
        {
          id: "traverse-benchmark-path",
          sequence: 3,
          label: "Traverse benchmark path",
          system: "Fabric Ontology",
          surface: "ontology",
          kind: "ontology_traversal",
          durationMs: 1040,
          tokensUsed: 0,
          inputSummary: "Follow the benchmark reference and hedge relationships into the treasury book.",
          outputSummary: "Ontology keeps the benchmark-to-hedge-to-book route explicit and stage-readable.",
          queryText:
            "Traverse REFERENCES_BENCHMARK and HEDGED_BY relationships starting from BM_STIBOR_3M toward Treasury_Liquidity.",
          resultPreview: "The treasury story becomes causal instead of purely numerical.",
          citations: ["REFERENCES_BENCHMARK", "HEDGED_BY"],
          artifactRefs: ["BM_STIBOR_3M", "HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          graphFocus: "treasury",
          activeNodes: ["BM_STIBOR_3M", "HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          activeEdges: [
            ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"],
            ["HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          ],
        },
        {
          id: "explain-indirect-impact",
          sequence: 4,
          label: "Explain treasury impact",
          system: "Fabric Data Agent",
          surface: "data_agent",
          kind: "data_agent_call",
          durationMs: 1180,
          tokensUsed: 522,
          inputSummary: "Convert the benchmark path into a treasury-ready explanation.",
          outputSummary: "The explanation ties the STIBOR move to Treasury_Liquidity and the weaker hedge leg.",
          promptText:
            "Explain why Treasury_Liquidity is the primary operating consequence of the STIBOR Repricing Shock. Use What changed, Path found, and Why it matters.",
          resultPreview: "The agent grounds the treasury story in benchmark and hedge evidence.",
          citations: ["benchmark_top_books_view", "BM_STIBOR_3M", "IRS_Hedge_07"],
          artifactRefs: ["BM_STIBOR_3M", "HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          graphFocus: "treasury",
          activeNodes: ["BM_STIBOR_3M", "HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          activeEdges: [
            ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"],
            ["HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          ],
        },
        {
          id: "raise-owner-alarm",
          sequence: 5,
          label: "Raise treasury alarm",
          system: "Foundry + Action Queue",
          surface: "foundry",
          kind: "foundry_call",
          durationMs: 1040,
          tokensUsed: 336,
          inputSummary: "Turn the benchmark explanation into a treasury owner brief.",
          outputSummary: "Treasury becomes the primary lane, with CRO visibility but no hidden insurance escalation.",
          promptText:
            "Give me the treasury owner briefing for the STIBOR Repricing Shock. Use What changed, Why it propagated, and Owner action now.",
          resultPreview: "The owner lane resolves into treasury-first action with CRO visibility.",
          citations: ["Credit Shock Copilot"],
          artifactRefs: ["PORT_TREASURY_LIQUIDITY"],
          graphFocus: "treasury",
          activeNodes: ["BM_STIBOR_3M", "HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          activeEdges: [
            ["BM_STIBOR_3M", "PORT_TREASURY_LIQUIDITY"],
            ["HEDGE_IRS_07", "PORT_TREASURY_LIQUIDITY"],
          ],
        },
      ],
    }),
    collateral_impairment_wrong_way_risk: createScenario({
      scenario_id: "collateral_impairment_wrong_way_risk",
      scenario_label: "Collateral Impairment / Wrong-Way Risk",
      scenario_family: "collateral_impairment",
      scenario_kind: "primary",
      capability_status: "preview",
      seed_entity: "Collateral C221",
      seed_instrument: "NCF Covered Bond 2030",
      shock_type: "collateral_impairment",
      shock_magnitude: "-14% collateral value",
      currency: "SEK",
      timeline_events: ["Haircut expansion", "Collateral deterioration", "Wrong-way risk escalation"],
      direct_exposure_query: "collateral_impact_view",
      indirect_traversal_rules: ["COLLATERAL_INSTRUMENT", "SECURED_BY", "CONTROLS"],
      collateral_impairment_pct: 14,
      wrong_way_risk_flag: true,
      supported_overlays: [],
      supported_lenses: ["issuer_group_concentration_lens"],
      supported_state_variants: ["baseline", "shocked", "mitigated"],
      business_meaning:
        "Highlights collateral-led propagation and wrong-way risk through the issuer group.",
      catalog_summary: "Preview scenario. Best second flagship for ontology payoff if deeper data bindings are added.",
      explanation_prompt_template:
        "Explain how collateral deterioration creates a wrong-way risk path into Insurance_General_Account.",
      owner_action_template:
        "Return a collateral-quality owner brief with What changed, Why it propagated, and Owner action now.",
      graph_focus_states: ["indirect", "all"],
      live_capability: "snapshot_preview",
      supported_commands: [
        "Investigate collateral impairment risk",
        "Explain the wrong-way risk path",
        "Replay investigation",
      ],
      default_command: "Investigate collateral impairment risk",
      prompts: [],
      response_sections: [],
      intermediate_response_sections: [],
      proof_keywords: ["collateral", "wrong-way risk"],
      investigation_steps: [],
    }),
    hedge_deterioration: createScenario({
      scenario_id: "hedge_deterioration",
      scenario_label: "Hedge Deterioration",
      scenario_family: "hedge_deterioration",
      scenario_kind: "primary",
      capability_status: "preview",
      seed_entity: "IRS_Hedge_07",
      seed_instrument: "Treasury hedge stack",
      shock_type: "hedge_deterioration",
      shock_magnitude: "78% -> 42% stressed effectiveness",
      currency: "SEK",
      timeline_events: ["Stress trigger", "Protection weakens", "Residual exposure rises"],
      direct_exposure_query: "hedge_effectiveness_view",
      indirect_traversal_rules: ["HEDGED_BY"],
      hedge_effectiveness_baseline: 0.78,
      hedge_effectiveness_stressed: 0.42,
      supported_overlays: [],
      supported_lenses: [],
      supported_state_variants: ["baseline", "shocked", "mitigated"],
      business_meaning:
        "Compares protected versus stressed protection and shows when mitigation stops being enough.",
      catalog_summary: "Preview scenario. Keeps hedge deterioration inside the same engine and state-comparison model.",
      explanation_prompt_template:
        "Explain how weaker hedge effectiveness changes the blast radius in Treasury_Liquidity.",
      owner_action_template:
        "Return a hedge-failure owner brief with What changed, Why it propagated, and Owner action now.",
      graph_focus_states: ["treasury", "all"],
      live_capability: "snapshot_preview",
      supported_commands: [
        "Investigate hedge deterioration",
        "Explain the hedge failure path",
        "Replay investigation",
      ],
      default_command: "Investigate hedge deterioration",
      prompts: [],
      response_sections: [],
      intermediate_response_sections: [],
      proof_keywords: ["hedge", "treasury"],
      investigation_steps: [],
    }),
  };

  return {
    product,
    taxonomy,
    defaultScenarioId: "nordbank_credit_shock",
    scenarioOrder: [
      "nordbank_credit_shock",
      "stibor_repricing_shock",
      "collateral_impairment_wrong_way_risk",
      "hedge_deterioration",
    ],
    scenarios,
  };
});
