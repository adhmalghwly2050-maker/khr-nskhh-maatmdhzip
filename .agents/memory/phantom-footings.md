---
name: Phantom footing defaults in drawings panel
description: FoundationDrawingsExportPanel strapFootingsList and combinedFootingsList must return [] when DB is empty
---

**Rule:** When foundationDb has no strap/combined entries, both useMemo lists return `[]` — never fallback to hardcoded demo templates.

**Why:** Phantom demo footings (ST-01 Nilson Benchmark, CF-1, CF-2) appeared in the layout plan SVG even when no real footings were defined by the engineer, causing incorrect drawings output.

**How to apply:** In `strapFootingsList` and `combinedFootingsList` memos: after the `if (fromDb.length > 0) { return fromDb.map(...) }` block, return `[]` not a hardcoded array.
