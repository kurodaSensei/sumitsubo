---
name: mobile-method
description: The Sumitsubo method for mobile apps, for any stack (Flutter, SwiftUI, Jetpack Compose, or both native apps at once) - a shared contract folder as the single source of truth, one screen sheet per screen approved before code, a reference platform built first and ported to the other against the same sheet and tests, Maestro flows as end-to-end truth and parity check, and store readiness (privacy labels, screenshots, subscriptions through RevenueCat). Use when planning or building a new screen or flow in a mobile app, porting a screen between iOS and Android, writing a screen sheet or a Maestro flow, setting up contract/ in a mobile repo, or preparing a store release.
---

# Mobile method: contract, screen sheets, reference and port

One truth, thin clients, and every screen defined before it is built. The method works the same for one Flutter codebase and for two native apps (SwiftUI + Compose); the only step that changes is the port. Acceptance criteria are the mobile ones in `sumi:a11y` and `sumi:performance`.

## 1. The contract folder

Everything the clients share lives once in `contract/` and is generated or read from there, never copied by hand:

| Folder | Holds | Consumed by |
|---|---|---|
| `contract/tokens/` | Design tokens (color roles light/dark, type, space, radius, motion) as JSON | `sumi-design:design-tokens` generators → CSS, Dart, (Swift, Kotlin) |
| `contract/schema/` | One JSON Schema per entity or collection | Model generators (quicktype, freezed, Codable, @Serializable) |
| `contract/strings/` | Product copy per locale | ARB (Flutter), `Localizable.xcstrings`, `strings.xml` |
| `contract/conformance/` | Input → output cases for client-side rules (formatting, scoring, unit conversion) | A test in each client that runs every case |
| `contract/fixtures/` | Sample records, including odd legacy ones | Tests and Maestro seed data |
| `contract/screens/` | One screen sheet per screen (section 2) | Builders, reviewers, Maestro flows |
| `contract/flows/` (or `.maestro/`) | Maestro flows shared by every client | CI and the parity check |
| `contract/events.json` | Analytics events with their parameters | Analytics wrappers |

Start with what the project already needs (usually `screens/` and `tokens/`); add a folder when a second consumer appears, not before. Logic that is not painting or capturing input belongs in the backend or in `conformance/` cases, so it is written once.

## 2. The screen sheet

No screen is built without an approved sheet in `contract/screens/<screen>.md`. Template: `${CLAUDE_PLUGIN_ROOT}/skills/mobile-method/references/screen-sheet.md`. It holds:

- Purpose and audience in one sentence; link to the design frame and reference captures.
- Data read and written (tables, collections, queries, functions).
- States: loading, empty, error, offline, with content (and first use when it differs).
- Copy (string keys), analytics events.
- Native behavior per platform: gestures, haptics, back navigation, text scale, screen reader.
- Acceptance criteria, **each tied to a test or a Maestro flow** by name.
- Parity note: what differs between platforms on purpose.

The sheet is the brief for the builder and the checklist for the reviewer. When the build disagrees with the sheet, fix one of them in the same change; never let them drift.

## 3. Flow per screen (checkpoints)

| # | Step | Output |
|---|---|---|
| 1 | Sheet + design frame | Sheet approved by the user |
| 2 | Build on the **reference platform** | Code + unit/widget tests + captures |
| 3 | Visual review against the design on a simulator or device | Differences fixed or noted in the sheet |
| 4 | Adversarial review by a context-free agent (`/sumi:review`) | Findings verified and applied |
| 5 | **Port** to the other platform with the sheet and the reference code | Same names, same tests passing |
| 6 | **Parity**: captures side by side + the same Maestro flow on both | Parity note in the sheet |
| 7 | User approval and merge | One change with contract + clients |

- **Flutter (one codebase)**: steps 5–6 become "run on both OSes": the same build on an Android device and an iOS simulator, the Maestro flow on both, and the platform differences in the sheet (back gesture, permissions, widgets, notifications).
- **Two native apps**: pick the reference platform with data (which OS the users have), keep **the same type and file names** in both (`NotesRepository`, `NotesScreenModel`, `NotesScreen`), so the port is near-mechanical and review is side by side. Never design twice; never merge one platform alone.

Each screen is one T1/T2 unit in `sumi:workflow`: the sheet is part of its feature file's scope, its criteria are the sheet's criteria plus the project's common ones.

## 4. Layers (same shape on every stack)

```
Model (from contract/schema)  →  Repository (storage/network, one per entity)
  →  Screen state (ChangeNotifier | @Observable | ViewModel + StateFlow)  →  Screen + design-system components
```

No dependency-injection library and no extra layers: one small app container per app. Stack detail: `sumi-flutter:flutter-architecture` for Flutter.

## 5. Maestro: end-to-end truth

Maestro flows are YAML, run on Android and iOS unchanged, and drive the app through its accessibility tree, so good semantics (`sumi:a11y`) make them stable. Recipes and the capture flow: `${CLAUDE_PLUGIN_ROOT}/skills/mobile-method/references/maestro.md`.

- One flow per key journey named in the sheets (first use, the main create/edit path, purchase, restore/import).
- Select by visible text or accessibility id, never by coordinates.
- Seed state through the app's own debug entry or a launch argument, not by tapping through onboarding in every flow.
- Store screenshots come from a Maestro flow with fixture data, so they are regenerated, not hand-made.
- Installing the Maestro CLI is third-party code on the user's machine: ask first.

## 6. Store readiness

- Privacy: App Store privacy labels and Play Data safety written from what the app actually collects (one source doc in `docs/`); a privacy policy URL.
- Account deletion in-app when there are accounts; Sign in with Apple when any third-party login exists on iOS.
- Subscriptions: StoreKit 2 and Play Billing through **RevenueCat**, with the entitlement checked in one place; restore purchases visible; prices from the store, never hard-coded.
- Remote Config (or an equivalent) for kill switches: native releases cannot be rolled back instantly.
- Release signing, permissions and policy details per stack: `sumi-flutter:flutter-platform` for Flutter.

## Slop tells

- Building a screen from a vague request with no sheet, then writing the sheet after to match.
- Two platforms with different names for the same thing; ports that "improve" the reference.
- Business rules duplicated in each client with no conformance cases.
- Maestro flows with `tapOn: point:` coordinates or long sleeps instead of `assertVisible`.
- A `contract/` folder with nine empty subfolders on day one.

## Done checklist (per screen)

- [ ] Sheet approved, linked from the feature file; every criterion names its test or flow.
- [ ] Reference build passes the mobile a11y and performance criteria with evidence.
- [ ] Port (or second OS run) passes the same tests; parity note written.
- [ ] Maestro flow for the journey passes on both platforms.
