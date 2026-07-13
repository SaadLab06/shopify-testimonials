---
name: shopify-fix
description: Use when a previous Shopify theme change is broken, visually wrong, or not what was wanted. Verifier inspects using your description plus the last PLAN.md, then executor applies fixes.
---

# /shopify-fix

Use this command when a previous change is broken, looks wrong, or wasn't implemented correctly.

## Pipeline

Starts with **verifier** (not planner — no sync gate needed):

1. **shopify-verifier** (Opus 4.7) — inspects using your description + last PLAN.md
2. **shopify-executor** (Sonnet 4.6) — applies the verifier's fix list
3. **shopify-verifier** again — re-checks (auto-loops up to 2× total)

## Usage

```
/shopify-fix [describe what's wrong]
```

Examples:
- `/shopify-fix the testimonial section padding is too tight on mobile`
- `/shopify-fix the FAQ heading is still wrapping to two lines`
- `/shopify-fix the new section isn't showing up on the homepage`
- `/shopify-fix` (no description — verifier inspects all files from last plan)

## Important Notes

- **No sync gate** — you're fixing something already on disk, sync not required
- Verifier reads `.omc/plans/LATEST-<sessionId>` to find **this session's** most recent plan file (not another session's). It then reads that `PLAN-<sessionId>.md` for file context.
- If no plan exists for this session, include the filename(s) in your description so the verifier knows what to inspect
- Typography violations found during inspection are treated as issues to fix

## Flow

```
You: /shopify-fix [description of problem]
        ↓
shopify-verifier
  → Reads .omc/plans/PLAN.md (last touched files)
  → Reads your problem description
  → Inspects relevant files in full store files/
  → Produces numbered fix list
        ↓
shopify-executor
  → Applies fixes from verifier's list
  → "Fixes applied: [list]"
        ↓
shopify-verifier
  → Re-checks everything
  → Auto-loop up to 2× total if issues remain
  → "✓ Fixed and verified" or "⚠ Could not auto-fix: [list]"
```

## Execution Instructions

When this skill is triggered. **Pass the current Claude Code session ID (short 8-char prefix) to each agent**:

1. Invoke `shopify-verifier` with: (a) `sessionId: <8-char-prefix>`, (b) the user's problem description, (c) instruction to read `.omc/plans/LATEST-<sessionId>` → then read the plan filename it contains
2. After verifier produces its fix list, invoke `shopify-executor` with `sessionId: <8-char-prefix>` and those specific fix instructions
3. After executor responds, invoke `shopify-verifier` again with `sessionId: <8-char-prefix>` to re-check
4. Report the final verification status to the user
