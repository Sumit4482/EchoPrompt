# EchoPrompt

**Write AI prompts that work the first time.** Pick a proven template (or describe your idea), fill in the blanks, watch the
live prompt-strength score, then copy into ChatGPT, Claude or Gemini.

- 43 expert templates: writing, work, coding (21), DevOps (5), learning, career, thinking
- `{{variables}}` become fill-in forms, so one good prompt is reusable forever
- Live quality score with the next best fix (no AI needed)
- Markdown / XML / plain output · token estimate · open in ChatGPT or Claude
- Local library with tags, favorites, search, JSON backup, and shareable links
- Optional "Draft / Improve with AI" using **your own** Anthropic, OpenAI or Gemini key
- No account, no backend. Everything lives in your browser.

See [PRODUCT.md](./PRODUCT.md) for the thinking behind it.

## Run it

```bash
npm install
npm run dev      # http://localhost:8080
```

| Command | What it does |
|---------|--------------|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm test` | Unit tests (prompt compiler, variables, scoring, share links) |
| `npm run lint` | ESLint |

## Deploy
It's a static site. Netlify config is included ([netlify.toml](./netlify.toml)); any static host works if unknown
routes fall back to `index.html`.

## Add a template
Edit [`src/data/templates.ts`](./src/data/templates.ts). Use `{{snake_case}}` for anything the user fills in.
A test enforces a score of 65+ on every template, so aim for it: a role, context, constraints and an explicit output format.

## Layout
```
src/lib/prompt.ts   blocks, variables, compile to markdown/xml/plain
src/lib/score.ts    heuristic strength checks
src/lib/store.ts    localStorage-backed state (library, draft, settings)
src/lib/share.ts    URL-safe share encoding
src/lib/ai.ts       optional BYOK clients (browser → provider directly)
src/data/           template catalog
src/pages/          Home (templates) · Builder · Library
```

## Privacy
Prompts, drafts and API keys are stored only in `localStorage`. The app makes no network calls unless you add an API key and
click an AI button, in which case the request goes straight from your browser to that provider.
