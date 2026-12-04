# Tech Stack | vedad-dizdarevic.dev

Companion to [project-scope.md](project-scope.md). Goals: fast, accessible, cheap, GDPR-friendly, and itself evidence of DevOps work.

## Overview

```
Browser ──HTTPS──▶ Cloudflare (DNS, CDN, TLS, Worker) ──HTTPS + SigV4──▶ S3 (eu-central-1, private)
                              │
                              └── /api/contact ──▶ Lambda (eu-central-1) ──▶ SES (eu-central-1)
```

- **Edge:** Cloudflare (free plan)
- **Origin and backend:** AWS `eu-central-1`
- **Infrastructure as code:** Terraform (AWS + Cloudflare providers)
- **CI/CD:** GitHub Actions with OIDC (or GitLab CI with OIDC, to match the flagship projects)

## Site

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Astro 7** (static output; needs Node >= 22.23.4) | Zero JS by default; content collections for case studies (MDX + typed schema) |
| i18n | Astro i18n routing | `/` (EN) and `/de/` (DE), `hreflang` tags |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` | CSS-first config (`@theme` in `global.css`, no `tailwind.config.js`); see [Styling](#styling) |
| Fonts | Self-hosted (Fontsource) | No Google Fonts CDN (GDPR) |
| Diagrams | **React Flow** (`@xyflow/react`) + AWS Architecture Icons | Mounted by a plain module script (no Astro island), loaded only on pages with a diagram; nodes/edges defined as typed data in `site/src/diagrams/`; see [Diagrams](#diagrams) |
| Images | Astro `<Image>` | AVIF/WebP, responsive sizes |
| Social preview | Build-time OG images (`astro-og-canvas` / Satori) | One per page and language |
| SEO | `@astrojs/sitemap`, JSON-LD `Person`, canonical + `hreflang` | |
| CV | **Typst** source compiled in CI | EN + DE from one template and shared data; see [CV](#cv) |

Local Node is managed with fnm (`.nvmrc` is `22`; CI resolves the latest 22.x). Astro config: `build.inlineStylesheets: 'never'` so the CSP needs no `'unsafe-inline'`.

## Styling

- **Tailwind CSS v4**, added with `@tailwindcss/vite` in `astro.config.mjs` and `@import "tailwindcss";` in `src/styles/global.css`
- **Design tokens in `@theme`:** brand colours, font families, fluid type and spacing (`clamp()` values), so utilities like `text-fluid-lg` exist
- **Semantic colour tokens** (`--color-bg`, `--color-fg`, `--color-muted`, `--color-accent`, `--color-border` and the effect tokens) hold both values with `light-dark()`, which follows `color-scheme`: **dark by default, whatever the device setting** (decided 2026-11-06; the design is dark first), or light when the visitor picks it with the header switch (`ThemeToggle.astro`), which sets `data-theme="light"` on `<html>` and stores the choice in `localStorage`. `public/theme.js` re-applies a saved light before paint (an external, render-blocking script; inline scripts are blocked by the CSP) and adds a `js` class that reveals the switch. Theme-specific images are rendered twice with `.only-light` / `.only-dark`; the hidden one is never downloaded. Components use `bg-bg text-fg` instead of `dark:`; do not use `prefers-color-scheme` media queries for theming, since they ignore the switch
- **Visual style:** the dark theme is a "console" look (near-black canvas `#0f101a`, surfaces one step up, hairline borders instead of drop shadows, one heavily desaturated blue-teal accent for links and actions; greys lean the same way); the light theme uses the same hue. Headings in DM Sans (free, self-hosted; stands in for the commercial AeonikPro of the type reference) at weight 500, never bold; body in Inter at 15–16px (`--text-body`, one step below `--text-base`) with line height 1.6 and the OpenType settings `ss01`, `cv10`, no `calt`, no `liga`; tracking -0.01em, cards 16px radius with the `card` utility (top-lit fade plus faint CSS-only line art that fades downwards, no image request), buttons with 10px corners. Buttons are lit from above (`CTAButton.astro`): a fill a shade lighter at the top, a 1px edge, an inset top highlight and, on the primary, a soft glow in the accent hue; the primary is a deep blue-teal with a brighter teal edge (white text ≥5:1), the secondary a near-black (light: near-white) fill with a quiet border; hover brightens the edge. Contrast figures for every token are in the comment at the top of `global.css`. Sections are separated by a hairline divider that fades at both ends (`Section.astro`); the first one after the hero also has a soft light bloom spilling downwards from it (opaque above the line). Every page starts with a larger bloom spilling down from under the header (`.page::before` on `<main>` in `global.css`). Section titles open a "plate": a faint square grid that fades out in every direction behind the heading, plus a dashed corner bracket, drawn with pseudo-elements only (`.prose > h2` in case studies, `.plate-scope` on the wrapper and `.plate-heading` on the h2 for the home page's sections, via `Section.astro`; the legal pages have none). The hero headline spans the text column (container query units), as wide as the positioning sentence; the role keeps a measured per-language ratio to the name. Behind the hero diagram, a soft light shaft starts behind the translucent header and drops down, fading out; the diagram's dot grid fades out with no hard edges. Case-study screenshots can use `ScreenshotGallery`: a row of cards that scrolls sideways (prev/next buttons, faded edges, scroll snap), each screenshot bleeding off the card's right edge and fading towards the bottom, a slight zoom on hover and as it scrolls into view, and an optional badge. Each screenshot links to its full-size WebP (fetched only when opened, so it adds no page weight) and opens in a full-window `<dialog>` lightbox (Escape, the close button or a click beside the image close it; "Actual size" appears when the image is larger than the window). Case-study outcomes render as one panel of large stats with hairline dividers; an optional `costs` frontmatter block renders `CostComparison.astro` (totals on one scale, the itemised table with data bars as SVG geometry, a fine-print footnote on where the estimates come from; the accent marks only the emphasised column). `ProblemLog.astro` shows "Problems I hit" as an incident log: rows with an area tag (no numbers, the entries are not a sequence), what broke and the fix, inline code as chips. The header is compact (56px bar, small nav text, a 36px Contact button inside a 44px link). The header title is the "selection" wordmark: the name between two accent corner brackets, like a selected object in a diagram or 3D editor (`.wordmark` in `Header.astro`; the brackets sit on a 30px inner span, so the focus ring on the 44px link stays apart from them). The favicon is the same mark: brackets and a V. `public/favicon.svg` has no tile and switches colour with the browser theme (a media query inside the SVG); the raster icons (`favicon.ico`, `apple-touch-icon.png`, `icon-192/512.png`) put it on the dark canvas colour, because Safari uses the ICO and a transparent dark mark would vanish on a dark tab bar. The hero headline is the name (the `h1`, white with a slight downward fade) and the role (accent colour) at one size, one line each on wide screens; the positioning sentence sits below in muted text. From `lg` up, the hero shows `HeroArchitecture.astro`: a made-up AWS architecture (official icons, unmodified) in one of three variants picked at random on each page load, never the same one twice in a row in a tab (data in `site/src/diagrams/hero-variants.ts`: Fargate; EKS with a managed node group and ElastiCache; EC2 with Route 53 and an Auto Scaling group), each a VPC with two Availability Zones on a dot grid that fades out, larger than its column and pulled up and left towards the hero text (22% from 1024px, 42% from 1280px), tilted in perspective, with CSS-animated packets along the connections; it is decorative (`aria-hidden`), inline SVG plus bundled CSS (CSP-safe), stops under `prefers-reduced-motion` and is hidden on small screens
- **`@tailwindcss/typography`** (`@plugin` in CSS) for case study prose rendered from MDX, themed with the same tokens
- **Container queries** are built into v4 (`@container`, `@md:`), used for cards and the diagram component
- **`prettier-plugin-tailwindcss`** for consistent class order
- Tailwind generates one static CSS file with only the classes used, so the CSP stays `style-src 'self'`; no CSS-in-JS and no runtime

## Diagrams

Decision: React Flow with the AWS Architecture Icons, chosen over build-time D2/Mermaid SVG for interactivity (pan, zoom, hover details) and a consistent look with the icon set recruiters recognise.

- **No Astro island:** `@astrojs/react` and `client:*` are not used, because Astro's island wrapper emits an inline script, an inline `<style>` and a `style` attribute that the CSP rejects. `ArchitectureDiagram.astro` renders the figure, and the module script `site/src/diagrams/mount.ts` loads React and React Flow when the diagram scrolls near the screen
- **JS budget:** pages without a diagram ship at most 20 KB gzipped; pages with one at most 170 KB. Raised from 140 KB on 2026-12-04 (owner's decision) to take React Flow 13, whose core is about 25 KB larger (about 162 KB per diagram page). Enforced by `tests/e2e/budgets.spec.ts`
- **CSP:** `script-src 'self'` and `style-src 'self'` stay as they are, without `'unsafe-inline'`. React Flow sets its styles through the CSSOM, which the CSP allows; `tests/e2e/diagram.spec.ts` applies the production CSP and fails on a violation
- **Without JavaScript:** a text description of the flow replaces the canvas, in EN and DE. There is no static image. With JavaScript, the space is reserved until the diagram mounts, and the same description sits in a collapsible block under it
- **Icons:** official AWS Architecture Icons, the GitHub Invertocat and the Cloudflare logo, unmodified and self-hosted in `site/src/assets/` (`aws-icons/`, `github-logo/`, `cloudflare-logo/`, each with a README). Services without an official icon in the repo are text-only nodes
- **Theming:** node colours use the semantic tokens and follow the header switch, not the device setting. Lines and dots are one grey in both themes (`flow.css`)
- **Interaction:** path buttons trace one path and dim the rest. Dragging pans only after zooming in (mouse or trackpad), Ctrl/Cmd+wheel zooms, and a touch swipe scrolls the page
- **Accessibility:** the canvas is a labelled, keyboard-focusable region that scrolls sideways on narrow screens, nodes and edges are not focusable, and every diagram has the text alternative

## Mobile

Recruiters often open the link on a phone, so the layout is designed for small screens first.

- **Mobile-first CSS:** Tailwind is mobile-first by design: unprefixed utilities target ~360px, `sm:`/`md:`/`lg:` and container-query variants add layout for larger screens
- **Fluid sizing:** `clamp()`-based type and spacing tokens in `@theme` instead of many breakpoints; body text ≥16px (also prevents iOS zoom on form inputs)
- **Always-reachable CTAs:** compact sticky header (or bottom bar on mobile) with Contact, CV, GitHub, LinkedIn
- **Touch targets** ≥44×44px; no hover-only interactions
- **Diagrams:** React Flow canvas that fits the view on load; on phones it keeps a readable width and scrolls sideways; pan/zoom must not trap page scroll on touch (see [Diagrams](#diagrams))
- **Overflow:** tables and code blocks scroll inside their own container, never the page
- **Images:** responsive `srcset`/`sizes` via Astro `<Image>`, lazy-loaded below the fold
- **Details:** `viewport` meta tag, `env(safe-area-inset-*)` for notched phones, `prefers-reduced-motion` respected
- **Testing:** Lighthouse CI uses the mobile profile (throttled CPU and network); Playwright screenshots at 360, 390, 768 and 1280px; manual check on a real iPhone and Android device before launch

## CV

- Source in `cv/`: one Typst template plus a structured data file (YAML/TOML) holding the content, with EN and DE text side by side
- Compiled in CI with the Typst CLI (`typst compile`, fonts pinned via `--font-path` in the repo) into `Vedad_Dizdarevic_CV_EN.pdf` and `Vedad_Dizdarevic_CV_DE.pdf`, copied into the site build
- The existing PDFs (`*_1026.pdf`) are the reference for the initial port and are removed once the Typst output matches
- Optional: the site's skills and experience sections read the same data file, so the site and CV can't drift apart (not done: the CV's project list is written by hand, so a new case study needs its own CV entry)
- Order (since December 2026, #167): profile, skills, Cloud and DevOps experience (Sorted, the owner's own business), further projects, certifications and languages, then the 3D/CGI career as "Earlier career". The order is in `cv/template.typ`, the content in `cv/data.yaml` (`devops:`, `projects:`, `experience:`)
- `cv/check.sh` fails the build unless each PDF is exactly two pages
- LinkedIn is still updated by hand

## Hosting and edge

| Concern | Choice |
|---|---|
| DNS | Cloudflare DNS |
| CDN / TLS | Cloudflare proxy, SSL mode **Full (strict)** |
| Origin | Private S3 bucket in `eu-central-1` (Block Public Access on) |
| Origin access | **Cloudflare Worker** signs requests (SigV4) to the S3 REST endpoint over HTTPS with a read-only IAM user scoped to the bucket |
| Rewrites | Worker: `/path/` → `/path/index.html`, custom 404 page |
| Redirects | Cloudflare Redirect Rule: `www` → apex |
| Security headers | Set in the Worker only (see below) |
| Contact form | Worker routes `/api/contact` → Lambda (`eu-central-1`) → SES; Cloudflare Turnstile + honeypot |
| Analytics | Cloudflare Web Analytics (cookieless, no consent banner) |

### Cloudflare Worker

Decision: a Worker in front of a private S3 bucket, chosen over a public S3 website endpoint (plain HTTP to origin, public bucket) and over CloudFront + OAC (keeps the CDN on AWS). It keeps the bucket private, uses HTTPS end to end, and puts edge logic in version-controlled code.

Responsibilities:
1. Sign requests (SigV4) to the S3 REST endpoint and stream the response
2. Map clean URLs to `index.html`; serve the custom 404 page
3. Add the security headers to every response
4. Forward `/api/contact` to the Lambda
5. First-visit language choice (`worker/src/locale.ts`): a fresh visit to exactly `/` from Germany, Austria, Switzerland, Luxembourg or Liechtenstein (`request.cf.country`: DE, AT, CH, LU, LI) gets a 302 to `/de/`; every other country stays on English. **No cookie**, because the Datenschutz page promises none, so the redirect must never trap someone who picks English. It is skipped when the URL has `?lang=` (the language switch's English home link is `/?lang=en`), or when the request comes from within the site (`Sec-Fetch-Site: same-origin`, or a same-origin `Referer`, e.g. "Work" on a case study page linking to `/#work`). Deep links are never redirected, the 302 is `no-store`, and crawlers (mostly US-based) simply see English; `hreflang` and `x-default` stay clean. Trade-off: a visitor in Germany who opens `/` again later in a new tab is sent to `/de/` again, as language memory would need a cookie

Implementation: TypeScript, `aws4fetch` for signing, Wrangler for local dev and deploy, tests with Vitest (`@cloudflare/vitest-plugin`, which replaces the deprecated `@cloudflare/vitest-pool-workers`).

Credentials: a dedicated IAM user with `s3:GetObject` on the site bucket and `lambda:InvokeFunctionUrl` on the contact function (function URL uses `AWS_IAM` auth), nothing else; its keys stored as Worker secrets. This is the one long-lived key in the setup; rotate it on a schedule (e.g. every 90 days, scripted in CI).

## Security headers

Set in one place, the Worker, and asserted in CI. Nothing is duplicated in the Cloudflare dashboard.

| Header | Value |
|---|---|
| Content-Security-Policy | `default-src 'none'; script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; manifest-src 'self'; upgrade-insecure-requests` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Strict-Transport-Security | `max-age=63072000; includeSubDomains; preload` (`.dev` is HSTS-preloaded at the TLD anyway) |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |

The CSP shipped as `Content-Security-Policy-Report-Only` first and has been enforced since Phase 9. Target: A+ on securityheaders.com and Mozilla Observatory.

## Email

- Mailbox provider (Purelymail) for `hello@vedad-dizdarevic.dev`
- SES (`eu-central-1`) for contact-form notifications, moved out of the SES sandbox
- SPF, DKIM (mailbox provider + SES), and DMARC `p=reject`, all as Terraform-managed Cloudflare DNS records

## Infrastructure as code

- **Terraform** with `hashicorp/aws` and `cloudflare/cloudflare` providers, in a separate `infra` repo (sibling of the app repo) with its own CI
- State: S3 backend in `eu-central-1` with native locking (`use_lockfile = true`), so no DynamoDB table
- Manages: S3 bucket and policy, IAM (Worker reader, CI deployer via OIDC, Lambda role), Lambda, SES identity, Cloudflare zone settings, DNS records, redirect rules, Turnstile widget, AWS Budget
- The Worker script and its route are deployed with Wrangler (`wrangler.toml` in the app repo), not Terraform, so the two tools never manage the same resource

## CI/CD pipeline

Two repos, two pipelines. **App repo** (site, Worker, Lambda, CV):

On pull request:
1. Typst compile of both CVs, then `astro check` + build
2. html-validate, link checker
3. Lighthouse CI, mobile profile, with budgets (fails build below thresholds)
4. axe accessibility checks and Playwright screenshots at mobile, tablet and desktop widths
5. gitleaks

On merge to `main`:
1. `aws s3 sync` of the build output (hashed `/_astro/` assets first, then the rest)
2. Worker deploy
3. Cloudflare cache purge via API
4. Smoke test: curl the live site and assert status codes and all six security headers

**Infra repo** (Terraform):

On pull request: `terraform fmt -check`, `validate`, Trivy/Checkov IaC scan, gitleaks, then `terraform plan` posted as a PR comment.

On merge to `main`: `terraform apply`.

Auth: OIDC to AWS in both repos with separate roles (the app deploy role can only write to the site bucket; the infra roles cover Terraform state and resources). Each repo has its own scoped Cloudflare API token stored as a CI secret. Non-secret values the app needs from Terraform (bucket name, role ARN, zone ID) are copied into app repo Actions variables.

## Monitoring

- Uptime: Better Stack (free tier)
- CloudWatch alarms on Lambda errors and SES bounces/complaints → SNS → email
- AWS Budgets alert at ~$5/month
- Cloudflare Web Analytics for traffic

## Compliance (Germany)

- Datenschutzerklärung (privacy policy) in EN and DE, linked from the footer; no Impressum (owner's decision, 2026-11-09)
- GDPR-friendly choices documented on the site: EU region, self-hosted fonts, cookieless analytics

## Cost estimate

| Item | Monthly |
|---|---|
| Domain | ~€1 (annual fee amortised) |
| Cloudflare (DNS, CDN, Worker, Turnstile, Analytics) | €0 (free plan) |
| S3, Lambda, SES at portfolio traffic | <€1 |
| Mailbox provider (Purelymail, ~$10/year minimum) | ~€1 |
| **Total** | **~€3–4** |
