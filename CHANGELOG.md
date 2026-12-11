# Changelog

## 0.8.2 — proposed (not released)

- `sumi` guards (`guard-edit`, `guard-git`) read the branch of the session's own repo. In a git worktree `CLAUDE_PROJECT_DIR` still names the main checkout, so the guards saw `main` and blocked every edit and commit in a feature worktree. They now use the top level of the session's cwd and fall back to `CLAUDE_PROJECT_DIR` outside git. Tests cover a worktree inside the main checkout.

## 0.8.1 — proposed (not released)

- `sumi-design` depends only on `sumi`, `impeccable`, `taste` and `emil-design-eng`. `taste-minimalist`, `taste-brutalist`, `taste-soft`, `emil-review-animations` and `emil-animation-vocabulary` are optional: a disabled dependency stopped `sumi-design` from loading. They stay in the marketplace and install on their own (`/plugin install <name>@sumitsubo`); `/sumi-design:deps` lists them as optional.

## 0.8.0 — proposed (not released)

Mobile apps join the web. First real project: Balanza (Flutter). The method also serves native SwiftUI + Compose apps (Sorbo, Explora EV).

### Added
- **Platform-aware core.** `platform` in `.sumi/config.json` (`web` by default; any other value, or a `pubspec.yaml` that depends on the Flutter SDK, means mobile) picks the acceptance criteria. Mobile: semantic labels announced by TalkBack and VoiceOver, touch targets ≥ 48 dp, system text at 130 % with nothing clipped, contrast AA, "reduce motion" honored, no jank on a low-end Android in a `--release` build. The feature template carries both blocks; the session-start hook names the platform; `sumi:a11y` and `sumi:performance` gain mobile sections (Flutter, SwiftUI and Compose APIs, widget-test evidence); `/sumi:ship`, the a11y and performance lenses and the PR template use mobile evidence on mobile. `sumi:html`, `sumi:css-architecture` and `sumi:js-ts` now say they are web only.
- **`sumi-mobile`**: the mobile method for any stack — a `contract/` folder as the single source of truth, one screen sheet per screen approved before code (template included), a reference platform built first and ported against the same sheet and tests, Maestro flows for end-to-end, parity and store screenshots, store readiness. Taken from Sorbo's native plan. It is its own pack, not part of `sumi-flutter`, so native apps get the method without Flutter guidance; future `sumi-swiftui` / `sumi-compose` packs can depend on it.
- **`sumi-flutter`** (depends on `sumi-mobile`): `flutter-architecture` (core/data/state/ui, pure tested logic in core, state with `ChangeNotifier` + `InheritedNotifier` before any package), `flutter-testing` (widget tests with real state over in-memory SQLite, 130 % text and semantics guidelines, goldens with bundled fonts, Maestro), `flutter-platform` (native islands in Kotlin and Swift behind one Dart channel class, permissions in context, Play and App Store policies, release signing). Trigger evals for both new packs.
- **Dart tokens.** `design-tokens/scripts/tokens.mjs` generates CSS custom properties or a Dart file (`TokenColors` light/dark with OKLCH converted to ARGB, `TokenFont`, `TokenMotion`, one namespace per numeric scale) from one tokens JSON; `swift` and `kotlin` are reserved formats. `contrast.mjs` exports its color parser.
- **Installer**: detects Flutter (`pubspec.yaml` with `sdk: flutter`) and installs `sumi-flutter` (+ `sumi-mobile`); `--stack flutter`; `npx sumitsubo rules` follows local pack dependencies. Verified with `--sandbox` in Balanza: 18 plugins installed and checked on disk.
- `/sumi:init` detects Flutter, writes `platform`, and recommends `sumi-flutter`, or `sumi-mobile` alone for native apps.

### Also since 0.7.0
- A band above the prompt for the active slice. (#27)
- `/sumi:init` recommends Context7 and security-guidance; `/sumi:doctor` reports them.
- `/sumi:ship` has a production-readiness checklist for apps.
- Feature files record failed attempts, so a resume does not retry them.
- Risk notes per companion in the weekly bump PR; `/skill-doctor` before trigger evals. (#26)

### Validation and tests
- `validate.mjs` fails when a stack in the installer has no pack or a CI install check misses a stack. CI installs every stack, Flutter included.
- New tests: platform detection and the session-start line, Flutter stack detection, rules dependencies, the token generator (CSS, Dart, reserved formats).

## 0.7.0 — 2026-11-10

### Fixes
- **`sumi-design` installs again.** Upstream `Leonxlnx/taste-skill` moved its classic styles to `Leonxlnx/taste-skill-classics` on 2026-10-19 and retired `redesign-existing-projects`, so the old paths were gone and every `sumi-design` install failed. `taste-minimalist`, `taste-brutalist` and `taste-soft` now point at the classics repo; `taste-redesign` is dropped (`taste` covers redesigns).
- **Git guard bypasses closed.** `git -c … commit`, `git --no-pager …`, `bash -c "git push origin main"` (also behind `sudo`, `env`, `timeout`), `eval`, `$(…)`, heredocs and here-strings fed to a shell, `/usr/bin/git` and `\git` no longer slip past the protected-branch checks; `--git-dir`/`--work-tree` ask. The first commit on an unborn `main` is blocked too. Commit and PR messages written with `$(cat <<'EOF' … EOF)` are not mistaken for commands. The threat model is stated in the file: accidents, not a model evading it on purpose.

### Security
- **Companions are pinned.** Every third-party companion carries a commit `sha`, so installs no longer track upstream HEAD (Ponytail ships a SessionStart hook). `validate.mjs` fails on an unpinned companion; `check-companions.mjs` checks paths at the pinned commit, reports upstream drift, and `--bump` advances the pins; the weekly workflow opens a PR with the compare links for a human to review.

### Tests
- First test suite (`npm test`, `node --test`, no dependencies): 60 cases for the git and edit guards against throwaway repos, run in CI.

### Added
- **Evidence in one command**: `scripts/evidence.mjs <url> --routes /,/x` — screenshots (390 px and 1440 px), axe (WCAG 2.2 A/AA) and Lighthouse mobile per route, checked against `performanceBudget` (LCP, CLS, TBT as the INP lab proxy, initial JS). Writes `.sumi/evidence/<timestamp>/`, prints the table for the feature file, exits 2 when a gate fails. Its dependencies install once into `~/.sumi/evidence-runtime`, never into the project. `/sumi:ship` runs it for UI work. (#7)
- **One status line** for the whole framework: `墨 balanced · Opus · checkout 2/3 · ponytail lite · ⎇ feat/checkout` — model profile, session model, active feature and progress, Ponytail mode, branch (protected branches highlighted). No network, no git spawn (~80 ms). The SessionStart hook keeps it at `~/.sumi/statusline.mjs`, a path that survives plugin updates; `/sumi:init` offers to enable it in `.claude/settings.local.json`. (#11)
- **Skill evals** (`npm run evals`): trigger cases for every plugin (does the right skill fire; does none fire on trivia) and a slop-rate case for `sumi-design` (a generated landing hero judged against the anti-slop catalog, with and without the plugin). `scripts/run-evals.mjs` stages each plugin with its real dependencies, because `claude plugin eval` loads only the plugin under test and a plugin with unmet dependencies does not load at all. On-demand CI workflow (`evals.yml`, needs `ANTHROPIC_API_KEY`). First baseline, one run per case: 4/9 trigger cases pass (advisory questions answered without loading the skill); slop case passes with `sumi-design` (3/3 judges) and fails without it (2/3 judges flag it). `sumi:workflow` description now asks to be loaded before exploring. (#12)
- **Rules for Cursor and Codex**: `npx sumitsubo rules [--target cursor|codex|all]` writes `.cursor/rules/sumitsubo.mdc` (always on) plus one agent-requested rule per skill, and a managed block in `AGENTS.md` with the kernel and a skills index; skills, templates and scripts go to `.sumitsubo/` with their paths rewritten. Works without Claude Code: the npm package now carries the skills (no evals). Only files marked "generated by sumitsubo" are replaced. (#13)
- `sumi-react:react-spa`: Vite single-page apps — React Router v7 data mode, lazy routes, auth in one loader, Zustand with granular selectors, TanStack Query for server state, `VITE_` env safety, SPA rewrites, PWA, Tauri/Capacitor shells. The installer and `/sumi:init` now detect Vite + React projects. (#10)
- `sumi-nuxt:tailwind-craft`: guidance for projects still on Tailwind v3. (#10)
- Installer: `--json` for `install`, `doctor` and `update` — human output goes to stderr and stdout carries one JSON line (`ok`, `plugins`, `problems`, `marketplace`). (#16)

## 0.6.1 — 2026-10-08

- Releases go through npm trusted publishing: `release.yml` runs `npm stage publish` (the permission the trusted publisher grants), and the version goes live when it is approved under **npmjs.com → sumitsubo → Staged Packages**.
- README and GUIA document that approval as the last step of every release.

## 0.6.0 — 2026-10-07

### Install
- **`npx sumitsubo`**: one-command installer published to npm. Installs the core, the design layer, the companions and the detected stack pack; verifies the installed files on disk; `doctor`, `update` (repairs damaged installs of the current version), `uninstall`, `--dry-run`. A thin wrapper over `claude plugin …`; never writes Claude Code's settings files.
- **Install without SSH keys**: Ponytail is now declared as `{"source":"url"}` over https instead of `{"source":"github"}`, which `claude plugin install` cloned over SSH with no fallback — on a machine without keys it failed and took `sumi`, `sumi-design` and every stack pack with it. Verified in a clean profile with SSH blocked: 21 plugins complete through `/plugin`, a manual clone and `npx`.
- **Test an install as a stranger**: `--sandbox` (throwaway profile via `CLAUDE_CONFIG_DIR`), `--no-ssh` (simulated machine without keys), `npm run test:install`.

### Release
- `npm run release <version>` bumps the installer, the marketplace, every plugin and the managed `CLAUDE.md` marker together.
- Merging a version bump to `main` tags it, publishes to npm, creates the GitHub release and asks the docs site to re-sync (`release.yml`).
- CI installs the checkout from scratch on every push, without SSH and without the installer's HTTPS rewrite.

### Validation
- `validate.mjs` fails on `github` companion sources, non-https companion URLs, version drift between the installer, the marketplace, the plugins and the managed block, and `${CLAUDE_PLUGIN_ROOT}` paths that escape the plugin folder.
- The managed `CLAUDE.md` marker had stayed at v0.5.0 through 0.5.1; it now moves with every release.

## 0.5.1
- `sumi:output` (one report contract for every command), `/sumi:doctor`, companion resolution in CI, author name.
