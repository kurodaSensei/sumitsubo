<div align="center">

<a href="https://sumitsubo-docs.vercel.app/en"><img src=".github/assets/mark.svg" width="72" height="72" alt="Sumitsubo"></a>

# Sumitsubo 墨壺

**Mark the line before you cut.**<br>
A Claude Code framework for web and mobile design and development: direction first, then the work.

[![Version](https://img.shields.io/badge/version-0.8.2-1f2937?style=flat-square)](.claude-plugin/marketplace.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-1f2937?style=flat-square)](LICENSE)
[![Claude Code plugins](https://img.shields.io/badge/Claude%20Code-6%20plugins%20%C2%B7%2035%20skills-1f2937?style=flat-square)](#whats-inside)
[![Docs](https://img.shields.io/badge/docs-sumitsubo--docs.vercel.app-1f2937?style=flat-square)](https://sumitsubo-docs.vercel.app/en)

[**Documentation**](https://sumitsubo-docs.vercel.app/en) · [Reference](https://sumitsubo-docs.vercel.app/en/reference) · [Documentación en español](https://sumitsubo-docs.vercel.app) · [Guía en español](docs/GUIA.md) · [Roadmap](ROADMAP.md)

</div>

---

A *sumitsubo* is the Japanese carpenter's ink line: it snaps the true line onto the wood before any cut is made. This framework does the same for AI-assisted web work. It encodes how a senior design engineer works — process that scales with the request, code without slop, accessibility and performance as acceptance criteria — and, above all, **design that doesn't look like every other AI-generated site**.

Short name and command prefix: **`sumi`** (墨, ink).

## Install

You need [Claude Code](https://docs.claude.com/en/docs/claude-code) and git. No SSH keys, no global config changes.

### 1. One command (recommended)

```bash
npx sumitsubo
```

Run it inside a project and it installs the core, the design layer, its required companions and the stack pack it detects (Nuxt, Next.js, Shopify, WordPress or Flutter), then checks the installed files on disk rather than trusting the success message. Needs Node 18+.

```bash
npx sumitsubo --stack nuxt,wordpress   # choose stack packs instead of detecting them
npx sumitsubo doctor                   # check the installation
npx sumitsubo update                   # update everything, repairing damaged installs
npx sumitsubo uninstall                # remove it all
npx sumitsubo doctor --json            # one JSON result line on stdout, for CI and scripts
```

### 2. Inside Claude Code

```text
/plugin marketplace add kurodaSensei/sumitsubo
/plugin install sumi-design@sumitsubo     core + design + all companions
/plugin install sumi-nuxt@sumitsubo       plus the stack pack(s) you use
```

### 3. From a clone (offline copies, forks, editing the framework)

```bash
git clone https://github.com/kurodaSensei/sumitsubo.git
claude plugin marketplace add ./sumitsubo
claude plugin install sumi-design@sumitsubo
```

Plugins from a local marketplace load in place, so edits in the clone apply at the next session. Update with `git pull`.

Restart Claude Code after installing; plugins load at startup.

### Other agents (Cursor, Codex)

```bash
npx sumitsubo rules                     # .cursor/rules + AGENTS.md, in the current project
npx sumitsubo rules --target cursor     # or codex
```

Writes the same always-on rules and standards for Cursor (`.cursor/rules/*.mdc`) and for Codex or any agent that reads `AGENTS.md`, with the skills, templates and scripts in `.sumitsubo/`. Your own rules and `AGENTS.md` content are left alone; re-run it after updating. Commands, hooks, subagents and model routing are Claude Code features and don't carry over.

<details>
<summary><strong>Try it without touching your setup</strong></summary>

```bash
npx sumitsubo --sandbox            # throwaway Claude profile, your config is never touched
npx sumitsubo --sandbox --no-ssh   # same, on a simulated machine without GitHub SSH keys
```

The sandbox prints how to open Claude Code inside it and how to delete it.

</details>

## Quick start

In a project:

```text
/sumi:init                  set up .sumi/, the managed CLAUDE.md block and the model profile
/sumi-design:direction      brief → three divergent directions → DESIGN.md
/sumi:feature <idea>        plan large work in one feature file
/sumi:review                review the current slice with context-free lenses
/sumi:ship                  final gate and PR draft
/sumi:doctor                read-only check of the install and this project
```

## How it works

```mermaid
flowchart LR
    A["/sumi:init"] --> B["/sumi-design:direction<br/>DESIGN.md"]
    B --> C{"Size of the request"}
    C -->|small| D["Direct change"]
    C -->|medium| E["Delegated to a builder"]
    C -->|large| F["/sumi:feature<br/>feature file + slices"]
    D --> G["/sumi:review"]
    E --> G
    F --> G
    G --> H["/sumi-design:critique"]
    H --> I["/sumi:ship"]
```

- **Direction before pixels.** A brief with brand tensions, explicit anti-references, three directions that differ on at least five axes, and a `DESIGN.md` whose contrast is verified by script. A cross-project **design ledger** keeps you from repeating fonts, palettes and layouts across clients.
- **Process proportional to the request.** Small things get done directly; large work gets one organic feature file with acceptance criteria and evidence. A **scope check** stops and asks *Minimal or Extended?* when a plan outgrows what you asked for.
- **Small houses, not Eiffel towers.** About 400 changed lines per slice. Deliberate simplifications are marked with `ponytail:` comments that say when to extend them.
- **Fresh eyes, on a budget.** Reviews run as subagents that see a frozen diff and the check results, never the author's reasoning. At most three lenses per review, each with a hard tool budget.

## Evidence in one command

```bash
node <plugin sumi>/scripts/evidence.mjs http://localhost:4173 --routes /,/contact
```

Screenshots at 390 px and 1440 px, axe (WCAG 2.2 A/AA) and Lighthouse mobile for each route, checked against `performanceBudget` in `.sumi/config.json` (LCP, CLS, TBT, initial JS). Results go to `.sumi/evidence/<timestamp>/` and the table is printed for the feature file; exit code 2 means a gate failed. `/sumi:ship` runs it for UI work. Playwright, axe and Lighthouse install once into `~/.sumi/evidence-runtime`, never into your project. Run it against a production build, not the dev server.

## Status line

One line for the whole framework, for example `墨 balanced · Opus · checkout 2/3 · ponytail lite · ⎇ feat/checkout`: model profile, session model, active feature and its progress, Ponytail mode and branch (protected branches highlighted). It reads `.sumi/` and `.git/HEAD` directly, with no network and no git process.

`/sumi:init` offers to enable it. To do it by hand, add this to `.claude/settings.local.json`:

```json
{ "statusLine": { "type": "command", "command": "node \"$HOME/.sumi/statusline.mjs\"" } }
```

The SessionStart hook keeps `~/.sumi/statusline.mjs` current, so the path survives plugin updates.

## Model routing

Opus only where it changes the outcome:

| Role | Model (`balanced`) | Does |
|---|---|---|
| `scout` | Haiku | Finds files, reads versions and docs, summarizes |
| `builder` | Sonnet | Implements briefed tasks and slices, runs checks |
| `architect` | Opus | Architecture, data models, migrations, slicing, trade-offs |
| Review lenses | Sonnet · Opus for high-risk security | Context-free reviews |
| Session | `opusplan` | Opus while planning, Sonnet while executing |

Switch per project with `/sumi:models balanced | economy | performance`. → [Model routing reference](https://sumitsubo-docs.vercel.app/en/skills/sumi/model-routing)

## What's inside

| Plugin | | What it gives you |
|---|---|---|
| [`sumi`](https://sumitsubo-docs.vercel.app/en/skills/sumi/workflow) | core | Adaptive workflow, scope check, line budgets, risk gates, budgeted receipt-based reviews, model routing, standards for HTML, CSS, JS/TS, accessibility (WCAG 2.2 AA) and performance (Core Web Vitals on the web; mobile criteria for apps), git and secret guard hooks |
| [`sumi-design`](https://sumitsubo-docs.vercel.app/en/skills/sumi-design/design-direction) | core | Creative direction, anti-slop catalog, design ledger, `DESIGN.md` tokens with contrast checker, motion rules, design lens, Claude Design bridge |
| [`sumi-nuxt`](https://sumitsubo-docs.vercel.app/en/skills/sumi-nuxt/nuxt-architecture) | stack | Nuxt 4, Vue 3.5, Firebase/Firestore, Tailwind v4 |
| [`sumi-react`](https://sumitsubo-docs.vercel.app/en/skills/sumi-react/next-app-router) | stack | React 19: Next.js App Router, caching, Server Actions, and Vite SPAs with React Router, Zustand and TanStack Query; testing |
| [`sumi-shopify`](https://sumitsubo-docs.vercel.app/en/skills/sumi-shopify/shopify-liquid) | stack | Online Store 2.0 themes: Liquid, sections and blocks, storefront JS, e-commerce accessibility |
| [`sumi-wordpress`](https://sumitsubo-docs.vercel.app/en/skills/sumi-wordpress/wp-block-theme) | stack | Native block themes with no build step: `theme.json` design system, dynamic blocks, core APIs over plugins, token audit |
| [`sumi-mobile`](https://sumitsubo-docs.vercel.app/en/skills/sumi-mobile/mobile-method) | method | Mobile method for Flutter, SwiftUI and Compose: contract folder, screen sheets, reference platform and port, Maestro, store readiness |
| [`sumi-flutter`](https://sumitsubo-docs.vercel.app/en/skills/sumi-flutter/flutter-architecture) | stack | Flutter: core/data/state/ui layers, state without packages, widget tests over in-memory SQLite, goldens, Maestro, native islands, permissions, store policies and signing |

<details>
<summary><strong>All commands</strong></summary>

| Command | Purpose |
|---|---|
| [`/sumi:init`](https://sumitsubo-docs.vercel.app/en/commands/sumi/init) | Detect the stack, create `.sumi/`, write the managed `CLAUDE.md` block, set the model profile |
| [`/sumi:feature`](https://sumitsubo-docs.vercel.app/en/commands/sumi/feature) | Explore, check scope, refute uncertainty and write the feature file |
| [`/sumi:review`](https://sumitsubo-docs.vercel.app/en/commands/sumi/review) | Budgeted review of the current slice; `--quick` for small changes |
| [`/sumi:ship`](https://sumitsubo-docs.vercel.app/en/commands/sumi/ship) | Checks, evidence, deliberate simplifications and the PR draft |
| [`/sumi:models`](https://sumitsubo-docs.vercel.app/en/commands/sumi/models) | Show or switch the model profile and session model |
| [`/sumi:sync`](https://sumitsubo-docs.vercel.app/en/commands/sumi/sync) | Update the managed `CLAUDE.md` block and config to the installed version |
| [`/sumi:doctor`](https://sumitsubo-docs.vercel.app/en/commands/sumi/doctor) | Read-only: marketplace source, version drift, companions, project config |
| [`/sumi-design:direction`](https://sumitsubo-docs.vercel.app/en/commands/sumi-design/direction) | The full creative-direction process |
| [`/sumi-design:critique`](https://sumitsubo-docs.vercel.app/en/commands/sumi-design/critique) | Critique screens against `DESIGN.md` and the anti-slop catalog |
| [`/sumi-design:deps`](https://sumitsubo-docs.vercel.app/en/commands/sumi-design/deps) | Verify companions and find leftover duplicates |

</details>

## Companions

Installing `sumi` and `sumi-design` also installs curated pieces of **Impeccable**, **Ponytail**, **Taste**, **Emil Kowalski's skills** and **Superpowers** as dependencies. They are referenced from their upstream repositories, never copied, so they keep their licenses and update from their authors. Sumitsubo decides when each one runs; the full install adds about 6k tokens of always-on context. See [THIRD-PARTY.md](THIRD-PARTY.md).

## Principles

1. **Process must be justified.** Help the user decide; don't use every capability by default.
2. **Small houses, not Eiffel towers.** The best solution within the budget.
3. **Done means verified.** Tests run, axe results, Lighthouse numbers, screenshots.
4. **Fresh eyes.** Reviewers never see the author's reasoning.
5. **Nothing visual by default.** Every font, color, radius and animation traces back to `DESIGN.md`.
6. **Deterministic where possible.** Hooks and scripts handle what should never depend on a model's mood.

## Repository layout

```text
.claude-plugin/marketplace.json     6 plugins + 14 upstream companions
bin/sumitsubo.mjs                   the npx installer (wraps `claude plugin`, no dependencies)
bin/rules.mjs                       `npx sumitsubo rules`: Cursor and Codex rules from the skills
plugins/<plugin>/
  .claude-plugin/plugin.json
  skills/<skill>/SKILL.md           (+ references/, scripts/)
  agents/  commands/  hooks/  templates/
scripts/validate.mjs, run-evals.mjs
docs/GUIA.md                        Spanish guide
docs/ARCHITECTURE.md                layers, project state, roadmap
```

## Development

```bash
node scripts/validate.mjs                    # structure, versions, companion sources, references
node scripts/check-companions.mjs            # do the 15 companions still resolve upstream?
claude plugin validate .                     # official marketplace validation
npm run test:install                         # install this checkout in a sandbox, without SSH
npm run evals -- -- --tag trigger            # skill evals: do the right skills fire? (costs tokens)
npm run evals -- sumi-design -- --tag slop --ablation with-without --allow-tools Write
                                             # slop rate with and without the design layer
```

CI runs `validate.mjs` and a clean install (no SSH keys, no HTTPS rewrite, every stack pack) on every push, and `check-companions.mjs` on pull requests and weekly on a schedule. The schedule is the point — the companions live in repositories this project does not control, so an author renaming a folder breaks `/plugin install` for everyone on a day nobody here pushed anything.

Releasing is one command and one merge:

```bash
npm run release 0.7.0    # bumps every version (plugins, marketplace, installer, managed block) and validates
```

Merging that PR to `main` runs [`release.yml`](.github/workflows/release.yml): the clean install test, the `vX.Y.Z` tag, the npm package, a GitHub release and a re-sync request to the docs site. npm holds a new version for review ([staged publishing](https://docs.npmjs.com/staged-publishing/)); it goes live when a maintainer approves it under **npmjs.com → sumitsubo → Staged Packages** (or `npm stage approve <id>`) with 2FA. See [CHANGELOG.md](CHANGELOG.md).

The [documentation site](https://sumitsubo-docs.vercel.app/en) ([source](https://github.com/kurodaSensei/sumitsubo-docs)) renders its reference pages from this repository; re-sync it after changing skills or commands.

## Credits

Concepts inspired by Gentle AI (Gentleman Programming). Companions are independent projects with their own licenses. Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Sumitsubo is [MIT](LICENSE) licensed, by [Alfredo Romero](https://github.com/kurodaSensei).
