---
name: flutter-testing
description: Testing Flutter apps - unit tests for pure core logic, widget tests that pump real screens with real app state over an in-memory SQLite database (sqflite_common_ffi), accessibility checks in widget tests (130 % text scale overflow, tap target, label and contrast guidelines), golden tests with bundled fonts, and Maestro flows for end-to-end journeys and store screenshots. Use when writing or fixing tests in a Flutter project, adding a screen or rule that needs a test, setting up goldens or Maestro, or when a Flutter test is flaky or hangs.
---

# Flutter testing

Tests are the evidence for every task (`sumi:workflow`). Four layers, cheapest first; each catches what the one below cannot. Code recipes: `${CLAUDE_PLUGIN_ROOT}/skills/flutter-testing/references/recipes.md`.

| Layer | What | Where | Runs |
|---|---|---|---|
| Unit | Pure rules in `lib/core` | `test/core/*_test.dart`, `test()` | `flutter test`, every change |
| Widget | A real screen with real state and a real database in memory | `test/ui/*_test.dart`, `testWidgets()` | `flutter test`, every change |
| Golden | Pixels of key components and screens | `test/golden/`, `matchesGoldenFile` | `flutter test`, on one OS |
| End to end | A journey on a device, both OSes | `.maestro/*.yaml` | `maestro test`, before release and in CI |

## Unit tests (core)

- Every rule in `lib/core` gets cases for the normal path, the edges (empty, one item, boundaries, time zones and DST when dates are involved) and the bug that prompted the change.
- Inject the clock; build dates with `DateTime(2026, 12, 5, 13, 20)`, never `DateTime.now()`.
- When a `contract/conformance/` folder exists, one test loads every case from it and runs it.

## Widget tests with real state

Use the app's real repository on an in-memory SQLite database instead of mocks, so a test exercises the same queries the app runs:

- `sqflite_common_ffi` as a dev dependency; `sqfliteFfiInit()` once; open with `databaseFactoryFfiNoIsolate` and `inMemoryDatabasePath`. The no-isolate factory matters: queries then finish inside `testWidgets`' fake clock instead of hanging the test.
- Build the real state with an injected clock, `await state.load()`, seed through the state's own methods (not raw SQL), close the repository in `tearDown`.
- Pump the screen inside the same scope widget and theme the app uses; set the view size (`tester.view.physicalSize`, `devicePixelRatio = 1`, `addTearDown(tester.view.reset)`).
- Find by what the user perceives: `find.text`, `find.bySemanticsLabel`, `find.byTooltip`. Keys only for things with no text.
- After an action: `await tester.pumpAndSettle()` (or `pump(duration)` when an animation repeats), then assert on the screen **and** on the state.

## Accessibility in widget tests (mobile criteria)

Each new screen gets one test that:

1. Pumps it with `MediaQuery` text scaling at 1.3 (`textScaler: TextScaler.linear(1.3)`) at the smallest supported width (360 dp) and asserts `tester.takeException()` is null (no RenderFlex overflow).
2. Runs the guidelines: `await expectLater(tester, meetsGuideline(androidTapTargetGuideline))`, `iOSTapTargetGuideline`, `labeledTapTargetGuideline`, `textContrastGuideline`.
3. Pumps it with `disableAnimations: true` when it animates, and checks it still reaches its final state.

These are the evidence for the mobile a11y criteria; the TalkBack/VoiceOver pass on a device completes them.

## Goldens

- Bundle fonts as assets and load them before tests in `test/flutter_test_config.dart` (`testExecutable`), with runtime fetching off; otherwise goldens render the Ahem test font or flake on late font loads.
- Goldens are pixel-exact per OS and Flutter version: generate and compare them on one platform (CI's or the team's), tag them (`tags: ['golden']`), and update deliberately with `flutter test --update-goldens` after looking at the diff.
- Golden the design-system components and two or three key screens in light and dark, not every screen.

## Maestro (end to end)

Journeys, seeding and store screenshots follow `sumi-mobile:mobile-method` (its Maestro recipes). For Flutter:

- Give tappable widgets a stable `Semantics(identifier: '…')` (Flutter 3.19+) or visible text; Maestro sees the accessibility tree, not widget keys.
- Run flows against a `--release` or `--profile` build on the low-end reference device before a release; debug builds are slow and change timings.
- Seed demo data through a debug-only entry point (`--dart-define=SEED=demo` read in `main`), compiled out of release.

## Hygiene

- A test that hangs is usually a pending timer, a real isolate (use the no-isolate factory), a stream left open or an infinite animation under `pumpAndSettle`.
- No `sleep`, no real network, no real Bluetooth: fakes behind the `data` class interface.
- Keep `flutter test` under a minute; move slow cases behind a tag.

## Done checklist

- [ ] New rule → unit cases; new screen → widget test with real state + the accessibility test.
- [ ] Goldens updated only on purpose, diff looked at.
- [ ] Journeys in the screen sheets have Maestro flows, run before release.
- [ ] `flutter test` green; count recorded as evidence.
