# EchoPrompt: Product spec

## Problem
Most people write weak prompts (vague task, no context, no output format, no example) and blame the AI.
Existing "prompt builders" are forms that glue `Tone: friendly` onto a sentence; prompt libraries are static lists
you can't adapt. Neither teaches you anything or gets you to a good result faster.

## Who it's for
Non-expert daily AI users (marketers, PMs, founders, students, engineers) who use ChatGPT/Claude/Gemini several times a week
and repeat similar tasks.

## Positioning
**The fastest way to a prompt that works the first time.** Start from an expert template, fill in the blanks, see what's
missing, copy. No account. Prompts stay on the device.

## Core loop (and the metric)
Template or idea → fill blanks → score/tips → **Copy** (primary success event) → optionally Save.
North-star: *% of builder sessions that end in Copy.* Secondary: returning users who re-open a saved prompt.

## Principles
1. **Zero friction**: no sign-up, no backend, instant. Everything works offline once loaded.
2. **Teach by doing**: the score names the next quick win, so users get better at prompting.
3. **Reusable**: `{{variables}}` turn one good prompt into a form you reuse forever.
4. **Model-agnostic**: Markdown / XML / plain output; open in ChatGPT or Claude with one click.
5. **Private by design**: data in `localStorage`; AI is opt-in with the user's own key, called directly from the browser.

## Features (v2)
| Area | Behaviour |
|------|-----------|
| Templates | 43 curated templates in 7 categories (incl. 21 for coding and 5 for DevOps), searchable. A unit test enforces a score of 65+ on each. Each ships role, context, constraints and format. |
| Builder | 7 blocks: Role, Task, Context, Steps, Examples, Constraints, Output format. Optional blocks added on demand. |
| Variables | `{{name}}` anywhere → auto-generated "Fill in the blanks" form; unfilled ones highlighted in preview. |
| Score | 0-100 heuristic across 8 checks (task clarity, context, format, role, constraints, example, steps, specific wording). Shows the single next best fix. No AI needed. |
| Output | Markdown, XML tags, or plain; token estimate; Copy; Open in ChatGPT / Claude (links under 6k chars). |
| Library | Save, favorite, tag, search, duplicate, delete. JSON import/export for backup & moving devices. |
| Share | Link encodes the prompt (without variable values) in the URL. No server. |
| AI (optional) | BYOK Anthropic / OpenAI / Gemini: "Draft with AI" from a one-line idea, "Improve with AI". Always undoable. |
| Drafts | Working draft auto-persisted; replacing unsaved work asks first. |

## Non-goals (v2)
Accounts, cloud sync, community feed, ratings, hosted AI quota, payments. Removed on purpose: each adds ops cost and
friction before the core loop is proven.

## Risks / open questions
- Score is a heuristic: it rewards structure, not truth. Copy says "strength", never "will work".
- `localStorage` can be cleared → Library page nudges backup; consider File System Access / sync later.
- Provider APIs/CORS and model IDs change; model is user-editable in settings.
- `chatgpt.com/?q=` and `claude.ai/new?q=` are unofficial deep links and may change.

## Roadmap
1. **Measure** (privacy-friendly, aggregate-only analytics) to validate the copy-rate metric.
2. **Test-run**: run the prompt against the user's key and show output side by side; compare variants.
3. **Version history** per prompt; diff on Improve.
4. **Browser extension / side panel**: insert saved prompts into ChatGPT/Claude input.
5. **Optional sync** (end-to-end encrypted) and team libraries: the first paid tier, if retention supports it.
6. Community template submissions via PRs to `src/data/templates.ts`.
