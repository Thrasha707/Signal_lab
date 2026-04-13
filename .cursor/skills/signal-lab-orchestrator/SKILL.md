---
name: signal-lab-orchestrator
description: Execute Signal Lab PRDs with atomic subagent delegation and resume
---

# When to Use

Use when a PRD needs structured execution with minimal context in the main chat.

# Inputs

- `prdPath` (preferred) or pasted PRD text.

# Execution Contract

1. Create `.execution/<timestamp>/context.json`.
2. Run phases in order:
   - analysis (fast)
   - codebase (fast explore)
   - planning (default)
   - decomposition (default)
   - implementation (80% fast, 20% default)
   - review (fast readonly)
   - report (fast)
3. Never do the whole implementation in one prompt.
4. Track status per phase and per task in `context.json`.
5. If rerun and context exists with `status: in_progress`, resume from `currentPhase`.

# Atomic Task Rules

- Each task is 5-10 minutes.
- Each task has: `id`, `title`, `domain`, `complexity`, `model`, `status`, `dependsOn`.
- Assign `model: fast` by default unless architecture/trade-off work is needed.

# Review Loop

For each domain (`database`, `backend`, `frontend`):
1. Run readonly reviewer.
2. If failed, run implementer with reviewer feedback.
3. Retry up to 3 times.
4. Mark failed and continue.

# Output

Produce final report:
- completed/failed/retries
- model usage split
- completed scope
- remaining manual steps
