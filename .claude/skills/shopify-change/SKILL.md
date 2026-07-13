---
name: shopify-change
description: Use when modifying an existing section, layout, setting, or style in the ExoBoost Shopify store theme. Triggers the full planner→executor→verifier pipeline.
---

# /shopify-change

Use this command to modify existing sections, layouts, or settings in the ExoBoost Shopify store theme.

## Pipeline

Runs three agents in sequence:

1. **shopify-planner** (Opus 4.7) — reads current files, sync gate, writes `.omc/plans/PLAN.md`
2. **shopify-executor** (Sonnet 4.6) — reads PLAN.md, applies targeted edits
3. **shopify-verifier** (Opus 4.7) — checks work, auto-fixes up to 2× if needed

## Usage

```
/shopify-change [describe what you want to change]
```

Examples:
- `/shopify-change make the footer logo 20% larger`
- `/shopify-change update the FAQ heading so it doesn't wrap to two lines`
- `/shopify-change increase newsletter section padding on mobile`
- `/shopify-change change the hero button color to match the brand blue #307CF9`

## Key Difference from /shopify-add

`/shopify-change` targets **existing files**. The planner reads the current file before planning, so the executor makes targeted edits rather than creating from scratch. Use `/shopify-add` when building something new from zero.

## Flow

```
You: /shopify-change [request]
        ↓
shopify-planner
  → Identifies which existing files to read
  → Sync gate: "Have you synced [files]?"
  → You reply: "yes" / "done" / "synced" / etc.
  → Reads current file content
  → Plans exact diff (targeted edits, not full rewrites)
  → Writes .omc/plans/PLAN.md
  → "Plan written — ready for executor"
        ↓
shopify-executor
  → Reads PLAN.md
  → Reads existing files, applies targeted edits
  → "Execution complete: [file list]"
        ↓
shopify-verifier
  → Checks changes against plan
  → Typography, Liquid syntax, JSON structure
  → Auto-fix loop if issues (max 2×)
  → "✓ Verification passed" or "⚠ Issues remain: [list]"
```

## Execution Instructions

When this skill is triggered, run agents in this exact sequence. **Pass the current Claude Code session ID (short 8-char prefix) to each agent** so all three operate on the same session-scoped plan file and avoid collisions with other concurrent sessions:

1. Invoke `shopify-planner` with: (a) the user's full prompt, (b) `sessionId: <8-char-prefix>`
2. Wait for planner to output "Plan written to .omc/plans/PLAN-<sessionId>.md"
3. Invoke `shopify-executor` with `sessionId: <8-char-prefix>` (it reads that session's plan)
4. Wait for executor to output "Execution complete"
5. Invoke `shopify-verifier` with `sessionId: <8-char-prefix>`
6. Report the verifier's final status to the user
