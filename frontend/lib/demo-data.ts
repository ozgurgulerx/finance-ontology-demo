import type {
  DemoContent,
  ScenarioCatalogResponse,
  ScenarioManifest,
  ScenarioStateVariant,
} from "@/lib/types";

const scenarioGraph = {
  nodes: [
    { id: "SCN_SHOCKED", label: "Shock Event", x: 110, y: 120, group: "shock" as const },
    { id: "ISS_NORDBANK", label: "NordBank AB", x: 290, y: 120, group: "issuer" as const },
    {
      id: "INST_NORDBANK_FRN_2029",
      label: "NordBank 2029 FRN",
      x: 500,
      y: 112,
      group: "instrument" as const,
    },
    {
      id: "PORT_NORDIC_INCOME_ALPHA",
      label: "Nordic_Income_Alpha",
      x: 770,
      y: 78,
      group: "portfolio" as const,
    },
    {
      id: "PORT_CLIENT_MANDATE_SE_01",
      label: "Client_Mandate_SE_01",
      x: 770,
      y: 166,
      group: "portfolio" as const,
    },
    { id: "ISS_NCF", label: "Nord Covered Funding AB", x: 486, y: 292, group: "issuer" as const },
    {
      id: "INST_NCF_COVERED_2030",
      label: "NCF Covered Bond 2030",
      x: 722,
      y: 286,
      group: "instrument" as const,
    },
    { id: "COLL_C221", label: "Collateral C221", x: 930, y: 286, group: "collateral" as const },
    {
      id: "PORT_INSURANCE_GENERAL_ACCOUNT",
      label: "Insurance_General_Account",
      x: 1140,
      y: 286,
      group: "portfolio" as const,
    },
    { id: "BM_STIBOR_3M", label: "STIBOR 3M", x: 490, y: 456, group: "benchmark" as const },
    {
      id: "PORT_TREASURY_LIQUIDITY",
      label: "Treasury_Liquidity",
      x: 770,
      y: 454,
      group: "portfolio" as const,
    },
  ],
  edges: [
    { id: "e1", from: "SCN_SHOCKED", to: "ISS_NORDBANK", label: "reprices" },
    { id: "e2", from: "ISS_NORDBANK", to: "INST_NORDBANK_FRN_2029", label: "issues" },
    { id: "e3", from: "INST_NORDBANK_FRN_2029", to: "PORT_NORDIC_INCOME_ALPHA", label: "direct holding" },
    { id: "e4", from: "INST_NORDBANK_FRN_2029", to: "PORT_CLIENT_MANDATE_SE_01", label: "direct and hedged" },
    { id: "e5", from: "ISS_NORDBANK", to: "ISS_NCF", label: "controls" },
    { id: "e6", from: "ISS_NCF", to: "INST_NCF_COVERED_2030", label: "issues" },
    { id: "e7", from: "INST_NCF_COVERED_2030", to: "COLL_C221", label: "secures" },
    { id: "e8", from: "COLL_C221", to: "PORT_INSURANCE_GENERAL_ACCOUNT", label: "supports" },
    { id: "e9", from: "BM_STIBOR_3M", to: "PORT_TREASURY_LIQUIDITY", label: "benchmark sensitivity" },
  ],
};

const scenarioCatalog: ScenarioManifest[] = [
  {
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
    business_meaning:
      "Flagship scenario: direct loss, issuer-group propagation, and the signature hidden insurance path.",
    catalog_summary:
      "Best end-to-end proof of ontology value. Preserves the Insurance_General_Account reveal.",
    supported_overlays: ["rating_watch_overlay"],
    supported_lenses: ["issuer_group_concentration_lens"],
    supported_state_variants: ["baseline", "shocked", "mitigated"],
    live_capability: "hybrid_live",
    supported_commands: [
      "Investigate NordBank AB shock",
      "Explain why Insurance_General_Account is impacted",
      "Show the propagation path",
      "Replay investigation",
    ],
    default_command: "Investigate NordBank AB shock",
  },
  {
    scenario_id: "stibor_repricing_shock",
    scenario_label: "STIBOR Repricing Shock",
    scenario_family: "benchmark_repricing",
    scenario_kind: "primary",
    capability_status: "implemented",
    seed_entity: "STIBOR 3M",
    shock_type: "benchmark_curve_shift",
    shock_magnitude: "+110 bps benchmark move",
    currency: "SEK",
    business_meaning:
      "Benchmark-led repricing that pushes Treasury_Liquidity into review through benchmark-sensitive books.",
    catalog_summary: "Treasury-first path built on the same runtime pipeline with a benchmark trigger.",
    supported_overlays: ["rating_watch_overlay"],
    supported_lenses: ["issuer_group_concentration_lens"],
    supported_state_variants: ["baseline", "shocked", "mitigated"],
    live_capability: "preview_live",
    supported_commands: [
      "Investigate STIBOR repricing shock",
      "Show the propagation path",
      "Replay investigation",
    ],
    default_command: "Investigate STIBOR repricing shock",
  },
  {
    scenario_id: "collateral_impairment_wrong_way_risk",
    scenario_label: "Collateral Impairment / Wrong-Way Risk",
    scenario_family: "collateral_impairment",
    scenario_kind: "primary",
    capability_status: "preview",
    seed_entity: "Collateral C221",
    shock_type: "collateral_impairment",
    shock_magnitude: "14% collateral haircut deterioration",
    currency: "SEK",
    business_meaning:
      "A strong ontology story: collateral dependency and wrong-way risk pull an apparently distant portfolio into review.",
    catalog_summary: "Preview path anchored on collateral deterioration and hidden dependency exposure.",
    supported_overlays: ["rating_watch_overlay"],
    supported_lenses: ["issuer_group_concentration_lens"],
    supported_state_variants: ["baseline", "shocked", "mitigated"],
    live_capability: "preview",
    supported_commands: ["Investigate collateral impairment path", "Show the propagation path"],
    default_command: "Investigate collateral impairment path",
  },
  {
    scenario_id: "hedge_deterioration",
    scenario_label: "Hedge Deterioration",
    scenario_family: "hedge_deterioration",
    scenario_kind: "primary",
    capability_status: "preview",
    seed_entity: "IRS_Hedge_07",
    shock_type: "hedge_effectiveness_decay",
    shock_magnitude: "0.78 -> 0.42 hedge effectiveness",
    currency: "SEK",
    business_meaning:
      "Shows how baseline protection weakens in stress and why mitigation does not fully restore the book.",
    catalog_summary: "Preview scenario for stressed hedge effectiveness and failed protection.",
    supported_overlays: ["rating_watch_overlay"],
    supported_lenses: ["issuer_group_concentration_lens"],
    supported_state_variants: ["baseline", "shocked", "mitigated"],
    live_capability: "preview",
    supported_commands: ["Investigate hedge deterioration", "Replay investigation"],
    default_command: "Investigate hedge deterioration",
  },
];

export const fallbackScenarioCatalogResponse: ScenarioCatalogResponse = {
  product: {
    label: "Financial Scenario Propagation Engine",
    heroLine: "Inject an event. Rank the blast radius. Reveal the hidden path. Trigger owner action.",
    summary:
      "A bounded scenario propagation engine grounded in Fabric Warehouse ranking, ontology traversal, Data Agent explanation, and Foundry owner action.",
    claims: [
      "event-driven blast-radius analysis",
      "direct and indirect exposure tracing",
      "ontology-grounded hidden-path explanation",
      "owner action generation",
    ],
  },
  taxonomy: {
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
        scenario_label: "Issuer-Group Lens",
        scenario_family: "analysis_lens",
        scenario_kind: "lens",
        capability_status: "implemented",
        business_meaning: "Highlights issuer-group contagion and concentration.",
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
  },
  selectedScenarioId: "nordbank_credit_shock",
  scenarios: scenarioCatalog,
};

function buildNordBankContent(): DemoContent {
  return {
    meta: {
      workspace: "bank-ontology-demo",
      demoRunId: "demo_run_20260323_0900",
      dataVersionId: "data_v1_20260323",
      valuationDate: "2026-03-23",
      headline: "NordBank AB 2029 Senior FRN down 19.3%",
      incidentWindow: "09:00 credit and liquidity review",
      scenarioId: "nordbank_credit_shock",
      scenarioLabel: "NordBank Credit Shock",
    },
    states: {
      baseline: {
        label: "Baseline",
        color: "#5B7290",
        heroMetric: "No stressed exposure surfaced before the incident",
        heroMetricAmount: 0,
        impactedCount: 0,
        breachCount: 0,
        directImpact: 0,
        indirectImpact: 0,
        priceText: "100.4 clean price",
        spreadText: "145 bps spread",
        mitigationText: "Business-as-usual reference state",
        graphCaption:
          "The financial graph is structurally stable. Scenario overlays activate only when the incident is injected.",
        topPortfolios: [],
        actions: [],
        safeControls: [
          {
            name: "Agency_Liquidity_Buffer",
            amount: 2800000,
            explanation: "Agency funding stays outside the stressed issuer group and remains a safe control.",
          },
          {
            name: "Sovereign_Short_Duration",
            amount: 1900000,
            explanation: "Sovereign short-duration paper remains outside the propagation path.",
          },
        ],
        decomposition: [
          {
            portfolio: "No active exposure",
            gross: 0,
            benchmark: 0,
            hedge: 0,
            collateral: 0,
            stressed: 0,
            note: "Baseline view: no stressed scenario has been injected.",
          },
        ],
      },
      shocked: {
        label: "Shocked",
        color: "#C33A2D",
        heroMetric: "SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes",
        heroMetricAmount: 15894062.8514,
        impactedCount: 3,
        breachCount: 3,
        directImpact: 15466679.2992,
        indirectImpact: 3184633.2,
        priceText: "81.0 clean price",
        spreadText: "+230 bps spread",
        mitigationText: "Three portfolios move into review as direct and indirect contagion separate.",
        graphCaption:
          "The hidden insurance case becomes visible only when the engine traverses issuer-group and collateral relationships.",
        topPortfolios: [
          {
            name: "Nordic_Income_Alpha",
            amount: 8349581.0315,
            pct: 14.3,
            channel: "DirectHolding",
            limit: "Issuer concentration limit - Alpha",
          },
          {
            name: "Treasury_Liquidity",
            amount: 4359848.6199,
            pct: 5.8,
            channel: "BenchmarkAndHedge",
            limit: "Treasury liquidity review trigger",
          },
          {
            name: "Insurance_General_Account",
            amount: 3184633.2,
            pct: 6.3,
            channel: "IssuerGroupCollateral",
            limit: "Moved into review without a direct holding",
          },
          {
            name: "Client_Mandate_SE_01",
            amount: 2757249.6478,
            pct: 9.2,
            channel: "DirectAndHedged",
            limit: "Client mandate stress loss limit",
          },
        ],
        actions: [
          {
            owner: "CRO",
            portfolio: "Nordic_Income_Alpha",
            due: "Before 09:30 committee",
            urgency: "High",
            consequence: "Issuer concentration remains above policy tolerance",
            action: "Escalate Nordic_Income_Alpha into the formal owner queue.",
          },
          {
            owner: "Treasury",
            portfolio: "Treasury_Liquidity",
            due: "Within 30 minutes",
            urgency: "High",
            consequence: "Liquidity buffer quality deteriorates if collateral pressure persists",
            action: "Review collateral quality and temporary liquidity support.",
          },
          {
            owner: "PM",
            portfolio: "Client_Mandate_SE_01",
            due: "Before 10:00 mandate review",
            urgency: "Medium",
            consequence: "Client stress loss remains above mandate threshold",
            action: "Review hedge effectiveness and rebalance path.",
          },
        ],
        safeControls: [
          {
            name: "Agency_Liquidity_Buffer",
            amount: 2800000,
            explanation: "Peer agency liquidity stays outside the NordBank issuer group.",
          },
          {
            name: "Sovereign_Short_Duration",
            amount: 1900000,
            explanation: "Sovereign short-duration holdings remain outside both benchmark and collateral paths.",
          },
        ],
        decomposition: [
          {
            portfolio: "Nordic_Income_Alpha",
            gross: 10300000,
            benchmark: -240000,
            hedge: 410000,
            collateral: 0,
            stressed: 8349581.0315,
            note: "Largest direct bond holding and clearest issuer concentration breach.",
          },
          {
            portfolio: "Treasury_Liquidity",
            gross: 4980000,
            benchmark: 680000,
            hedge: -540000,
            collateral: 112000,
            stressed: 4359848.6199,
            note: "Benchmark repricing and weaker hedge protection drive the treasury path.",
          },
          {
            portfolio: "Insurance_General_Account",
            gross: 1920000,
            benchmark: 0,
            hedge: 0,
            collateral: 1264633.2,
            stressed: 3184633.2,
            note: "Signature ontology proof: indirect collateral dependency pushes the insurance book into review.",
          },
        ],
      },
      mitigated: {
        label: "Mitigated",
        color: "#1C7B63",
        heroMetric: "SEK 14.5M stressed exposure remains after mitigation, down SEK 1.4M",
        heroMetricAmount: 14480425.7596,
        impactedCount: 3,
        breachCount: 2,
        directImpact: 14480425.7596,
        indirectImpact: 1562574.0,
        priceText: "81.0 clean price",
        spreadText: "+230 bps spread",
        mitigationText: "Treasury exits the breach queue, but the direct credit hit remains material.",
        graphCaption:
          "The graph structure stays stable; the scenario overlay softens the indirect collateral leg after support action.",
        topPortfolios: [
          {
            name: "Nordic_Income_Alpha",
            amount: 8327011.6842,
            pct: 14.3,
            channel: "DirectHolding",
            limit: "Issuer concentration limit - Alpha",
          },
          {
            name: "Treasury_Liquidity",
            amount: 3671490.4628,
            pct: 4.9,
            channel: "BenchmarkAndHedge",
            limit: "No breach after mitigation",
          },
          {
            name: "Client_Mandate_SE_01",
            amount: 2481923.6126,
            pct: 8.3,
            channel: "DirectAndHedged",
            limit: "Client mandate stress loss limit",
          },
          {
            name: "Insurance_General_Account",
            amount: 1562574.0,
            pct: 3.1,
            channel: "IssuerGroupCollateral",
            limit: "Indirect risk remains visible",
          },
        ],
        actions: [
          {
            owner: "CRO",
            portfolio: "Nordic_Income_Alpha",
            due: "Before 09:30 committee",
            urgency: "High",
            consequence: "Issuer concentration remains above policy tolerance",
            action: "Maintain CRO escalation and formal limit tracking.",
          },
          {
            owner: "PM",
            portfolio: "Client_Mandate_SE_01",
            due: "Before 10:00 mandate review",
            urgency: "Medium",
            consequence: "Client stress loss remains above threshold",
            action: "Keep hedge review active until mandate loss normalizes.",
          },
        ],
        safeControls: [
          {
            name: "Agency_Liquidity_Buffer",
            amount: 2800000,
            explanation: "Agency liquidity remains a valid safe control after mitigation.",
          },
          {
            name: "Sovereign_Short_Duration",
            amount: 1900000,
            explanation: "Sovereign short-duration paper continues to anchor the safe side of the comparison.",
          },
        ],
        decomposition: [
          {
            portfolio: "Nordic_Income_Alpha",
            gross: 10300000,
            benchmark: -210000,
            hedge: 435000,
            collateral: 0,
            stressed: 8327011.6842,
            note: "Direct concentration remains the dominant risk after mitigation.",
          },
          {
            portfolio: "Treasury_Liquidity",
            gross: 4980000,
            benchmark: 510000,
            hedge: -720000,
            collateral: -98000,
            stressed: 3671490.4628,
            note: "Support actions materially improve the treasury path.",
          },
          {
            portfolio: "Insurance_General_Account",
            gross: 1920000,
            benchmark: 0,
            hedge: 0,
            collateral: -357426,
            stressed: 1562574.0,
            note: "The indirect path remains visible but materially softer after mitigation.",
          },
        ],
      },
    },
    featuredPath: [
      {
        label: "NordBank AB",
        meaning: "The incident starts with a severe repricing in the stressed issuer family.",
      },
      {
        label: "Nord Covered Funding AB",
        meaning: "Ontology reveals the structurally linked covered-funding vehicle.",
      },
      {
        label: "NCF Covered Bond 2030",
        meaning: "The covered bond anchors the indirect exposure chain.",
      },
      {
        label: "Collateral C221",
        meaning: "Collateral quality deteriorates and wrong-way risk rises.",
      },
      {
        label: "Insurance_General_Account",
        meaning: "The insurance book is pulled into review without a direct NordBank bond holding.",
      },
    ],
    timeline: [
      {
        time: "2026-03-23T08:45:00Z",
        title: "NordBank rating watch negative",
        severity: "High",
        channel: "IssuerCredit",
      },
      {
        time: "2026-03-23T09:10:00Z",
        title: "NordBank spread shock",
        severity: "Critical",
        channel: "Spread widening",
      },
      {
        time: "2026-03-23T09:18:00Z",
        title: "Indirect path confirmed",
        severity: "Medium",
        channel: "Ontology traversal",
      },
      {
        time: "2026-03-23T09:24:00Z",
        title: "Owner queue activated",
        severity: "High",
        channel: "Foundry brief",
      },
    ],
    graph: scenarioGraph,
  };
}

function cloneWithScenario(base: DemoContent, scenarioId: string, scenarioLabel: string): DemoContent {
  return {
    ...base,
    meta: {
      ...base.meta,
      scenarioId,
      scenarioLabel,
    },
    graph: scenarioGraph,
  };
}

const nordbankContent = buildNordBankContent();

const stiborContent: DemoContent = cloneWithScenario(
  {
    ...nordbankContent,
    meta: {
      ...nordbankContent.meta,
      headline: "STIBOR 3M repricing shock pushes Treasury_Liquidity into review",
      incidentWindow: "09:00 funding and liquidity review",
    },
    states: {
      baseline: {
        ...nordbankContent.states.baseline,
        graphCaption: "Benchmark-linked books remain dormant until the repricing event is injected.",
      },
      shocked: {
        ...nordbankContent.states.shocked,
        label: "Shocked",
        heroMetric: "SEK 9.8M stressed benchmark-linked exposure surfaced across 2 portfolios",
        heroMetricAmount: 9824000,
        impactedCount: 2,
        breachCount: 1,
        directImpact: 6130000,
        indirectImpact: 3694000,
        priceText: "STIBOR 3M +110 bps",
        spreadText: "Funding curve repricing",
        mitigationText: "Treasury_Liquidity becomes the lead book as benchmark and hedge effects dominate.",
        graphCaption:
          "The same graph substrate is reused, but the active path starts from STIBOR 3M and flows into Treasury_Liquidity.",
        topPortfolios: [
          {
            name: "Treasury_Liquidity",
            amount: 5824000,
            pct: 7.4,
            channel: "BenchmarkLinked",
            limit: "Treasury funding sensitivity trigger",
          },
          {
            name: "Client_Mandate_SE_01",
            amount: 4000000,
            pct: 4.1,
            channel: "BenchmarkAndHedge",
            limit: "Mandate sensitivity warning",
          },
        ],
        actions: [
          {
            owner: "Treasury",
            portfolio: "Treasury_Liquidity",
            due: "Within 20 minutes",
            urgency: "High",
            consequence: "Benchmark-linked funding risk remains outside tolerance",
            action: "Review benchmark hedge posture and temporary liquidity coverage.",
          },
        ],
        safeControls: [
          {
            name: "Sovereign_Short_Duration",
            amount: 1900000,
            explanation: "The sovereign control book remains less sensitive to the STIBOR shift.",
          },
        ],
        decomposition: [
          {
            portfolio: "Treasury_Liquidity",
            gross: 6300000,
            benchmark: 1320000,
            hedge: -480000,
            collateral: -16000,
            stressed: 5824000,
            note: "Flagship benchmark scenario: the benchmark leg dominates the propagation story.",
          },
          {
            portfolio: "Client_Mandate_SE_01",
            gross: 4200000,
            benchmark: 590000,
            hedge: -520000,
            collateral: -270000,
            stressed: 4000000,
            note: "The mandate book remains explainable, but the treasury book is the stage focus.",
          },
        ],
      },
      mitigated: {
        ...nordbankContent.states.mitigated,
        heroMetric: "SEK 8.1M stressed exposure remains after treasury mitigation",
        heroMetricAmount: 8125000,
        impactedCount: 2,
        breachCount: 0,
        directImpact: 5025000,
        indirectImpact: 3100000,
        priceText: "STIBOR 3M +110 bps",
        spreadText: "Funding curve repricing",
        mitigationText: "Treasury support actions neutralize the formal breach but not the full sensitivity.",
        topPortfolios: [
          {
            name: "Treasury_Liquidity",
            amount: 4725000,
            pct: 5.8,
            channel: "BenchmarkLinked",
            limit: "No breach after mitigation",
          },
          {
            name: "Client_Mandate_SE_01",
            amount: 3400000,
            pct: 3.3,
            channel: "BenchmarkAndHedge",
            limit: "Mandate sensitivity remains elevated",
          },
        ],
        actions: [
          {
            owner: "Treasury",
            portfolio: "Treasury_Liquidity",
            due: "Before 10:00 funding review",
            urgency: "Medium",
            consequence: "Sensitivity remains elevated if benchmark volatility persists",
            action: "Keep benchmark hedge posture under review through the next fixing window.",
          },
        ],
        decomposition: [
          {
            portfolio: "Treasury_Liquidity",
            gross: 6300000,
            benchmark: 910000,
            hedge: -760000,
            collateral: -725000,
            stressed: 4725000,
            note: "Mitigation reduces the treasury burden without removing the benchmark story.",
          },
          {
            portfolio: "Client_Mandate_SE_01",
            gross: 4200000,
            benchmark: 430000,
            hedge: -620000,
            collateral: -610000,
            stressed: 3400000,
            note: "Residual sensitivity remains visible but no longer dominates the control room.",
          },
        ],
        safeControls: [
          {
            name: "Agency_Liquidity_Buffer",
            amount: 2200000,
            explanation: "Agency liquidity remains a safe benchmark control.",
          },
        ],
      },
    },
    featuredPath: [
      { label: "STIBOR 3M", meaning: "The scenario starts from a benchmark repricing event." },
      { label: "Treasury_Liquidity", meaning: "Treasury books absorb the primary benchmark shock." },
      { label: "Hedge effectiveness", meaning: "The hedge leg softens but does not fully offset the move." },
      { label: "Owner queue", meaning: "Treasury receives the first action call." },
    ],
    timeline: [
      {
        time: "2026-03-23T08:55:00Z",
        title: "STIBOR repricing injected",
        severity: "High",
        channel: "Benchmark repricing",
      },
      {
        time: "2026-03-23T09:06:00Z",
        title: "Treasury sensitivity breach surfaced",
        severity: "Critical",
        channel: "Warehouse ranking",
      },
      {
        time: "2026-03-23T09:15:00Z",
        title: "Hedge deterioration confirmed",
        severity: "Medium",
        channel: "IQ explanation",
      },
    ],
  },
  "stibor_repricing_shock",
  "STIBOR Repricing Shock",
);

const collateralPreview: DemoContent = cloneWithScenario(
  {
    ...nordbankContent,
    meta: {
      ...nordbankContent.meta,
      headline: "Collateral C221 deterioration exposes wrong-way risk path",
      incidentWindow: "09:00 collateral quality review",
    },
    states: {
      baseline: nordbankContent.states.baseline,
      shocked: {
        ...nordbankContent.states.shocked,
        heroMetric: "Preview profile: collateral deterioration highlights a hidden wrong-way risk path",
        heroMetricAmount: 6200000,
        impactedCount: 2,
        breachCount: 1,
        directImpact: 1900000,
        indirectImpact: 4300000,
        priceText: "Collateral haircut +14%",
        spreadText: "Wrong-way risk channel",
        mitigationText: "Preview scenario built on the same graph substrate and action model.",
      },
      mitigated: {
        ...nordbankContent.states.mitigated,
        heroMetric: "Preview profile: mitigation reduces but does not erase the wrong-way risk path",
        heroMetricAmount: 4100000,
        impactedCount: 2,
        breachCount: 0,
        directImpact: 1500000,
        indirectImpact: 2600000,
        priceText: "Collateral haircut +14%",
        spreadText: "Wrong-way risk channel",
        mitigationText: "Preview state for future extension.",
      },
    },
  },
  "collateral_impairment_wrong_way_risk",
  "Collateral Impairment / Wrong-Way Risk",
);

const hedgePreview: DemoContent = cloneWithScenario(
  {
    ...nordbankContent,
    meta: {
      ...nordbankContent.meta,
      headline: "Hedge deterioration leaves the book under-protected in stress",
      incidentWindow: "09:00 hedge review",
    },
    states: {
      baseline: nordbankContent.states.baseline,
      shocked: {
        ...nordbankContent.states.shocked,
        heroMetric: "Preview profile: stressed hedge effectiveness leaves direct risk insufficiently offset",
        heroMetricAmount: 7400000,
        impactedCount: 2,
        breachCount: 1,
        directImpact: 5800000,
        indirectImpact: 1600000,
        priceText: "Hedge effectiveness 0.42",
        spreadText: "Protection failure",
        mitigationText: "Preview scenario focused on failed protection and compare-to-mitigated logic.",
      },
      mitigated: {
        ...nordbankContent.states.mitigated,
        heroMetric: "Preview profile: protection improves but does not fully return to baseline",
        heroMetricAmount: 5600000,
        impactedCount: 2,
        breachCount: 0,
        directImpact: 4200000,
        indirectImpact: 1400000,
        priceText: "Hedge effectiveness 0.62",
        spreadText: "Protection partially restored",
        mitigationText: "Preview mitigation state for future hedge storyline extension.",
      },
    },
  },
  "hedge_deterioration",
  "Hedge Deterioration",
);

export const fallbackScenarioContentById: Record<string, DemoContent> = {
  nordbank_credit_shock: nordbankContent,
  stibor_repricing_shock: stiborContent,
  collateral_impairment_wrong_way_risk: collateralPreview,
  hedge_deterioration: hedgePreview,
};

export const fallbackDemoContent: DemoContent =
  fallbackScenarioContentById.nordbank_credit_shock;

export function getFallbackScenarioContent(scenarioId: string, state?: ScenarioStateVariant) {
  const content = fallbackScenarioContentById[scenarioId] || fallbackDemoContent;
  if (!state) return content;
  return {
    ...content,
    states: {
      baseline: content.states.baseline,
      shocked: content.states.shocked,
      mitigated: content.states.mitigated,
      [state]: content.states[state],
    },
  } as DemoContent;
}
