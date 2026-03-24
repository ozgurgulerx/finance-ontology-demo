const backendSurfaces = [
  {
    label: "Warehouse",
    detail: "Live query checked",
    tone: "safe",
    note: "Hero metric, impacted ranking, and decomposition are grounded on Fabric Warehouse views.",
  },
  {
    label: "Ontology",
    detail: "Live core shell",
    tone: "safe",
    note: "Issuer-group and collateral traversal is aligned to the deployed ontology shell.",
  },
  {
    label: "Data Agent",
    detail: "Published",
    tone: "safe",
    note: "The published Fabric Data Agent is the explanation surface for indirect impact.",
  },
  {
    label: "Foundry",
    detail: "Live connection",
    tone: "safe",
    note: "Foundry is grounded on the current Fabric Data Agent connection.",
  },
  {
    label: "Investigation API",
    detail: "Streaming trace",
    tone: "safe",
    note: "This run is driven by the local orchestrator with server-side trace events.",
  },
];

const responseSections = [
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
];

const investigationSteps = [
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
      "Traverse CONTROLS / ISSUER_ROLE_OF / ISSUES relationships from ISS_NORDBANK toward the collateral-linked issued instrument.",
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
];

function createPendingSteps() {
  return investigationSteps.map((step) => ({
    ...step,
    status: "pending",
    startedAt: null,
    completedAt: null,
  }));
}

module.exports = {
  backendSurfaces,
  investigationSteps,
  responseSections,
  createPendingSteps,
};
