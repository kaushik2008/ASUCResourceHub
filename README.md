# ASUC Resource Hub

One website where a Berkeley student can find any ASUC, Student Union or campus resource by what they need. 12 need-based pages of resource cards, with search, filters and a "suggest a resource" form.

- Product requirements: [docs/PRD.md](docs/PRD.md)
- Design system: [docs/DESIGN.md](docs/DESIGN.md) (Figma: *Berkeley Resource Directory — Bento × Ask-first*)
- Content: [docs/content-plan.md](docs/content-plan.md)

## Run it

Needs Node 22.18 or newer.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site at `localhost:4321` |
| `npm run build` | Static site in `dist/` |
| `npm run check` | Type-check |
| `npm test` | Content, contact-link and search tests |
| `npm run content:import` | Rebuild `src/content/resources.json` from the content plan |

## How it is built

[Astro](https://astro.build), static output. Every page is plain HTML, so each resource is crawlable and the site works without JavaScript apart from search, filters and forms. No UI framework and no CSS framework.

```
docs/                     PRD, DESIGN.md and the content plan
scripts/import-content.mjs  content plan -> resources.json
src/content/              resources.json (cards) and categories.ts (the 12 pages)
src/styles/tokens.css     every color, space, radius and text style from DESIGN.md
src/styles/global.css     layout and components; uses tokens only
src/components/           ResourceCard, Field, Alert, ReportDialog, ...
src/pages/                home, [category], search, suggest, 404
src/lib/                  content loading, search, form handling
```

## Editing content

Cards live in `src/content/resources.json`, generated from `docs/content-plan.md`. To change a card, edit the table row in the content plan, then run `npm run content:import`. A test fails if the two drift apart.

- One record per resource. A resource on two pages is one record with two `placements`; a placement can override a field (for example a different description) for its page.
- A cell of `—` means "no data" and the field is hidden on the card.
- `⚠️` in a title sets `needs_verification`, which shows a warning on the card.
- `last_verified` comes from the "Last verified" line at the top of the content plan. `owner` is empty until page owners are named.

## Search and the Ask bar

Search runs in the browser over the card database only ([src/lib/search.ts](src/lib/search.ts)). It is typo-tolerant and maps plain-language questions ("I can't afford groceries") to the words cards use. Results are always cards, each linking to its source and its page. A question that suggests self-harm or danger shows the four crisis numbers first. Questions travel in the URL fragment, so they are never sent to a server.

This covers PRD F6 and the F11 guardrails without a language model. Connecting the Berkeley Goggles assistant is still open (see below).

## Configuration

Copy `.env.example` to `.env`.

- `SITE_URL`: the public URL, for canonical links.
- `PUBLIC_FORMS_ENDPOINT`: where the Suggest and Report forms POST JSON. While it is empty the forms run in preview mode and say so on the page; nothing is stored.
- `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_KEY`: when both are set, the forms insert into Supabase instead (see below). Use the publishable (anon) key only.

- `BASE_PATH`: only when the site is served from a sub-path. Internal links go through `url()` in `src/lib/paths.ts`, so use it for any new link.

The site name is set once in `src/config.ts`.

## Deploying

`.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `main` (or from the Actions tab). One-time setup: repo Settings → Pages → Source: **GitHub Actions**. The workflow sets `SITE_URL` and `BASE_PATH` itself.

### Storing form submissions in Supabase

1. In your Supabase project, run `supabase/migrations/20261129000000_submissions.sql` in the SQL Editor. It creates a `submissions` table that site visitors can insert into but not read.
2. In this repo, add two Actions variables (Settings → Secrets and variables → Actions → Variables): `SUPABASE_URL` (Project URL) and `SUPABASE_PUBLISHABLE_KEY` (publishable/anon key, from Project Settings → API). Never use the secret or service_role key.
3. Push to `main` or re-run the workflow. Suggestions and reports then appear in Table Editor → `submissions`, with the form fields in `data`.

### Chat assistant

Every page has an **Ask for help** button (PRD F11). The browser finds matching cards with the same search as the Ask bar, then the `assistant` Supabase Edge Function (`supabase/functions/assistant/index.ts`) asks Claude to answer from those cards only. Answers cite cards as `[[card-id]]`, which the site turns into links. Messages that suggest danger show the crisis numbers without calling the AI. If the function isn't deployed or fails, the chat lists matching cards instead.

To turn it on:

1. Get an API key at [console.anthropic.com](https://console.anthropic.com) (needs billing; the default model is Claude Haiku, which is cheap).
2. In Supabase: **Edge Functions → Secrets**, add `ANTHROPIC_API_KEY`. Optional: `ALLOWED_ORIGINS` (e.g. `https://wolf9999.github.io`) so only the site can call it, and `ANTHROPIC_MODEL`.
3. Deploy the function, named `assistant`, with JWT verification off:
   - Dashboard: **Edge Functions → Deploy a new function → Via Editor**, name it `assistant`, paste `supabase/functions/assistant/index.ts`, deploy, then turn off **Verify JWT** in its settings.
   - Or CLI: `supabase functions deploy assistant --project-ref <ref>` (`supabase/config.toml` already turns JWT verification off).

The site finds the function from `SUPABASE_URL`, so no new GitHub variable is needed.

## Still open

From the PRD and DESIGN.md:

- Site name, logo and domain (`[Site name]` is a placeholder).
- Whether the Ask bar calls a shared Berkeley Goggles assistant.
- Moving content from JSON in the repo to a CMS or Airtable so non-engineers can edit without a deploy.
- Structured hours, which the "Open now" filter (P1) needs.
- Page owners, analytics and the weekly link checker.
