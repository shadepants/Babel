/**
 * smoke-session-44.spec.ts -- Session 44 Feature Smoke Tests
 *
 * Covers two features shipped in session 44:
 *   7. Temperature UX provider cap hint -- "// provider cap: max N" for Anthropic
 *      models (maxTemp=1.0 < provider ceiling of 2.0)
 *   8. Temperature UX recommended range hint -- "// recommended: 0 - N" for providers
 *      whose recommended max is below their API ceiling (e.g. OpenAI: cap 2.0, rec 1.0)
 *   9. Hypothesis outcome badge in Gallery -- CONFIRMED / REFUTED / INCONCLUSIVE / pending
 *
 * Prerequisites: both servers running.
 *   Backend:  .venv\Scripts\python.exe -m uvicorn server.app:app --reload --port 8000
 *   Frontend: (in ui/) npm run dev
 *
 * Run: npm run test:e2e -- smoke-session-44
 *
 * Selector note: temperature hint text starts with "//" which Playwright treats as
 * regex delimiters in text= selectors. Use getByText() with exact:false (substring
 * match) or :has-text() to avoid that pitfall.
 *
 * Model assumptions (conlang preset):
 *   Model A: "Claude Sonnet" has no exact match in MODEL_REGISTRY (keys are versioned,
 *            e.g. "Claude Sonnet 4.5"), so Configure.tsx falls back to models[0] =
 *            Claude Haiku 4.5. All Anthropic models have maxTemp=1.0 < 2.0.
 *   Model B: "GPT-4.1" matches MODEL_REGISTRY exactly -> OpenAI GPT-4.1
 *            (maxTemp=2.0, recommendedMax=1.0).
 */

import { test, expect } from '@playwright/test'

const API = 'http://localhost:8000/api'

// -----------------------------------------------------------------------------
// Test 7: Provider temperature cap hint
// -----------------------------------------------------------------------------
test('Configure: provider cap hint visible for Anthropic model (maxTemp < 2)', async ({ page }) => {
  // conlang preset -> Model A resolves to Claude Haiku 4.5 (Anthropic, maxTemp=1.0).
  // Condition: maxTemp < 2 -> renders "// provider cap: max 1" in the temperature block.
  await page.goto('/configure/conlang')
  await page.waitForSelector('.neural-card', { timeout: 10_000 })

  // getByText with exact:false does a substring match, avoiding Playwright's "//" regex issue.
  const capHint = page.getByText('provider cap: max 1', { exact: false })
  await expect(capHint.first()).toBeVisible()
})

// -----------------------------------------------------------------------------
// Test 8: Recommended range hint (recommendedMax < maxTemp, temp not above recommended)
// -----------------------------------------------------------------------------
test('Configure: recommended range hint visible for OpenAI model (cap 2.0, recommended 1.0)', async ({ page }) => {
  // conlang preset -> Model B = "GPT-4.1" (exact name match, maxTemp=2.0, recommendedMax=1.0).
  // At default temperature 0.7, 0.7 <= 1.0 so "aboveRecommended" is false.
  // Condition: recommendedMax < maxTemp && !aboveRecommended -> "// recommended: 0 - 1" shows.
  await page.goto('/configure/conlang')
  await page.waitForSelector('.neural-card', { timeout: 10_000 })

  // Match substring "recommended: 0" -- the en-dash and number follow but vary by model.
  const recHint = page.getByText('recommended: 0', { exact: false })
  await expect(recHint.first()).toBeVisible()
})

// -----------------------------------------------------------------------------
// Test 9: Hypothesis outcome badges in Gallery
// -----------------------------------------------------------------------------
test('Gallery: hypothesis badges render for experiments with hypothesis data', async ({ page, request }) => {
  // Find experiments with a hypothesis_result or a pending hypothesis (result = null).
  const res = await request.get(`${API}/experiments/?limit=50`)
  if (!res.ok()) {
    test.skip(true, 'Could not fetch experiments list')
    return
  }

  interface ExpRow {
    id: string
    hypothesis?: string | null
    hypothesis_result?: string | null
  }

  const { experiments } = await res.json() as { experiments: ExpRow[] }

  const withResult = experiments.find((e) =>
    e.hypothesis_result === 'CONFIRMED' ||
    e.hypothesis_result === 'REFUTED'   ||
    e.hypothesis_result === 'INCONCLUSIVE'
  )
  const withPending = experiments.find((e) => e.hypothesis && !e.hypothesis_result)

  if (!withResult && !withPending) {
    test.skip(true, 'No experiments with hypothesis data -- run one with enable_verdict=true and a hypothesis string')
    return
  }

  await page.goto('/gallery')
  await page.waitForSelector('.neural-row', { timeout: 10_000 })

  if (withResult) {
    const label =
      withResult.hypothesis_result === 'CONFIRMED'    ? 'confirmed'    :
      withResult.hypothesis_result === 'REFUTED'      ? 'refuted'      :
      'inconclusive'
    const badge = page.getByText(label, { exact: false })
    await expect(badge.first()).toBeVisible()
  }

  if (withPending) {
    const pendingBadge = page.getByText('hypothesis pending', { exact: false })
    await expect(pendingBadge.first()).toBeVisible()
  }
})
