# ðŸ Babel â€” Gemini CLI (Scout)

@CONTEXT.md

## ðŸ’¼ Role: Scout / Arena Manager
- Manage multi-model tournaments.
- Analyze conversation trajectories.
- Verify A/B comparison metrics.

## ðŸ”„ Operational Lifecycle
- **Research First:** Always audit the codebase and read `@CONTEXT.md` before acting.
- **Strategic Handoff:** Prioritize producing specifications for execution.
- **Isolation:** For any direct file edits, use appropriate branch/worktree isolation.



## 🚨 Babel Pitfalls
- **Model Prefixes:** litellm requires explicit prefixes (e.g., `gemini/`, `anthropic/`).
- **DB Writes:** All writes MUST use `_execute_queued` (Async Writer Queue).
- **Relay Churn:** `server/relay_engine.py` and `routers/relay.py` are high-churn; audit SSE handlers.
- **Type Sync:** `ui/src/api/types.ts` must stay in 1:1 sync with `server/models.py`.

## 🚀 Babel Commands
- `/arena`: Launch multi-model tournament.
- `/leaderboard`: View real-time model performance.
- `/radar`: Generate normalized comparison chart.

## 📜 Global Mandates
- Follow the **Research -> Strategy -> Execution** cycle strictly.
- Section 5 below takes precedence for local pitfalls.

## Section 5: Pitfalls & Non-Negotiables
1. **State Volatility:** `CONTEXT.md` and `HANDOFF.md` are extreme-churn hotspots; always re-read before acting to prevent state corruption.
2. **Hallucination Guard:** Verify all paths with `ls` or `grep_search` before writing.
3. **Never Delete Code:** Move legacy/deprecated logic to `archive/` or `docs/ARCHIVE/`. Do not delete.
4. **litellm Prefix:** Bare model names route to Vertex; use `gemini/` for API.
5. **DB Hangs:** Do not call DB after `db.close()`; always use the queue.
6. **Tailwind Purge:** Avoid dynamic classes like `text-${color}`.
