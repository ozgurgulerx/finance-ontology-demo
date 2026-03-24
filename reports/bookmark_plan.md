# Bookmark Plan

## Goal

Run one fixed homepage reveal without changing page layout:

1. `Baseline`
2. `Shocked`
3. `Mitigated`

## Bookmark 1 - `State_Baseline`

Filter state:

- `shock_scenario_id = 'SCN_BASELINE'`

Visual treatment:

- use the baseline chip color `#4A6A7F`
- de-emphasize the action lanes
- keep the top impacted table visible but muted
- keep safe controls fully visible

Narration cue:

- `This is the bank book before the incident. The same layout will stay on screen as the event unfolds.`

## Bookmark 2 - `State_Shocked`

Filter state:

- `shock_scenario_id = 'SCN_SHOCKED'`

Locked values to verify:

- hero metric: `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`
- direct impact: `SEK 15,466,679.2992`
- indirect impact: `SEK 3,184,633.2000`
- breaches: `3`
- top four portfolios:
  - `Nordic_Income_Alpha`
  - `Treasury_Liquidity`
  - `Insurance_General_Account`
  - `Client_Mandate_SE_01`

Visual treatment:

- use the shocked chip color `#B42318`
- highlight `Insurance_General_Account` with an indirect-impact accent
- emphasize the event strip and owner lanes

Narration cue:

- `Now the shock is live. Three portfolios are in review, and one of them is surprising.`

## Bookmark 3 - `State_Mitigated`

Filter state:

- `shock_scenario_id = 'SCN_MITIGATED'`

Locked values to verify:

- mitigated stressed exposure: `SEK 14,480,425.7596`
- improvement vs shocked: `SEK 1,413,637.0918`
- mitigated direct impact: `SEK 14,480,425.7596`
- mitigated indirect impact: `SEK 1,562,574.0000`
- top four portfolios:
  - `Nordic_Income_Alpha`
  - `Treasury_Liquidity`
  - `Client_Mandate_SE_01`
  - `Insurance_General_Account`

Visual treatment:

- use the mitigated chip color `#147A5B`
- keep all homepage objects in the same position
- show the saved amount as the primary delta callout

Narration cue:

- `The layout has not changed. Only the risk state has changed. This is what mitigation buys us.`

## Build rules

- turn off interactions that would accidentally change the bookmark state
- keep the same visual ordering across all three bookmarks
- do not use animated page transitions
- test the full `Baseline -> Shocked -> Mitigated` sequence twice before demo day
