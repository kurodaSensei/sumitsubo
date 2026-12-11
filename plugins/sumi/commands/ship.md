---
description: Final pre-PR gate — verify checks, review receipt and acceptance criteria, then draft commits and the PR description (single or chained).
argument-hint: "[feature slug]"
allowed-tools: Read, Edit, Write, Glob, Grep, Bash
---

Feature: $ARGUMENTS (default: the single `active` file in `.sumi/tasks/`).

1. **Branch guard.** Confirm you are on a feature branch, not a protected branch from `.sumi/config.json`.
2. **Checks.** Run typecheck, lint, tests and build with the project's commands. Paste the summarized results. Any failure stops the ship.
3. **Receipt.** There must be a burned/approved receipt in `.sumi/reviews/` covering the current HEAD for medium/high risk work. If not, run `/sumi:review` first.
3b. **Evidence run** (UI work). If the project serves pages, start its production preview (or take the deployed preview URL) and run `node ${CLAUDE_PLUGIN_ROOT}/scripts/evidence.mjs <url> --routes <the routes this feature touched>`. It writes screenshots, axe and Lighthouse results to `.sumi/evidence/<timestamp>/` and prints a table; paste that table into the feature file's Evidence section. Exit 2 means a budget or the axe gate failed: fix it or record the gap with the user's explicit acceptance. Skip for changes with no rendered output. **Mobile projects** (`platform` other than `web`) do not use this script: paste instead the widget/UI tests at 130 % text scale with the semantics guidelines, any golden or Maestro results, and the release-build pass on the low-end reference device (`sumi:a11y` and `sumi:performance`, mobile sections).
3c. **Production readiness** (apps only). Run this when the project has server code, auth or a database; skip it for static sites, where none of it applies. Each line is pass, fail or n/a, with the file or setting that proves it; a fail stops the ship like a failed check. The stack skills hold the how, so point at them instead of re-deriving it.
   - No public source maps: the production build doesn't serve `.map` files (or uploads them to error monitoring only).
   - DB rules deny by default, with an allow and a deny test per rule (`sumi-nuxt:firebase-firestore`; Supabase RLS enabled on every table).
   - Auth, forms and paid-API calls are rate-limited (`sumi-react:next-data-caching`).
   - Server and client errors reach a monitor someone reads, not only the console.
   - No secrets in the client bundle: nothing secret in `NEXT_PUBLIC_*` / `runtimeConfig.public`, server modules marked server-only (`sumi-react:next-app-router`, `sumi-nuxt:nuxt-architecture`).
   - Heavy or slow work (email, image processing, third-party calls) runs after the response or in a queue, not in the request path (`after()` in `sumi-react:next-data-caching`).
4. **Acceptance criteria.** Walk the feature file criteria; each needs evidence in the Evidence section. List any missing and stop unless the user accepts the gap explicitly (record it).
5. **Commits.** Ensure Conventional Commits, one concern each. Suggest squashes/rewording if the history is messy (don't rewrite pushed history without asking).
6. **Deliberate simplifications.** Collect the `ponytail:` notes added in the diff (`git diff <base>...HEAD | grep '^+.*ponytail:'`) and list them in the PR under "Deliberate simplifications" with file and trigger. Also list notes removed (their trigger happened).
7. **PR draft.** Fill `${CLAUDE_PLUGIN_ROOT}/templates/pull-request.md` from the feature file and receipt (evidence, risk, rollback). For `delivery: chained-prs`, draft one description per slice with the chain links and a final tracker PR description.
8. Do not push or open the PR yourself unless the user asks; give them the exact commands (`git push -u origin <branch>`, `gh pr create --fill` or the body file).
9. Update the feature file: status, process log entry, follow-ups.
10. **Report** per `sumi:output`. Subject: the branch and feature slug. Body: a table of acceptance criteria × evidence, with any criterion still open marked `open`; below it the checks that ran and their results, any production-readiness fail or n/a from step 3c, and the `ponytail:` notes collected in step 6. Next step: the exact push and PR commands from step 8 — or `/sumi:review` when step 3 found no burned receipt.
