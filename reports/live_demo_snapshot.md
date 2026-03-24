# Live Demo Snapshot

This file records the live values pulled from the Fabric Warehouse on `2026-03-24` for the locked demo run.

## Locked context

- workspace: `bank-ontology-demo`
- `demo_run_id`: `demo_run_20260323_0900`
- `data_version_id`: `data_v1_20260323`
- `valuation_date`: `2026-03-23`
- scenario date/time anchor: `2026-03-23 09:00`

## Homepage anchors

- hero metric: `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- hero metric amount: `15894062.8514`
- featured portfolio: `Insurance_General_Account`
- featured path label: `Issuer group collateral path`
- shocked price move:
  - pre-shock price: `100.400000`
  - post-shock price: `81.000000`
  - price change pct: `-19.3227`
  - spread change bps: `230`

## Top impacted portfolios - shocked

| Rank | Portfolio | Impact amount | Impact pct | Channel | Limit |
| --- | --- | --- | --- | --- | --- |
| 1 | `Nordic_Income_Alpha` | `8349581.0315` | `0.143473` | `DirectHolding` | `Issuer Concentration Limit - Alpha` |
| 2 | `Treasury_Liquidity` | `4359848.6199` | `0.057911` | `BenchmarkAndHedge` | `Treasury Liquidity Review Trigger` |
| 3 | `Insurance_General_Account` | `3184633.2000` | `0.063439` | `IssuerGroupCollateral` | none |
| 4 | `Client_Mandate_SE_01` | `2757249.6478` | `0.091859` | `DirectAndHedged` | `Client Mandate Stress Loss Limit` |

## Direct vs indirect - shocked

- direct impact amount: `15466679.2992`
- indirect impact amount: `3184633.2000`
- direct impact count: `3`
- indirect impact count: `1`

## Safe controls - shocked

- `Sovereign_Short_Duration`
  - impact amount: `0.0000`
  - explanation: `The sovereign buffer benefits from flight-to-quality and remains clearly safe.`
- `Agency_Liquidity_Buffer`
  - impact amount: `276724.3226`
  - explanation: `This buffer stays outside the blast radius because it holds the peer control issuer rather than the stressed issuer group.`

## Mitigated state anchors

- shocked stressed exposure: `15894062.8514`
- mitigated stressed exposure: `14480425.7596`
- improvement vs shocked: `1413637.0918`
- mitigated direct impact amount: `14480425.7596`
- mitigated indirect impact amount: `1562574.0000`

## Featured path storyboard

| Step | Label | Business meaning |
| --- | --- | --- |
| 1 | `NordBank AB` | The incident begins with a sharp credit repricing in the NordBank issuer family. |
| 2 | `Nord Covered Funding AB` | The stress propagates through the covered-funding vehicle in the same issuer group. |
| 3 | `NCF Covered Bond 2030` | The covered bond that anchors collateral quality deteriorates under the same group stress. |
| 4 | `Collateral C221` | Collateral support loses value and increases wrong-way risk. |
| 5 | `Insurance_General_Account` | The insurance book is indirectly hit even though it does not directly hold the shocked bond. |

## Event strip

| Time | Event | Severity | Affected targets |
| --- | --- | --- | --- |
| `2026-03-23 08:45:00` | `NordBank Rating Watch Negative` | `High` | `2` |
| `2026-03-23 09:10:00` | `NordBank Spread Shock` | `Critical` | `2` |

## Exposure decomposition anchors

| Portfolio | Gross exposure | Hedge offset | Collateral adjustment | Benchmark effect | Stressed exposure |
| --- | --- | --- | --- | --- | --- |
| `Nordic_Income_Alpha` | `58196000.0000` | `0.0000` | `0.0000` | `49464.2333` | `8349581.0315` |
| `Treasury_Liquidity` | `75285000.0000` | `1125780.1526` | `224000.0000` | `26628.7725` | `4359848.6199` |
| `Insurance_General_Account` | `50200000.0000` | `0.0000` | `2520000.0000` | `2833.3800` | `3184633.2000` |

## Action lanes

| Owner | Portfolio | Limit | Due time | Consequence if ignored | Recommended action |
| --- | --- | --- | --- | --- | --- |
| `CRO` | `Nordic_Income_Alpha` | `Issuer Concentration Limit - Alpha` | `Before 09:30 committee` | `Issuer concentration remains above policy tolerance` | `Escalate to CRO before 09:30 committee` |
| `Treasury` | `Treasury_Liquidity` | `Treasury Liquidity Review Trigger` | `Within 30 minutes` | `Liquidity buffer quality deteriorates if haircut pressure persists` | `Review collateral and liquidity buffer before 09:45` |
| `PM` | `Client_Mandate_SE_01` | `Client Mandate Stress Loss Limit` | `Before 10:00 mandate review` | `Client stress loss remains above mandate threshold` | `PM to review hedge and rebalance before 10:00` |
