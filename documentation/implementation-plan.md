# Implementation Plan | vedad-dizdarevic.dev

How to build the site described in [project-scope.md](project-scope.md) with the stack in [tech-stack.md](tech-stack.md).

## Approach

1. **Walking skeleton first.** Get a one-line page live on the real domain, through the real pipeline (S3 → Worker → Cloudflare, deployed by CI), before building any features. Every later phase ships through that path, so infrastructure problems surface in week one, not at launch.
2. **Quality gates early.** Lighthouse, accessibility and security-header checks go into CI as soon as there is a page to test, and the build fails when they regress.
3. **Content in parallel.** Writing case studies, drawing diagrams and porting the CV take longer than the code. Start them in Phase 0 and keep them running alongside the build.
4. **Small PRs on `main`.** Each task below is roughly one PR. `main` is always deployable.
5. **Two repositories.** The app (site, Worker, Lambda, CV, diagrams, tests) lives in `app/`; Terraform lives in a separate `infra/` repo next to it. Throughout this plan, `infra/bootstrap` and `infra/main` mean the `bootstrap/` and `main/` stacks in the **infra repo**, and every Terraform task, plan, apply and IaC scan runs in that repo's CI. The app repo's CI only builds, tests and deploys content.

## Phase overview

| Phase | Outcome | Depends on |
|---|---|---|
| 0. Prerequisites | Accounts, domain, decisions, content inputs started | — |
| 1. Repositories and bootstrap | App and infra repos, tooling, Terraform state, CI identities | 0 |
| 2. Walking skeleton | Placeholder page live on the domain via CI, headers in report-only | 1 |
| 3. Design system and layout | Mobile-first tokens, layout, header CTAs, dark mode, EN/DE routing | 2 |
| 4. Content sections | Hero, case studies, skills, about, work with me, how this site is built | 3 |
| 5. CV from Typst | EN + DE PDFs built in CI, linked from the site | 1 (can run alongside 3–4) |
| 6. Contact form | Worker → Lambda → SES with Turnstile | 2, SES production access |
| 7. Email and DNS | Mailbox, SPF/DKIM/DMARC | 1 |
| 8. SEO and social | Sitemap, `hreflang`, JSON-LD, OG images | 4 |
| 9. Hardening and quality gates | CSP enforced, all gates green, legal pages | 4, 6, 8 |
| 10. Monitoring and operations | Uptime, alarms, budget, key rotation, runbook | 2, 6 |
| 11. Launch | Checklist complete, link shared | all |

---

## Phase 0: Prerequisites

### Decisions to confirm

| Decision | Default in this plan | Notes |
|---|---|---|
| CI platform | GitHub Actions | Switch to GitLab CI if the flagship repos live on GitLab; the pipeline steps are identical |
| Domain registrar | Keep current registrar, point nameservers to Cloudflare | Or transfer to Cloudflare Registrar (at-cost pricing) |
| Mailbox provider | Purelymail | Needed before DMARC goes to `p=reject` |
| Diagram tool | **React Flow** (`@xyflow/react`) with AWS Architecture Icons | Decided in Phase 0 (replaces D2). Interactive, mounted by a module script (no Astro island), higher JS budget on diagram pages only; see [tech-stack.md](tech-stack.md#diagrams) |
| Lambda runtime | Node.js (current LTS), TypeScript | **Confirmed.** Same language as the Worker and site |
| Third case study | sorted.onl + rainalert.live, plus optionally this site | This site makes a natural third |

### Accounts and access

- [x] AWS account with MFA on root; an admin IAM Identity Center user for local work (no root usage)
- [x] Cloudflare account with MFA; domain (registered at Namecheap) added as a zone; nameservers switched at the registrar (verified with `dig`)
- [x] GitHub account with MFA
- [x] Uptime monitoring account: Better Stack, monitor created for `https://vedad-dizdarevic.dev` (expect alerts until the Phase 2 skeleton is live; add the `/de/` and keyword checks in Phase 10)
- [x] Mailbox provider account: Purelymail, `hello@vedad-dizdarevic.dev` live

### Start early (long lead times)

- [x] **SES production access** for `eu-central-1` (granted; out of the sandbox)
- [x] **Content inputs** (see [Content inputs](#content-inputs) at the end): case study notes, screenshots _(Audited 2026-11-09: all case study notes and screenshots delivered; only the optional photo is missing)_

### Done when

Domain resolves through Cloudflare, all accounts exist with MFA, and the decisions table has no open rows.

---

## Phase 1: Repositories and bootstrap

### Repository layout

Two sibling folders under `vedad-dizdarevic.dev/`, each its own git repo with a protected `main`:

```
vedad-dizdarevic.dev/
├── app/                          # app repo
│   ├── CLAUDE.md
│   ├── README.md
│   ├── documentation/            # project-scope, tech-stack, implementation-plan, roadmap, runbook
│   ├── site/                     # Astro project
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── content/          # case studies (MDX), per language
│   │   │   ├── diagrams/         # React Flow nodes/edges as typed data, AWS icon SVGs
│   │   │   ├── i18n/             # UI strings EN/DE
│   │   │   ├── layouts/
│   │   │   ├── pages/            # / and /de/
│   │   │   └── styles/           # global.css: Tailwind import, @theme tokens, base layer
│   │   ├── public/               # fonts, favicon, robots.txt
│   │   └── astro.config.mjs
│   ├── worker/                   # Cloudflare Worker (TypeScript)
│   │   ├── src/
│   │   ├── test/
│   │   └── wrangler.toml
│   ├── lambda/
│   │   └── contact/              # contact form handler (TypeScript)
│   ├── case-studies/             # source notes per project: cs_sorted/, cs_rainalert/, cs_vedad-dizdarevic-dev/ (notes + screenshots/{light,dark}); written up as MDX in site/src/content/
│   ├── cv/
│   │   ├── template.typ
│   │   ├── data.yaml             # CV content, EN + DE
│   │   ├── fonts/
│   │   └── reference/            # existing PDFs (currently loose in cv/), removed after the port
│   ├── tests/
│   │   ├── e2e/                  # Playwright (layout, screenshots, a11y)
│   │   └── smoke/                # post-deploy checks against the live site
│   └── .github/workflows/        # build, test, deploy site + Worker
└── infra/                        # infra repo
    ├── bootstrap/                # state bucket + CI OIDC roles (applied once, locally)
    ├── main/                     # everything else
    └── .github/workflows/        # fmt, validate, Trivy/Checkov, plan, apply
```

### Tasks

- [x] Both repos are initialised locally (`app/` on `main`, `infra/` on `main`); create the two remote repos (both public, as of 2026-11-02: branch protection is unavailable on private repos on the free plan) and protect `main` in each (PR required, 0 approvals since this is a solo repo, required status checks, admins included, linear history)
- [x] Move existing CV PDFs to `cv/reference/`
- [x] Tooling: Node.js LTS pinned via `.nvmrc`, pnpm workspaces for `site`, `worker`, `lambda/contact`; Typst version pinned in CI. In the infra repo: Terraform at the latest release (the `.terraform-version` pin was removed in infra #26, 2026-12-28)
- [x] Editor and lint config: Prettier (with `prettier-plugin-tailwindcss`), ESLint, `.editorconfig` and `pre-commit` hooks (formatting, trailing whitespace, secret scanning with gitleaks) in the app repo; `terraform fmt`, `.editorconfig` and the same `pre-commit` hooks in the infra repo
- [x] `README.md` in each repo: what the repo is, how to run locally, how deploys work (the app README links to the infra repo and back)
- [x] **`infra/bootstrap`** in the infra repo (applied locally, once):
  - S3 bucket for Terraform state (versioning, encryption, Block Public Access, TLS-only policy)
  - GitHub OIDC identity provider (already existed in the shared AWS account, so referenced by a data source) and CI roles, each with trust limited to one repo and ref. New repos get **immutable OIDC subjects** (`repo:<owner>@<ownerId>/<repo>@<repoId>:...`), so trust pins the numeric owner and repo IDs, not names:
    - infra repo, `main`: apply role; infra repo, PRs: plan-only role
    - app repo, `main`: deploy role (write to the site bucket only; no access to Terraform state)
- [x] **`infra/main`** skeleton: backend config (`use_lockfile = true`), providers (`hashicorp/aws` in `eu-central-1`, `cloudflare/cloudflare`), variables, default tags
- [x] Cloudflare API tokens, one per repo, stored as CI secrets: _(Audited 2026-11-09: both tokens are set)_
  - [x] infra repo (`CLOUDFLARE_API_TOKEN` secret): this zone's DNS, zone settings, rules and Turnstile. Web Analytics management returned 403 even with Account Settings Edit and Account Analytics Read, so it is not managed in Terraform for now (see Phase 10)
  - [x] app repo (`CLOUDFLARE_API_TOKEN` secret): Account Workers Scripts Edit; Zone Workers Routes Edit and Cache Purge. If the first deploy fails with a 403 on an account lookup, add Account Settings Read
- [x] Hand-off from infra to app: after the first apply, copy the non-secret outputs (site bucket name, deploy role ARN, Cloudflare zone ID) into app repo Actions variables (done: `SITE_BUCKET`, `AWS_DEPLOY_ROLE_ARN`, `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_ACCOUNT_ID`, `TURNSTILE_SITE_KEY`, `AWS_REGION`)
- [x] First CI workflows: app repo (install, lint, gitleaks); infra repo (`terraform fmt -check` + `validate`, gitleaks, and `terraform plan` through OIDC)

### Done when

Both repos exist with protected `main`, app CI runs lint on PRs, and `terraform plan` for `infra/main` runs in the infra repo's CI through OIDC with no stored AWS keys.

---

## Phase 2: Walking skeleton

Goal: a placeholder page served at `https://vedad-dizdarevic.dev` through the final architecture, deployed by CI.

### Infrastructure (`infra/main`, infra repo)

- [x] Site bucket in `eu-central-1`: private, Block Public Access, versioning, SSE-S3, lifecycle rule expiring noncurrent versions after 30 days
- [x] Bucket policy: TLS only; read allowed only for the Worker IAM user; write only for the app repo's CI deploy role
- [x] Worker IAM user (access key rotated 2026-11-09 by `rotate-key.yml` and stored as Worker secrets; rotated automatically from 80 days) with `s3:GetObject` on the site bucket (later also `lambda:InvokeFunctionUrl` on the contact function, Phase 6); access key created and stored as Worker secrets (`wrangler secret put`), never in Terraform state outputs or the repo
- [x] Cloudflare zone settings: SSL **Full (strict)**, Always Use HTTPS, minimum TLS 1.2, TLS 1.3 on, HTTP/3 on, Brotli on
- [x] DNS: apex and `www` proxied records (the Worker route handles requests)
- [x] Redirect Rule: `www` → apex (301, path and query preserved)

### Astro placeholder

- [x] Astro 7 project in `site/` (needs Node >= 22.23.4), static output, `trailingSlash: 'always'`, `build.format: 'directory'`, `build.inlineStylesheets: 'never'`
- [x] Tailwind CSS v4: install `tailwindcss` + `@tailwindcss/vite`, add the Vite plugin in `astro.config.mjs`, create `src/styles/global.css` with `@import "tailwindcss";`, import it in the base layout
- [x] One page (`/`) and a custom `404.html`

### Worker v1

- [x] Route `vedad-dizdarevic.dev/*` (in `wrangler.toml`; takes effect on the first deploy)
- [x] Path mapping: `/` → `index.html`, `/foo/` → `foo/index.html`, `/foo` → 301 to `/foo/` when `foo/index.html` exists
- [x] Fetch from `https://<bucket>.s3.eu-central-1.amazonaws.com/<key>` signed with `aws4fetch`; stream body; pass through `Content-Type`, `ETag`, `Last-Modified`
- [x] S3 `403`/`404` (a private bucket without `s3:ListBucket` answers 403 for a missing key) → serve `404.html` with status 404; S3 `5xx` → 502 with a minimal error page
- [x] Only `GET` and `HEAD` for static paths; everything else 405
- [x] Cache rules via the Cache API:
  - `/_astro/*` (content-hashed): `Cache-Control: public, max-age=31536000, immutable`
  - HTML: short edge TTL, `Cache-Control: public, max-age=0, must-revalidate` for browsers; purged on deploy
  - PDFs, fonts, images: 1 day
- [x] Security headers module with all six headers; CSP sent as **`Content-Security-Policy-Report-Only`** for now
- [x] Vitest tests (`@cloudflare/vitest-plugin`; `vitest-pool-workers` is deprecated): path mapping, 404 handling, method handling, header presence, caching

### Pipeline v1

- [x] Infra repo PR workflow: `terraform fmt -check`, `validate`, Trivy/Checkov, `terraform plan` as a PR comment _(Audited 2026-11-09: `ci.yml` (fmt, validate, Trivy, Checkov, gitleaks) and `plan.yml` (sticky plan comment))_
- [x] Infra repo `main` workflow: `terraform apply` (protected `production` environment; manual approval is optional at this size) _(Audited 2026-11-09: `apply.yml` behind the `production` environment; refuses a plan that deletes or replaces anything unless re-run with `allow_destroy`)_
- [x] App repo PR workflow: `site` (astro check + build) and `worker` (typecheck + tests) jobs. Add both to the required checks in branch protection after their first green run
- [x] App repo `main` workflow (`.github/workflows/deploy.yml`; the job has no `environment:` because the deploy role trusts only the `refs/heads/main` OIDC subject), in order:
  1. Build site
  2. Upload to S3 in two passes: hashed assets (`/_astro/`) first **without** `--delete`, then everything else with `--delete` excluding `/_astro/` (old hashed assets stay available to cached HTML; pruned by a lifecycle rule or a scheduled job)
  3. `wrangler deploy`
  4. Cloudflare cache purge (purge everything is fine at this size)
  5. Smoke test (`tests/smoke`): `200` on `/`, `404` on a random path, `301` from `www`, `301` from `http`, all six headers present
- [x] Concurrency control in each repo (app deploy done; infra apply pending): one deploy (or apply) at a time, newer runs cancel queued ones. Apply never cancels a run in progress _(Audited 2026-11-09: app `deploy.yml` and infra `apply.yml` never cancel a run in progress; PR workflows cancel older runs)_

### Done when

A commit to `main` changes the live placeholder within minutes, the smoke test passes, and the bucket returns `403` when accessed directly. **Met for the app side on 2026-11-03** (first deploy green); the infra pipeline items above are still open.

---

## Phase 3: Design system and layout

### Tasks

- [x] **Design tokens** in `@theme` (`styles/global.css`): brand palette, font families, fluid type scale and spacing with `clamp()`, radii, focus ring
- [x] **Semantic colour tokens** (`bg`, `fg`, `muted`, `accent`, `border`) whose values switch with `light-dark()` (dark by default since 2026-11-06, whatever the device setting; light through the header switch added 2026-11-05), so components use `bg-bg text-fg` rather than `dark:` on every element
- [x] `@tailwindcss/typography` added via `@plugin`; prose styles mapped to the semantic tokens for case study MDX
- [x] Check colour contrast for both themes (WCAG AA minimum, AAA for body text where possible)
- [x] **Fonts:** pick at most two families, self-host via Fontsource, subset to Latin + Latin Extended (German characters), `font-display: swap`, preload the body font
- [x] **Base layer** (`@layer base`): Tailwind's Preflight reset plus readable measure (~65–75ch), visible focus states (`focus-visible:`), `motion-safe:`/`motion-reduce:` for any animation
- [x] **Layout:** mobile-first single column at ~360px using unprefixed utilities; `md:`/`lg:` and container-query variants (`@container`, `@md:`) for wider screens
- [x] Keep components in Astro files with utilities; extract repeated patterns into components, not `@apply` classes
- [x] **Header with CTAs:** name, section nav, language switch, and Contact / CV / GitHub / LinkedIn reachable on every screen; on mobile a compact sticky header or bottom bar; works without JavaScript _(In progress: name, section nav, language switch, Contact, GitHub and LinkedIn done, works without JS. The CV link follows with the CV, Phase 5.)_ _(Audited 2026-11-09: the CV link is in the header and the hero since Phase 5)_
- [x] **Footer:** links, "How this site is built", Impressum, Datenschutz _(In progress: copyright, GitHub and LinkedIn done. "How this site is built" links to the `this-site` case study since 2026-11-07; The Datenschutz link is live; there is no Impressum (decided 2026-11-09).)_ _(Audited 2026-11-09: links, 'How this site is built' and Datenschutz are live; there is no Impressum)_
- [x] **i18n:** Astro i18n routing with `defaultLocale: 'en'`, `locales: ['en', 'de']`; `/` English, `/de/` German; UI strings in `src/i18n/{en,de}.ts`; language switch links to the equivalent page; `<html lang>` set per page
- [x] **Geo-based first language** (DE, AT, CH, LU, LI to `/de/`, everyone else English): in the Worker, no cookie; see tech-stack.md, Cloudflare Worker, item 5
- [x] Skip-to-content link, semantic landmarks, heading hierarchy
- [x] Favicon set (SVG + PNG fallback) and `site.webmanifest` _(sources in `site/icons-src/` (`icon.svg` for the ICO, `icon-full-bleed.svg` for the Apple and manifest PNGs, mark in the maskable safe zone); `public/favicon.svg` is its own source. PNGs and `favicon.ico` are rendered with headless Chromium. Edit the SVG, regenerate, commit. Redrawn on 2026-11-06 as the "selection" mark: corner brackets and a V.)_

### Components to build

`Header`, `Footer`, `LanguageSwitch`, `Section`, `CaseStudyCard`, `CaseStudyLayout`, `Diagram` (responsive SVG + full-size link), `SkillGroup`, `CTAButton`, `ExternalLink`

_Built (Phase 3): all of the above. `CaseStudyLayout` is in `layouts/`; `Diagram` takes a static SVG for now, and Phase 4 decides how React Flow renders into it. Components that sit inside MDX prose are marked `not-prose`._

### Done when

Placeholder sections render correctly at 360, 390, 768 and 1280px in both themes and both languages, with no horizontal scroll and Lighthouse accessibility at 100.

**Status: met (2026-11-04).** `tests/e2e` (Playwright + axe, run in CI as the `e2e` job) checks 360/390/768/1280px × light/dark × EN/DE: no horizontal scroll, Contact and the language switch reachable, header touch targets ≥44px, zero axe violations (also with the menu open and on the 404 page), menu works without JS, skip link, no inline scripts or styles. A one-off Lighthouse mobile run on `/` and `/de/` scored 100 in all four categories. Lighthouse in CI with budgets is still Phase 9.

---

## Phase 4: Content sections

Single page with anchored sections, plus a detail page per case study.

### Hero

- [x] Name, role (Cloud & DevOps Engineer), one-line positioning in the owner's wording (IaC, platform architecture, containerization, Kubernetes orchestration); the 3D/CGI background moved to About on 2026-11-05
- [x] Clear availability line: open to full-time roles and freelance work
- [x] Primary CTAs: Contact, Download CV _(Contact, GitHub and LinkedIn done; the CV button renders once `CV_URL` in `site/src/data/site.ts` is set, Phase 5)_ _(Audited 2026-11-09: the hero and header link the CV in the page language)_
- [x] EN + DE

### Case studies

- [x] Content collection schema (`src/content.config.ts`): title, summary, problem, stack (list), decisions (list of `{decision, why}`), outcome metrics, repo URL, live/visual links, diagram reference, language  _(Done: `site/src/content.config.ts`; one MDX file per language in `site/src/content/case-studies/{en,de}/<slug>.mdx`, the language is the folder, `draft: true` hides an entry from production builds; a generic draft `example` entry exists only to test the layout, delete it when the first real case study lands.)_
- [x] Case study 1: **sorted.onl** _(English merged in #19 and rewritten DevOps-first as a live, commercially available product with the sorted.onl link; German and the diagram pending. Demo-data screenshots as light/dark pairs in "The workload"; repo is private, so the page says so. Needs an infrastructure screenshot (pipeline run, plan summary or Grafana); the Grafana prod screenshot is a placeholder to be retaken, with the Uptime panel fixed.)_
- [x] Case study 2: **rainalert.live** _(Audited 2026-11-09: RainAlert, EN and DE (#54, #55))_
- [x] Case study 3 (optional): **this site** _(Audited 2026-11-09: `this-site`, EN and DE (#60))_
- [ ] Case study 4 (post-launch, in progress): **WhoCalledBack** _(Teaser with `stage: 'in-progress'`, EN and DE (#140); updated 2026-11-13 from the owner's notes (#146): Phase 1 on the Pi, the whocalledback.com coming-soon page, a problem log; "Where it stands" as a `StatusTrack` (#148). Open until the AWS phase is live and the page becomes a full case study.)_
- [x] Each has: problem in 1–2 sentences, architecture diagram, stack, 2–3 decisions with trade-offs (cost, security, reliability), outcome, links to repo and something live (pipeline run, Grafana screenshot) _(Audited 2026-11-09: private repositories say so instead of linking; the live evidence is pipeline and dashboard screenshots)_
- [x] Cards on the main page, full write-up on `/projects/<slug>/`  _(Done: cards in the work section, pages at `/projects/<slug>/` and `/de/projects/<slug>/`, language switch and hreflang only for translations that exist.)_
- [x] German versions: at least summaries on the cards; full translations optional at launch _(Audited 2026-11-09: all three case studies are fully translated)_

### Diagrams

- [x] **Spike first (½ d), done 2026-11-05:** `@astrojs/react` + `@xyflow/react` in Astro with one diagram; measure gzipped JS, confirm it works under the report-only CSP (no inline-style violations; try `client:only="react"`), decide the diagram-page JS budget
  _Result: `@astrojs/react` and `client:only` fail the CSP (Astro's island wrapper emits an inline script, an inline `<style>` and a `style` attribute). Use a plain module script instead (`site/src/diagrams/mount.ts`): it mounts React Flow when the diagram scrolls into view, so there is no inline code and `script-src 'self'` / `style-src 'self'` stay unchanged. Cost on a diagram page: about 128 KB gzipped (React Flow 60, react-dom 64, loader and CSS 4); pages without a diagram load none of it. Proposed diagram-page JS budget: 140 KB gzipped. Mobile: the diagram keeps a readable width inside a keyboard-focusable, sideways-scrolling wrapper, because shrinking it to 360px makes the text about 5px. `tests/e2e/diagram.spec.ts` enforces the production CSP and fails on any violation._
- [x] Diagram component renders typed nodes/edges from `site/src/diagrams/`; AWS Architecture Icons stored locally as SVGs; hydrated only where used _(Done in #20: `ArchitectureDiagram.astro` + `mount.ts`, loaded when the diagram scrolls into view; the 10 icons are unmodified, release 07312026. Brand logos (GitHub, Cloudflare) are used unmodified; open: check the AWS, GitHub and Cloudflare usage terms.)_
- [x] Light/dark: node and edge colours use the semantic tokens _(axe passes in both themes)_
- [x] Each diagram has a text alternative (short description of the flow) and a static fallback image for `<noscript>` and pre-hydration _(Text alternative done in `<details>`, EN only; the DE text and the static fallback image are open.)_ _(Audited 2026-11-09: EN and DE text alternatives for all four diagrams; no-JS fallback in #105, so merge #105 before this change)_
- [x] Mobile: fit-to-view on load, touch pan/zoom doesn't trap page scroll; complex diagrams get a simplified layout _(Done differently: below 640px the diagram keeps a readable width in a sideways-scrolling, keyboard-focusable wrapper instead of a second layout; drag-pan is for a fine pointer only; on desktop the figure is wider than the text column.)_

### Skills

- [x] Grouped by area: Cloud, IaC, CI/CD, Containers, Observability (plus others as needed); no bars or percentages _(Eight groups from the CV's Technical Skills, October 2026, in `site/src/data/skills.ts`: platform first, application stack and ways of working last; Stripe and Windows left out)_
- [x] DevOps diploma shown _(Certifications block under Skills: claims plus verification links, PDFs not published; AWS SAA shown as in progress)_
- [ ] Sourced from `cv/data.yaml` if the shared-data option is taken (Phase 5) _(Audited 2026-11-09, still open: optional; the skills live in `site/src/data/skills.ts`, the CV in `cv/data.yaml`)_

### About

- [x] Short path from 3D/CGI to DevOps (live in EN and DE: decade in 3D/CGI and render pipelines, DataScientest diploma July 2024, Sorted and this site as proof, AWS SAA in progress, games/books/bike/coffee; languages from the CV since 2026-11-07, English and German at C1 since 2026-12-03), what you're aiming for, languages, a line of personality (games, books, biking, coffee) _(Audited 2026-11-09: live in EN and DE)_
- [ ] Optional photo (optimized, with alt text) _(Audited 2026-11-09, still open: no photo on the site)_

### Work with me

- [x] Separate from the job pitch: what you offer, problems you solve, how fast you can start, how to begin a conversation _(Audited 2026-11-09: `WorkWithMe.astro`: status panel and a services grid)_
- [x] CTA to the contact form (Phase 6) or a booking link _(Audited 2026-11-09: the email button and the contact form below it; no booking tool)_
- [x] EN + DE _(Audited 2026-11-09: both languages)_
- [x] Services grid covers every project that runs somewhere _(2026-11-16, #152: WhoCalledBack added as a fourth column, with CI/CD and security dots only; the grid keeps the phone layout up to 64rem)_
- [x] Service rows describe the work in general, never one project _(2026-11-16, #154, the owner's rule: "AWS cost reduction" with Sorted's 64% became "AWS cost optimization", with dots for Sorted and this site; a unit test checks it)_

### How this site is built

- [x] Architecture diagram of this site (Cloudflare → Worker → S3, contact flow) _(Built as a third case study, `this-site` (EN, DE), decided 2026-11-07: diagram `site-platform` with paths Requests, Contact and alerts (planned, dashed), Deploys)_
- [ ] Key decisions: Worker over CloudFront/public S3, Cloudflare free plan, `eu-central-1`, Typst CV, security headers _(Done except the Typst CV, which comes with Phase 5: six decision sections with Gained | Price ledgers, a problem log and seven Limitations)_ _(Audited 2026-11-09, still open: six decision sections exist; the Typst CV is not one of them)_
- [ ] Live evidence: CI status badge, Lighthouse scores, securityheaders.com grade, link to the repo _(Both repos linked. A badge image from GitHub would need a CSP exception; Lighthouse scores and the securityheaders.com grade come with Phase 9, after the CSP is enforced)_ _(Audited 2026-11-09, still open: both repos are linked; Lighthouse scores and the securityheaders.com grade (A+) are not on the page yet (next-steps item 8))_

### Done when

All sections exist with real content in English, hero / work with me / contact exist in German, and every external link resolves.

---

## Phase 5: CV from Typst

Can run alongside Phases 3–4.

### Tasks

- [x] Define `cv/data.yaml` schema: personal info, summary, experience, projects, skills, education (including the DevOps diploma), languages; each text field with `en` and `de`
- [x] Port content from `cv/reference/Vedad_Dizdarevic_CV_{EN,DE}_1026.pdf` into `data.yaml`
- [x] `cv/template.typ`: reads the YAML, takes `lang` as an input (`typst compile --input lang=de`)
- [x] Match or improve the layout of the reference PDFs; fonts committed in `cv/fonts/` and passed via `--font-path`
- [x] PDF metadata: title, author, language
- [x] CI: compile both languages, fail the build on errors, copy outputs to `site/public/cv/` as `Vedad_Dizdarevic_CV_EN.pdf` and `Vedad_Dizdarevic_CV_DE.pdf`
- [x] Site links the CV in the current page language
- [x] Projects match the case studies _(The `projects:` list is hand-written; WhoCalledBack added on 2026-11-13 (#147), marked in progress. Both PDFs still 2 pages; the German page 2 is full, so the next entry needs a cut.)_
- [ ] Optional: site's skills/experience read `cv/data.yaml` (Astro can import YAML via a loader) _(Audited 2026-11-09, still open: optional, not planned)_
- [x] `cv/reference/` is local only (git-ignored since 2026-11-08); delete the local copies once both PDFs are approved

### Done when

Both PDFs build in CI, look at least as good as the reference versions, and download from the site in the right language.

---

## Phase 6: Contact form

### Flow

```
Browser form ──POST /api/contact──▶ Worker ──verify Turnstile──▶ Cloudflare siteverify
                                      │
                                      └──SigV4 POST──▶ Lambda function URL (AWS_IAM auth) ──▶ SES ──▶ your inbox
```

### Infrastructure

- [x] SES domain identity in `eu-central-1` with DKIM (CNAMEs in Cloudflare DNS via Terraform), custom MAIL FROM subdomain
- [x] SES production access (requested in Phase 0)
- [x] Lambda function (Node.js LTS, arm64, 128 MB, short timeout), function URL with **`AWS_IAM`** auth
- [x] Lambda role: `ses:SendEmail` limited to the verified identity, CloudWatch Logs with 30-day retention
- [x] Worker IAM user gets `lambda:InvokeFunctionUrl` on this function only
- [~] Lambda reserved concurrency set low (e.g. 2) as a cost and abuse cap (not possible: AWS rejects a reservation on this account; Turnstile and the rate limit are the brakes)
- [x] Turnstile widget managed in Terraform; site key in the site build, secret key as a Worker secret

### Worker

- [x] `POST /api/contact` only; reject other methods
- [x] Validate `Origin` header matches the site
- [x] Verify Turnstile token server-side before anything else
- [x] Honeypot field check; size limit on the body
- [x] Rate limit per IP (Cloudflare rate limiting rule on `/api/contact`)
- [x] Forward validated JSON to the Lambda URL, signed with `aws4fetch` (service `lambda`)

### Lambda

- [x] Validate fields (name, email, message, type: job / freelance / other, language); length limits
- [x] Send a plain-text email to your inbox with `Reply-To` set to the sender (no auto-reply to the sender, to avoid becoming a spam relay)
- [x] Structured logging without storing message bodies
- [x] Unit tests for validation and the SES call (mocked)

### Form (site)

- [x] Posts JSON through a small script, with inline success and error states. Hidden without JavaScript, because Turnstile needs it; the email address is the fallback
- [x] Labels, error messages, success state in EN and DE
- [x] Short privacy note linking to the Datenschutz page (the note is live; the link comes with the legal pages)

### Done when

Done 2026-11-08: a real message arrived and a reply reached the sender.

A real submission from the live site arrives in your inbox, spam submissions without a valid Turnstile token are rejected at the Worker, and direct calls to the Lambda URL without a signature return `403`.

---

## Phase 7: Email and DNS

- [x] Mailbox provider (Purelymail) set up for `hello@vedad-dizdarevic.dev`, live. Records were created by hand in Cloudflare (MX, SPF, DKIM CNAMEs, ownership TXT, DMARC CNAME), so they were **imported into Terraform state** (2026-11-02) rather than recreated. Gotcha: Cloudflare returns TXT content wrapped in quotes, so TXT `content` in Terraform is written with escaped quotes (otherwise a permanent diff). The live MX priority is 50 (Purelymail's docs); the Terraform record matches it. The leftover `autoconfig` CNAME and `_autodiscover` SRV records are not in Terraform yet
- [x] Removed the leftover Namecheap forwarding SPF record; one SPF record remains (`include:_spf.purelymail.com`). Two SPF records on one name would be invalid and fail with `permerror`
- [x] DMARC replaced by hand: Purelymail's `_dmarc` CNAME removed, own TXT record `v=DMARC1; p=none; rua=mailto:hello@vedad-dizdarevic.dev` in place (verified with `dig`). Imported into Terraform with the other mail records (2026-11-02)
- [x] MX records in Cloudflare DNS via Terraform
- [x] SPF: one record covering the mailbox provider and SES (`include:amazonses.com` for the MAIL FROM domain) _(Audited 2026-11-09: the apex record covers Purelymail; SES sends from the custom MAIL FROM domain `mail.` with its own `include:amazonses.com` record)_
- [x] DKIM for the mailbox provider and SES _(Audited 2026-11-09: three Purelymail CNAMEs and three SES CNAMEs in Terraform)_
- [x] DMARC: start at `p=none` with `rua` reports to an address you read; move to `p=quarantine`, then `p=reject` once reports show only aligned mail (typically 2–4 weeks) _(2026-11-10: `p=none` since 2026-11-02, `p=quarantine` since 2026-11-10 (infra #21; the owner chose to go ahead after 8 days, the plan said about 2 weeks). Reports so far show only aligned mail. `p=reject` since 2026-12-28 (infra #25). The policy is a Terraform variable (`dmarc_policy`))_
- [x] Send test mail to Gmail and Outlook; check headers for SPF/DKIM/DMARC `pass` _(2026-11-10: Purelymail mail to Gmail and to Outlook: SPF, DKIM, DMARC pass (Outlook `compauth=pass`); the contact form through SES: DKIM aligned on `vedad-dizdarevic.dev`, SPF aligned on `mail.vedad-dizdarevic.dev`, DMARC pass, also under `p=quarantine`. **Deliverability to Outlook is not clean:** Outlook rates mail from `hello@` at SCL 5 and a fresh Hotmail account filed a realistic first message in Junk, although everything authenticates; the Inbox result on another account came only from its trusted-sender list. A new domain on a shared IP; time and replies fix it, DNS does not. See next-steps.md)_
- [ ] Optional: MTA-STS and TLS-RPT records _(Audited 2026-11-09, still open: optional; no `_mta-sts` or `_smtp._tls` record exists)_

### Reading DMARC reports

DMARC is at `p=none` with `rua=mailto:hello@vedad-dizdarevic.dev` (set 2026-11-02). Receivers such as Google, Microsoft and Yahoo send **aggregate reports**: daily gzipped/zipped XML attachments that list, per sending IP, the message count and the SPF and DKIM results (pass/fail, aligned or not) for mail claiming to be from the domain. They contain no message content. Small receivers often send nothing, and a quiet domain may get no report on days without mail.

**What to check in each report:**
- Every source IP belongs to a sender you control (Purelymail now, SES after Phase 6)
- Each of those senders shows SPF **or** DKIM as `pass` **and aligned** with the From domain
- Any unknown IP that fails both is either spoofing or a forgotten service. Spoofing is the reason to enforce. A forgotten service must be fixed (or added to SPF/DKIM) before enforcing

**Decision rule for tightening the policy:**

| Move | When |
|---|---|
| `p=none` → `p=quarantine` | At least ~2 weeks of reports (target ~D13), every legitimate source aligned, and a test mail from Purelymail has passed in Gmail and Outlook headers |
| `p=quarantine` → `p=reject` | Reports since the last change show only aligned mail, **including SES** (send a test contact-form message after Phase 6 and confirm it in a later report). Target D23 |
| Stay put | A legitimate source fails alignment, or SES isn't live yet. Fix it first; don't enforce on a guess. Launch at `p=quarantine` if needed (see [roadmap.md](roadmap.md#critical-path-and-long-lead-times)) |

**Handling the XML:** the raw files are unreadable in practice. Use a DMARC report viewer to turn them into a table, and check its privacy terms first (reports list your sending IPs). Filter or label the incoming mail so it doesn't clutter the inbox.

**Test mail to generate reports:** send a few messages from `hello@` to a Gmail and an Outlook address, and check the headers for `spf=pass`, `dkim=pass` and `dmarc=pass`.

### Done when

Mail to and from the domain works, all three checks pass, and DMARC is at `p=reject`.

---

## Phase 8: SEO and social

- [x] Per-page `<title>` and meta description in both languages
- [x] Canonical URLs; `hreflang` for `en`, `de` and `x-default`
- [x] `@astrojs/sitemap` with i18n config; `robots.txt` pointing to the sitemap
- [x] JSON-LD: `WebSite` and `ProfilePage` with the `Person` on the home page (both spellings of the name, job title, city, skills, languages, Sorted, GitHub, LinkedIn); `Article` with its publication date and a `BreadcrumbList` on case study pages (extended 2026-12-28)
- [x] Titles of at most 60 and descriptions of at most 160 characters, so search results do not cut them off (2026-12-28)
- [x] Build-time OG images (1200×630) per page and language, rendered with Typst (`site/src/og/card.typ`, `pages/og/[name].png.ts`); `og:*` and `twitter:*` tags
- [x] Test the preview with the LinkedIn Post Inspector
- [x] Verify the domain in Google Search Console and submit the sitemap (also Bing Webmaster Tools)

### Done when

Lighthouse SEO is 100, the LinkedIn preview shows the right image and text in both languages, and Search Console reports no errors. _Status 2026-11-09: the first two are met; Search Console still has to report._

---

## Phase 9: Hardening and quality gates

### Security headers

- [x] Check the browser console on every page and in both themes/languages for CSP report-only violations
- [x] Fix violations (no `'unsafe-inline'`, no new third-party origins without a reason): none found
- [x] Switch to the enforcing `Content-Security-Policy` header
- [x] securityheaders.com: A+ (blocks scripted checks; the owner checked it in a browser on 2026-11-08); Mozilla Observatory: A+ with 130 points, 12 of 12 tests (2026-11-08)
- [x] SSL Labs: A+ on all four endpoints (2026-11-08)

### Quality gates in CI (fail the build)

- [x] **Lighthouse CI** (mobile profile, CI job `lighthouse`, `tests/e2e/lighthouserc.json`) on home, a case study page and the German home page: Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100. **Budgets** in `tests/e2e/budgets.spec.ts` on every page, after diagrams and images have loaded, because Lighthouse does not see what loads on scroll: JS ≤ 20 KB without a diagram, ≤ 170 KB with one (140 KB until React Flow 13, 2026-12-04), CSS ≤ 30 KB, page weight ≤ 500 KB, text gzipped, the CV excluded
- [x] **axe** via Playwright on every page, zero violations _(started in Phase 3: `tests/e2e` covers `/`, `/de/` and the 404 page; extend it as pages are added)_ _(Audited 2026-11-09: `sweep.spec.ts` runs axe on every page it finds, in both themes)_
- [x] **Playwright** layout checks at 360, 390, 768, 1280px: no horizontal scroll, header CTAs visible; screenshot artifacts attached to the PR _(started in Phase 3: the `e2e` CI job uploads the screenshots as an artifact; extend as pages are added)_ _(Audited 2026-11-09: `layout.spec.ts` covers 360, 390, 768 and 1280 and the `e2e` job uploads the screenshots)_
- [x] **html-validate** and a **link checker** (internal links on PRs, external links on a weekly schedule so outside sites can't block deploys)
- [x] **Trivy/Checkov** on Terraform (infra repo); **gitleaks** on both repos _(Audited 2026-11-09: Trivy and Checkov in the infra `ci.yml`; gitleaks in both repos)_
- [x] Dependabot (or Renovate) for npm, GitHub Actions and Terraform providers (provider updates in the infra repo) (app repo done in #82; infra repo still open) _(Audited 2026-11-09: app (npm, Actions) and infra (Terraform, Actions) both have `dependabot.yml`)_

### Legal (Germany)

- [x] ~~Impressum (EN + DE)~~ dropped on 2026-11-09: the owner has no serviceable address besides home and will not publish it; the geo-redirect to `/de/` stays
- [x] Datenschutzerklärung (EN + DE): hosting (Cloudflare, AWS `eu-central-1`), contact form processing, Cloudflare Web Analytics, Turnstile, no cookies (name and email only, no postal address yet; wording not legally reviewed)
- [x] Both linked from the footer on every page (the policy is; there is no Impressum) _(Audited 2026-11-09: the privacy policy is linked on every page; there is no Impressum)_

### Done when

All gates are required status checks on `main`, the CSP is enforced, and the legal pages are live.

---

## Phase 10: Monitoring and operations

### Monitoring

- [x] Better Stack uptime checks (monitor on `/` already exists from Phase 0) every 5 minutes on `/` and `/de/`, plus a keyword check (catches a "200 with an error page"); alert by email _(Audited 2026-11-09: monitors on `/` and `/de/`; the `/de/` monitor has a keyword check (created 2026-11-09, interval 3 minutes))_
- [ ] Optional synthetic check of `/api/contact` returning the expected rejection for a request without a Turnstile token (proves the Worker → Lambda path is wired without sending mail) _(Audited 2026-11-09, still open: not built)_
- [x] CloudWatch alarms → SNS → email: Lambda errors, Lambda throttles, SES bounce and complaint rates
- [x] AWS Budgets: alert at €5 actual and at forecasted overspend
- [x] Cloudflare Web Analytics: decided against it. The orphan site from an early apply was deleted on 2026-11-09; the page loads no analytics script. Adding analytics later means a CSP change and a privacy policy update

### Operations

- [x] **Worker key rotation** (done 2026-11-09, app #95 and infra #18): scheduled workflow in the app repo (every 90 days), using a rotation role that the infra repo creates, that creates a new access key, updates the Worker secrets, verifies the site, then deletes the old key; alert on failure
- [x] **Asset pruning** (app #99, a deploy step instead of a scheduled job): remove `/_astro/` files not referenced by the current build and older than 30 days (scheduled job)
- [x] **Rollback** (tried 2026-11-10: revert PR, bucket versions, Lambda and infra; the Worker on 2026-11-09): documented procedure: revert the commit and let the pipeline redeploy; S3 versioning as a fallback; `wrangler rollback` for the Worker
- [x] **Runbook** (`documentation/runbook.md` in the app repo): deploy, rollback, rotate keys, update the CV, add a case study, respond to an alert

### Done when

Each alert has fired once in a test, and the runbook procedures have each been tried once.

---

## Phase 11: Launch

The site launched on 2026-11-13. Items still open below did not hold it up.

### Checklist

- [ ] All phase "done when" criteria met _(Audited 2026-11-09, still open: this audit is the input; see the list of open items in the PR)_
- [ ] Manual test on a real iPhone (Safari) and Android phone (Chrome): both languages, both themes, contact form, CV download _(Android done, all good, confirmed by the owner on 2026-12-28; iPhone still open: the owner has none)_
- [x] Desktop test in Chrome, Firefox, Safari _(browser test done, confirmed by the owner on 2026-12-28; Playwright covers Chromium)_
- [x] Proofread all text, EN and German (ideally a native German speaker reviews the DE text) _(done, confirmed by the owner on 2026-12-28)_
- [ ] Every CTA works: Contact, CV (both languages), GitHub, LinkedIn, booking link if used _(Audited 2026-11-09, still open: owner; e2e checks the links exist)_
- [ ] OG preview checked on LinkedIn _(Audited 2026-11-09, still open: verified on 2026-11-08; re-check after the card changes)_
- [ ] CV PDFs match the LinkedIn profile _(2026-12-28: compared entry by entry and all job dates confirmed by the owner; showroom+ (#184) and E.STYLE (#186) corrected in the CV. Left: the new PDF on LinkedIn, and one look at the FOREO entry there)_
- [x] DMARC at `p=reject`; test email delivered _(2026-12-28: infra #25 applied, the live record checked, a contact-form message delivered)_
- [x] Remove any placeholder or test content _(2026-11-10: source and all 10 live pages searched, nothing found; the unused `comingSoon` fallback in `Home.astro` stays on purpose)_

### After launch

- [ ] Add the site URL to LinkedIn, GitHub profile, CV, and email signature _(2026-12-28: on LinkedIn, the GitHub profile and the CV; the signature is to be confirmed)_
- [ ] Share a short LinkedIn post about how the site is built _(Audited 2026-11-09, still open: after launch)_
- [ ] Review analytics and Search Console after two weeks _(Audited 2026-11-09, still open: after launch; there are no analytics, only Search Console)_

---

## Post-launch backlog

- Full German translations of the case studies
- PR preview deployments (Worker on a preview subdomain reading a per-PR S3 prefix)
- Write-ups for further projects as they're built
- **Compact SRE-Project case study** (decided 2026-11-10, after launch): a short page, not a full one: one screen of facts, the "Problems I hit" log (Bitnami image paths, wrong repo and branch, silent typos, Splunk licence and CRDs), a tech stack and an honest Limitations section (not production, cluster no longer running, mostly vendored charts, no users). It turns the Kubernetes row's source link in Work with me into a proof dot, so add the `proof` anchors in both languages and the e2e check with it. Needs from the owner first: how the cluster was built and why (tooling, node groups, networking, EFS for Ghost), any screenshots still available, which parts are the owner's alone, and whether to keep the CV's "EBS CSI driver IRSA" bullet (not evidenced in the repo). Do not start without those; do not credit or name another account without the owner's say-so
- ~~Blog or notes section, if there's a steady supply of topics~~ done 2027-01-02 as Articles (#195), in English only; 30 further topics are tracked in Huticket (project `VDD`), about one every two weeks

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Content takes longer than code | Launch slips | Start content in Phase 0; launch with two case studies; German case study text can follow |
| SES production access delayed or denied | No contact form | Request early; fall back to a booking link or `mailto:` until approved |
| Worker IAM key leaks | Read access to public site files; contact Lambda can be invoked | Permissions limited to `GetObject` and one function URL; Lambda concurrency cap; 90-day rotation; gitleaks in CI |
| CSP breaks something after enforcement | Broken page features | Report-only phase covering every page; Playwright tests run with the enforced header before switching |
| Cached HTML references deleted assets | Broken styles after deploy | Hashed assets uploaded first and not deleted on deploy; pruned later |
| Third-party scripts slow the site | Lighthouse regressions | Only Cloudflare Analytics and Turnstile (Turnstile only on the contact section); Lighthouse budgets in CI |

## Content inputs

Things only you can provide; start these in Phase 0.

- [x] Positioning line and hero copy (draft, I can help edit) _(Audited 2026-11-09: delivered and used)_
- [x] For each case study: the problem, the architecture (rough sketch is fine), the stack, 2–3 decisions with the reasons and alternatives you considered, outcome numbers (cost, deploy time, uptime), repo links _(Audited 2026-11-09: delivered and used)_
- [x] Screenshots: Grafana dashboards, pipeline runs, anything visual _(Audited 2026-11-09: delivered and used)_
- [x] About section notes: path, goals, languages, personality line _(Audited 2026-11-09: delivered and used)_
- [x] Freelance offer: services, typical engagements, availability _(Audited 2026-11-09: delivered and used)_
- [ ] Optional: a photo _(Audited 2026-11-09, still open: not provided)_
- [x] Links: GitHub, LinkedIn, booking tool (if any) _(Audited 2026-11-09: GitHub and LinkedIn; no booking tool)_
