---
name: shopify-add
description: Use when adding a new section, page, block, or feature to the ExoBoost Shopify store theme. Triggers the full planner→executor→verifier pipeline.
---

# /shopify-add

Use this command to add new sections, pages, blocks, or features to the ExoBoost Shopify store theme.

## Pipeline

Runs three agents in sequence:

1. **shopify-planner** (Opus 4.7) — sync gate + writes `.omc/plans/PLAN.md`
2. **shopify-executor** (Sonnet 4.6) — reads PLAN.md, writes theme files
3. **shopify-verifier** (Opus 4.7) — checks work, auto-fixes up to 2× if needed

## Usage

```
/shopify-add [describe what you want to add]
```

Examples:
- `/shopify-add a testimonials section with 3 cards and large blue headings`
- `/shopify-add a "How it works" section with numbered steps and icons`
- `/shopify-add an eligibility banner above the product section on the homepage`

## Flow

```
You: /shopify-add [request]
        ↓
shopify-planner
  → Identifies relevant files
  → Sync gate: "Have you synced [files]?"
  → You reply: "yes" / "done" / "synced" / etc.
  → Reads current theme files
  → Writes .omc/plans/PLAN.md
  → "Plan written — ready for executor"
        ↓
shopify-executor
  → Reads PLAN.md
  → Creates/edits files in full store files/
  → "Execution complete: [file list]"
        ↓
shopify-verifier
  → Checks all files against plan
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
