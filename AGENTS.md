# AGENTS.md

## Purpose

This repository represents a staged, locked demo. Stability is more important than opportunistic cleanup.

Agents must preserve the current demo contract unless the user gives explicit approval to change it and there is a valid reason for doing so.

## Primary Rule

Do not change working semantic artifacts just because a different design looks cleaner, more general, or more correct.

If an artifact already works for the current demo, treat it as stable until the user explicitly approves a change.

## Locked Demo Contract

Unless the user explicitly approves a change, preserve these items:

- locked scenario: `NordBank AB credit shock day`
- shocked issuer: `NordBank AB`
- shocked instrument: `NordBank AB 2029 Senior FRN`
- featured indirect portfolio: `Insurance_General_Account`
- hero metric and report story already documented in the repo
- the thin FIBO-aligned runtime ontology shape described in `docs/ontology_design.md`
- the current Fabric semantic, graph, and agent definitions under `fabric_definitions/generated/`

## Approval-Required Changes

Ask for approval before changing any of the following:

- ontology entities, relationships, naming, or grain
- scenario identity, portfolio names, issuer names, or other locked story content
- generated semantic artifacts in `fabric_definitions/generated/`
- seed data or graph exports when the change alters demo meaning, rankings, paths, or outcomes
- SQL views or scripts in ways that change business semantics rather than fixing a clearly scoped defect
- any change that would require the user to re-validate the demo script, report story, or Foundry/Fabric walkthrough

## Valid Reasons To Change Protected Artifacts

A protected artifact may be changed only when at least one of these is true:

- the user explicitly requested the change
- the current artifact is broken, inconsistent, or demonstrably incorrect
- a dependency or interface changed and the repo must adapt
- the change fixes a validated bug in output, binding, or demo behavior
- the change removes duplication only if behavior is proven unchanged

These are not valid reasons by themselves:

- "cleanup"
- "refactor"
- "more elegant modeling"
- "more complete ontology"
- "I assumed this was intended"
- regenerating files without reviewing the semantic diff

## Sources Of Truth

Treat these as authoritative unless the user directs otherwise:

- `docs/ontology_design.md` for runtime ontology intent
- `README.md` for the locked scenario and repo contract
- `docs/plan_ontology.md` for the narrative and implementation target
- deterministic seed inputs under `data/seed/`
- generated definitions under `fabric_definitions/generated/`

When sources disagree, stop and ask instead of picking a new interpretation.

## High-Risk Paths

Assume approval is required before changing files in these areas when the change is semantic, scenario-shaping, or output-shaping:

- `docs/ontology_design.md`
- `docs/plan_ontology.md`
- `fabric_definitions/generated/`
- `data/seed/`
- `graph_exports/`
- `sql/views_dashboard.sql`
- `sql/views_blast_radius.sql`
- `scripts/publish_fabric_semantics.py`
- `scripts/validate_fabric_semantics.py`

## Safe Changes Without Approval

These are usually safe if they do not alter semantics:

- clarifying documentation
- validation scripts and smoke tests
- non-semantic bug fixes
- additive diagnostics, logging, or guardrails
- formatting and small readability improvements
- automation that preserves current outputs

## Generated Files

Do not hand-edit generated artifacts unless the user explicitly asks for that.

Prefer changing the source logic or generation step. If a generated file must change, explain:

- what upstream source caused the change
- why regeneration was necessary
- what semantic diff was observed

## Working Tree Safety

The worktree may contain in-progress user changes. Never overwrite, revert, or "clean up" unrelated edits.

If a protected file is already dirty, be more conservative, not less.

## Change Protocol For Protected Artifacts

Before editing a protected artifact:

1. State the exact file or files to change.
2. State the reason the change is necessary.
3. State the expected semantic impact.
4. Ask for explicit approval.

After approval:

1. Make the smallest change that solves the problem.
2. Keep names, story elements, and output shape stable unless approved otherwise.
3. Summarize the blast radius of the change.
4. Run or describe the relevant validation.

## Default Bias

When uncertain, prefer:

- no semantic change over speculative improvement
- additive validation over remodeling
- documenting a concern over silently "fixing" it
- asking for approval over changing ontology-adjacent assets
