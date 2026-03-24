# Final Bug Verdict

## Agent Scores

| Agent              | Points Earned                            | Penalties                          | Net Score |
| ------------------ | ---------------------------------------- | ---------------------------------- | --------- |
| Agent 1 (Finder)   | 150 (57 confirmed: 4H + 13M + 40L)       | 0                                  | 150       |
| Agent 2 (Verifier) | 44 (9 correctly disproved: 3H + 2M + 4L) | -2 (wrongly disputed BUG-048: 1x2) | 42        |

## Confirmed Bugs (Ordered by Severity)

### HIGH (4 bugs) — ALL FIXED

| #   | Title                                     | File                        | Fix     |
| --- | ----------------------------------------- | --------------------------- | ------- |
| 003 | Bearer token leaked to CLI args (load)    | load_lakehouse_tables.py    | FIX-001 |
| 004 | Bearer token leaked to CLI args (publish) | publish_fabric_semantics.py | FIX-001 |
| 005 | Infinite loop in wait_for_load            | load_lakehouse_tables.py    | FIX-002 |
| 006 | Infinite loop in wait_for_operation       | publish_fabric_semantics.py | FIX-002 |

### MEDIUM (13 bugs)

| #   | Title                                | File                            | Status        |
| --- | ------------------------------------ | ------------------------------- | ------------- |
| 001 | Temp files never cleaned (load)      | load_lakehouse_tables.py        | FIXED         |
| 002 | Temp files never cleaned (publish)   | publish_fabric_semantics.py     | FIXED         |
| 007 | Double API call get_definition_parts | publish_fabric_semantics.py     | FIXED         |
| 008 | Module-level WORKSPACE_ID            | publish_fabric_semantics.py     | FIXED         |
| 017 | Validate ignores --workspace-id      | validate_fabric_semantics.py    | FIXED         |
| 024 | Hardcoded Treasury breach override   | generate_seed_data.py           | DEFERRED      |
| 026 | Path prefix mismatch                 | validate_fabric_semantics.py    | FIXED         |
| 040 | SUM(concentration_ratio)             | views_blast_radius.sql          | PARTIAL (MAX) |
| 054 | 0.82 multiplier in decomposition     | ui/app.js                       | FIXED         |
| 055 | Safe controls ignore state           | ui/app.js                       | DEFERRED      |
| 059 | Stale ontology_definition.json       | fabric_definitions/generated/   | DEFERRED      |
| 060 | Ontology types mismatch DDL          | publish_fabric_semantics.py     | FIXED         |
| 064 | gpt-5-mini default (validate)        | validate_foundry_fabric_tool.py | FIXED         |

### LOW (40 bugs)

009, 010, 011, 012, 013, 014, 015, 016, 018, 020, 022, 023, 025, 027, 028, 029, 030, 031, 033, 034, 035, 036, 037, 038, 039, 041, 042, 043, 044, 045, 046, 048, 049, 053, 057, 061, 062, 065, 066, 067

Of these, 020/027/028/029/030/041/042/043 are FIXED.

## Disproved Findings (19)

### By Agent 2 (9)

019, 021, 032, 050, 051, 052, 056, 058, 063 — All valid disproofs. Agent 1 fabricated evidence for 019/021/050/051/058/063.

### By Referee (10)

047 (wrong table cited), 068 (fabricated CSS classes), 069 (stale finding), 070 (already fixed), 071 (already fixed), 072 (already fixed), 073 (routes exist), 074 (meta), 075 (no unused var), 076 (noqa present)

## Dispute Resolution: BUG-048

- **Verdict:** CONFIRMED at LOW
- **Reasoning:** graph_edges_targets iterates dim_shock_scenario (one target per scenario). Ontology has separate TARGETS_BENCHMARK/COLLATERAL/HEDGE relationships, but graph CSV data loses transmission channel detail. Design choice — LOW severity.

## Summary

- Total findings: 76
- Confirmed: 57 (HIGH: 4, MEDIUM: 13, LOW: 40)
- Disproved: 19
- Already fixed: 25
- Remaining unfixed: 32 (0H + 4M-deferred + 28L latent)
