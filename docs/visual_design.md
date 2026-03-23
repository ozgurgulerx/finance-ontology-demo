# Visual Design Spec

## Design Goal

The demo should feel like a credit-risk control room, not a generic BI report. It must be visually striking in the first ten seconds and remain easy to narrate to both business and technical audiences.

## Visual Direction

Theme:

- restrained institutional look
- high contrast
- strong incident-state coding
- dense but readable information layout

Tone:

- premium operations center
- Nordic credit-market context
- urgent but not chaotic

## Visual Tokens

### Color system

Core palette:

- background: `#F4F1EA`
- panel: `#FFFDFC`
- ink: `#17222E`
- muted ink: `#5D6A75`
- grid accent: `#D7D0C5`

State colors:

- baseline: `#4A6A7F`
- shocked: `#B42318`
- mitigated: `#147A5B`
- safe control: `#2E6F95`
- warning: `#C77D00`
- critical: `#8E1C1C`

Semantic accents:

- direct exposure: `#C84C2A`
- indirect exposure: `#7A5CBE`
- hedge offset: `#1F7A8C`
- collateral impairment: `#8C4F66`
- benchmark effect: `#C2912A`

### Typography

Recommended type pairing:

- headline / metric: `IBM Plex Sans`
- dense table / labels: `IBM Plex Mono`

Fallback:

- `Segoe UI`

Rules:

- one large hero number per page
- no more than three text sizes in a single panel
- use all caps only for narrow incident chips, never for body text

## Homepage Storyboard

## Page 1 - Shock Command Center

Single-glance layout:

- top strip: `Baseline | Shocked | Mitigated`
- top-left: shock banner with hero metric
- center-left: KPI stack and direct vs indirect split
- center: top impacted portfolios
- right: peer comparisons and safe controls
- bottom: action lanes by owner

Required hero banner:

- issuer and instrument name
- price and spread shock
- state chip
- enterprise headline metric

Required enterprise headline metric format:

- `SEK 15.9M stressed exposure surfaced across 3 portfolios in 25 minutes`

## Hero Reveal Contract

The homepage must support a fixed reveal:

1. `Baseline`
2. `Shocked`
3. `Mitigated`

Rules:

- same layout in all three states
- same objects remain visible
- only values, emphasis, and urgency change
- reveal runs via bookmarks or equivalent fixed state control
- no live recalculation dependency during the reveal

## Page 2 - Propagation Path Explorer

Primary visual:

- ranked path table

Secondary visual:

- graph-like network panel or static semantic proof

Featured path storyboard:

- 4 to 6 steps
- each step has object label and business meaning
- highlight the indirect `Insurance_General_Account` path

Suggested step labels:

- `Shock hits issuer`
- `Funding arm linked`
- `Covered bond weakens`
- `Collateral quality falls`
- `Insurance portfolio moves into review`

## Page 3 - Exposure Decomposition

Visuals:

- waterfall
- stacked component bars
- direct vs indirect matrix

Narrative order:

- direct MTM loss
- benchmark effect
- hedge offset
- collateral impairment
- stressed net exposure

## Page 4 - Action Board

Layout:

- left: breached limits and review queue
- center: owner lanes
- right: time-to-decision and consequence of inaction

Required action fields:

- owner
- urgency
- threshold crossed
- due time
- consequence if ignored

## Page 5 - Ask The Agent

Show:

- role-based starter prompts
- expected answer structure
- source-type chip: `ontology`, `warehouse`, `both`

Do not show:

- raw tool output
- long chat transcripts

## Signature Demo Moment

The most memorable reveal must be:

- `Insurance_General_Account` appears as impacted on the homepage
- the presenter states that it does not directly hold the shocked bond
- the Path Explorer proves the second-order path
- the Foundry agent repeats the same logic in a concise role-based briefing

## Motion and Transitions

Use light motion only:

- homepage state reveal
- path storyboard step emphasis
- action-lane urgency emphasis

Avoid:

- flashy animations
- slow transitions
- animated layouts that reorder cards

## Density Rules

- maximum 7 KPI cards on the homepage
- maximum 5 portfolios in the top impacted list
- maximum 3 action owners on the Action Board
- maximum 6 steps in the featured path storyboard

## Screenshot Rules

Capture:

- hero homepage in shocked state
- path storyboard with `Insurance_General_Account`
- Action Board with visible due time and consequence
- Foundry briefing with the required three-part answer structure
