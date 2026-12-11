# Maestro recipes

Maestro drives the app through the accessibility tree on Android (emulator or device over adb) and iOS (simulator). The same YAML runs on both. Docs: https://docs.maestro.dev

## Layout

```
.maestro/
├── config.yaml              # optional: flow order, tags
├── first-use.yaml
├── add-entry.yaml
├── store-screenshots.yaml
└── subflows/
    └── seed-demo.yaml
```

Run one flow: `maestro test .maestro/add-entry.yaml`. Run all: `maestro test .maestro/`. Pick the device with `--device <id>` (from `adb devices` or `xcrun simctl list`).

## A flow

```yaml
appId: com.example.app        # Android applicationId / iOS bundle id
---
- launchApp:
    clearState: true
    arguments:
      seed: demo               # read by the app's debug entry to load fixture data
- assertVisible: "Today"
- tapOn: "Add weight"
- inputText: "82.4"
- tapOn:
    id: "save-entry"           # Flutter: Semantics(identifier: 'save-entry'); iOS: accessibilityIdentifier; Android: testTag/resource id
- assertVisible: "82.4 kg"
```

## Rules

- Select by visible text first, accessibility id second; never `point:` coordinates.
- Wait with `assertVisible` / `extendedWaitUntil`, never fixed sleeps.
- One journey per flow; shared steps go to `subflows/` and are called with `runFlow`.
- Seed state through the app (a debug-only launch argument or deep link that loads `contract/fixtures`), never by depending on what a previous flow left behind.
- Flows that need hardware (Bluetooth, camera) get a fake behind the same launch argument; the hardware path is checked by hand and noted in the screen sheet.
- Localized apps: keep flows in the app's main locale and set the device locale in CI.

## Store screenshots

```yaml
appId: com.example.app
---
- launchApp: { clearState: true, arguments: { seed: store } }
- assertVisible: "Today"
- takeScreenshot: docs/store/01-today
- tapOn: "Progress"
- takeScreenshot: docs/store/02-progress
```

Run it on a device or emulator whose resolution matches what the store asks for; Play and the App Store reject screenshots with the wrong aspect ratio. Captions and frames are added afterwards, from the same files.

## CI

`maestro test` needs a booted emulator or simulator. On GitHub Actions: an Android emulator action for Android, a macOS runner with a simulator for iOS. Keep the CI set to the journeys in the screen sheets; exploratory flows stay local.
