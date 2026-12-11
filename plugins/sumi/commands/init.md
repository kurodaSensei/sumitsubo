---
description: Set up Sumitsubo in the current project — detect stack and commands, write the managed CLAUDE.md block, create .sumi/ (config, tasks, reviews) and recommend stack and design plugins.
argument-hint: "[nuxt|react|shopify|wordpress|flutter ...] (optional, auto-detected)"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(git:*), Bash(ls:*), Bash(cat:*), Bash(node:*)
---

Initialize the Sumitsubo framework in this repository. Arguments (optional stack override): $ARGUMENTS

1. **Detect** (read, don't guess):
   - Stack from files: `nuxt.config.*` → nuxt; `next.config.*` or `app/layout.tsx` → react/next; `vite.config.*` with `react` in package.json → react (SPA, `sumi-react:react-spa`); `config/settings_schema.json` + `sections/` → shopify; `style.css` with `Theme Name:` / `functions.php` / `theme.json` → wordpress; `pubspec.yaml` depending on `sdk: flutter` → flutter; `firebase.json` / `firestore.rules` → firebase.
   - Package manager from the lockfile (pnpm-lock.yaml, package-lock.json, yarn.lock, bun.lock).
   - Commands from `package.json` scripts (dev, build, test, lint, typecheck) or platform CLIs (shopify theme dev, wp-env).
2. **Create `.sumi/`** if missing: copy `${CLAUDE_PLUGIN_ROOT}/templates/config.json` to `.sumi/config.json` with the detected `stack` and `platform` (`mobile` for Flutter or native iOS/Android apps, else `web`); create `.sumi/tasks/` and `.sumi/reviews/` (with a `.gitkeep`), and add `.sumi/evidence/` to `.gitignore` (screenshots and Lighthouse reports are regenerated, not versioned; the table that matters is pasted into the feature file). Ask the user once whether `.sumi/` should be committed (recommended for team/client repos so feature files travel with the code) or kept local (add to `.git/info/exclude`).
3. **CLAUDE.md**: read `${CLAUDE_PLUGIN_ROOT}/templates/CLAUDE.managed.md`, fill the `{{…}}` placeholders with detected facts, then:
   - If `CLAUDE.md` has a `<!-- sumi:begin` … `<!-- sumi:end -->` block, replace only that block.
   - Otherwise insert the block at the top, preserving everything else verbatim.
   - Never delete or rewrite user content outside the markers.
4. **Recommend plugins** for what was detected (only those not already enabled): `sumi-nuxt`, `sumi-react`, `sumi-shopify`, `sumi-wordpress`, `sumi-flutter` (brings `sumi-mobile`), `sumi-mobile` alone for native SwiftUI/Compose apps, and `sumi-design` for any project with UI. Show the exact `/plugin install <name>@sumitsubo` commands (or, from a terminal, `npx sumitsubo --stack <stack>`).
4b. **Recommend two official add-ons** (only those not already present in `claude plugin list --json`; recommend, never install without the user's OK). Both come from Anthropic's `claude-plugins-official` marketplace, which Claude Code ships with:
   - `context7` — current, version-specific library docs over MCP, so code is written against the API the project actually has instead of one the model remembers or invents: `/plugin install context7@claude-plugins-official`. Skip it if a `context7` MCP server is already configured (`claude mcp get context7` exits 0).
   - `security-guidance` — Anthropic's security reviewer: warnings on risky edits, a diff review when a turn ends and a reviewer on `git commit`. Its reviews are extra model calls on the user's account and it needs Python 3 on `PATH`, so say both: `/plugin install security-guidance@claude-plugins-official`.
5. **Models**: set `modelProfile` to `balanced` unless the user explicitly asks for another profile (`economy` for small sites or tight plan limits; `performance` only on explicit request — it is Opus-heavy). Then, with one confirmation, write `"model": "opusplan"` (or the profile's session model) to `.claude/settings.local.json` (personal, not committed), creating the file if needed and never touching other keys.
   Generated folders the project produces (e.g. a content build step) go into `review.exclude` in `.sumi/config.json`.
6. **Status line** (optional, one question). Offer Sumitsubo's status line: model profile, session model, active feature and its progress, Ponytail mode and branch (protected branches highlighted). If the user accepts, add to the same `.claude/settings.local.json`, never touching other keys:
   `"statusLine": { "type": "command", "command": "node \"$HOME/.sumi/statusline.mjs\"" }`
   The SessionStart hook keeps `~/.sumi/statusline.mjs` current, so the path survives plugin updates. If a `statusLine` already exists, show both and let the user choose; never overwrite silently. If Ponytail offers its own status line, decline it: this one already shows the Ponytail mode, and Ponytail's suggested path includes a version number that breaks on update.
7. **Report** per `sumi:output`. Subject: the detected stack and package manager. Body: a table of files created or changed, and the recommended plugins from steps 4 and 4b with their exact install commands. Next step: `/sumi-design:direction` for a new UI project, `/sumi:feature` otherwise.
