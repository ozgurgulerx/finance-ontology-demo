let demoData = {
  meta: {
    workspace: "bank-ontology-demo",
    demoRunId: "demo_run_20260323_0900",
    dataVersionId: "data_v1_20260323",
    valuationDate: "2026-03-23",
    headline: "NordBank AB 2029 Senior FRN down 19.3%",
    incidentWindow: "09:00 credit and liquidity review",
    surfaces: [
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
        note: "The published Fabric Data Agent explains the indirect impact path.",
      },
      {
        label: "Foundry",
        detail: "Live connection",
        tone: "safe",
        note: "Foundry turns the grounded answer into a role-based briefing.",
      },
      {
        label: "Investigation API",
        detail: "Streaming trace",
        tone: "muted",
        note: "This shell is driven by server-side trace events and replayable state.",
      },
    ],
  },
  states: {
    baseline: {
      label: "Baseline",
      color: "#546f82",
      heroMetric:
        "No stressed exposure surfaced before the incident",
      heroMetricAmount: 0,
      impactedCount: 0,
      breachCount: 0,
      directImpact: 0,
      indirectImpact: 0,
      priceText: "100.4 clean price",
      spreadText: "145 bps spread",
      mitigationText: "Business-as-usual reference state",
      graphCaption:
        "The network is in place, but the propagation surface remains latent until the NordBank credit event fires.",
      topPortfolios: [],
      actions: [],
    },
    shocked: {
      label: "Shocked",
      color: "#b53929",
      heroMetric:
        "SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes",
      heroMetricAmount: 15894062.8514,
      impactedCount: 3,
      breachCount: 3,
      directImpact: 15466679.2992,
      indirectImpact: 3184633.2,
      priceText: "81.0 clean price",
      spreadText: "+230 bps spread",
      mitigationText: "Three portfolios moved into review after the shock.",
      graphCaption:
        "The indirect collateral path into Insurance_General_Account is the signature ontology moment.",
      topPortfolios: [
        {
          name: "Nordic_Income_Alpha",
          amount: 8349581.0315,
          pct: 14.3473,
          channel: "DirectHolding",
          limit: "Issuer Concentration Limit - Alpha",
        },
        {
          name: "Treasury_Liquidity",
          amount: 4359848.6199,
          pct: 5.7911,
          channel: "BenchmarkAndHedge",
          limit: "Treasury Liquidity Review Trigger",
        },
        {
          name: "Insurance_General_Account",
          amount: 3184633.2,
          pct: 6.3439,
          channel: "IssuerGroupCollateral",
          limit: "No direct breach, but moved into review",
        },
        {
          name: "Client_Mandate_SE_01",
          amount: 2757249.6478,
          pct: 9.1859,
          channel: "DirectAndHedged",
          limit: "Client Mandate Stress Loss Limit",
        },
      ],
      actions: [
        {
          owner: "CRO",
          portfolio: "Nordic_Income_Alpha",
          due: "Before 09:30 committee",
          urgency: "High",
          consequence: "Issuer concentration remains above policy tolerance",
          action: "Escalate to CRO before 09:30 committee",
        },
        {
          owner: "Treasury",
          portfolio: "Treasury_Liquidity",
          due: "Within 30 minutes",
          urgency: "High",
          consequence: "Liquidity buffer quality deteriorates if haircut pressure persists",
          action: "Review collateral and liquidity buffer before 09:45",
        },
        {
          owner: "PM",
          portfolio: "Client_Mandate_SE_01",
          due: "Before 10:00 mandate review",
          urgency: "Medium",
          consequence: "Client stress loss remains above mandate threshold",
          action: "PM to review hedge and rebalance before 10:00",
        },
      ],
    },
    mitigated: {
      label: "Mitigated",
      color: "#197a60",
      heroMetric:
        "SEK 14.5M stressed exposure remains after mitigation, down SEK 1.4M from the shocked state",
      heroMetricAmount: 14480425.7596,
      impactedCount: 3,
      breachCount: 2,
      directImpact: 14480425.7596,
      indirectImpact: 1562574.0,
      priceText: "81.0 clean price",
      spreadText: "+230 bps spread",
      mitigationText:
        "Treasury drops out of the breach queue, but the direct credit hit remains material.",
      graphCaption:
        "The same path remains visible, but the indirect leg is materially softer after improved hedge and collateral support.",
      topPortfolios: [
        {
          name: "Nordic_Income_Alpha",
          amount: 8327011.6842,
          pct: 14.3086,
          channel: "DirectHolding",
          limit: "Issuer Concentration Limit - Alpha",
        },
        {
          name: "Treasury_Liquidity",
          amount: 3671490.4628,
          pct: 4.8768,
          channel: "BenchmarkAndHedge",
          limit: "No breach after mitigation",
        },
        {
          name: "Client_Mandate_SE_01",
          amount: 2481923.6126,
          pct: 8.2687,
          channel: "DirectAndHedged",
          limit: "Client Mandate Stress Loss Limit",
        },
        {
          name: "Insurance_General_Account",
          amount: 1562574.0,
          pct: 3.1127,
          channel: "IssuerGroupCollateral",
          limit: "Indirect risk remains",
        },
      ],
      actions: [
        {
          owner: "CRO",
          portfolio: "Nordic_Income_Alpha",
          due: "Before 09:30 committee",
          urgency: "High",
          consequence: "Issuer concentration remains above policy tolerance",
          action: "Escalate to CRO before 09:30 committee",
        },
        {
          owner: "PM",
          portfolio: "Client_Mandate_SE_01",
          due: "Before 10:00 mandate review",
          urgency: "Medium",
          consequence: "Client stress loss remains above mandate threshold",
          action: "PM to review hedge and rebalance before 10:00",
        },
      ],
    },
  },
  safeControls: [
    {
      name: "Sovereign_Short_Duration",
      amount: 0,
      explanation:
        "The sovereign buffer benefits from flight-to-quality and remains clearly safe.",
    },
    {
      name: "Agency_Liquidity_Buffer",
      amount: 276724.3226,
      explanation:
        "This buffer stays outside the blast radius because it holds the peer control issuer rather than the stressed issuer group.",
    },
  ],
  featuredPath: [
    {
      label: "NordBank AB",
      meaning:
        "The incident begins with a sharp credit repricing in the NordBank issuer family.",
    },
    {
      label: "Nord Covered Funding AB",
      meaning:
        "The stress propagates through the covered-funding vehicle in the same issuer group.",
    },
    {
      label: "NCF Covered Bond 2030",
      meaning:
        "The covered bond that anchors collateral quality deteriorates under the same group stress.",
    },
    {
      label: "Collateral C221",
      meaning: "Collateral support loses value and increases wrong-way risk.",
    },
    {
      label: "Insurance_General_Account",
      meaning:
        "The insurance book is indirectly hit even though it does not directly hold the shocked bond.",
    },
  ],
  timeline: [
    {
      time: "2026-03-23T08:45:00Z",
      title: "NordBank Rating Watch Negative",
      severity: "High",
      channel: "Pricing",
    },
    {
      time: "2026-03-23T09:10:00Z",
      title: "NordBank Spread Shock",
      severity: "Critical",
      channel: "SpreadWidening",
    },
  ],
  decompositionByState: {
    baseline: [],
    shocked: [
      {
        portfolio: "Nordic_Income_Alpha",
        gross: 58196000,
        benchmark: 49464.2333,
        hedge: 0,
        collateral: 0,
        stressed: 8349581.0315,
        note: "Largest direct bond holding and clearest concentration breach.",
      },
      {
        portfolio: "Treasury_Liquidity",
        gross: 75285000,
        benchmark: 26628.7725,
        hedge: 1125780.1526,
        collateral: 224000,
        stressed: 4359848.6199,
        note: "Benchmark repricing and weaker hedge performance drive the treasury story.",
      },
      {
        portfolio: "Insurance_General_Account",
        gross: 50200000,
        benchmark: 2833.38,
        hedge: 0,
        collateral: 2520000,
        stressed: 3184633.2,
        note: "This portfolio matters because the shock reaches it through the collateral chain.",
      },
    ],
    mitigated: [
      {
        portfolio: "Nordic_Income_Alpha",
        gross: 58196000,
        benchmark: 49464.2333,
        hedge: 0,
        collateral: 0,
        stressed: 8327011.6842,
        note: "Direct issuer concentration remains the main unresolved book after mitigation.",
      },
      {
        portfolio: "Treasury_Liquidity",
        gross: 75285000,
        benchmark: 20344.112,
        hedge: 841200.21,
        collateral: 121800,
        stressed: 3671490.4628,
        note: "Improved collateral and hedge support remove the formal treasury breach.",
      },
      {
        portfolio: "Insurance_General_Account",
        gross: 50200000,
        benchmark: 2833.38,
        hedge: 0,
        collateral: 1180000,
        stressed: 1562574.0,
        note: "The same path remains visible, but the collateral leg is materially softer.",
      },
    ],
  },
  graph: {
    nodes: [
      {
        id: "SCN_SHOCKED",
        label: "NordBank Shock",
        role: "shocked",
        x: 80,
        y: 300,
        size: 36,
        spotlight: true,
        metrics: {
          baseline: "Normal state",
          shocked: "SEK 15.9M surfaced",
          mitigated: "SEK 14.5M remains",
        },
      },
      {
        id: "ISS_NORDBANK",
        label: "NordBank AB",
        role: "shocked",
        x: 270,
        y: 140,
        size: 28,
        metrics: {
          baseline: "145 bps spread",
          shocked: "+230 bps spread",
          mitigated: "+230 bps spread",
        },
      },
      {
        id: "INST_NORDBANK_FRN_2029",
        label: "NordBank AB 2029 Senior FRN",
        role: "direct",
        x: 280,
        y: 300,
        size: 30,
        spotlight: true,
        metrics: {
          baseline: "100.4 clean price",
          shocked: "-19.3% price",
          mitigated: "-19.3% price",
        },
      },
      {
        id: "BM_STIBOR_3M",
        label: "STIBOR 3M",
        role: "benchmark",
        x: 270,
        y: 460,
        size: 24,
        metrics: {
          baseline: "Normal curve",
          shocked: "+6.8% repricing",
          mitigated: "+3.8% repricing",
        },
      },
      {
        id: "HEDGE_IRS_07",
        label: "IRS_Hedge_07",
        role: "hedge",
        x: 760,
        y: 430,
        size: 22,
        metrics: {
          baseline: "78% effectiveness",
          shocked: "42% stressed effectiveness",
          mitigated: "62% stressed effectiveness",
        },
      },
      {
        id: "PORT_NORDIC_INCOME_ALPHA",
        label: "Nordic_Income_Alpha",
        role: "direct",
        x: 520,
        y: 180,
        size: 26,
        metrics: {
          baseline: "No stress",
          shocked: "SEK 8.3M stressed",
          mitigated: "SEK 8.3M stressed",
        },
      },
      {
        id: "PORT_CLIENT_MANDATE_SE_01",
        label: "Client_Mandate_SE_01",
        role: "direct",
        x: 520,
        y: 300,
        size: 22,
        metrics: {
          baseline: "No stress",
          shocked: "SEK 2.8M stressed",
          mitigated: "SEK 2.5M stressed",
        },
      },
      {
        id: "PORT_TREASURY_LIQUIDITY",
        label: "Treasury_Liquidity",
        role: "benchmark",
        x: 520,
        y: 430,
        size: 26,
        metrics: {
          baseline: "No stress",
          shocked: "SEK 4.4M stressed",
          mitigated: "SEK 3.7M stressed",
        },
      },
      {
        id: "ISS_NCF",
        label: "Nord Covered Funding AB",
        role: "indirect",
        x: 520,
        y: 80,
        size: 24,
        metrics: {
          baseline: "Stable funding arm",
          shocked: "Issuer group channel",
          mitigated: "Issuer group channel",
        },
      },
      {
        id: "INST_NCF_COVERED_2030",
        label: "NCF Covered Bond 2030",
        role: "indirect",
        x: 770,
        y: 120,
        size: 24,
        metrics: {
          baseline: "Stable collateral asset",
          shocked: "-7.5% repricing",
          mitigated: "-7.5% repricing",
        },
      },
      {
        id: "COLL_C221",
        label: "Collateral C221",
        role: "collateral",
        x: 1000,
        y: 180,
        size: 24,
        metrics: {
          baseline: "8% haircut",
          shocked: "-14% collateral value",
          mitigated: "-5% collateral value",
        },
      },
      {
        id: "PORT_INSURANCE_GENERAL_ACCOUNT",
        label: "Insurance_General_Account",
        role: "indirect",
        x: 1230,
        y: 180,
        size: 30,
        spotlight: true,
        metrics: {
          baseline: "Not in review",
          shocked: "SEK 3.2M stressed",
          mitigated: "SEK 1.6M stressed",
        },
      },
    ],
    edges: [
      { from: "SCN_SHOCKED", to: "ISS_NORDBANK", label: "issuer stress", role: "shocked", width: 4, style: "solid", path: "all" },
      { from: "SCN_SHOCKED", to: "INST_NORDBANK_FRN_2029", label: "price shock", role: "shocked", width: 5, style: "solid", path: "all" },
      { from: "SCN_SHOCKED", to: "BM_STIBOR_3M", label: "benchmark repricing", role: "benchmark", width: 3, style: "dashed", path: "treasury" },
      { from: "SCN_SHOCKED", to: "HEDGE_IRS_07", label: "hedge deterioration", role: "hedge", width: 3, style: "dashed", path: "treasury" },
      { from: "ISS_NORDBANK", to: "INST_NORDBANK_FRN_2029", label: "issues", role: "shocked", width: 2, style: "solid", path: "all" },
      { from: "INST_NORDBANK_FRN_2029", to: "PORT_NORDIC_INCOME_ALPHA", label: "direct holding", role: "direct", width: 4, style: "solid", path: "direct" },
      { from: "INST_NORDBANK_FRN_2029", to: "PORT_CLIENT_MANDATE_SE_01", label: "direct holding", role: "direct", width: 2, style: "solid", path: "direct" },
      { from: "BM_STIBOR_3M", to: "PORT_TREASURY_LIQUIDITY", label: "reprices treasury book", role: "benchmark", width: 3, style: "dashed", path: "treasury" },
      { from: "HEDGE_IRS_07", to: "PORT_TREASURY_LIQUIDITY", label: "partial hedge weakens", role: "hedge", width: 3, style: "dashed", path: "treasury" },
      { from: "ISS_NORDBANK", to: "ISS_NCF", label: "issuer group link", role: "indirect", width: 3, style: "solid", path: "indirect" },
      { from: "ISS_NCF", to: "INST_NCF_COVERED_2030", label: "issues", role: "indirect", width: 2, style: "solid", path: "indirect" },
      { from: "INST_NCF_COVERED_2030", to: "COLL_C221", label: "backs collateral", role: "collateral", width: 4, style: "solid", path: "indirect" },
      { from: "COLL_C221", to: "PORT_INSURANCE_GENERAL_ACCOUNT", label: "collateral dependency", role: "indirect", width: 5, style: "solid", path: "indirect" },
    ],
  },
  investigation: {
    launch: {
      title: "Run the incident as an investigation, not a dashboard tour",
      body:
        "Click once and the runtime shows what Fabric is doing: detect the shock, traverse the hidden path, explain the cause, and raise the owner alarm.",
      beats: [
        {
          title: "Detect the shock",
          body: "NordBank AB 2029 Senior FRN reprices down 19.3% and opens the incident.",
        },
        {
          title: "Rank the blast radius",
          body: "Fabric Warehouse surfaces the direct books and the surprising indirect case.",
        },
        {
          title: "Traverse the hidden path",
          body: "Ontology follows the issuer-group and collateral chain into Insurance_General_Account.",
        },
        {
          title: "Return the alarm",
          body: "The agent turns the path into an explainable action call.",
        },
      ],
    },
    steps: [
      {
        id: "detect-shock",
        title: "Shock detected",
        system: "Fabric Warehouse",
        surface: "warehouse",
        durationMs: 920,
        tokensUsed: 0,
        inputSummary: "Read the locked shocked scenario and homepage evidence views.",
        outputSummary:
          "Hero metric resolves to SEK 15.9M and three portfolios move into review.",
        resultPreview:
          "Nordic_Income_Alpha, Treasury_Liquidity, and Insurance_General_Account are the first visible books in review.",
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
        title: "Direct exposure isolated",
        system: "Fabric Warehouse",
        surface: "warehouse",
        durationMs: 980,
        tokensUsed: 0,
        inputSummary: "Separate obvious direct holdings from non-obvious cases.",
        outputSummary:
          "Nordic_Income_Alpha and Client_Mandate_SE_01 are direct bond paths. Insurance_General_Account still lacks a direct holding explanation.",
        resultPreview:
          "The direct NordBank FRN books are intuitive. The insurance case is still unexplained by table-only logic.",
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
        title: "Ontology traversal started",
        system: "Fabric Ontology",
        surface: "ontology",
        durationMs: 1120,
        tokensUsed: 0,
        inputSummary:
          "Start from NordBank AB and follow the issuer-group and issuance chain toward the collateral path.",
        outputSummary:
          "Ontology resolves NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 as the hidden structural route.",
        resultPreview:
          "The hidden path becomes intelligible only once the covered-funding vehicle is traversed.",
        graphFocus: "indirect",
        activeNodes: ["ISS_NORDBANK", "ISS_NCF", "INST_NCF_COVERED_2030"],
        activeEdges: [
          ["ISS_NORDBANK", "ISS_NCF"],
          ["ISS_NCF", "INST_NCF_COVERED_2030"],
        ],
      },
      {
        id: "explain-indirect-impact",
        title: "Data Agent grounding",
        system: "Fabric Data Agent",
        surface: "data_agent",
        durationMs: 1310,
        tokensUsed: 612,
        inputSummary:
          "Use ontology-grounded relationships and warehouse facts to explain why Insurance_General_Account is in review.",
        outputSummary:
          "Insurance_General_Account is impacted through Collateral C221 and the issuer-group path, not through a direct bond holding.",
        resultPreview:
          "The agent grounds the explanation on the collateral dependency and links it back to the shocked issuer family.",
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
        title: "Foundry owner brief",
        system: "Foundry + Action Queue",
        surface: "foundry",
        durationMs: 1180,
        tokensUsed: 428,
        inputSummary:
          "Turn the grounded explanation into a role-based briefing and owner-ready escalation.",
        outputSummary:
          "The incident resolves into CRO, Treasury, and PM lanes with the insurance case as the signature indirect escalation proof.",
        resultPreview:
          "Foundry returns a briefing that mirrors the control-room logic and raises the CRO call.",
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
  },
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
};

const engineConfig = window.scenarioEngineConfig || {
  product: {
    label: "Financial Scenario Propagation Engine",
    heroLine: "Run a market event. Trace the blast radius. Explain the hidden path. Trigger owner action.",
  },
  defaultScenarioId: "nordbank_credit_shock",
  scenarioOrder: ["nordbank_credit_shock"],
  scenarios: {},
  taxonomy: {
    overlays: [],
    lenses: [],
    stateVariants: [],
  },
};

const scenarioManifests = engineConfig.scenarios || {};

function deepCloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function getScenarioManifestById(scenarioId) {
  return scenarioManifests[scenarioId] || scenarioManifests[engineConfig.defaultScenarioId] || null;
}

function buildPromptSetFromManifest(scenarioId, fallbackPrompts) {
  const manifest = getScenarioManifestById(scenarioId);
  return deepCloneData(manifest?.prompts?.length ? manifest.prompts : fallbackPrompts);
}

function buildInvestigationStepsFromManifest(scenarioId, fallbackSteps) {
  const manifest = getScenarioManifestById(scenarioId);
  if (!manifest?.investigation_steps?.length) {
    return deepCloneData(fallbackSteps);
  }
  return manifest.investigation_steps.map((step) => ({
    ...deepCloneData(step),
    title: step.title || step.label,
  }));
}

function createStiborScenarioData(baseContent) {
  const content = deepCloneData(baseContent);
  content.meta.headline = "STIBOR 3M up 85 bps";
  content.meta.incidentWindow = "09:00 treasury and funding review";
  content.meta.scenarioLabel = "STIBOR Repricing Shock";
  content.meta.positioning = "Scenario propagation engine";
  content.states = {
    baseline: {
      label: "Baseline",
      color: "#546f82",
      heroMetric: "Benchmark-sensitive books remain inside treasury tolerance before the fixing surprise",
      heroMetricAmount: 0,
      impactedCount: 0,
      breachCount: 0,
      directImpact: 0,
      indirectImpact: 0,
      priceText: "Normal curve state",
      spreadText: "STIBOR 3M stable",
      mitigationText: "Reference state before benchmark repricing starts.",
      graphCaption: "The benchmark-linked path stays latent until the STIBOR move activates treasury sensitivity.",
      topPortfolios: [],
      actions: [],
    },
    shocked: {
      label: "Shocked",
      color: "#b67a22",
      heroMetric: "SEK 9.4M funding-sensitive exposure surfaced across 3 books in 18 minutes",
      heroMetricAmount: 9418000,
      impactedCount: 3,
      breachCount: 2,
      directImpact: 6124000,
      indirectImpact: 3294000,
      priceText: "Curve shock +85 bps",
      spreadText: "Treasury repricing live",
      mitigationText: "Treasury_Liquidity becomes the first operating book while the hedge leg weakens.",
      graphCaption: "The treasury path is the primary storyline: benchmark move, weaker hedge, and owner action.",
      topPortfolios: [
        {
          name: "Treasury_Liquidity",
          amount: 5416000,
          pct: 7.2,
          channel: "BenchmarkAndHedge",
          limit: "Treasury liquidity review trigger",
        },
        {
          name: "Client_Mandate_SE_01",
          amount: 2149000,
          pct: 5.8,
          channel: "DirectAndHedged",
          limit: "Mandate funding sensitivity watch",
        },
        {
          name: "Nordic_Income_Alpha",
          amount: 1887000,
          pct: 3.9,
          channel: "DirectHolding",
          limit: "Secondary benchmark repricing watch",
        },
      ],
      actions: [
        {
          owner: "Treasury",
          portfolio: "Treasury_Liquidity",
          due: "Before 09:30 funding review",
          urgency: "High",
          consequence: "Benchmark-linked liquidity optics remain outside preferred tolerance",
          action: "Treasury to validate hedge cover and liquidity buffer tolerance",
        },
        {
          owner: "CRO",
          portfolio: "Treasury_Liquidity",
          due: "Before 09:45 escalation",
          urgency: "Medium",
          consequence: "Residual treasury sensitivity remains visible to risk governance",
          action: "CRO to review residual benchmark-linked exposure after treasury recheck",
        },
      ],
    },
    mitigated: {
      label: "Mitigated",
      color: "#197a60",
      heroMetric: "SEK 7.8M funding-sensitive exposure remains after hedge and buffer support",
      heroMetricAmount: 7812000,
      impactedCount: 2,
      breachCount: 1,
      directImpact: 5342000,
      indirectImpact: 2470000,
      priceText: "Curve shock +85 bps",
      spreadText: "Treasury repricing contained",
      mitigationText: "Treasury remains visible but the hedge stack removes the formal second breach.",
      graphCaption: "The same benchmark path remains active, but the treasury lane is materially softer after mitigation.",
      topPortfolios: [
        {
          name: "Treasury_Liquidity",
          amount: 4284000,
          pct: 5.7,
          channel: "BenchmarkAndHedge",
          limit: "Review only after mitigation",
        },
        {
          name: "Client_Mandate_SE_01",
          amount: 1811000,
          pct: 4.8,
          channel: "DirectAndHedged",
          limit: "Mandate watch remains",
        },
      ],
      actions: [
        {
          owner: "Treasury",
          portfolio: "Treasury_Liquidity",
          due: "Before 09:45 treasury closeout",
          urgency: "Medium",
          consequence: "Residual treasury sensitivity remains above internal watch level",
          action: "Treasury to keep Treasury_Liquidity under active watch until the fixing normalizes",
        },
      ],
    },
  };
  content.safeControls = [
    {
      name: "Sovereign_Short_Duration",
      amount: 0,
      explanation: "The sovereign buffer remains insulated from the benchmark-linked treasury path.",
    },
    {
      name: "Insurance_General_Account",
      amount: 0,
      explanation: "The insurance book is not the signature path in this scenario; the engine keeps it visibly outside review.",
    },
  ];
  content.featuredPath = [
    {
      label: "STIBOR 3M",
      meaning: "The market event begins as a benchmark and funding repricing shock.",
    },
    {
      label: "Treasury_Liquidity",
      meaning: "Treasury books tied to benchmark-sensitive assets reprice first.",
    },
    {
      label: "IRS_Hedge_07",
      meaning: "The hedge leg softens the outcome, but stressed effectiveness leaves residual exposure.",
    },
    {
      label: "Treasury action lane",
      meaning: "The engine resolves the scenario into a treasury-owned operating response.",
    },
  ];
  content.timeline = [
    {
      time: "2026-03-23T08:55:00Z",
      title: "STIBOR fixing surprise",
      severity: "High",
      channel: "Benchmark",
    },
    {
      time: "2026-03-23T09:08:00Z",
      title: "Treasury repricing accelerates",
      severity: "Critical",
      channel: "Funding",
    },
  ];
  content.decompositionByState = {
    baseline: [],
    shocked: [
      {
        portfolio: "Treasury_Liquidity",
        gross: 75285000,
        benchmark: 2284000,
        hedge: 612000,
        collateral: 0,
        stressed: 5416000,
        note: "Benchmark repricing dominates; weaker hedge performance turns it into the primary book.",
      },
      {
        portfolio: "Client_Mandate_SE_01",
        gross: 30110000,
        benchmark: 961000,
        hedge: 303000,
        collateral: 0,
        stressed: 2149000,
        note: "The mandate remains smaller but visibly benchmark-sensitive.",
      },
    ],
    mitigated: [
      {
        portfolio: "Treasury_Liquidity",
        gross: 75285000,
        benchmark: 1961000,
        hedge: 924000,
        collateral: 0,
        stressed: 4284000,
        note: "Treasury remains the main operating book, but stronger hedge support removes the extra breach.",
      },
      {
        portfolio: "Client_Mandate_SE_01",
        gross: 30110000,
        benchmark: 781000,
        hedge: 418000,
        collateral: 0,
        stressed: 1811000,
        note: "The client mandate stays visible, but it no longer competes with treasury for first attention.",
      },
    ],
  };
  content.investigation = {
    launch: {
      title: "Run a benchmark repricing investigation, not a treasury dashboard tour",
      body:
        "This scenario reuses the engine pipeline: detect the curve shock, rank the treasury books, traverse the benchmark path, and return the owner action.",
      beats: [
        {
          title: "Detect the repricing",
          body: "STIBOR 3M jumps and opens a funding-sensitive incident.",
        },
        {
          title: "Rank the treasury books",
          body: "Warehouse surfaces Treasury_Liquidity as the first operating consequence.",
        },
        {
          title: "Traverse the benchmark path",
          body: "Ontology keeps the benchmark and hedge chain explicit so the treasury story stays causal.",
        },
        {
          title: "Return the owner call",
          body: "The Data Agent and Foundry condense the path into a treasury-first action lane.",
        },
      ],
    },
    steps: buildInvestigationStepsFromManifest("stibor_repricing_shock", baseContent.investigation.steps),
  };
  content.prompts = buildPromptSetFromManifest("stibor_repricing_shock", baseContent.prompts);
  content.graph.nodes[0].label = "STIBOR Shock";
  content.graph.nodes[0].metrics = {
    baseline: "Normal fixing",
    shocked: "SEK 9.4M surfaced",
    mitigated: "SEK 7.8M remains",
  };
  content.graph.nodes[3].spotlight = true;
  content.graph.nodes[3].metrics = {
    baseline: "Normal fixing",
    shocked: "+85 bps shock",
    mitigated: "+85 bps shock",
  };
  content.graph.nodes[4].spotlight = true;
  content.graph.nodes[4].metrics = {
    baseline: "78% effectiveness",
    shocked: "55% stressed effectiveness",
    mitigated: "67% stressed effectiveness",
  };
  content.graph.nodes[7].spotlight = true;
  content.graph.nodes[7].metrics = {
    baseline: "No stress",
    shocked: "SEK 5.4M stressed",
    mitigated: "SEK 4.3M stressed",
  };
  content.graph.nodes[10].spotlight = false;
  return content;
}

function createCollateralScenarioData(baseContent) {
  const content = deepCloneData(baseContent);
  content.meta.headline = "Collateral C221 down 14%";
  content.meta.incidentWindow = "09:10 collateral quality review";
  content.meta.scenarioLabel = "Collateral Impairment / Wrong-Way Risk";
  content.states.shocked.heroMetric =
    "SEK 6.8M collateral-led exposure surfaced across 2 books as wrong-way risk activated";
  content.states.shocked.heroMetricAmount = 6800000;
  content.states.shocked.directImpact = 2410000;
  content.states.shocked.indirectImpact = 4390000;
  content.states.shocked.impactedCount = 2;
  content.states.shocked.breachCount = 2;
  content.states.shocked.priceText = "-14% collateral value";
  content.states.shocked.spreadText = "Wrong-way risk active";
  content.states.shocked.mitigationText =
    "The indirect collateral chain dominates the story and pushes insurance into review.";
  content.states.shocked.topPortfolios = [
    {
      name: "Insurance_General_Account",
      amount: 4390000,
      pct: 8.7,
      channel: "IssuerGroupCollateral",
      limit: "Insurance collateral quality review",
    },
    {
      name: "Treasury_Liquidity",
      amount: 2410000,
      pct: 3.2,
      channel: "BenchmarkAndHedge",
      limit: "Collateral review trigger",
    },
  ];
  content.states.shocked.actions = [
    {
      owner: "Treasury",
      portfolio: "Insurance_General_Account",
      due: "Within 30 minutes",
      urgency: "High",
      consequence: "Wrong-way risk remains hidden if collateral quality is not rechecked",
      action: "Treasury to validate collateral quality and haircut assumptions immediately",
    },
  ];
  content.states.mitigated.heroMetric =
    "SEK 4.1M collateral-led exposure remains after haircut and support adjustments";
  content.states.mitigated.heroMetricAmount = 4100000;
  content.states.mitigated.directImpact = 1730000;
  content.states.mitigated.indirectImpact = 2370000;
  content.states.mitigated.impactedCount = 2;
  content.states.mitigated.breachCount = 1;
  content.states.mitigated.priceText = "-7% collateral value";
  content.states.mitigated.spreadText = "Wrong-way risk contained";
  content.states.mitigated.mitigationText =
    "The same path remains, but the collateral leg is materially softer after mitigation.";
  content.states.mitigated.topPortfolios = [
    {
      name: "Insurance_General_Account",
      amount: 2370000,
      pct: 4.7,
      channel: "IssuerGroupCollateral",
      limit: "Residual indirect risk remains",
    },
    {
      name: "Treasury_Liquidity",
      amount: 1730000,
      pct: 2.2,
      channel: "BenchmarkAndHedge",
      limit: "Review only",
    },
  ];
  content.states.mitigated.actions = [
    {
      owner: "Treasury",
      portfolio: "Insurance_General_Account",
      due: "Before 10:00 collateral closeout",
      urgency: "Medium",
      consequence: "Residual collateral weakness persists in the insurance lane",
      action: "Treasury to monitor residual collateral stress and keep CRO informed",
    },
  ];
  content.investigation.launch.title = "Run a collateral and wrong-way risk investigation";
  content.investigation.launch.body =
    "This preview scenario keeps the same engine pipeline but shifts the signature moment to collateral deterioration and wrong-way risk.";
  content.investigation.launch.beats = [
    {
      title: "Detect collateral deterioration",
      body: "Collateral C221 loses value and activates wrong-way risk.",
    },
    {
      title: "Rank affected books",
      body: "The insurance lane becomes the first indirect operating consequence.",
    },
    {
      title: "Traverse the collateral chain",
      body: "Ontology keeps the covered-bond and collateral route explicit.",
    },
    {
      title: "Return a collateral action lane",
      body: "Treasury and CRO receive a preview owner brief once the path is confirmed.",
    },
  ];
  content.investigation.steps = [];
  content.prompts = [
    {
      id: "preview",
      label: "Preview path",
      prompt: "Explain how collateral deterioration activates wrong-way risk in the insurance book.",
    },
  ];
  return content;
}

function createHedgeScenarioData(baseContent) {
  const content = deepCloneData(baseContent);
  content.meta.headline = "IRS_Hedge_07 effectiveness down from 78% to 42%";
  content.meta.incidentWindow = "09:05 hedge effectiveness review";
  content.meta.scenarioLabel = "Hedge Deterioration";
  content.states.shocked.heroMetric =
    "SEK 7.1M residual exposure surfaced as stressed hedge protection weakened";
  content.states.shocked.heroMetricAmount = 7100000;
  content.states.shocked.directImpact = 3820000;
  content.states.shocked.indirectImpact = 3280000;
  content.states.shocked.impactedCount = 2;
  content.states.shocked.breachCount = 2;
  content.states.shocked.priceText = "42% stressed effectiveness";
  content.states.shocked.spreadText = "Protection weakened";
  content.states.shocked.mitigationText =
    "The shock is not the event here. The failed protection is.";
  content.states.shocked.topPortfolios = [
    {
      name: "Treasury_Liquidity",
      amount: 4180000,
      pct: 5.5,
      channel: "BenchmarkAndHedge",
      limit: "Treasury hedge failure review",
    },
    {
      name: "Client_Mandate_SE_01",
      amount: 2920000,
      pct: 4.6,
      channel: "DirectAndHedged",
      limit: "PM hedge review",
    },
  ];
  content.states.shocked.actions = [
    {
      owner: "Treasury",
      portfolio: "Treasury_Liquidity",
      due: "Before 09:40 hedge review",
      urgency: "High",
      consequence: "Residual treasury exposure remains above tolerance if hedge failure persists",
      action: "Treasury to confirm why protection weakened and whether the hedge stack must be repaired",
    },
  ];
  content.states.mitigated.heroMetric =
    "SEK 5.2M residual exposure remains after hedge support improves";
  content.states.mitigated.heroMetricAmount = 5200000;
  content.states.mitigated.directImpact = 3010000;
  content.states.mitigated.indirectImpact = 2190000;
  content.states.mitigated.impactedCount = 2;
  content.states.mitigated.breachCount = 1;
  content.states.mitigated.priceText = "61% stressed effectiveness";
  content.states.mitigated.spreadText = "Protection partially restored";
  content.states.mitigated.mitigationText =
    "The same positions remain visible, but the hedge lane is no longer the dominant operational concern.";
  content.states.mitigated.topPortfolios = [
    {
      name: "Treasury_Liquidity",
      amount: 3120000,
      pct: 4.1,
      channel: "BenchmarkAndHedge",
      limit: "Review only after mitigation",
    },
    {
      name: "Client_Mandate_SE_01",
      amount: 2080000,
      pct: 3.3,
      channel: "DirectAndHedged",
      limit: "PM watch remains",
    },
  ];
  content.states.mitigated.actions = [
    {
      owner: "Treasury",
      portfolio: "Treasury_Liquidity",
      due: "Before 10:00 hedge closeout",
      urgency: "Medium",
      consequence: "Residual hedge weakness remains visible to treasury",
      action: "Treasury to keep the hedge lane on watch until effectiveness normalizes",
    },
  ];
  content.investigation.launch.title = "Run a hedge deterioration investigation";
  content.investigation.launch.body =
    "This preview scenario compares baseline protection, stressed hedge failure, and mitigated residual exposure on the same graph substrate.";
  content.investigation.launch.beats = [
    {
      title: "Detect weaker protection",
      body: "IRS_Hedge_07 effectiveness falls and residual exposure rises.",
    },
    {
      title: "Rank affected lanes",
      body: "Treasury_Liquidity and the client mandate become the operating focus.",
    },
    {
      title: "Keep the hedge path explicit",
      body: "The graph remains stable while the hedge leg becomes the highlighted explanation surface.",
    },
    {
      title: "Return a hedge-repair brief",
      body: "Treasury receives a preview owner lane for the weakened protection story.",
    },
  ];
  content.investigation.steps = [];
  content.prompts = [
    {
      id: "preview",
      label: "Preview path",
      prompt: "Explain how weaker hedge effectiveness changes the blast radius in Treasury_Liquidity.",
    },
  ];
  return content;
}

const scenarioRuntimeData = {
  nordbank_credit_shock: deepCloneData(demoData),
  stibor_repricing_shock: createStiborScenarioData(demoData),
  collateral_impairment_wrong_way_risk: createCollateralScenarioData(demoData),
  hedge_deterioration: createHedgeScenarioData(demoData),
};

scenarioRuntimeData.nordbank_credit_shock.prompts = buildPromptSetFromManifest(
  "nordbank_credit_shock",
  scenarioRuntimeData.nordbank_credit_shock.prompts,
);
scenarioRuntimeData.nordbank_credit_shock.investigation.steps = buildInvestigationStepsFromManifest(
  "nordbank_credit_shock",
  scenarioRuntimeData.nordbank_credit_shock.investigation.steps,
);
scenarioRuntimeData.nordbank_credit_shock.meta.scenarioLabel = "NordBank Credit Shock";
scenarioRuntimeData.nordbank_credit_shock.meta.positioning = "Financial Scenario Propagation Engine";

let selectedScenarioId = engineConfig.defaultScenarioId || "nordbank_credit_shock";
let currentView = "catalog";
demoData = scenarioRuntimeData[selectedScenarioId] || scenarioRuntimeData.nordbank_credit_shock;

const roleColors = {
  baseline: "#546f82",
  shocked: "#b53929",
  mitigated: "#197a60",
  warning: "#b67a22",
  direct: "#bf5f34",
  benchmark: "#9c7b33",
  hedge: "#4b7586",
  indirect: "#14716d",
  collateral: "#90605a",
  safe: "#2f6f92",
  muted: "#586673",
  warehouse: "#30587c",
  ontology: "#14716d",
  data_agent: "#3d8768",
  foundry: "#b76e2b",
  critical: "#8f231f",
};

const pageDefinitions = [
  { id: "home", label: "1. Incident" },
  { id: "graph", label: "2. Traverse" },
  { id: "decomposition", label: "3. Math" },
  { id: "action", label: "4. Actions" },
  { id: "agent", label: "5. Agent" },
];

const graphFocusDefinitions = [
  { id: "all", label: "Full blast radius" },
  { id: "indirect", label: "Hidden indirect path" },
  { id: "treasury", label: "Treasury chain" },
  { id: "direct", label: "Direct holdings" },
];

const ownerToneMap = {
  CRO: roleColors.shocked,
  Treasury: roleColors.foundry,
  PM: roleColors.warehouse,
};

const streamStatus = {
  connection: "connecting",
  lastType: "state",
  lastAt: null,
  lastMessage: "Waiting for trace",
  reconnectTimer: null,
};

let currentState = "baseline";
let currentPage = "home";
let currentPrompt = "cro";
let currentGraphFocus = "all";
let investigationStatus = "idle";
let investigationStepIndex = -1;
let investigationTimer = null;
let runtimeState = null;
let runtimeEventSource = null;
let requestedInvestigationFromHash = false;
let liveContentLoaded = false;
let liveContentRefreshedAt = null;
let selectedTraceStepId = null;
let traceSelectionLocked = false;
let traceCollapsed = false;
let controlsBound = false;
let localInvestigationStartedAt = null;
let localInvestigationCompletedAt = null;

function getSelectedScenarioManifest() {
  return getScenarioManifestById(selectedScenarioId);
}

function getScenarioCatalogItems() {
  return (engineConfig.scenarioOrder || Object.keys(scenarioRuntimeData))
    .map((scenarioId) => {
      const manifest = getScenarioManifestById(scenarioId);
      if (!manifest) return null;
      return {
        id: scenarioId,
        label: manifest.scenario_label,
        family: manifest.scenario_family,
        kind: manifest.scenario_kind,
        capabilityStatus: manifest.capability_status,
        summary: manifest.catalog_summary || manifest.business_meaning || "",
        supportedOverlays: manifest.supported_overlays || [],
        supportedLenses: manifest.supported_lenses || [],
        supportedStateVariants: manifest.supported_state_variants || ["baseline", "shocked", "mitigated"],
        businessMeaning: manifest.business_meaning || "",
        shockMagnitude: manifest.shock_magnitude || "",
      };
    })
    .filter(Boolean);
}

function isScenarioRunnable(scenarioId = selectedScenarioId) {
  const manifest = getScenarioManifestById(scenarioId);
  return Boolean(manifest?.investigation_steps?.length);
}

function setSelectedScenario(scenarioId, options = {}) {
  if (!scenarioRuntimeData[scenarioId]) return;
  selectedScenarioId = scenarioId;
  demoData = scenarioRuntimeData[scenarioId];
  currentPrompt = demoData.prompts?.[0]?.id || "cro";
  if (!options.preserveStateVariant) {
    currentState = "baseline";
  }
  if (!options.preservePage) {
    currentPage = "home";
  }
  if (!options.preserveView) {
    currentView = options.view || currentView;
  }
  if (!options.skipRuntimeReset) {
    resetInvestigation();
  }
  const input = document.getElementById("commandInput");
  if (input) {
    input.value = getSelectedScenarioManifest()?.default_command || "Run investigation";
  }
}

function clearInvestigationTimer() {
  if (investigationTimer) {
    window.clearTimeout(investigationTimer);
    investigationTimer = null;
  }
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function edgeKey(edgeOrFrom, to) {
  if (typeof edgeOrFrom === "string") return `${edgeOrFrom}->${to}`;
  return `${edgeOrFrom.from}->${edgeOrFrom.to}`;
}

function humanizeEventType(type) {
  return String(type || "state")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const normalized = String(value).includes("T")
    ? String(value)
    : String(value).replace(" ", "T");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatMoney(value, compact = true) {
  const numeric = Number(value || 0);
  if (compact) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "SEK",
      maximumFractionDigits: numeric >= 1000000 ? 1 : 0,
      notation: numeric >= 1000000 ? "compact" : "standard",
    }).format(numeric);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(numeric);
}

function formatSignedMoney(value) {
  const numeric = Number(value || 0);
  if (!numeric) return "SEK 0";
  return `${numeric > 0 ? "+" : "-"}${formatMoney(Math.abs(numeric), false)}`;
}

function formatPct(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}

function formatCount(value) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDuration(ms) {
  const numeric = Number(ms || 0);
  if (!numeric) return "Pending";
  if (numeric < 1000) return `${numeric} ms`;
  if (numeric < 10000) return `${(numeric / 1000).toFixed(1)} s`;
  if (numeric < 60000) return `${Math.round(numeric / 1000)} s`;
  return `${Math.round(numeric / 60000)} min`;
}

function formatShortClock(value) {
  const date = parseDateValue(value);
  if (!date) return "Pending";
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

function formatDateStamp(value) {
  const date = parseDateValue(value);
  if (!date) return "Pending";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

function formatElapsed(startValue, endValue = null) {
  const start = parseDateValue(startValue);
  if (!start) return "Not started";
  const end = parseDateValue(endValue) || new Date();
  return formatDuration(Math.max(0, end.getTime() - start.getTime()));
}

function hasLiveRuntime() {
  return Boolean(runtimeState?.runtime?.connected);
}

function getRuntimeInvestigation() {
  return runtimeState?.investigation || null;
}

function getCurrentInvestigationStatus() {
  return getRuntimeInvestigation()?.status || investigationStatus;
}

function getCurrentStateData() {
  return demoData.states[currentState] || demoData.states.shocked;
}

function getSupportedCommands() {
  return (
    runtimeState?.runtime?.supportedCommands || [
      ...(getSelectedScenarioManifest()?.supported_commands || []),
    ]
  );
}

function getSurfaceToneKey(surfaceOrSystem) {
  const normalized = String(surfaceOrSystem || "").toLowerCase();
  if (normalized.includes("warehouse")) return "warehouse";
  if (normalized.includes("ontology")) return "ontology";
  if (normalized.includes("data_agent") || normalized.includes("data agent")) {
    return "data_agent";
  }
  if (normalized.includes("foundry")) return "foundry";
  if (normalized.includes("critical") || normalized.includes("error")) return "critical";
  if (normalized.includes("mitigated")) return "mitigated";
  return "warehouse";
}

function getSurfaceTone(surfaceOrSystem) {
  return roleColors[getSurfaceToneKey(surfaceOrSystem)] || roleColors.warehouse;
}

function getNodeTone(role) {
  if (role === "shocked") return roleColors.shocked;
  if (role === "direct") return roleColors.direct;
  if (role === "benchmark") return roleColors.benchmark;
  if (role === "hedge") return roleColors.hedge;
  if (role === "collateral") return roleColors.collateral;
  return roleColors.indirect;
}

function getPortfolioTone(channel) {
  if (channel === "IssuerGroupCollateral") return roleColors.indirect;
  if (channel === "BenchmarkAndHedge") return roleColors.benchmark;
  if (channel === "DirectAndHedged") return roleColors.hedge;
  return roleColors.direct;
}

function getChipClassForStatus(status) {
  if (["completed", "done", "ready", "live", "resolved", "mitigated"].includes(status)) {
    return "chip-mitigated";
  }
  if (["running", "preparing", "under_investigation", "active", "watch"].includes(status)) {
    return "chip-warning";
  }
  if (["error", "critical", "escalated"].includes(status)) {
    return "chip-shocked";
  }
  if (["baseline", "pending", "idle"].includes(status)) {
    return "chip-baseline";
  }
  return "chip-outline";
}

function getTraceStatusLabel(status) {
  if (status === "completed") return "Done";
  if (status === "running") return "Running";
  if (status === "error") return "Error";
  return "Pending";
}

function getModeChipLabel() {
  const mode = runtimeState?.runtime?.mode || "snapshot";
  if (mode === "full-live") return "Full live";
  if (mode === "hybrid") return "Hybrid live";
  return "Snapshot";
}

function getConnectionLabel() {
  if (streamStatus.connection === "connected") return "Live link";
  if (streamStatus.connection === "reconnecting") return "Reconnecting";
  if (hasLiveRuntime()) return "Connected";
  return "Snapshot fallback";
}

function getLiveIndicatorClass() {
  if (streamStatus.connection === "connected") return "is-live";
  if (streamStatus.connection === "reconnecting") return "is-reconnecting";
  return "is-offline";
}

function getSelectedInsuranceImpact() {
  return (
    getCurrentStateData().topPortfolios?.find(
      (item) => item.name === "Insurance_General_Account",
    ) || null
  );
}

function getCurrentCommandText() {
  return (
    runtimeState?.investigation?.commandText ||
    document.getElementById("commandInput")?.value?.trim() ||
    getSelectedScenarioManifest()?.default_command ||
    "Run investigation"
  );
}

function getPromptById(promptId) {
  return demoData.prompts.find((item) => item.id === promptId) || demoData.prompts[0];
}

function getPromptResponse(promptId, stateId) {
  const manifest = getSelectedScenarioManifest();
  if (manifest?.scenario_id === "stibor_repricing_shock") {
    return {
      title: promptId === "cro" ? "Control Summary" : "Treasury Briefing",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Benchmark-sensitive books remain quiet before the STIBOR move."
              : stateId === "mitigated"
                ? "Treasury_Liquidity remains visible, but the hedge stack has softened the funding-sensitive exposure."
                : "Treasury_Liquidity becomes the primary operating consequence after the STIBOR repricing shock.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "The benchmark and hedge path is latent until the fixing shock begins."
              : "The propagation path runs through STIBOR 3M into Treasury_Liquidity, with IRS_Hedge_07 keeping the residual exposure visible but explainable.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No treasury action is required before the repricing starts."
              : "Treasury owns the first call: validate hedge support, confirm liquidity tolerance, and brief the CRO on residual benchmark-linked sensitivity.",
        },
      ],
    };
  }

  if (manifest?.scenario_id === "collateral_impairment_wrong_way_risk") {
    return {
      title: "Collateral Quality Briefing",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Collateral quality remains stable before impairment starts."
              : "Collateral deterioration activates a wrong-way risk path into Insurance_General_Account.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "The collateral chain is latent until impairment activates it."
              : "The engine follows Nord Covered Funding AB, NCF Covered Bond 2030, and Collateral C221 to show why the insurance book becomes indirectly exposed.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No collateral action is required in baseline."
              : "Treasury should recheck haircut assumptions and keep the CRO aware of the residual wrong-way risk.",
        },
      ],
    };
  }

  if (manifest?.scenario_id === "hedge_deterioration") {
    return {
      title: "Hedge Deterioration Briefing",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Protection remains stable before the stress test."
              : "Residual exposure rises because hedge effectiveness deteriorates under stress.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "The hedge lane remains latent until stressed effectiveness declines."
              : "The engine keeps the HEDGE_IRS_07 route explicit so the audience can see when protection stops being enough.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No hedge repair is required before the incident starts."
              : "Treasury should confirm why protection weakened and whether the hedge stack must be repaired before the next review window.",
        },
      ],
    };
  }

  if (promptId === "insurance") {
    return {
      title: "Indirect Portfolio Explanation",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Insurance_General_Account is still outside review before the credit event starts."
              : "Insurance_General_Account moves into review without directly owning the shocked NordBank bond.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "No propagation is active yet. The issuer-group and collateral route remains latent until the shock lands."
              : stateId === "mitigated"
                ? "Ontology still resolves the same issuer-group and collateral chain, but the collateral leg is weaker after mitigation and the impact drops to SEK 1.6M."
                : "Ontology reveals a second-order issuer-group collateral chain: NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No insurance-specific action is required in baseline."
              : "Keep the insurance book visible to the CRO and Treasury because it proves why ontology is required beyond direct ranking.",
        },
      ],
    };
  }

  if (promptId === "treasury") {
    return {
      title: "Treasury Briefing",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Treasury_Liquidity remains in its normal state before the incident."
              : stateId === "mitigated"
                ? "Mitigation reduces Treasury_Liquidity stressed exposure to SEK 3.7M and removes the formal breach."
                : "Treasury_Liquidity moves into review with SEK 4.4M stressed exposure.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "No benchmark shock or hedge deterioration is active in baseline."
              : stateId === "mitigated"
                ? "The treasury path still runs through STIBOR repricing and weaker hedge performance, but improved effectiveness and collateral support soften the outcome."
                : "The path is a combination of STIBOR-linked repricing, weaker hedge performance, and pressure on collateral quality.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No treasury action is required."
              : stateId === "mitigated"
                ? "Treasury no longer leads the action queue, but should keep the buffer under observation while the incident remains active."
                : "Review collateral and liquidity buffer quality before 09:45 while haircut pressure remains elevated.",
        },
      ],
    };
  }

  if (promptId === "pm") {
    return {
      title: "PM Briefing",
      sections: [
        {
          title: "What changed",
          body:
            stateId === "baseline"
              ? "Client_Mandate_SE_01 remains in its normal state before the event."
              : stateId === "mitigated"
                ? "Mitigation reduces Client_Mandate_SE_01 stressed exposure to SEK 2.5M, but the book remains above its stress threshold."
                : "Client_Mandate_SE_01 moves into review with SEK 2.8M stressed exposure after the NordBank shock.",
        },
        {
          title: "Why it propagated",
          body:
            stateId === "baseline"
              ? "No direct loss or hedge-driven stress is active in baseline."
              : stateId === "mitigated"
                ? "The path remains dominated by the direct NordBank FRN position, with partial support from improved hedge performance."
                : "This is primarily a direct credit loss path through the NordBank holding, softened only partially by hedge protection.",
        },
        {
          title: "Owner action now",
          body:
            stateId === "baseline"
              ? "No PM intervention is required before the incident starts."
              : "Keep the mandate under PM review and confirm the hedge and rebalance plan before the 10:00 review.",
        },
      ],
    };
  }

  return {
    title: "CRO Briefing",
    sections: [
      {
        title: "What changed",
        body:
          stateId === "baseline"
            ? "No stressed exposure is in review yet. This is the baseline state before the NordBank repricing incident."
            : stateId === "mitigated"
              ? "After mitigation, stressed exposure is down to SEK 14.5M. Treasury leaves the breach queue, but Nordic_Income_Alpha still breaches issuer concentration."
              : "NordBank AB 2029 Senior FRN repriced down 19.3%, surfacing SEK 15.9M of stressed exposure across three portfolios in 25 minutes.",
      },
      {
        title: "Why it propagated",
        body:
          stateId === "baseline"
            ? "No propagation is active in the baseline view. The ontology path remains latent until the issuer stress starts."
            : stateId === "mitigated"
              ? "The direct NordBank FRN holding remains the dominant path. The ontology route into Insurance_General_Account still exists, but with materially lower collateral stress."
              : "Warehouse ranked the losses, but ontology shows the hidden path: NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account.",
      },
      {
        title: "Owner action now",
        body:
          stateId === "baseline"
            ? "No immediate CRO action is required before the incident starts."
            : stateId === "mitigated"
              ? "Escalate Nordic_Income_Alpha before the 09:30 committee and keep the client mandate under PM review."
              : "Escalate Nordic_Income_Alpha before the 09:30 committee, keep Treasury_Liquidity under immediate review, and leave the client mandate with PM for hedge and rebalance decisions.",
      },
    ],
  };
}

function getCurrentResponse() {
  const liveResponse = runtimeState?.investigation?.response || null;
  if (liveResponse) {
    const wantsInsurance = currentPrompt === "insurance";
    const isInsuranceResponse = /indirect/i.test(liveResponse.title || "");
    const isBriefResponse = /brief/i.test(liveResponse.title || "");
    if ((wantsInsurance && isInsuranceResponse) || (!wantsInsurance && isBriefResponse)) {
      return liveResponse;
    }
  }
  return getPromptResponse(currentPrompt, currentState);
}

function getResolvedGraphFocus() {
  const selected = getSelectedTraceStep();
  return selected?.graphFocus || currentGraphFocus || "all";
}

function getGraphModeLabel() {
  const focus = graphFocusDefinitions.find((item) => item.id === getResolvedGraphFocus());
  return focus ? focus.label : "Graph";
}

function buildFallbackTraceStep(step, index) {
  let status = "pending";
  if (
    investigationStepIndex > index ||
    (getCurrentInvestigationStatus() === "completed" && investigationStepIndex === index)
  ) {
    status = "completed";
  } else if (
    investigationStepIndex === index &&
    getCurrentInvestigationStatus() !== "idle"
  ) {
    status = "running";
  }

  return {
    ...step,
    sequence: index + 1,
    status,
    citations: [],
    artifactRefs: [],
    tone: getSurfaceTone(step.surface || step.system),
  };
}

function decorateRuntimeTraceStep(step, index) {
  return {
    ...step,
    sequence: step.sequence || index + 1,
    citations: Array.isArray(step.citations) ? step.citations : [],
    artifactRefs: Array.isArray(step.artifactRefs) ? step.artifactRefs : [],
    activeNodes: Array.isArray(step.activeNodes) ? step.activeNodes : [],
    activeEdges: Array.isArray(step.activeEdges) ? step.activeEdges : [],
    tone: getSurfaceTone(step.surface || step.system),
  };
}

function getInvestigationTraceSteps() {
  if (runtimeState?.investigation?.steps?.length) {
    return runtimeState.investigation.steps.map(decorateRuntimeTraceStep);
  }
  return demoData.investigation.steps.map(buildFallbackTraceStep);
}

function getActiveInvestigationStep() {
  if (
    runtimeState?.investigation &&
    Number.isInteger(runtimeState.investigation.currentStepIndex) &&
    runtimeState.investigation.currentStepIndex >= 0
  ) {
    return decorateRuntimeTraceStep(
      runtimeState.investigation.steps[runtimeState.investigation.currentStepIndex],
      runtimeState.investigation.currentStepIndex,
    );
  }
  if (investigationStepIndex < 0) return null;
  return getInvestigationTraceSteps()[investigationStepIndex] || null;
}

function getSelectedTraceStep() {
  const steps = getInvestigationTraceSteps();
  if (selectedTraceStepId) {
    const selected = steps.find((step) => step.id === selectedTraceStepId);
    if (selected) return selected;
  }
  return getActiveInvestigationStep() || steps[0] || null;
}

function getTraceTotals() {
  return getInvestigationTraceSteps().reduce(
    (accumulator, step) => {
      if (step.status === "completed") {
        accumulator.durationMs += Number(step.durationMs || 0);
        accumulator.tokens += Number(step.tokensUsed || 0);
      }
      accumulator.citations += step.citations.length;
      accumulator.nodes += step.activeNodes.length;
      return accumulator;
    },
    { durationMs: 0, tokens: 0, citations: 0, nodes: 0 },
  );
}

function getInvestigationElapsedText() {
  const startedAt = runtimeState?.investigation?.startedAt || localInvestigationStartedAt;
  const completedAt = runtimeState?.investigation?.completedAt || localInvestigationCompletedAt;
  if (runtimeState?.investigation?.totalDurationMs) {
    return formatDuration(runtimeState.investigation.totalDurationMs);
  }
  return formatElapsed(startedAt, completedAt);
}

function getScenarioPrimaryOwner() {
  const manifest = getSelectedScenarioManifest();
  if (manifest?.scenario_family === "benchmark_repricing") return "Treasury";
  if (manifest?.scenario_family === "hedge_deterioration") return "Treasury";
  return "CRO";
}

function getAlarmPayload() {
  const runtimeAlarm = runtimeState?.investigation?.alarm;
  if (runtimeAlarm) return runtimeAlarm;
  const owner = getScenarioPrimaryOwner();
  if (getCurrentInvestigationStatus() === "completed") {
    return {
      status: "live",
      owner,
      headline: "Owner call triggered",
      body: "The owner queue is live and the indirect insurance proof is now part of the escalation story.",
    };
  }
  if (
    getCurrentInvestigationStatus() === "running" ||
    getCurrentInvestigationStatus() === "preparing"
  ) {
    return {
      status: "under_investigation",
      owner,
      headline: "Under investigation",
      body: "Warehouse and ontology are still resolving the blast radius before the owner call is sealed.",
    };
  }
  return {
    status: "pending",
    owner,
    headline: "Pending",
    body: "The incident is visible, but no owner call is active before the investigation starts.",
  };
}

function buildOwnerLanes() {
  const currentActions = getCurrentStateData().actions || [];
  const shockedActions = demoData.states.shocked.actions || [];
  const progressIndex = Math.max(
    investigationStepIndex,
    runtimeState?.investigation?.currentStepIndex ?? -1,
  );
  const owners = Array.from(
    new Set(
      [...currentActions, ...shockedActions]
        .map((item) => item.owner)
        .filter(Boolean),
    ),
  );

  return owners
    .map((owner) => {
      const activeAction = currentActions.find((item) => item.owner === owner) || null;
      const fallbackAction = shockedActions.find((item) => item.owner === owner) || activeAction;
      if (!activeAction && !fallbackAction) return null;

      let status = "pending";
      if (currentState === "baseline") {
        status = "pending";
      } else if (!activeAction && currentState === "mitigated") {
        status = "resolved";
      } else if (getCurrentInvestigationStatus() === "completed") {
        status = activeAction?.urgency === "High" ? "escalated" : "active";
      } else if (
        getCurrentInvestigationStatus() === "running" ||
        getCurrentInvestigationStatus() === "preparing"
      ) {
        if (progressIndex >= 4) {
          status = owner === "CRO" ? "escalated" : "active";
        } else if (progressIndex >= 3) {
          status = owner === "CRO" ? "active" : "pending";
        } else {
          status = "pending";
        }
      } else if (currentState === "mitigated") {
        status = owner === "CRO" ? "active" : "watch";
      } else {
        status = activeAction?.urgency === "High" ? "active" : "watch";
      }

      const action = activeAction || fallbackAction;
      return {
        ...action,
        owner,
        status,
        tone: ownerToneMap[owner] || roleColors.warehouse,
        whyItMatters:
          owner === "CRO"
            ? "Issuer concentration remains the main formal control-room concern."
            : owner === "Treasury"
              ? "Collateral quality and liquidity optics keep this lane operationally sensitive."
              : "Client mandate optics and hedge discipline keep the PM lane live.",
      };
    })
    .filter(Boolean);
}

function buildTimelineEntries() {
  const baseEntries = demoData.timeline.map((item, index) => ({
    id: `market-${index + 1}`,
    stepId: null,
    time: item.time,
    title: item.title,
    category: item.channel,
    severity: item.severity,
    summary:
      item.channel === "Pricing"
        ? "The credit incident begins before the review call."
        : "The market event opens the broader blast-radius investigation.",
    tone: item.severity === "Critical" ? roleColors.shocked : roleColors.warning,
    active: false,
  }));

  const startedAt = localInvestigationStartedAt || `${demoData.meta.valuationDate}T09:18:00Z`;
  let cursor = parseDateValue(startedAt)?.getTime() || Date.now();

  const stepEntries = getInvestigationTraceSteps().map((step) => {
    const fallbackTime = new Date(cursor).toISOString();
    cursor += Number(step.durationMs || 900);
    return {
      id: step.id,
      stepId: step.id,
      time: step.startedAt || step.completedAt || fallbackTime,
      title: step.title || step.label,
      category: step.system,
      severity:
        step.status === "error"
          ? "Error"
          : step.status === "completed"
            ? "Confirmed"
            : "Live",
      summary: step.outputSummary || step.resultPreview,
      tone: step.tone,
      active:
        step.id === selectedTraceStepId || step.id === getActiveInvestigationStep()?.id,
    };
  });

  return [...baseEntries, ...stepEntries].sort((left, right) => {
    const leftTime = parseDateValue(left.time)?.getTime() || 0;
    const rightTime = parseDateValue(right.time)?.getTime() || 0;
    return leftTime - rightTime;
  });
}

function applyHashState() {
  const rawHash = window.location.hash.replace(/^#/, "");
  if (!rawHash) return;
  const [pageId, stateId, mode, scenarioId] = rawHash.split("::");
  if (pageId === "catalog") {
    currentView = "catalog";
    if (stateId && scenarioRuntimeData[stateId]) {
      setSelectedScenario(stateId, {
        preserveView: true,
        preservePage: true,
        preserveStateVariant: true,
      });
    }
    return;
  }
  if (pageDefinitions.some((item) => item.id === pageId)) {
    currentView = "control_room";
    currentPage = pageId;
  }
  if (demoData.states[stateId]) {
    currentState = stateId;
  }
  if (mode === "investigation") {
    requestedInvestigationFromHash = true;
  }
  if (scenarioId && scenarioRuntimeData[scenarioId]) {
    setSelectedScenario(scenarioId, {
      preserveView: true,
      preservePage: true,
      preserveStateVariant: true,
      skipRuntimeReset: true,
    });
  }
}

function updateHashState() {
  if (currentView === "catalog") {
    window.history.replaceState(null, "", `#catalog::${selectedScenarioId}`);
    return;
  }
  const mode = getCurrentInvestigationStatus() !== "idle" ? "::investigation" : "";
  window.history.replaceState(
    null,
    "",
    `#${currentPage}::${currentState}${mode}::${selectedScenarioId}`,
  );
}

function applyDemoContentPayload(payload) {
  if (!payload?.content) return;
  const targetScenarioId = payload.scenarioId || selectedScenarioId;
  const targetContent = scenarioRuntimeData[targetScenarioId];
  if (!targetContent) return;
  const content = payload.content;
  if (content.states?.baseline) {
    targetContent.states.baseline = {
      ...targetContent.states.baseline,
      ...content.states.baseline,
    };
  }
  if (content.states?.shocked) {
    targetContent.states.shocked = {
      ...targetContent.states.shocked,
      ...content.states.shocked,
    };
  }
  if (content.states?.mitigated) {
    targetContent.states.mitigated = {
      ...targetContent.states.mitigated,
      ...content.states.mitigated,
    };
  }
  if (Array.isArray(content.safeControls)) {
    targetContent.safeControls = content.safeControls;
  }
  if (Array.isArray(content.timeline)) {
    targetContent.timeline = content.timeline;
  }
  if (Array.isArray(content.featuredPath)) {
    targetContent.featuredPath = content.featuredPath;
  }
  if (content.decompositionByState) {
    targetContent.decompositionByState = content.decompositionByState;
  }
  if (targetScenarioId === selectedScenarioId) {
    demoData = targetContent;
  }
}

async function bootstrapDemoContent(force = false) {
  try {
    if (
      !force &&
      liveContentLoaded &&
      runtimeState?.runtime?.liveContentRefreshedAt === liveContentRefreshedAt
    ) {
      return;
    }
    const response = await fetch(
      `/api/demo/content?scenario_id=${encodeURIComponent(selectedScenarioId)}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Demo content fetch failed: ${response.status}`);
    }
    const payload = await response.json();
    if (payload.ready && payload.content) {
      applyDemoContentPayload(payload);
      liveContentLoaded = true;
      liveContentRefreshedAt = payload.refreshedAt || null;
    }
  } catch (error) {
    console.warn("Falling back to embedded demo content", error);
  }
}

function applyRuntimeState(payload) {
  runtimeState = payload;
  if (payload?.engine?.selectedScenarioId && scenarioRuntimeData[payload.engine.selectedScenarioId]) {
    setSelectedScenario(payload.engine.selectedScenarioId, {
      preserveView: true,
      preservePage: true,
      preserveStateVariant: true,
      skipRuntimeReset: true,
    });
  }
  const investigation = payload?.investigation;
  if (!investigation) return;

  investigationStatus = investigation.status || "idle";
  investigationStepIndex = Number.isInteger(investigation.currentStepIndex)
    ? investigation.currentStepIndex
    : -1;
  localInvestigationStartedAt = investigation.startedAt || localInvestigationStartedAt;
  localInvestigationCompletedAt = investigation.completedAt || localInvestigationCompletedAt;

  if (investigation.currentGraphFocus) {
    currentGraphFocus = investigation.currentGraphFocus;
  }

  if (investigation.status && investigation.status !== "idle") {
    currentState = investigation.state || "shocked";
  }

  if (!traceSelectionLocked) {
    selectedTraceStepId =
      investigation.selectedStepId || investigation.currentStepId || selectedTraceStepId;
  }

  if (!traceSelectionLocked) {
    if (investigation.currentStepId === "explain-indirect-impact") {
      currentPrompt =
        demoData.prompts.find((item) => ["insurance", "path", "treasury"].includes(item.id))?.id ||
        demoData.prompts?.[0]?.id ||
        currentPrompt;
    }
    if (investigation.currentStepId === "raise-owner-alarm") {
      currentPrompt =
        demoData.prompts.find((item) => ["cro", "treasury", "preview"].includes(item.id))?.id ||
        demoData.prompts?.[0]?.id ||
        currentPrompt;
    }
  }

  const input = document.getElementById("commandInput");
  if (input && investigation.commandText) {
    input.value = investigation.commandText;
  }
}

async function syncRuntimeState() {
  const response = await fetch("/api/investigation/state", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Runtime state fetch failed: ${response.status}`);
  }
  applyRuntimeState(await response.json());
  streamStatus.connection = "connected";

  if (
    runtimeState?.runtime?.liveContentStatus === "ready" &&
    runtimeState?.runtime?.liveContentRefreshedAt !== liveContentRefreshedAt
  ) {
    await bootstrapDemoContent(true);
  }
}

async function bootstrapRuntime() {
  try {
    await syncRuntimeState();
    connectRuntimeStream();
    void bootstrapDemoContent().then(() => {
      renderAll();
      updateHashState();
    });
  } catch (error) {
    streamStatus.connection = "offline";
    console.warn("Falling back to client-only investigation mode", error);
  }
}

function handleNamedRuntimeEvent(type, payload) {
  streamStatus.lastType = type;
  streamStatus.lastAt = payload?.emittedAt || new Date().toISOString();
  streamStatus.lastMessage =
    payload?.message ||
    payload?.summary ||
    payload?.headline ||
    payload?.stepLabel ||
    humanizeEventType(type);

  if (!traceSelectionLocked && payload?.stepId) {
    selectedTraceStepId = payload.stepId;
  }
  if (!traceSelectionLocked && payload?.graphFocus) {
    currentGraphFocus = payload.graphFocus;
  }
  if (type === "brief_ready") currentPrompt = "cro";
  if (type === "evidence_resolved" && payload?.stepId === "explain-indirect-impact") {
    currentPrompt = "insurance";
  }

  renderAll();
}

function connectRuntimeStream() {
  if (runtimeEventSource || !window.EventSource) return;
  runtimeEventSource = new EventSource("/api/investigation/stream");
  streamStatus.connection = "connecting";

  const handleStateMessage = async (event) => {
    try {
      const payload = JSON.parse(event.data);
      applyRuntimeState(payload);
      streamStatus.connection = "connected";
      streamStatus.lastType = "state";
      streamStatus.lastAt = new Date().toISOString();
      streamStatus.lastMessage = "State snapshot received";

      if (
        payload?.runtime?.liveContentStatus === "ready" &&
        payload?.runtime?.liveContentRefreshedAt !== liveContentRefreshedAt
      ) {
        await bootstrapDemoContent(true);
      }

      renderAll();
      updateHashState();
    } catch (error) {
      console.error("Failed to parse state event", error);
    }
  };

  runtimeEventSource.onopen = () => {
    streamStatus.connection = "connected";
    void syncRuntimeState().then(() => {
      renderAll();
      updateHashState();
    });
  };

  runtimeEventSource.onmessage = handleStateMessage;
  runtimeEventSource.addEventListener("state", handleStateMessage);

  [
    "scenario_selected",
    "trace_step_started",
    "trace_step_progress",
    "trace_step_completed",
    "trace_focus_changed",
    "graph_nodes_activated",
    "graph_edges_activated",
    "evidence_resolved",
    "owner_alarm_updated",
    "brief_ready",
    "investigation_started",
    "investigation_completed",
    "investigation_error",
    "investigation_reset",
  ].forEach((type) => {
    runtimeEventSource.addEventListener(type, (event) => {
      try {
        handleNamedRuntimeEvent(type, JSON.parse(event.data));
      } catch (error) {
        console.error(`Failed to parse ${type} event`, error);
      }
    });
  });

  runtimeEventSource.onerror = () => {
    streamStatus.connection = hasLiveRuntime() ? "reconnecting" : "offline";
    renderAll();
    if (streamStatus.reconnectTimer) {
      window.clearTimeout(streamStatus.reconnectTimer);
    }
    streamStatus.reconnectTimer = window.setTimeout(() => {
      void syncRuntimeState()
        .then(() => {
          renderAll();
        })
        .catch(() => {});
    }, 1200);
  };
}

function bindControls() {
  if (controlsBound) return;
  controlsBound = true;

  document.getElementById("runInvestigationButton").addEventListener("click", () => {
    if (currentView === "catalog") {
      currentView = "control_room";
      renderAll();
      updateHashState();
      return;
    }
    void runInvestigation();
  });

  document.getElementById("openCatalogButton").addEventListener("click", () => {
    currentView = "catalog";
    renderAll();
    updateHashState();
  });

  document.getElementById("replayInvestigationButton").addEventListener("click", () => {
    void runInvestigation("Replay investigation");
  });

  document.getElementById("resetInvestigationButton").addEventListener("click", () => {
    currentState = "baseline";
    resetInvestigation();
    renderAll();
    updateHashState();
  });

  document.getElementById("commandInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void runInvestigation();
    }
  });

  document.getElementById("traceToggleButton").addEventListener("click", () => {
    traceCollapsed = !traceCollapsed;
    renderTraceRail();
  });

  document.getElementById("traceFollowButton").addEventListener("click", () => {
    traceSelectionLocked = false;
    selectedTraceStepId = getActiveInvestigationStep()?.id || selectedTraceStepId;
    renderAll();
  });
}

function resetInvestigation() {
  clearInvestigationTimer();
  if (hasLiveRuntime()) {
    fetch("/api/investigation/reset", { method: "POST" }).catch(() => {});
  }
  investigationStatus = "idle";
  investigationStepIndex = -1;
  currentPrompt = demoData.prompts?.[0]?.id || "cro";
  currentGraphFocus = "all";
  selectedTraceStepId = null;
  traceSelectionLocked = false;
  localInvestigationStartedAt = null;
  localInvestigationCompletedAt = null;
  streamStatus.lastType = "investigation_reset";
  streamStatus.lastAt = new Date().toISOString();
  streamStatus.lastMessage = "Reset to baseline";
}

async function runInvestigation(commandText = null) {
  if (!isScenarioRunnable()) {
    currentView = "control_room";
    currentState = "shocked";
    currentPage = "home";
    renderAll();
    updateHashState();
    return;
  }
  clearInvestigationTimer();
  currentView = "control_room";
  currentState = "shocked";
  currentPage = "home";
  currentPrompt = demoData.prompts?.[1]?.id || demoData.prompts?.[0]?.id || "insurance";
  currentGraphFocus = "all";
  selectedTraceStepId = null;
  traceSelectionLocked = false;
  localInvestigationStartedAt = new Date().toISOString();
  localInvestigationCompletedAt = null;

  const input = document.getElementById("commandInput");
  const effectiveCommand =
    commandText ||
    input?.value?.trim() ||
    getSelectedScenarioManifest()?.default_command ||
    "Run investigation";

  if (input) {
    input.value = effectiveCommand;
  }

  updateHashState();

  if (hasLiveRuntime()) {
    investigationStatus = "preparing";
    renderAll();
    try {
      await fetch("/api/investigation/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: "shocked",
          command: effectiveCommand,
          scenarioId: selectedScenarioId,
        }),
      });
    } catch (error) {
      console.error("Failed to start live investigation", error);
    }
    return;
  }

  investigationStatus = "running";
  const steps = getInvestigationTraceSteps();

  const advance = (index) => {
    investigationStepIndex = index;
    selectedTraceStepId = steps[index].id;
    currentGraphFocus = steps[index].graphFocus;
    if (steps[index].surface === "data_agent") {
      currentPrompt =
        demoData.prompts.find((item) => ["insurance", "path", "treasury"].includes(item.id))?.id ||
        demoData.prompts?.[0]?.id ||
        currentPrompt;
    }
    if (steps[index].surface === "foundry") {
      currentPrompt =
        demoData.prompts.find((item) => ["cro", "treasury", "preview"].includes(item.id))?.id ||
        demoData.prompts?.[0]?.id ||
        currentPrompt;
    }
    renderAll();

    if (index < steps.length - 1) {
      investigationTimer = window.setTimeout(
        () => advance(index + 1),
        Math.max(900, steps[index].durationMs || 900),
      );
      return;
    }

    investigationTimer = window.setTimeout(() => {
      investigationStatus = "completed";
      localInvestigationCompletedAt = new Date().toISOString();
      currentPrompt = "cro";
      renderAll();
    }, 900);
  };

  advance(0);
}

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, String(value));
  });
  return element;
}

function appendSvgPill(parent, x, y, text, options = {}) {
  const {
    fontSize = 11,
    fill = "#162330",
    background = "rgba(255, 252, 248, 0.92)",
    stroke = "rgba(22, 34, 45, 0.12)",
    paddingX = 10,
    paddingY = 6,
    fontWeight = fontSize >= 12 ? 700 : 600,
  } = options;

  const group = createSvgElement("g");
  const label = createSvgElement("text", {
    x,
    y,
    "text-anchor": "middle",
    "font-size": fontSize,
    "font-family": "Aptos, IBM Plex Sans, Segoe UI, sans-serif",
    "font-weight": fontWeight,
    fill,
    "dominant-baseline": "middle",
  });
  label.textContent = text;
  group.appendChild(label);
  parent.appendChild(group);

  const box = label.getBBox();
  const rect = createSvgElement("rect", {
    x: box.x - paddingX,
    y: box.y - paddingY + 1,
    width: box.width + paddingX * 2,
    height: box.height + paddingY * 2,
    rx: 999,
    fill: background,
    stroke,
  });
  group.insertBefore(rect, label);
  return group;
}

function buildEdgePath(fromNode, toNode) {
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  const curve = Math.min(180, Math.max(40, Math.abs(dx) * 0.24));
  const c1x = fromNode.x + curve;
  const c1y = fromNode.y + dy * 0.18;
  const c2x = toNode.x - curve;
  const c2y = toNode.y - dy * 0.18;
  return `M ${fromNode.x} ${fromNode.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${toNode.x} ${toNode.y}`;
}

function getGraphTransform(focus) {
  if (focus === "direct") return { x: -72, y: -16, scale: 1.12 };
  if (focus === "treasury") return { x: -106, y: 18, scale: 1.16 };
  if (focus === "indirect") return { x: -184, y: -32, scale: 1.2 };
  return { x: 0, y: 0, scale: 1 };
}

function setSegmentedControl(container, items, activeId, onClick, toneResolver) {
  if (!container) return;
  container.innerHTML = "";
  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "segment-button";
    if (item.id === activeId) {
      button.classList.add("is-active");
      button.style.setProperty("--tone", toneResolver(item));
    }
    button.textContent = item.label;
    button.addEventListener("click", () => onClick(item.id));
    container.appendChild(button);
  });
}

function renderBrandCluster() {
  const brandCluster = document.getElementById("brandCluster");
  const selectedStep = getSelectedTraceStep();
  const manifest = getSelectedScenarioManifest();

  brandCluster.innerHTML = `
    <div class="brand-lockup">
      <div class="brand-mark" aria-hidden="true"></div>
      <div class="brand-copy">
        <p class="eyebrow">Ontology-grounded scenario runtime</p>
        <h1 class="brand-title">${escapeHtml(engineConfig.product.label)}</h1>
        <p class="brand-subline">
          ${escapeHtml(engineConfig.product.heroLine)}
        </p>
        <div class="brand-meta">
          <span class="brand-meta-item">${escapeHtml(manifest?.scenario_label || "Scenario")}</span>
          <span class="brand-meta-item">${escapeHtml(manifest?.scenario_family || "scenario")}</span>
          <span class="brand-meta-item">${escapeHtml(String(manifest?.capability_status || "implemented").replaceAll("_", " "))}</span>
          <span class="brand-meta-item">${escapeHtml(demoData.meta.workspace)}</span>
          <span class="brand-meta-item">${escapeHtml(demoData.meta.valuationDate)}</span>
          <span class="brand-meta-item">${escapeHtml(selectedStep?.system || "Control room ready")}</span>
        </div>
      </div>
    </div>
  `;
}

function renderCommandSummary() {
  const commandSummary = document.getElementById("commandSummary");
  const state = getCurrentStateData();
  const selectedStep = getSelectedTraceStep();
  const alarm = getAlarmPayload();
  const insuranceImpact = getSelectedInsuranceImpact();
  const manifest = getSelectedScenarioManifest();

  commandSummary.innerHTML = `
    <p class="eyebrow">Live incident strip</p>
    <div class="summary-strip">
      <div class="summary-card">
        <small>Incident</small>
        <strong>${escapeHtml(manifest?.scenario_label || "Scenario")}</strong>
        <span>${escapeHtml(manifest?.seed_instrument || demoData.meta.headline)}</span>
      </div>
      <div class="summary-card">
        <small>Active step</small>
        <strong>${escapeHtml(selectedStep?.title || "Waiting for run")}</strong>
        <span>${escapeHtml(selectedStep?.system || "Standby")}</span>
      </div>
      <div class="summary-card">
        <small>Severity</small>
        <strong>${currentState === "baseline" ? "Latent" : currentState === "mitigated" ? "Contained" : "Critical"}</strong>
        <span>${escapeHtml(alarm.headline)}</span>
      </div>
      <div class="summary-card">
        <small>Elapsed</small>
        <strong>${escapeHtml(getInvestigationElapsedText())}</strong>
        <span>${escapeHtml(getConnectionLabel())}</span>
      </div>
    </div>

    <div class="summary-metric">
      <small>Current investigation summary</small>
      <strong>${escapeHtml(state.heroMetric)}</strong>
      <span>
        ${currentState === "baseline"
          ? "The runtime is idle. The structural graph is ready, but no active propagation run is in flight."
          : insuranceImpact && manifest?.scenario_id === "nordbank_credit_shock"
            ? `Insurance_General_Account remains the signature indirect proof at ${formatMoney(insuranceImpact.amount)}.`
            : manifest?.scenario_id === "stibor_repricing_shock"
              ? "Treasury_Liquidity remains the first operating consequence of the benchmark move."
              : "The direct ranking is visible and the engine is resolving the active propagation path."}
      </span>
    </div>
  `;
}

function renderStatusRail() {
  const statusRail = document.getElementById("statusRail");
  const surfaces = runtimeState?.surfaces?.length ? runtimeState.surfaces : demoData.meta.surfaces;

  statusRail.innerHTML = surfaces
    .map(
      (surface) => `
        <div class="health-card" style="--tone: ${getSurfaceTone(surface.label)};">
          <small>${escapeHtml(surface.label)}</small>
          <strong>${escapeHtml(surface.detail)}</strong>
          <span>${escapeHtml(surface.note)}</span>
        </div>
      `,
    )
    .join("");
}

function renderRunConsole() {
  const selectedStep = getSelectedTraceStep();
  const totals = getTraceTotals();
  const alarm = getAlarmPayload();
  const manifest = getSelectedScenarioManifest();
  const runtimeModeChip = document.getElementById("runtimeModeChip");
  const activeSystemChip = document.getElementById("activeSystemChip");
  const liveIndicator = document.getElementById("liveIndicator");
  const commandSuggestions = document.getElementById("commandSuggestions");
  const commandStatusRow = document.getElementById("commandStatusRow");
  const runButton = document.getElementById("runInvestigationButton");

  runtimeModeChip.textContent = getModeChipLabel();
  activeSystemChip.textContent = selectedStep?.system || "Standby";
  liveIndicator.className = `live-link ${getLiveIndicatorClass()}`;
  liveIndicator.textContent = getConnectionLabel();

  if (runButton) {
    runButton.disabled = currentView !== "catalog" && !isScenarioRunnable();
    runButton.textContent =
      currentView === "catalog"
        ? "Open Control Room"
        : isScenarioRunnable()
          ? "Run Investigation"
          : "Preview only";
  }

  commandSuggestions.innerHTML = getSupportedCommands()
    .map((item) => `<option value="${escapeHtml(item)}"></option>`)
    .join("");

  commandStatusRow.innerHTML = [
    `${manifest?.scenario_label || "Scenario"} · ${humanizeEventType(getCurrentInvestigationStatus())}`,
    `Step ${selectedStep?.sequence || 0}/${getInvestigationTraceSteps().length}`,
    `${formatDuration(totals.durationMs)} visible runtime`,
    `${formatCount(totals.citations)} citations`,
    `${alarm.owner} ${alarm.headline}`,
  ]
    .map((item) => `<span class="status-chip chip-outline">${escapeHtml(item)}</span>`)
    .join("");
}

function renderCommandBar() {
  renderBrandCluster();
  renderCommandSummary();
  renderStatusRail();
  renderRunConsole();
}

function renderIncidentHero() {
  const hero = document.getElementById("incidentHero");
  const state = getCurrentStateData();
  const selectedStep = getSelectedTraceStep();
  const alarm = getAlarmPayload();
  const insuranceImpact = getSelectedInsuranceImpact();
  const manifest = getSelectedScenarioManifest();
  const signatureCopy =
    manifest?.scenario_id === "nordbank_credit_shock"
      ? "This portfolio does not directly hold the shocked bond. The runtime keeps showing the issuer-group and collateral route so the audience can see the machine proving the case."
      : manifest?.scenario_id === "stibor_repricing_shock"
        ? "The benchmark and hedge route is kept explicit so the treasury impact reads as a causal chain rather than just a number."
        : "The engine keeps the structural route explicit so the active scenario remains explainable on stage.";

  hero.innerHTML = `
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="surface-chips">
          <span class="status-chip ${getChipClassForStatus(currentState)}">${escapeHtml(state.label)}</span>
          <span class="status-chip chip-outline">${escapeHtml(getModeChipLabel())}</span>
          <span class="status-chip ${getChipClassForStatus(getCurrentInvestigationStatus())}">
            ${escapeHtml(humanizeEventType(getCurrentInvestigationStatus()))}
          </span>
        </div>

        <div>
          <p class="eyebrow">Primary scenario · scenario control room</p>
          <h2 class="hero-title">${escapeHtml(manifest?.scenario_label || "Scenario Control Room")}</h2>
          <p class="hero-subline">
            ${escapeHtml(manifest?.business_meaning || engineConfig.product.summary)}
          </p>
        </div>

        <div class="hero-metric-board">
          <small>Headline metric</small>
          <strong class="hero-metric-value">${formatMoney(state.heroMetricAmount)}</strong>
          <p class="hero-metric-copy">${escapeHtml(state.heroMetric)}</p>
        </div>

        <div class="hero-meta-strip">
          <div class="stat-card">
            <small>Price shock</small>
            <strong>${escapeHtml(state.priceText)}</strong>
            <span>Bond repricing anchored to the locked shock scenario.</span>
          </div>
          <div class="stat-card">
            <small>Spread move</small>
            <strong>${escapeHtml(state.spreadText)}</strong>
            <span>The incident stays easy to narrate in one line.</span>
          </div>
          <div class="stat-card">
            <small>Portfolios surfaced</small>
            <strong>${formatCount(state.impactedCount)}</strong>
            <span>${formatCount(state.breachCount)} queues or reviews triggered.</span>
          </div>
          <div class="stat-card">
            <small>Current step</small>
            <strong>${escapeHtml(selectedStep?.title || "Waiting for investigation")}</strong>
            <span>${escapeHtml(selectedStep?.system || "Standby")}</span>
          </div>
        </div>

        <div class="hero-proof-grid">
          <div class="proof-card" style="--tone: ${roleColors.direct};">
            <small>Direct exposure</small>
            <strong>${formatMoney(state.directImpact)}</strong>
            <p>Warehouse keeps the obvious books visible so the incident starts with business clarity.</p>
          </div>
          <div class="proof-card" style="--tone: ${roleColors.ontology};">
            <small>Hidden indirect path</small>
            <strong>${currentState === "baseline" ? "Latent" : insuranceImpact ? formatMoney(insuranceImpact.amount) : "Pending"}</strong>
            <p>The insurance case remains the memorable reason the ontology exists in this story.</p>
          </div>
          <div class="proof-card" style="--tone: ${ownerToneMap.CRO};">
            <small>Owner outcome</small>
            <strong>${escapeHtml(alarm.headline)}</strong>
            <p>${escapeHtml(alarm.body)}</p>
          </div>
        </div>
      </div>

      <div class="hero-side">
        <div class="signal-card">
          <small>Investigation strip</small>
          <strong>${escapeHtml(demoData.meta.incidentWindow)}</strong>
          <p>
            Severity ${currentState === "baseline" ? "latent" : currentState === "mitigated" ? "contained" : "critical"}.
            Active focus ${escapeHtml(getGraphModeLabel().toLowerCase())}. Elapsed ${escapeHtml(getInvestigationElapsedText())}.
          </p>
        </div>

        <div class="signal-card">
          <div class="signal-pulse">${escapeHtml(streamStatus.lastMessage)}</div>
          <strong>${escapeHtml(selectedStep?.system || "Runtime standing by")}</strong>
          <p>${escapeHtml(selectedStep?.outputSummary || "No live trace event yet. The app is ready for the fixed demo run.")}</p>
        </div>

        <div class="signal-card">
          <small>Scenario state</small>
          <strong>${escapeHtml(state.label)}</strong>
          <p>${escapeHtml(state.mitigationText)}</p>
          <div class="segment-block">
            <span class="segment-label">State</span>
            <div class="segmented-control" id="stateButtons"></div>
          </div>
        </div>

        <div class="signal-card">
          <small>${escapeHtml(manifest?.scenario_id === "nordbank_credit_shock" ? "Signature indirect proof" : "Scenario proof card")}</small>
          <strong>${escapeHtml(manifest?.scenario_id === "nordbank_credit_shock" ? "Insurance_General_Account" : manifest?.scenario_label || "Scenario proof")}</strong>
          <p>${escapeHtml(signatureCopy)}</p>
        </div>
      </div>
    </div>
  `;

  setSegmentedControl(
    document.getElementById("stateButtons"),
    Object.entries(demoData.states).map(([id, value]) => ({ id, label: value.label })),
    currentState,
    (id) => {
      currentState = id;
      if (id === "baseline") {
        resetInvestigation();
      }
      renderAll();
      updateHashState();
    },
    (item) => demoData.states[item.id].color,
  );
}

function renderTraceRail() {
  const traceFrame = document.getElementById("traceFrame");
  const traceAggregate = document.getElementById("traceAggregate");
  const traceRail = document.getElementById("traceRail");
  const followButton = document.getElementById("traceFollowButton");
  const toggleButton = document.getElementById("traceToggleButton");
  const steps = getInvestigationTraceSteps();
  const selectedStep = getSelectedTraceStep();
  const activeStep = getActiveInvestigationStep();
  const totals = getTraceTotals();

  traceFrame.classList.toggle("trace-collapsed", traceCollapsed);
  followButton.disabled = !traceSelectionLocked;
  followButton.textContent = traceSelectionLocked ? "Follow live" : "Following";
  toggleButton.textContent = traceCollapsed ? "Expand" : "Collapse";

  traceAggregate.innerHTML = `
    <div class="trace-aggregate-grid">
      <div class="trace-metric">
        <small>Run state</small>
        <strong>${escapeHtml(humanizeEventType(getCurrentInvestigationStatus()))}</strong>
        <span>${escapeHtml(getConnectionLabel())}</span>
      </div>
      <div class="trace-metric">
        <small>Elapsed</small>
        <strong>${escapeHtml(getInvestigationElapsedText())}</strong>
        <span>${formatCount(totals.tokens)} tokens across agent-bearing steps</span>
      </div>
      <div class="trace-metric">
        <small>Evidence</small>
        <strong>${formatCount(totals.citations)}</strong>
        <span>${formatCount(totals.nodes)} nodes touched across the current run.</span>
      </div>
      <div class="trace-metric">
        <small>Current focus</small>
        <strong>${escapeHtml(getGraphModeLabel())}</strong>
        <span>${escapeHtml(activeStep?.system || "Waiting for run")}</span>
      </div>
    </div>
    <div class="trace-summary-line">
      <span>${escapeHtml(humanizeEventType(streamStatus.lastType))}</span>
      <span>${streamStatus.lastAt ? escapeHtml(formatDateStamp(streamStatus.lastAt)) : "No event yet"}</span>
    </div>
  `;

  traceRail.innerHTML = steps
    .map((step) => {
      const selected = selectedStep?.id === step.id;
      const active = activeStep?.id === step.id;
      return `
        <button
          type="button"
          class="trace-item ${selected ? "is-selected" : ""} ${active ? "is-active" : ""} ${step.status === "running" ? "is-running" : ""}"
          style="--tone: ${step.tone};"
          data-trace-step-id="${escapeHtml(step.id)}"
        >
          <div class="trace-connector">
            <div class="trace-dot"></div>
          </div>
          <div class="trace-copy">
            <div class="trace-topline">
              <div class="trace-kicker">
                <small>${String(step.sequence).padStart(2, "0")}</small>
                <span class="system-badge" style="background: color-mix(in srgb, ${step.tone} 12%, rgba(239, 244, 248, 0.08)); color: rgba(239, 244, 248, 0.92);">
                  ${escapeHtml(step.system)}
                </span>
              </div>
              <span class="trace-status">${escapeHtml(getTraceStatusLabel(step.status))}</span>
            </div>
            <strong class="trace-label">${escapeHtml(step.title || step.label)}</strong>
            <p class="trace-summary">${escapeHtml(step.outputSummary || step.resultPreview || "Pending")}</p>
            <div class="trace-meta">
              <span>${escapeHtml(step.startedAt ? formatShortClock(step.startedAt) : "Pending")}</span>
              <span>${escapeHtml(formatDuration(step.durationMs))}</span>
              <span>${formatCount(step.citations.length)} citations</span>
              <span>${formatCount(step.activeNodes.length)} nodes</span>
            </div>
            <div class="trace-detail">
              <div class="trace-detail-block">
                <small>System action</small>
                <strong>${escapeHtml(step.inputSummary || "No detail yet")}</strong>
              </div>
              <div class="trace-detail-block">
                <small>Result preview</small>
                <strong>${escapeHtml(step.resultPreview || step.outputSummary || "Pending")}</strong>
              </div>
            </div>
          </div>
        </button>
      `;
    })
    .join("");

  traceRail.querySelectorAll("[data-trace-step-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedTraceStepId = button.dataset.traceStepId;
      traceSelectionLocked = true;
      const selected = getSelectedTraceStep();
      currentGraphFocus = selected?.graphFocus || currentGraphFocus;
      if (selected?.surface === "data_agent") {
        currentPrompt =
          demoData.prompts.find((item) => ["insurance", "path", "treasury"].includes(item.id))?.id ||
          demoData.prompts?.[0]?.id ||
          currentPrompt;
      }
      if (selected?.surface === "foundry") {
        currentPrompt =
          demoData.prompts.find((item) => ["cro", "treasury", "preview"].includes(item.id))?.id ||
          demoData.prompts?.[0]?.id ||
          currentPrompt;
      }
      renderAll();
    });
  });
}

function renderGraphMetaStrip() {
  const graphMetaStrip = document.getElementById("graphMetaStrip");
  const selectedStep = getSelectedTraceStep();
  const state = getCurrentStateData();
  const insuranceImpact = getSelectedInsuranceImpact();

  graphMetaStrip.innerHTML = `
    <div class="detail-card">
      <small>Focused view</small>
      <strong>${escapeHtml(getGraphModeLabel())}</strong>
      <p>${escapeHtml(selectedStep?.system || "Stage context")}</p>
    </div>
    <div class="detail-card">
      <small>Nodes illuminated</small>
      <strong>${formatCount(selectedStep?.activeNodes.length || 0)}</strong>
      <p>${formatCount(selectedStep?.activeEdges.length || 0)} edges currently carry the active story.</p>
    </div>
    <div class="detail-card">
      <small>Evidence resolved</small>
      <strong>${formatCount(selectedStep?.citations.length || 0)} cited proof points</strong>
      <p>${selectedStep?.citations.length ? "The selected step has resolved concrete evidence." : "Citation-bearing steps populate as the investigation reaches the agent surfaces."}</p>
    </div>
    <div class="detail-card">
      <small>Business implication</small>
      <strong>${currentState === "baseline" ? "No blast radius" : insuranceImpact ? formatMoney(insuranceImpact.amount) : formatMoney(state.indirectImpact)}</strong>
      <p>${escapeHtml(state.graphCaption)}</p>
    </div>
  `;
}

function renderGraphLegend() {
  const graphLegend = document.getElementById("graphLegend");
  graphLegend.innerHTML = [
    { label: "Shock origin", tone: roleColors.shocked },
    { label: "Direct holdings", tone: roleColors.direct },
    { label: "Treasury path", tone: roleColors.benchmark },
    { label: "Ontology route", tone: roleColors.ontology },
    { label: "Collateral dependency", tone: roleColors.collateral },
  ]
    .map(
      (item) => `
        <div class="legend-item">
          <span class="legend-dot" style="--tone: ${item.tone}; background: ${item.tone};"></span>
          <span>${escapeHtml(item.label)}</span>
        </div>
      `,
    )
    .join("");
}

function renderGraph() {
  const graph = demoData.graph;
  const svg = document.getElementById("graphSvg");
  const selectedStep = getSelectedTraceStep();
  const activeNodes = new Set(selectedStep?.activeNodes || []);
  const activeEdges = new Set(
    (selectedStep?.activeEdges || []).map((edge) => edgeKey(edge[0], edge[1])),
  );
  const focus = getResolvedGraphFocus();
  const transform = getGraphTransform(focus);
  const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
  const running = getCurrentInvestigationStatus() === "running";

  renderGraphMetaStrip();
  renderGraphLegend();

  document.getElementById("graphCaption").textContent =
    selectedStep?.resultPreview || getCurrentStateData().graphCaption;
  document.getElementById("graphModeChip").textContent = getGraphModeLabel();
  document.getElementById("traceStatusChip").className = `status-chip ${getChipClassForStatus(
    getCurrentInvestigationStatus(),
  )}`;
  document.getElementById("traceStatusChip").textContent = humanizeEventType(
    getCurrentInvestigationStatus(),
  );

  svg.innerHTML = "";

  const defs = createSvgElement("defs");
  const softGlow = createSvgElement("filter", {
    id: "softGlow",
    x: "-50%",
    y: "-50%",
    width: "200%",
    height: "200%",
  });
  softGlow.appendChild(createSvgElement("feGaussianBlur", { stdDeviation: 6 }));
  defs.appendChild(softGlow);
  svg.appendChild(defs);

  const ambient = createSvgElement("g", {
    opacity: currentState === "baseline" ? 0.24 : 0.5,
  });
  for (let x = 40; x < 1280; x += 80) {
    ambient.appendChild(
      createSvgElement("line", {
        x1: x,
        y1: 0,
        x2: x,
        y2: 560,
        stroke: "rgba(22, 34, 45, 0.04)",
      }),
    );
  }
  for (let y = 40; y < 560; y += 80) {
    ambient.appendChild(
      createSvgElement("line", {
        x1: 0,
        y1: y,
        x2: 1280,
        y2: y,
        stroke: "rgba(22, 34, 45, 0.04)",
      }),
    );
  }
  svg.appendChild(ambient);

  const scene = createSvgElement("g");
  scene.style.transformBox = "fill-box";
  scene.style.transformOrigin = "center center";
  scene.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
  scene.style.transform = `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`;
  svg.appendChild(scene);

  const edgeLayer = createSvgElement("g");
  const labelLayer = createSvgElement("g");
  const nodeLayer = createSvgElement("g");
  scene.append(edgeLayer, labelLayer, nodeLayer);

  graph.edges.forEach((edge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    if (!fromNode || !toNode) return;

    const pathData = buildEdgePath(fromNode, toNode);
    const tone = getNodeTone(edge.role);
    const isActive = activeEdges.has(edgeKey(edge));
    const isContext =
      focus === "all" ||
      edge.path === focus ||
      (focus === "indirect" && ["indirect", "collateral"].includes(edge.role));
    const opacity =
      currentState === "baseline"
        ? edge.path === "all"
          ? 0.22
          : 0.08
        : isActive
          ? 1
          : isContext
            ? 0.38
            : 0.14;

    if (isActive) {
      edgeLayer.appendChild(
        createSvgElement("path", {
          d: pathData,
          fill: "none",
          stroke: tone,
          "stroke-width": edge.width + 8,
          opacity: currentState === "baseline" ? 0.04 : 0.12,
          filter: "url(#softGlow)",
          "stroke-linecap": "round",
        }),
      );
    }

    edgeLayer.appendChild(
      createSvgElement("path", {
        d: pathData,
        fill: "none",
        stroke: isActive ? tone : "rgba(22, 34, 45, 0.22)",
        "stroke-width": isActive ? edge.width + 1 : edge.width,
        opacity,
        "stroke-dasharray": edge.style === "dashed" ? "10 10" : "",
        "stroke-linecap": "round",
        class: isActive && running ? "graph-edge-active" : "",
      }),
    );

    if (isActive || currentPage === "graph") {
      appendSvgPill(
        labelLayer,
        (fromNode.x + toNode.x) / 2,
        (fromNode.y + toNode.y) / 2 - 14,
        edge.label,
        {
          fontSize: 10,
          fill: tone,
          background: "rgba(255, 252, 248, 0.92)",
          stroke: "rgba(22, 34, 45, 0.08)",
          paddingX: 8,
          paddingY: 4,
        },
      );
    }
  });

  graph.nodes.forEach((node) => {
    const tone = getNodeTone(node.role);
    const isActive = activeNodes.has(node.id);
    const isContext =
      focus === "all" ||
      isActive ||
      node.role === focus ||
      (focus === "indirect" && ["indirect", "collateral"].includes(node.role)) ||
      (focus === "treasury" && ["benchmark", "hedge"].includes(node.role)) ||
      (focus === "direct" && node.role === "direct");

    const opacity =
      currentState === "baseline"
        ? node.spotlight
          ? 0.36
          : 0.22
        : isActive
          ? 1
          : isContext
            ? 0.52
            : 0.16;

    if (isActive || node.spotlight) {
      nodeLayer.appendChild(
        createSvgElement("circle", {
          cx: node.x,
          cy: node.y,
          r: node.size + 18,
          fill: tone,
          opacity: currentState === "baseline" ? 0.05 : 0.09,
        }),
      );
    }

    nodeLayer.appendChild(
      createSvgElement("circle", {
        cx: node.x,
        cy: node.y,
        r: node.size + 4,
        fill: "none",
        stroke: tone,
        "stroke-width": isActive ? 2.5 : 1.5,
        opacity: isActive ? 0.7 : opacity * 0.5,
      }),
    );

    nodeLayer.appendChild(
      createSvgElement("circle", {
        cx: node.x,
        cy: node.y,
        r: node.size,
        fill: tone,
        opacity,
      }),
    );

    if (isActive || node.spotlight || currentPage === "graph") {
      appendSvgPill(labelLayer, node.x, node.y - node.size - 18, node.label, {
        fontSize: node.spotlight ? 12 : 11,
        fill: "#162330",
        background: "rgba(255, 252, 248, 0.95)",
        stroke: "rgba(22, 34, 45, 0.08)",
      });

      appendSvgPill(labelLayer, node.x, node.y + node.size + 20, node.metrics[currentState], {
        fontSize: 10,
        fill: tone,
        background: "rgba(255, 252, 248, 0.92)",
        stroke: "rgba(22, 34, 45, 0.08)",
        paddingX: 8,
        paddingY: 4,
      });
    }
  });
}

function renderExplanationDeck() {
  const deck = document.getElementById("explanationDeck");
  const selectedStep = getSelectedTraceStep();
  const state = getCurrentStateData();
  const response = getCurrentResponse();
  const alarm = getAlarmPayload();
  const insuranceImpact = getSelectedInsuranceImpact();

  deck.innerHTML = `
    <div class="explanation-grid">
      <article class="explanation-lead">
        <div class="section-header">
          <div>
            <p class="eyebrow">Current explanatory card</p>
            <h2>${escapeHtml(selectedStep?.title || "Waiting for run")}</h2>
          </div>
          <div class="surface-chips">
            <span class="status-chip ${getChipClassForStatus(selectedStep?.status || "pending")}">
              ${escapeHtml(getTraceStatusLabel(selectedStep?.status || "pending"))}
            </span>
            <span class="status-chip chip-outline">${escapeHtml(selectedStep?.system || "Waiting")}</span>
          </div>
        </div>

        <p class="lead-copy">
          ${escapeHtml(
            selectedStep?.outputSummary ||
              "Start the investigation to populate the current explanatory card.",
          )}
        </p>

        <div class="detail-grid">
          <div class="detail-card">
            <small>System action</small>
            <strong>${escapeHtml(selectedStep?.inputSummary || "No live action yet")}</strong>
            <p>The selected trace step controls this proof surface and the graph focus.</p>
          </div>
          <div class="detail-card">
            <small>Focused business meaning</small>
            <strong>${currentState === "baseline" ? "No active blast radius yet" : insuranceImpact ? `${formatMoney(insuranceImpact.amount)} indirect proof` : escapeHtml(alarm.headline)}</strong>
            <p>${escapeHtml(selectedStep?.resultPreview || state.graphCaption)}</p>
          </div>
          <div class="detail-card">
            <small>Direct versus indirect logic</small>
            <strong>${formatMoney(state.directImpact)} direct · ${formatMoney(state.indirectImpact)} indirect</strong>
            <p>Direct holdings remain narratively obvious. The control room keeps the indirect path visible so the audience sees why ontology is required.</p>
          </div>
          <div class="detail-card">
            <small>Runtime outcome</small>
            <strong>${escapeHtml(response.title)}</strong>
            <p>${escapeHtml(response.sections?.[1]?.body || alarm.body)}</p>
          </div>
        </div>
      </article>

      <div class="evidence-grid">
        <div class="evidence-card">
          <small>Warehouse ranking</small>
          <strong>${formatCount(state.impactedCount)} portfolios surfaced</strong>
          <p>${currentState === "baseline" ? "No portfolios are in review before the shock." : `${formatCount(state.breachCount)} review or breach states are visible in the operating surface.`}</p>
        </div>
        <div class="evidence-card">
          <small>Ontology traversal</small>
          <strong>${demoData.featuredPath.length}-stage causal route</strong>
          <p>The featured path runs through issuer group, covered funding, collateral impairment, and the insurance book.</p>
        </div>
        <div class="evidence-card">
          <small>Grounding</small>
          <strong>${formatCount(selectedStep?.citations.length || 0)} cited proof points</strong>
          <p>${selectedStep?.citations.length ? "The selected step has resolved concrete evidence." : "Citation-bearing steps populate as the investigation reaches the agent surfaces."}</p>
        </div>
        <div class="evidence-card">
          <small>Owner brief</small>
          <strong>${escapeHtml(alarm.headline)}</strong>
          <p>${escapeHtml(alarm.body)}</p>
        </div>
      </div>
    </div>
  `;
}

function renderImpactSummary() {
  const impactSummary = document.getElementById("impactSummary");
  const state = getCurrentStateData();

  impactSummary.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Business surface</p>
        <h2>Impacted portfolios</h2>
      </div>
      <span class="status-chip ${getChipClassForStatus(currentState)}">${escapeHtml(state.label)}</span>
    </div>

    <div class="impact-header-grid">
      <div class="stat-card">
        <small>Direct stressed view</small>
        <strong>${formatMoney(state.directImpact)}</strong>
        <span>Warehouse ranked the obvious holding losses first.</span>
      </div>
      <div class="stat-card">
        <small>Indirect proof</small>
        <strong>${formatMoney(state.indirectImpact)}</strong>
        <span>The insurance route stays visible as the executive proof layer.</span>
      </div>
    </div>

    <div class="impact-list">
      ${
        state.topPortfolios.length
          ? state.topPortfolios
              .map((portfolio, index) => {
                const tone = getPortfolioTone(portfolio.channel);
                const fill = Math.min(
                  100,
                  Math.max(12, (portfolio.amount / Math.max(state.heroMetricAmount || 1, 1)) * 100),
                );
                const isSignature = portfolio.name === "Insurance_General_Account";
                return `
                  <div class="impact-row ${isSignature ? "is-signature" : ""}" style="--tone: ${tone};">
                    <div class="impact-rank" style="background: ${tone};">${index + 1}</div>
                    <div class="impact-primary">
                      <small>${escapeHtml(portfolio.channel)}</small>
                      <strong>${escapeHtml(portfolio.name)}</strong>
                      <p>${escapeHtml(portfolio.limit)}</p>
                      <div class="meter" style="--tone: ${tone}; --fill: ${fill}%;">
                        <span></span>
                      </div>
                    </div>
                    <div class="impact-value">
                      <strong>${formatMoney(portfolio.amount)}</strong>
                      <span>${formatPct(portfolio.pct)}</span>
                    </div>
                  </div>
                `;
              })
              .join("")
          : `<div class="empty-state">No portfolios are in review before the incident starts.</div>`
      }
    </div>

    <div class="section-header" style="margin-top: 18px;">
      <div>
        <p class="eyebrow">Safe but visible</p>
        <h2>Control books</h2>
      </div>
      <span class="status-chip chip-safe">Selective blast radius</span>
    </div>

    <div class="impact-list">
      ${demoData.safeControls
        .map(
          (control) => `
            <div class="impact-row" style="--tone: ${roleColors.safe};">
              <div class="impact-rank" style="background: ${roleColors.safe};">✓</div>
              <div class="impact-primary">
                <small>Safe control</small>
                <strong>${escapeHtml(control.name)}</strong>
                <p>${escapeHtml(control.explanation)}</p>
              </div>
              <div class="impact-value">
                <strong>${control.amount ? formatMoney(control.amount) : "Protected"}</strong>
                <span>${control.amount ? "Residual" : "Unaffected"}</span>
              </div>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderOwnerActionBoard() {
  const ownerActionBoard = document.getElementById("ownerActionBoard");
  const alarm = getAlarmPayload();
  const ownerLanes = buildOwnerLanes();

  ownerActionBoard.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Consequential surface</p>
        <h2>Owner action board</h2>
      </div>
      <span class="status-chip ${getChipClassForStatus(alarm.status)}">${escapeHtml(alarm.owner)}</span>
    </div>

    <div class="owner-alarm">
      <small>${escapeHtml(alarm.owner)} escalation</small>
      <strong>${escapeHtml(alarm.headline)}</strong>
      <p>${escapeHtml(alarm.body)}</p>
    </div>

    <div class="owner-lanes">
      ${ownerLanes
        .map(
          (lane) => `
            <div class="action-card" style="--tone: ${lane.tone};">
              <div class="action-topline">
                <div>
                  <small>${escapeHtml(lane.owner)}</small>
                  <strong>${escapeHtml(lane.portfolio)}</strong>
                </div>
                <span class="status-chip ${getChipClassForStatus(lane.status)}">${escapeHtml(lane.status)}</span>
              </div>
              <p>${escapeHtml(lane.action)}</p>
              <div class="action-meta">
                <span>${escapeHtml(lane.urgency)} urgency</span>
                <span>${escapeHtml(lane.due)}</span>
                <span>${escapeHtml(lane.consequence)}</span>
              </div>
              <p>${escapeHtml(lane.whyItMatters)}</p>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderIncidentTimeline() {
  const incidentTimeline = document.getElementById("incidentTimeline");
  const entries = buildTimelineEntries();

  incidentTimeline.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Live event strip</p>
        <h2>Incident timeline</h2>
      </div>
      <span class="status-chip chip-outline">${escapeHtml(getConnectionLabel())}</span>
    </div>

    <div class="timeline-list">
      ${entries
        .map(
          (entry) => `
            <div class="timeline-entry ${entry.active ? "is-active" : ""}" style="--tone: ${entry.tone};">
              <div class="timeline-topline">
                <small>${escapeHtml(formatDateStamp(entry.time))}</small>
                <span class="status-chip ${getChipClassForStatus(entry.severity.toLowerCase())}">
                  ${escapeHtml(entry.severity)}
                </span>
              </div>
              <strong>${escapeHtml(entry.title)}</strong>
              <div class="timeline-meta">
                <span class="status-chip chip-outline">${escapeHtml(entry.category)}</span>
              </div>
              <p>${escapeHtml(entry.summary)}</p>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderFinalBrief() {
  const finalBrief = document.getElementById("finalBrief");
  const prompt = getPromptById(currentPrompt);
  const response = getCurrentResponse();

  finalBrief.innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Role-based decision brief</p>
        <h2>${escapeHtml(response.title)}</h2>
      </div>
      <div class="brief-source-chips">
        <span class="status-chip chip-outline">warehouse</span>
        <span class="status-chip chip-outline">ontology</span>
        <span class="status-chip chip-outline">foundry</span>
      </div>
    </div>

    <div class="brief-header">
      <div class="prompt-list">
        ${demoData.prompts
          .map(
            (item) => `
              <button
                type="button"
                class="prompt-choice ${item.id === currentPrompt ? "is-active" : ""}"
                data-prompt-id="${escapeHtml(item.id)}"
              >
                <small>Prompt</small>
                <strong>${escapeHtml(item.label)}</strong>
                <p>${escapeHtml(item.prompt)}</p>
              </button>
            `,
          )
          .join("")}
      </div>

      <div class="brief-card">
        <small>Active prompt</small>
        <strong>${escapeHtml(prompt.label)}</strong>
        <code class="brief-code">${escapeHtml(prompt.prompt)}</code>
      </div>
    </div>

    <div class="brief-card">
      ${response.sections
        .map(
          (section) => `
            <div class="brief-section">
              <h3>${escapeHtml(section.title)}</h3>
              <p>${escapeHtml(section.body)}</p>
            </div>
          `,
        )
        .join("")}
    </div>
  `;

  finalBrief.querySelectorAll("[data-prompt-id]").forEach((button) => {
    button.addEventListener("click", () => {
      currentPrompt = button.dataset.promptId;
      renderFinalBrief();
      if (currentPage === "agent") {
        renderPageDetail();
      }
    });
  });
}

function renderIncidentPage() {
  const state = getCurrentStateData();
  return `
    <div class="page-card-grid">
      <div class="page-card">
        <small>Homepage contract</small>
        <strong>${escapeHtml(demoData.investigation.launch.title)}</strong>
        <p>${escapeHtml(demoData.investigation.launch.body)}</p>
      </div>
      <div class="page-card">
        <small>Business headline</small>
        <strong>${escapeHtml(state.heroMetric)}</strong>
        <p>${escapeHtml(state.mitigationText)}</p>
      </div>
      <div class="page-card">
        <small>Direct split</small>
        <strong>${formatMoney(state.directImpact)}</strong>
        <p>Direct holders remain the fastest entry point into the incident narrative.</p>
      </div>
      <div class="page-card">
        <small>Indirect proof</small>
        <strong>${formatMoney(state.indirectImpact)}</strong>
        <p>The insurance book remains the unforgettable follow-up question for the room.</p>
      </div>
    </div>

    <div class="page-card">
      <small>Investigation beats</small>
      <div class="page-card-list">
        ${demoData.investigation.launch.beats
          .map(
            (beat, index) => `
              <div class="page-row">
                <span class="page-row-index">${index + 1}</span>
                <div>
                  <strong>${escapeHtml(beat.title)}</strong>
                  <p>${escapeHtml(beat.body)}</p>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderGraphPage() {
  return `
    <div class="page-card">
      <small>Featured path</small>
      <div class="page-card-list">
        ${demoData.featuredPath
          .map(
            (step, index) => `
              <div class="page-row">
                <span class="page-row-index">${index + 1}</span>
                <div>
                  <strong>${escapeHtml(step.label)}</strong>
                  <p>${escapeHtml(step.meaning)}</p>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderDecompositionPage() {
  const rows = demoData.decompositionByState[currentState] || [];
  if (!rows.length) {
    return `<div class="empty-state">No stressed decomposition is visible in baseline.</div>`;
  }
  return rows
    .map(
      (row) => `
        <div class="decomp-card">
          <small>${escapeHtml(row.portfolio)}</small>
          <strong>${formatMoney(row.stressed)}</strong>
          <p>${escapeHtml(row.note)}</p>
          <div class="detail-grid">
            <div class="detail-card">
              <small>Gross</small>
              <strong>${formatMoney(row.gross, false)}</strong>
              <p>Pre-shock position footprint.</p>
            </div>
            <div class="detail-card">
              <small>Benchmark effect</small>
              <strong>${formatSignedMoney(row.benchmark)}</strong>
              <p>Warehouse math keeps rate-linked repricing precise.</p>
            </div>
            <div class="detail-card">
              <small>Hedge effect</small>
              <strong>${formatSignedMoney(row.hedge)}</strong>
              <p>Shows whether protection softened or failed.</p>
            </div>
            <div class="detail-card">
              <small>Collateral effect</small>
              <strong>${formatSignedMoney(row.collateral)}</strong>
              <p>Highlights the hidden impairment route when it matters.</p>
            </div>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderActionPageContent() {
  return `
    <div class="page-card-grid">
      ${buildOwnerLanes()
        .map(
          (lane) => `
            <div class="page-card">
              <small>${escapeHtml(lane.owner)} lane</small>
              <strong>${escapeHtml(lane.status)}</strong>
              <p>${escapeHtml(lane.action)}</p>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderAgentPageContent() {
  const prompt = getPromptById(currentPrompt);
  const response = getCurrentResponse();
  return `
    <div class="source-flow">
      <div class="source-node">
        <small>Warehouse</small>
        <strong>Quantifies damage</strong>
        <span>${currentState === "baseline" ? "Reference metrics" : `${formatMoney(getCurrentStateData().directImpact)} direct view`}</span>
      </div>
      <div class="source-node">
        <small>Ontology</small>
        <strong>Proves the path</strong>
        <span>${currentState === "baseline" ? "Latent graph" : "Insurance collateral chain"}</span>
      </div>
      <div class="source-node">
        <small>Agent brief</small>
        <strong>${escapeHtml(prompt.label)}</strong>
        <span>Turns the evidence into a role-ready operating answer.</span>
      </div>
    </div>

    <div class="page-card" style="margin-top: 14px;">
      <small>Response structure</small>
      <strong>${escapeHtml(response.title)}</strong>
      <p>${escapeHtml(response.sections.map((section) => section.title).join(" · "))}</p>
    </div>
  `;
}

function renderPageDetail() {
  const pageDetail = document.getElementById("pageDetail");
  if (currentPage === "graph") {
    pageDetail.innerHTML = renderGraphPage();
    return;
  }
  if (currentPage === "decomposition") {
    pageDetail.innerHTML = renderDecompositionPage();
    return;
  }
  if (currentPage === "action") {
    pageDetail.innerHTML = renderActionPageContent();
    return;
  }
  if (currentPage === "agent") {
    pageDetail.innerHTML = renderAgentPageContent();
    return;
  }
  pageDetail.innerHTML = renderIncidentPage();
}

function renderPageButtons() {
  setSegmentedControl(
    document.getElementById("pageButtons"),
    pageDefinitions,
    currentPage,
    (id) => {
      currentPage = id;
      renderPageDetail();
      updateHashState();
    },
    () => roleColors.baseline,
  );
}

function renderCatalogStage() {
  const catalogStage = document.getElementById("catalogStage");
  const manifest = getSelectedScenarioManifest();
  const overlays = engineConfig.taxonomy?.overlays || [];
  const lenses = engineConfig.taxonomy?.lenses || [];
  const stateVariants = engineConfig.taxonomy?.stateVariants || [];

  catalogStage.innerHTML = `
    <div class="catalog-shell">
      <div class="catalog-hero">
        <div>
          <p class="eyebrow">Scenario catalog</p>
          <h2>${escapeHtml(engineConfig.product.label)}</h2>
          <p class="catalog-hero-copy">${escapeHtml(engineConfig.product.heroLine)}</p>
          <p class="catalog-summary-copy">${escapeHtml(engineConfig.product.summary || "")}</p>
        </div>
        <div class="catalog-hero-actions">
          <span class="status-chip chip-outline">${escapeHtml(getModeChipLabel())}</span>
          <span class="status-chip ${getChipClassForStatus(manifest?.capability_status || "implemented")}">
            ${escapeHtml(String(manifest?.capability_status || "implemented").replaceAll("_", " "))}
          </span>
        </div>
      </div>

      <div class="catalog-card-grid">
        ${getScenarioCatalogItems()
          .map(
            (item) => `
              <button
                type="button"
                class="catalog-card ${item.id === selectedScenarioId ? "is-selected" : ""}"
                data-scenario-id="${escapeHtml(item.id)}"
              >
                <div class="catalog-card-top">
                  <small>${escapeHtml(item.family.replaceAll("_", " "))}</small>
                  <span class="status-chip ${getChipClassForStatus(item.capabilityStatus)}">
                    ${escapeHtml(String(item.capabilityStatus).replaceAll("_", " "))}
                  </span>
                </div>
                <strong>${escapeHtml(item.label)}</strong>
                <p>${escapeHtml(item.summary)}</p>
                <div class="catalog-card-meta">
                  <span>${escapeHtml(item.shockMagnitude)}</span>
                  <span>${escapeHtml(item.supportedStateVariants.join(" · "))}</span>
                </div>
              </button>
            `,
          )
          .join("")}
      </div>

      <div class="catalog-chip-grid">
        <div class="catalog-chip-block">
          <small>Event overlay</small>
          <div class="catalog-chip-list">
            ${overlays
              .map(
                (item) => `
                  <span class="status-chip ${
                    manifest?.supported_overlays?.includes(item.scenario_id) ? "chip-warning" : "chip-outline"
                  }">
                    ${escapeHtml(item.scenario_label)}
                  </span>
                `,
              )
              .join("")}
          </div>
        </div>
        <div class="catalog-chip-block">
          <small>Analysis lens</small>
          <div class="catalog-chip-list">
            ${lenses
              .map(
                (item) => `
                  <span class="status-chip ${
                    manifest?.supported_lenses?.includes(item.scenario_id) ? "chip-mitigated" : "chip-outline"
                  }">
                    ${escapeHtml(item.scenario_label)}
                  </span>
                `,
              )
              .join("")}
          </div>
        </div>
        <div class="catalog-chip-block">
          <small>State variants</small>
          <div class="catalog-chip-list">
            ${stateVariants
              .map(
                (item) => `
                  <span class="status-chip ${
                    currentState === item.scenario_id ? getChipClassForStatus(item.scenario_id) : "chip-outline"
                  }">
                    ${escapeHtml(item.scenario_label)}
                  </span>
                `,
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="catalog-footer">
        <div class="catalog-footer-copy">
          <small>Selected scenario</small>
          <strong>${escapeHtml(manifest?.scenario_label || "Scenario")}</strong>
          <p>${escapeHtml(manifest?.business_meaning || "")}</p>
        </div>
        <button type="button" class="command-button command-button-primary" id="catalogOpenControlRoomButton">
          ${isScenarioRunnable() ? "Open Control Room" : "Open Preview"}
        </button>
      </div>
    </div>
  `;

  catalogStage.querySelectorAll("[data-scenario-id]").forEach((button) => {
    button.addEventListener("click", () => {
      setSelectedScenario(button.dataset.scenarioId, {
        preserveView: true,
      });
      renderAll();
      updateHashState();
    });
  });

  const openButton = document.getElementById("catalogOpenControlRoomButton");
  if (openButton) {
    openButton.addEventListener("click", () => {
      currentView = "control_room";
      renderAll();
      updateHashState();
    });
  }
}

function renderLayoutVisibility() {
  const catalogStage = document.getElementById("catalogStage");
  const workspaceGrid = document.getElementById("workspaceGrid");
  if (!catalogStage || !workspaceGrid) return;
  catalogStage.style.display = currentView === "catalog" ? "block" : "none";
  workspaceGrid.style.display = currentView === "catalog" ? "none" : "grid";
}

function renderAll() {
  bindControls();
  renderCommandBar();
  renderCatalogStage();
  renderLayoutVisibility();
  if (currentView === "catalog") {
    return;
  }
  renderIncidentHero();
  renderTraceRail();
  renderGraph();
  renderExplanationDeck();
  renderImpactSummary();
  renderOwnerActionBoard();
  renderIncidentTimeline();
  renderFinalBrief();
  renderPageButtons();
  renderPageDetail();
}

document.addEventListener("DOMContentLoaded", async () => {
  applyHashState();
  renderAll();
  await bootstrapRuntime();
  if (requestedInvestigationFromHash) {
    requestedInvestigationFromHash = false;
    await runInvestigation();
  }
  renderAll();
  updateHashState();
});
