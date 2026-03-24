# Demo Script

## Demo Thesis

One credit shock starts in a single bond, propagates through holdings, issuer hierarchy, benchmark linkage, hedge deterioration, and collateral dependency, and ends as a concrete owner-specific action queue.

## Opening

`At 09:00, NordBank AB's 2029 Senior FRN repriced down 19.3% and pushed SEK 15.9M of stressed exposure into review across three portfolios.`

## Step 1 - Homepage

Show:

- `Baseline`
- `Shocked`
- `Mitigated`

Narration:

- `This is the same control-room layout across all three states.`
- `The left side shows where the damage is.`
- `The right side shows what stayed safe and why.`
- `The bottom strip shows who needs to act now.`

## Step 2 - Business impact

Point to:

- `Nordic_Income_Alpha`
- `Treasury_Liquidity`
- `Insurance_General_Account`

Narration:

- `Two of these are intuitive. One is not.`
- `Insurance_General_Account does not directly hold the shocked bond, but it still moves into review.`

## Step 3 - Ontology proof

Open the path explorer.

First:

- explain the direct `Nordic_Income_Alpha` path

Then:

- explain the indirect `Insurance_General_Account` path

Required line:

- `This portfolio is not hot because it owns the shocked bond. It is hot because ontology reveals a second-order collateral path through the issuer group.`

## Step 4 - Exposure decomposition

Show:

- direct MTM loss
- benchmark effect
- hedge offset
- collateral impairment
- stressed net exposure

Narration:

- `Warehouse does the money math.`
- `Ontology explains why the money moved where it did.`

## Step 5 - Action board

Show:

- CRO lane
- Treasury lane
- PM lane

Narration:

- `This is no longer a dashboard. It is an action queue.`

## Step 6 - Foundry

Open `Credit Shock Copilot`.

Ask:

- `Give me the CRO briefing for the NordBank AB 2029 Senior FRN shock on 2026-03-23. Use the sections What changed, Why it propagated, and Owner action now.`

Then ask:

- `Why is Insurance_General_Account impacted if it does not directly hold the shocked bond?`

Required close:

- `Warehouse ranked the damage. Ontology explained the hidden path. Foundry turned it into a role-based briefing.`

## Timing

- homepage and reveal: `60s`
- impact readout: `45s`
- path proof: `75s`
- decomposition: `45s`
- action board: `45s`
- Foundry: `60s`
- close: `15s`
