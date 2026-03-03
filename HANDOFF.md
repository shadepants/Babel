# Babel &mdash; Session 45 Handoff

**Last Updated:** 2026-03-03
**Agent:** Claude Sonnet 4.6

## What Changed This Session

### Bugs Fixed (commit 11a89d5)

- [x] **Radar chart always returned null** (`server/db.py`)
  - `get_model_radar_stats` built and normalized a 2-entry `entries` list across ~120 lines, then fell off the end without a `return` statement
  - Every call to `GET /api/experiments/{id}/radar` returned `{"models": null}`
  - Analytics radar chart was silently empty for ALL experiments, forever
  - Fix: added `return entries` at line 1599

- [x] **Theater failed-experiment DB fallback never triggered** (`ui/src/hooks/useTheaterData.ts`)
  - Status guard checked `exp.status === 'error'` but DB enum only has `'failed'`
  - Failed experiments opened Theater with empty turns/scores/vocab (no DB fallback loaded)
  - Fix: changed `'error'` to `'failed'`

### Bug Audit
The HANDOFF-described "turns: 0 API bug" was investigated thoroughly:
- `GET /api/experiments/{id}` returns experiment metadata only &mdash; no `turns` field exists or was ever in `ExperimentRecord`; `rounds_completed` is always written atomically
- `GET /api/experiments/{id}/turns` uses a direct `SELECT * FROM turns WHERE experiment_id = ?` &mdash; nothing wrong
- The HANDOFF description was the radar returning `null` (manifesting as empty/zero charts)

## Verification Status

| Check | Status | Notes |
|-------|--------|-------|
| `GET /api/experiments/0705fca818b7/radar` | PASSED | Returns `{"models": [...]}` with 2 entries, normalized 0-1 |
| TypeScript compile (`tsc --noEmit`) | PASSED | No errors |
| Backend startup | PASSED | No errors on uvicorn start |
| Frontend startup | PASSED | No Vite errors |

## Next Steps

1. **Model registry deep dive** (~45 min) &mdash; audit `MODEL_REGISTRY` in `config.py` against `modelMeta.ts`; check for models in one but not the other, verify `maxTemp`/`recommendedMax` accuracy, ensure display names match `get_display_name()`
2. **Spec 021+ design** (~1 hr) &mdash; run `/spec` to draft next feature; candidates: vocabulary evolution visualization, multi-round scoring trends, experiment tagging/search in Gallery
3. **Playwright smoke test update** (~30 min) &mdash; add coverage for temp UX provider cap hint + hypothesis outcome badge in Gallery
