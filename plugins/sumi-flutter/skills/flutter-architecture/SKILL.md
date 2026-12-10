---
name: flutter-architecture
description: Flutter app architecture the Sumitsubo way - four folders (core for pure, tested Dart logic; data for storage, devices and platform services; state for app state; ui for theme, widgets and screens), dependencies pointing inward, state with ChangeNotifier and InheritedNotifier before any state package, a header that documents what the state exposes, theme from design tokens, and when a package is worth adding. Use when creating or restructuring a Flutter app, adding a feature, screen, model, repository or service to one, deciding where code goes, choosing state management, or reviewing Dart code in a project with pubspec.yaml.
---

# Flutter architecture

Small, flat, testable. Most apps need four folders and no architecture package. Mobile acceptance criteria: `sumi:a11y` and `sumi:performance` (mobile sections). Screen process: `sumi-mobile:mobile-method`.

## Layers

```
lib/
├── core/    pure Dart: models, rules, calculations, parsers, formatting. No Flutter imports, no I/O.
├── data/    storage (SQLite, files), devices (Bluetooth), platform services (notifications, widgets, purchases).
├── state/   app state: loads from data, exposes ready-made values, calls core for every rule.
└── ui/      theme/ (tokens), widgets/ (design-system components), screens/ (one folder per area).
```

- **Dependencies point inward**: `ui → state → data → core`; `core` imports nothing of the app. A rule in a widget or a repository is a bug waiting for a second caller: move it to `core` with a test.
- **`core` is where the logic and the tests live.** Anything with a branch (a trend, a schedule, a conversion, a parser for a device frame) is a pure function or a small immutable class in `core`, tested in `test/core` with plain `test()`. Inject the clock (`DateTime Function() clock`) instead of calling `DateTime.now()` inside rules.
- **`data` hides the platform.** Repositories return `core` models, never maps or rows. Platform services (`MethodChannel`, plugins) get one class each, with a fake for tests.
- **`ui` only paints and forwards intent.** Screens read state and call state methods; no SQL, no parsing, no date math in `build()`.

## State without packages (the default)

Start with the SDK: one `ChangeNotifier` (or a few, by area) provided with an `InheritedNotifier`.

```dart
class AppScope extends InheritedNotifier<AppState> {
  const AppScope({super.key, required AppState state, required super.child}) : super(notifier: state);
  static AppState of(BuildContext c) => c.dependOnInheritedWidgetOfExactType<AppScope>()!.notifier!; // rebuilds
  static AppState read(BuildContext c) => c.getInheritedWidgetOfExactType<AppScope>()!.notifier!;   // callbacks
}
```

- State exposes **computed values** (`latest`, `trend`, `nextDose`), recomputed once per load, so widgets never compute.
- Methods are `async`, write through `data`, reload and `notifyListeners()` once.
- Values that change many times per second (a live sensor reading) live in their own `ValueNotifier`/`ChangeNotifier`, listened to with `ListenableBuilder` where they are shown, so the whole app does not rebuild.
- A comment block at the top of the state file lists **what it reads and what it does**. It is the map for every session and every subagent; update it with the code.

**Add a state package only when a written reason exists** (record it as a decision in the feature file): many independent async sources that need caching and invalidation (Riverpod), a team already fluent in Bloc, or code generation the project already uses. "Best practice" is not a reason.

## Dependencies

- Prefer the SDK and first-party packages (`flutter.dev`, `dart.dev`, verified publishers). Check pub points, maintenance, null safety, platform support and native permissions it adds.
- Every new dependency is a decision in the feature file: what it replaces, its size, what it asks of the stores (permissions, privacy labels).
- Never add a package for a few lines (`collection` helpers, a date format the `intl` package already covers).

## Theme and tokens

- `ui/theme/` builds `ThemeData` (light and dark) from the design tokens: `ColorScheme` from color roles, `TextTheme` from the type scale, `ThemeExtension`s for spacing, radius and motion. Generate the token file from `contract/tokens` with `sumi-design:design-tokens` (`--format dart`).
- Widgets read `Theme.of(context)` and the extensions; no literal colors, sizes or durations in screens.
- Fonts bundled as assets (no runtime fetching), so tests and offline first launch match.

## Native islands

Platform code (home-screen widgets, a Live Activity, a native SDK) lives in small islands under `android/` and `ios/`, talking to Dart through one channel class in `data/`. Details: `sumi-flutter:flutter-platform`.

## Conventions

- Files `snake_case.dart`, one public widget per file for screens; private helpers with `_`.
- `const` constructors wherever possible; `final` fields; immutable models with `copyWith`.
- `flutter analyze` clean is part of done; format only the files you touch.
- Localized copy through the project's mechanism (ARB + `flutter_localizations`, or the contract strings); no user-facing strings inside `core`.

## Slop tells

- `lib/features/x/{data,domain,presentation}/{repositories,usecases,entities}` with one file each for a three-screen app.
- A state package plus code generation added on day one; providers wrapping providers.
- Business rules in `build()` or in repositories; `DateTime.now()` inside a rule.
- `setState` in a parent to update a ticking value, rebuilding the whole screen.
- `dynamic` and `Map<String, dynamic>` crossing from `data` into `ui`.

## Done checklist

- [ ] New rules are in `core` with tests; `ui` has no logic.
- [ ] State header updated; widgets read computed values.
- [ ] No new dependency without a recorded decision.
- [ ] `flutter analyze` → "No issues found!"; `flutter test` green.
