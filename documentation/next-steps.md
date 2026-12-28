# Next steps

Working log for picking up where the last session stopped. Task-level detail stays in [implementation-plan.md](implementation-plan.md), the schedule in [roadmap.md](roadmap.md). Overwrite this file at the end of each session.

## 2026-12-28: launch recorded, DMARC at `p=reject`

- **Infra #25:** `dmarc_policy` moved from `quarantine` to `reject`, merged and applied; the live record says `p=reject`. Evidence: six aggregate reports from Google and Microsoft (2026-11-10 to 2026-12-22, 8 messages), all sent through Purelymail, all passing DKIM and SPF with both aligned, no unknown senders. The owner then sent a message through the contact form and it arrived.
- **Still to see:** SES is in none of those reports; its evidence is the header check of 2026-11-10. If a later report shows legitimate mail failing both checks, set `dmarc_policy` back to `quarantine`.
- **Infra #26 (merged):** CI uses the latest Terraform on every run (the owner's preference; the ignored `.terraform-version` pin is gone), and `ignore_changes` on the SES configuration set's `delivery_options` stops the `max_delivery_seconds` 0 to null change that every plan repeated. That is a provider bug (hashicorp/terraform-provider-aws#51115); remove the workaround when it is fixed.
- **Launch:** the site launched on 2026-11-13. The browser test, the proofreading and the Android phone test are done, with no problems found on the phone. Untested: iPhone Safari, because the owner has no iPhone ([launch-test-script.md](launch-test-script.md), section 2).
- **Next:** the LinkedIn to-do list (2026-12-03, below), Search Console, and the SRE-Project case study, which waits on the owner's build notes and screenshots.

## 2026-12-08: infra Dependabot plan fixed

- **Infra #23 (AWS provider 6.74, Cloudflare provider bump):** `plan` failed with Cloudflare 9109 "Invalid access token", as on #22. The Dependabot copy of `CLOUDFLARE_API_TOKEN` held an older value. The owner rolled the infra token and set both copies (Actions and Dependabot); the plan passed, #23 is merged and its apply on `main` passed (1 changed: the SES configuration set's `max_delivery_seconds` 0 to null, the new provider's reading of an unset value).
- **Fixed on 2026-12-28 (infra #26):** the plan job warned `Unexpected input(s) 'terraform_version_file'` on `hashicorp/setup-terraform@v4`, so CI ignored the pinned Terraform version and installed the latest.

## 2026-12-04: GitHub issues cleared

The five open issues in the app repo are closed; neither repo has an open issue.

- **Broken external links (#93, #156, #160, #166):** one cause. The Udemy certificate URL answers 403 to GitHub's runners but 200 from a normal connection. #173 skips that one URL in `.lychee.toml`, so **open it by hand now and then**. The run on `main` after the merge: 67 successful, 0 errors.
- **Duplicates:** `links.yml` now comments on the bot's open "Broken external links" issue instead of opening another (#173). The lookup was tried locally; the comment step has not run in Actions yet. `gh issue list --author 'app/github-actions'` matches nothing, so the workflow filters on the returned `author.login`.
- **Worker key rotation failed (#96):** stale. The first attempt on 2026-11-09 stopped at the AWS login with no `role-to-assume` (most likely `AWS_ROTATION_ROLE_ARN` was not set yet), before any key was touched. The re-run and the scheduled runs of 11-16, 11-23 and 11-30 passed.

## Stopped at: 2026-12-03, evening (CV merged, LinkedIn half done)

**State:** #167 (CV rework) and #168 (Ansible in the CV) are merged; #169 (Udemy certificate in the CV) was merged afterwards. Ads-Platform #11 (OIDC) is open in that repository. The owner is updating LinkedIn step by step against the CV; done so far: headline, location, Open to work, Sorted as current position (text, skills, two media links), certifications reviewed.

### Next session: to-do

**LinkedIn (owner, Claude checks screenshots against the CV):**

1. **Experience, duplicates.** showroom+ appears twice: "Senior 3D Artist, reINVENT" (s+ logo, Jul 2024 – Oct 2026, Munich, remote) and "Senior 3D Artist, SHOWROOM" (Jul 2024 – 2026). Owner to say whether reINVENT is the employer behind showroom+ and whether the end is August or October 2026; keep one entry. Journee appears twice: delete "Senior Artist, Journee" (Jul 2023 – 2023, −5 mos), keep "Senior Unreal Artist".
2. **Experience, texts.** Replace the showroom+, Journee and GritWorld descriptions with the CV's one-liners (no "transferable" clauses).
3. **Certifications.** The diploma's issuer is "DevUniversity France" on LinkedIn but DataScientest on the CV and site (verification link on `document-factory.datascientest.com`): owner to check the diploma. Add skills to each certificate (diploma: DevOps, Terraform, AWS, Kubernetes, CI/CD).
4. **Skills clean-up.** Delete the mismatches (Engineering change request (ECR), Social Networking, Private Clouds, Max, SQLAlchemy); replace SES, KMS and Gitlab with LinkedIn's list entries and add Amazon ECR; add Ansible, CI/CD, GitHub Actions, IaC, DevOps, Linux, Prometheus, Argo CD, Helm, Cloudflare, PostgreSQL, AWS Lambda, Amazon VPC, Splunk, each linked to Sorted or the diploma; link the unlinked AWS skills to Sorted; keep three 3D skills (Unreal Engine, 3D, Autodesk 3ds Max) and delete the rest.
5. **About.** Paste the short version (first line "I build and run cloud platforms as code.", Ansible in the tools line, no six weeks, no Azure/GCP claim); set Top skills: AWS, Terraform, Kubernetes, CI/CD, DevOps.
6. **Projects.** WhoCalledBack (in progress), Rain Alert, the portfolio, SRE-Project; not Sorted (it is Experience).
7. **Languages.** German and English at Full professional proficiency, Bosnian/Serbian/Croatian native.
8. **Featured.** The portfolio and `https://vedad-dizdarevic.dev/projects/sorted/` (LinkedIn's preview needed a retry; the Post Inspector forces a fresh fetch).
9. **Intro.** Website link `https://vedad-dizdarevic.dev` ("Portfolio") and `hello@` in Contact info; decide Open to work visibility (Everyone with the green frame, or Recruiters only).
10. Optional: a German profile (Claude writes the text), one or two recommendations from former leads.

**Owner, outside LinkedIn:**

- Send Steve the feedback reply that asks which requirements were missing.
- Merge Ads-Platform #11, then delete its three repository secrets, deactivate the old key in account `135053047465`, and the Terraform-made `Grafana` user's key if that stack still runs.
- Say whether there is any Azure or GCP experience (course, project, certificate); until then neither is claimed anywhere.
- Paste the next job ads before applying; keep a log of applications (role, level, CV version, how far it got). The three rejections so far all went out with the old CV.
- An AWS exam date when there is one.

**Claude, once the owner answers:**

- If showroom+ ended in October 2026 or the employer is named differently: change the CV (EN, DE) to match LinkedIn.
- If the diploma is issued by DevUniversity: change the CV and `site/src/data/credentials.ts` (EN, DE) to "DataScientest / DevUniversity" or what the diploma says.
- Optional: Ansible in the site's Skills (`site/src/data/skills.ts`), to match the CV.

### Earlier today


- **Why:** the owner still gets mostly rejections. The old CV put all DevOps work under "Projects" and listed only 3D jobs as experience, with "transferable to DevOps" clauses; Sorted's strongest facts (sole engineer, six weeks to live, 22 Terraform tests, keyless releases, GuardDuty scanning, −64% dev cost, monitoring) were only on the site.
- **#167:** Sorted is the first entry of a new "Cloud and DevOps experience" section after Skills, as "Founder & Cloud/DevOps Engineer" (the owner's own business), with five points from its case study. Profile rewritten and shorter. Further projects cut to one point each, WhoCalledBack to three (cost, pipeline, row-level security); "Additional work" removed. The 3D jobs are "Earlier career", one plain line each. Skills: Cloudflare, GuardDuty, Lambda, Helm and Better Stack in; Windows, Jira, Stripe, React and Express out. English and German at C1, in the CV and About (e2e updated). The WhoCalledBack title had lost "(in progress)" in the published PDF (an unquoted comma in YAML); now quoted. Both PDFs at 2 pages, with room left on page 2.
- **Ads-Platform:** the CV claimed a GitLab pipeline; the repo has GitHub Actions with stored AWS keys, and it is a fork of a course repository. The CV now says so. #11 there adds a deploy role trusted by GitHub OIDC (immutable subject, `main` only, scoped to the ECR repository and the service) and skips the deploy while `AWS_DEPLOY_ROLE_ARN` is unset. Not applied: the stack ran in account `135053047465`, not the shared account. Owner: delete the three repository secrets, deactivate the old key, and the Terraform-made `Grafana` IAM user's key if that stack still runs.
- **Waiting on the owner:** update LinkedIn to match (Sorted as current position, C1); an AWS exam date when there is one; two or three job ads that rejected the owner, to compare with the CV. `hello@` stays the address on the CV; Outlook may still junk it (see 2026-11-10).

## 2026-11-24: EKS first in Skills and the CV; a Dependabot fix

**State:** everything up to #159 was merged; #161, #162 and the PR that wrote this section were open. Phase 11 still waits on the owner's device and proofreading pass and on DMARC `p=reject` (about 2026-11-26, see 2026-11-10 below).

- **#161:** EKS moves from the end of the Cloud (AWS) skills group to the front, before ECS/Fargate (owner's request).
- **#162:** the same order in the CV's AWS skills line (EN, DE); both PDFs stay at 2 pages.
- **#159 (Dependabot, 16 minor and patch updates):** `site` failed in `astro check` because `@emnapi/runtime` resolved to `2.0.0-beta.2` next to `@emnapi/core` 1.11.3. Fixed on the PR branch with a `pnpm-workspace.yaml` override keeping both on `^1.11.3` and a targeted `pnpm update` to clear the stale lockfile entries; all six checks passed and it is merged. Drop the override when both packages move to 2.x together.

## 2026-11-16: WhoCalledBack in the Work with me grid

**State:** everything up to #154 was merged. Phase 11 still waits on the owner's device and proofreading pass and on DMARC `p=reject` (about 2026-11-26, see 2026-11-10 below).

- **#151 (2026-11-13):** the "Where it stands" open stage says the app is in daily use on the Pi, in the owner's words.
- **#152 (2026-11-16):** WhoCalledBack is the fourth column of "What I can do for your team" (EN, DE). Dots only where its page shows the work: CI/CD (`from-a-branch-push-to-the-pi`, DE `vom-branch-push-auf-den-pi`) and security hardening (`isolation-enforced-by-the-database`, DE `isolation-durch-die-datenbank`). No dot for AWS architecture, IaC, ECS/Fargate (nothing on AWS yet), monitoring (only a health check) or cost (Phase 1 is not on AWS). The unit test that kept in-progress projects out of the grid now fails if one gets a dot in an AWS, ECS or Terraform row. Four columns crushed the description at 768px, so the grid keeps the phone layout up to 64rem; the column heading breaks "WhoCalledBack" between its words with `<wbr>`.
- **#154 (2026-11-16):** the owner's answer: WhoCalledBack's Phase 1 has nothing to do with AWS, so no cost dot; and a row describes the kind of work in general, never one project. "AWS cost reduction" (Sorted's 64%) became "AWS cost optimization" ("Budgets and tags that show where the money goes, then cheaper compute and networking per environment", DE "AWS-Kostenoptimierung"), with dots for Sorted and this site's tag-scoped budget section. A unit test fails if a service description names a project. The German text runs to four lines on desktop; the proofreader may shorten it.
- **Next for WhoCalledBack:** when the AWS phase lands, update the status line and date, the track's stages, the CV entry and the e2e status regex together, and revisit the AWS rows of the grid (architecture, IaC, cost) with the sections that then show them; once live, drop `stage` and write the full case study.

## 2026-11-13: WhoCalledBack brought up to date

**State:** everything up to #148 was merged.

**2026-11-11:** WhoCalledBack teaser (#140, `stage: 'in-progress'`), its header illustration `Ports.astro` (#144), the header-illustration clip fix and stat values on one line (#143), CI without the Ubuntu mirrors (`apt-install`, `setup-playwright`, #142), and the Gained | Price ledger drawn as a diff (#145).

**2026-11-13, WhoCalledBack:**

- **Page (#146):** rewritten from `case-studies/WhoCalledBack-Case-Study.md` (status as of 2026-11-13). Phase 1 runs on the Pi as `staging`, the follow-up drafts and the new landing page included (the owner confirmed both are deployed). New sections: queue fan-out, the deploy path to the Pi with a problem log, the whocalledback.com coming-soon Worker (linked in the body, not `liveLinks`), data kept out of logs and the model, cost. Status reads "not yet deployed to AWS"; the e2e regex follows it.
- **CV (#147):** WhoCalledBack added after Rain Alert, marked in progress, linking whocalledback.com. The CV's project list is hand-written, which is why it was missing. Both PDFs stay at 2 pages; the German page 2 is now full.
- **"Where it stands" (#148):** a new `StatusTrack` component (three stages on a rail: Running, Not yet checked, Planned) replaces the `Limitations` table on this page only.
- **Next for WhoCalledBack (as of 2026-11-13):** superseded by the 2026-11-16 entry above.

## 2026-11-10: Phase 10 done except one manual fallback; Phase 11 started

**State:** #110–#120 and infra #19, #20 are merged; the only open PR is the one that wrote this section.

**Phase 10 (monitoring and operations):** every rollback case in the runbook is tried (Worker 2026-11-09; revert PR #113/#114, bucket versions #116, Lambda #117/#118 and infra #19/#20 on 2026-11-10). Alarms, key rotation (workflow), pruning, the runbook and the `/de/` monitor are done. Left: the by-hand key rotation steps (the workflow ran; only the fallback is untried, and it touches the live key), the optional synthetic check of `/api/contact`, and reading the deploy log around 2026-12-03 to see pruning delete its first assets.

**Phase 11 (launch), 2026-11-10:**

- Done: no placeholder or test content (source grep and all 10 live pages).
- **DMARC:** `p=quarantine` since 2026-11-10 (infra #21; the owner went ahead after 8 days of reports instead of about 2 weeks). Evidence: Purelymail mail passes SPF, DKIM and DMARC in Gmail and Outlook, the SES contact form passes with DKIM and SPF both aligned (also under quarantine), and the SES aggregate report of 2026-11-05 shows Purelymail aligned by DKIM. Next: read the reports that arrive in `hello@` over the next two weeks; if only aligned mail shows, an infra PR sets `dmarc_policy` to `reject` (target D23, about 2026-11-26). Stay at quarantine if a legitimate source fails alignment.
- **Outlook junk-filing (tested 2026-11-10):** authentication is clean everywhere (SPF, DKIM, DMARC pass, Outlook `compauth=pass reason=100`), but Outlook scores mail from `hello@` at SCL 5. A realistic first message to a fresh Hotmail account landed in **Junk** (`dest:J`); the same kind of message reached the Inbox of an account that had `hello@` as a trusted sender (`wl:1`, `OFR:TrustedSenderList`) with the same SCL 5, so that result does not count. Most likely cause: a new domain with no sending history on Purelymail's shared IP. No DNS or Terraform change fixes it. Consequences: expect a first cold email to an Outlook or Hotmail recipient to land in Junk, so pair it with a LinkedIn message; let people write first through the contact form (inbound to `hello@` passes); warm up with real, longer mail and replies over weeks. Not a launch blocker. Re-test with a fresh Outlook account in a few weeks.
- **Owner's launch test script** ([launch-test-script.md](launch-test-script.md)): real iPhone and Android, Firefox and Safari, proofreading EN and DE (a native German speaker for DE), every CTA, CV against LinkedIn, link previews, the German VPN check. Failures go back as `device or browser, page, what happened`; each is one small PR.
- After launch: the compact SRE-Project case study (see the post-launch backlog in the implementation plan; it waits on the owner's build notes and screenshots); site URL on LinkedIn, GitHub, CV and email signature; the LinkedIn post; Search Console after two weeks.

**Waiting on the owner:** a legal review of the privacy policy (written from what the site does, not by a lawyer), including whether email alone is enough contact detail; delete `cv/reference/` and `../cv-reference-backup/` when happy with the CV; whether to keep the `workflow` scope on `gh`; the reply to GitHub Support ticket #4972996 (don't rewrite or force-push either repo while it is open). The SRE-Project repo (`lasiurusbat/sre-project`, linked from the CV and the Kubernetes row in Work with me) got a README and had its committed passwords replaced by Secret references on 2026-11-10 (sre-project PR #1); the old passwords remain in its history, so never reuse them. The CV's "EBS CSI driver IRSA" bullet is not evidenced in that repo (the owner's call whether to keep it); its original manifests pointed at another account's repo of the same name, so ask the owner before crediting or claiming more.

**Decided 2026-11-09:** no Impressum (home address stays private), the geo-redirect to `/de/` stays, Purelymail's US servers are accepted (the policy states the fact, names no mechanism).

**Notes:** the infra repo needs `github_owner_id` and `app_repo_id` in the owner's local `main/terraform.tfvars`. GitHub had a partial outage on 2026-11-09 and required checks went missing on a PR: closing and reopening it retriggers them. Shell lesson from the bucket test: set variables in one shell and quote version IDs.

### Late 2026-11-09: About redesign and its tests

- **About (#110, merged):** `About.astro` replaces the four-paragraph block: one lead sentence, two short paragraphs (the second links Sorted via `{sorted}`), and an "At a glance" definition list (`aboutFacts`, EN and DE) beside the text from `md` up. The old `aboutP3` and `aboutLanguages` keys are gone. `hero.spec.ts` and `layout.spec.ts` were adjusted (languages value without its label; the body-text parity check uses the second paragraph and no longer compares width).
- **Tests (#111, open when the session stopped; check it first):** `tests/unit/about-copy.test.mjs` (`node --test "tests/unit/*.test.mjs"`, a step in the `site` CI job, the first unit tests in the repo) and `tests/e2e/about.spec.ts`. The line-length test found 94 (EN) and 86 (DE) characters per line, so the column is capped at `max-w-[54ch]!` (the `!` is needed: the global `.prose` rule, 70ch, is unlayered). The case-study prose still runs at 70ch (about 94 characters); decide whether to narrow it too.
- **Gotcha:** the e2e suite serves the existing `site/dist`; rebuild with `pnpm --filter @vdd/site build` before running it.

### Day 6: closing-band links, tests, Skills, About, "How this site is built"

- **Next-case link (#56):** the closing band of every case study ends with "Next case study", in display order and wrapping round (`nextCaseStudy()` in `lib/caseStudies.ts`). The loop is now Sorted → Rain Alert → this site → Sorted.
- **Tests (#57):** `tests/e2e/motion.spec.ts` (gallery buttons and fades, no-JS, hero variant, reduced motion) and `tests/e2e/components.spec.ts` (`TechStack`, `ScalingPath`, `DashboardMap`).
- **Skills (#58):** eight groups from the CV's Technical Skills (October 2026) in `site/src/data/skills.ts`, platform first; Stripe and Windows left out.
- **About (#59, #62):** a languages line from the CV; "Sorted" in the second paragraph links to its case study (`{sorted}` placeholder in the i18n string, split in `Home.astro`).
- **How this site is built (#60):** built as a third case study, `this-site` (EN, DE; the owner chose this over a standalone page or a home section). Diagram `site-platform` (Requests, Contact and alerts (planned, dashed), Deploys), six decision ledgers, problem log, tech stack, seven Limitations. Every claim is from the app and infra repos; the copy was checked against the copywriting skill's AI-tells list. Footer link "How this site is built" on every page. `ProblemLog` code chips now wrap (a long OIDC subject made the page scroll sideways at 360px).
- **Header illustration (#61):** `SiteIllustration.astro` (`illustration: 'headers'`), chosen from three options and refined by the owner: a response leaves the locked bucket, stops in the Worker gate (which lights briefly), then leaves for the browser, lighting the six header chips; the browser frame shows the six smoke-test checks ticking in order.
- **Lesson:** the project skills in `app/.claude/skills/` (copywriting, frontend-design) only load when Claude Code is started from `app/`. Start sessions there.
- **Open questions on Work with me (2026-11-08):** the exact wording of "EU work permit" and whether to add "no sponsorship needed"; the formal "Ihr" in German; "Available now" needs changing once the owner accepts something.

### 2026-11-08: history rewrite and CV

- **CV PDFs and the Gmail address were removed from history** in both repos (#66, `git-filter-repo`, force-pushed by the owner). **GitHub Support ticket #4972996 is open**: old commit URLs and PR refs still expose the PDFs until it closes. Don't rewrite or force-push either repo while it is open. Afterwards, check that the old commit URL for `cv/Vedad_Dizdarevic_CV_EN_1026.pdf` at `c5af52d` stops working.
- **Phase 5 (CV):** built; see CLAUDE.md. Delete the local `cv/reference/` and `../cv-reference-backup/` once the owner is happy with the new PDFs.

### 2026-11-08: contact form (Phase 6)

- Built; see CLAUDE.md. Differences from the plan: the form needs JavaScript (Turnstile does), so there is no plain HTML POST; the email address is the fallback. The `gh-app-deploy` role needed `lambda:UpdateFunctionCode` and `lambda:GetFunctionConfiguration` on `vdd-contact` (infra `bootstrap/`).
- **Lambda concurrency is not capped** (AWS rejects a reservation on this account), so Turnstile and the coarse rate limit are the only brakes. The AWS budget alert is the backstop.
- **CSP and Turnstile:** the inline style seen with the test key on 2026-11-08 did not come back in the sweep before enforcing (same day): with the real key on the live domain and our policy enforced, only Cloudflare's own iframe logs `connect-src` errors, under Cloudflare's policy. Those are not ours. When checking this again, tell the iframe's messages apart by their source file, and click the field (the widget renders in a closed shadow root).
- **Live, confirmed 2026-11-08:** the owner sent a real message; it arrived at `hello@` and the reply reached the sender. The `this-site` case study is updated.
- **Worker secrets must be set in a real terminal:** `wrangler secret put` run through `!` (no stdin) stored an empty `TURNSTILE_SECRET_KEY` and reported success, so the form answered 503 after a green deploy. The smoke test now posts a made-up token, which catches this.
- **DMARC:** that message was the first real SES mail. Confirm it as aligned in a later report before moving to `p=quarantine`.

### 2026-11-08: SEO (Phase 8)

- Done: descriptions, canonical URLs, sitemap, `robots.txt`, JSON-LD and share images, rendered with Typst from a build-time endpoint so no image library is added. The colours in `site/src/og/card.typ` are copies of the dark tokens: change them together. The endpoint runs `typst`, so opening `/og/...` in `astro dev` needs it installed.
- Done by the owner on 2026-11-08: LinkedIn Post Inspector, Search Console and Bing verified, sitemap submitted. Check Search Console for errors in a few days.
- Search Console and Bing Webmaster Tools verify through files: keep `site/public/googlee75783b48c054b73.html` and `site/public/BingSiteAuth.xml` unchanged, or the verification lapses.
- Lighthouse SEO is 100 in CI (since #75). Left of the "done when": Search Console reporting no errors, which takes days.

## Next (in this order)

1. ~~Sorted page restructure~~ done (#40, #46, #48, #49, #50).
2. ~~Sorted German version~~ done (#43). The draft `example` entries are deleted and the e2e tests run on Sorted, against the production build without drafts (#52).
3. ~~Tests for the new pieces~~ done: `tests/e2e/motion.spec.ts` (gallery buttons and edge fades, no-JS fallback, one hero variant per load and never the same twice, blocked sessionStorage, reduced motion) and `tests/e2e/components.spec.ts` (`TechStack`, `ScalingPath`, `DashboardMap`).
4. ~~RainAlert case study~~ done in EN and DE (#54, #55); the closing band links each case study to the next (#56).
5. Rest of Phase 4: ~~Skills groups~~ (#58), ~~How this site is built~~ (the `this-site` case study, linked from the footer, #60, header illustration #61), ~~Work with me~~ (`WorkWithMe.astro`, status panel and services grid); About has its languages line (from the CV) and links "Sorted" to its case study. Optional: on tablets, narrow the hero sentence to the headline's width.
6. ~~Check the icon and logo usage terms~~ done 2026-11-09: the AWS, GitHub and Cloudflare pages state no attribution requirement (the AWS icon package's own licence text and GitHub's diagrams page were not read); GitHub forbids modifying the Invertocat, using it as the site's logo or implying endorsement, and the site does none of that. The footer carries a trademark line in both languages. The no-JS case is done too (#105): without JavaScript the empty canvas is hidden and the description shows as a list (`@media (scripting: none)` plus a `<noscript>` block, no image to keep in step with the diagrams).
7. ~~Add `e2e` to the required checks on `main`~~ done 2026-11-08.
8. ~~Add the Lighthouse, Observatory, SSL Labs and securityheaders.com results to the `this-site` page~~ done 2026-11-09 (section "What the checks report", EN and DE; Lighthouse from the CI artifact of the run on `main`, the scanners dated 2026-11-08). The same change added a "CV built from data" decision, and corrected the page: the Worker key is rotated by a weekly workflow, there are four OIDC roles (`vdd-key-rotation` is the fourth), the alarms include invocations, and the uptime monitors cover `/` and `/de/`. Refresh the Lighthouse and scanner figures when they change.
9. **When the AWS exam is passed:** download the badge from Credly, add it to `site/src/assets/credentials/`, set `badge`, `status: 'earned'`, `issued` and the Credly URL in `data/credentials.ts`.
10. **Live check** of the geo redirect through a German VPN.
11. ~~Cloudflare Web Analytics site~~ deleted by the owner 2026-11-09 (no beacon on the live page). Diagram pages are at 137 of the 140 KB JS budget (2026-11-08), and Sorted at 452 of 500 KB page weight: little room for growth. (2026-12-04: React Flow 13 took diagram pages to about 162 KB; the owner raised the JS budget to 170 KB.)
12. **Refresh the billed costs** when November is complete (same method; footnote dates change).

## Key rotation

- The infra Cloudflare token `infra-terraform-vedad-dizdarevic-dev` expires **2027-11-02** (rolled 2026-11-09 and 2026-12-08; copies: infra Actions secret and Dependabot secret).
- The `vdd-worker` access key (ends in `...Z7TB`) was created by the rotation workflow on **2026-11-09** and set as Worker secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. The first key (2026-11-03) is deleted.
- `.github/workflows/rotate-key.yml` rotates it every Monday once it is 80 days old (first automatic rotation about 2027-01-28; hard limit 90 days, 2027-02-07). The manual steps are in [runbook.md](runbook.md#rotate-the-workers-aws-key).

## Small loose ends

- Cloudflare Web Analytics: the orphan site was deleted by the owner on 2026-11-09 (the live page had no beacon). No analytics now; add one deliberately later if wanted (CSP and privacy policy change with it).
- The Sorted page states costs as estimates and says failover and backup restores are designed but not drilled. Update only when the owner confirms a drill happened. The owner approved publishing that the deploy role is an administrator (2026-11-04).
- Local-only files: `.claude/`, `case-studies/Sorted-architecture.md` and `case-studies/cs_rainalert/` stay out of git (listed in `.git/info/exclude`, owner's decisions 2026-11-06 and 2026-11-08). A fresh clone needs those lines added again.
- At 320px the header's theme button makes the page about 31px too wide. The site targets 360px and up; fix it if the header changes.
- A preview server may still be running on port 4199 (`tests/e2e/serve.mjs` serving `site/dist`): `pkill -f "serve[.]mjs"`.
- Old local branches whose PRs are merged can be deleted (`git branch --merged origin/main`); `feat/sorted-diagram` has one local commit that duplicates #27 and can go too.
- e2e runs rebuild `site/dist` with `SHOW_DRAFTS=1`; rebuild without it before using `astro preview` to judge the production page.
- Node 20 deprecation warning in the deploy run (`configure-aws-credentials@v5`, `pnpm/action-setup@v4`); bump the actions when newer majors exist.
- The Worker maps S3 403 to the 404 page, so a broken key would show as 404s; the smoke test's 200 on `/` is what catches that.
- The enforced CSP has no report endpoint (listed under Limitations on the `this-site` page).

## How to run things locally (reminder)

- Node: fnm (`.nvmrc` is `22`). If `node -v` is below 22.23.4, run `source ~/.bashrc`.
- AWS: `aws login --profile sorted` (the session expires; `AWS_PROFILE=sorted` for Terraform).
- Terraform in `infra/main`: needs `terraform.tfvars` (git-ignored) and `CLOUDFLARE_API_TOKEN` exported. Use `terraform plan -out=tfplan` then `terraform apply tfplan`, from `infra/main`.
- The owner runs commands that touch secrets or the live account, and force-pushes after a rebase. The assistant prepares the exact commands and reviews the output.
- Site: `pnpm --filter @vdd/site dev` serves http://localhost:4321/; the dev server and `SHOW_DRAFTS=1` include `draft: true` case studies (none exist now). Worker: `pnpm --filter @vdd/worker test`. e2e: `pnpm --filter @vdd/e2e test`.
- `documentation/`, `case-studies/`, `.claude/` and `CLAUDE.md` are excluded from Prettier.

## Decisions and gotchas worth remembering

- OIDC subjects are immutable (`repo:<owner>@<ownerId>/<repo>@<repoId>`); trust policies pin numeric IDs. A repo rename or recreate means updating `infra/bootstrap` variables.
- AWS account `769814228024` is shared with sorted.onl. Everything here is prefixed `vdd-`.
- Lambda concurrency is not reserved (AWS rejects it on this account).
- Cloudflare returns TXT content quoted; TXT `content` in Terraform uses escaped quotes.
- A variable missing in CI (for example `purelymail_ownership_proof`) causes a spurious plan diff, and could cause a destructive apply.
- The Terraform token cannot manage Cloudflare Web Analytics (403); there is no analytics site now.
- Worker tests: the edge cache persists across tests within a file, so each test uses its own host. `@cloudflare/vitest-plugin` replaced the deprecated `vitest-pool-workers`; `SELF` is gone.
- URL parsing collapses `%2e%2e` before the Worker sees it; the Worker itself rejects `..%2f` style paths.
- Two PRs that both change `pnpm-lock.yaml` conflict; rebase, take the other lockfile, run `pnpm install`.
- Design gotchas: inline `style` attributes are blocked by the CSP and counted by the e2e test, so dynamic sizes are SVG geometry (rect `width`) or classes; `hidden` is not a typed attribute on `<svg>` in Astro (use a class); `clip-path` cuts a blur, so put `filter: blur()` on the parent of the clipped shape.
- React Flow under a strict CSP: Astro islands add inline script/style; the lazy `mount.ts` does not. d3-zoom sets `touch-action: none` on the pane, so flow.css hands it back to the browser (touch swipes must keep scrolling). A `pkill -f "serve.mjs"` inside a Bash command kills its own shell; use `pkill -f "serve[.]mjs"`.
