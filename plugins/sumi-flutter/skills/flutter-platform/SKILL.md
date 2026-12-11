---
name: flutter-platform
description: The native side of a Flutter app - small native islands in Kotlin and Swift behind one Dart channel class (home-screen widgets, Live Activities, native SDKs), runtime permissions asked in context, Google Play and App Store policies (target SDK, data safety and privacy labels, health and medical claims, background work, account deletion, subscriptions through RevenueCat), release signing with keystores and certificates kept out of git, versioning and release builds. Use when touching android/ or ios/ in a Flutter project, adding a plugin that needs permissions, writing platform channel code, preparing a Play or App Store release, or when a release build or signing fails.
---

# Flutter platform: native islands, permissions, stores, signing

Flutter owns the UI; the platform owns what only it can do. Keep the native code small, isolated and reachable from Dart through one class. Store checklists: `${CLAUDE_PLUGIN_ROOT}/skills/flutter-platform/references/stores.md`.

## Native islands

An island is native code for one capability: a home-screen widget (`AppWidgetProvider`/RemoteViews or Glance on Android, WidgetKit on iOS), a Live Activity, a native SDK with no good plugin.

- **One Dart class per island in `lib/data/`** owns the `MethodChannel`/`EventChannel` name, the method names and the data shape. Nothing else in Dart calls the channel.
- **Plain data across the channel**: maps of primitives or a JSON string with a version field. Never pass widget state; never let the native side read the app's database directly when Dart can push a snapshot (shared preferences / App Group `UserDefaults` written by Dart, read by the widget).
- Native files live where the platform expects them (`android/app/src/main/kotlin/<package>/`, `ios/Runner/`, extension targets) and are **named after the capability** (`HomeWidgets.kt`, `HomeWidgets.swift`), with a header comment naming the Dart class on the other side.
- Same capability on both platforms → same channel contract, same names. When one platform lacks it, the Dart class returns a no-op and the screen sheet says so.
- Before writing an island, check for a maintained first-party or verified plugin (e.g. `home_widget`, `flutter_local_notifications`); a plugin is still a dependency decision (`sumi-flutter:flutter-architecture`).
- Kotlin and Swift follow their platform's style; keep each island small enough to review in one sitting and test the Dart class with a fake channel (`TestDefaultBinaryMessengerBinding`).

## Permissions

- Ask **in context, right before the feature needs it**, with a sentence on why; never a wall of prompts at first launch. Handle denied and permanently denied (link to settings) as normal states in the screen sheet.
- Declare only what is used: each entry in `AndroidManifest.xml` and each `Info.plist` usage string (`NSBluetoothAlwaysUsageDescription`, `NSCameraUsageDescription`…) must map to a feature. Plugins add permissions silently: read the merged manifest (`build/app/intermediates/merged_manifests/`) after adding one.
- Android 12+ Bluetooth: `BLUETOOTH_SCAN` (with `neverForLocation` when location is not derived) and `BLUETOOTH_CONNECT`; Android 13+ notifications: `POST_NOTIFICATIONS` at runtime; exact alarms need `SCHEDULE_EXACT_ALARM`/`USE_EXACT_ALARM` and a policy reason.
- iOS usage strings are user-facing copy: localized, specific, honest.

## Store policies that shape code

- **Target SDK**: Play requires a recent `targetSdk` for new apps and updates; check the current requirement before release and test the behavior changes it brings.
- **Data safety (Play) and privacy labels (App Store)** describe what the app and every SDK in it collect. Write them from one source doc in `docs/`; a local-only app with no analytics can truthfully declare no data collected, and any crash reporter or analytics SDK changes that.
- **Health and medical apps**: no diagnosis or dosing advice; the app records and reminds, decisions belong to a clinician. Say so in the store listing and the app. Avoid trademarks of drugs and devices in names, icons and screenshots.
- **Subscriptions**: in-app digital goods go through Play Billing and StoreKit (RevenueCat as the wrapper), restore purchases visible, terms and price from the store.
- **Accounts**: if users can create one, they can delete it in-app.
- **Background work**: reminders through scheduled local notifications, not long-running services; foreground services need a declared type and a reason.

## Signing and release

- **Android**: an upload keystore created once, stored outside the repo (password manager + a backup); `android/key.properties` (git-ignored) points at it; `build.gradle(.kts)` reads it for the `release` signing config. Use Play App Signing so a lost upload key can be reset. Never commit `*.jks`, `*.keystore` or `key.properties`.
- **iOS**: automatic signing with the team in Xcode for development; distribution certificates and profiles managed by Xcode or fastlane `match`, never committed.
- **Versioning**: `version: x.y.z+build` in `pubspec.yaml`; the build number only goes up.
- **Builds**: `flutter build appbundle --release` for Play (`--obfuscate --split-debug-info=build/symbols` and keep the symbols for crash reports); `flutter build ipa --release` for the App Store. Test the release build on the low-end reference device before uploading.
- Internal testing track and TestFlight first; staged rollout to production.

## Slop tells

- Channel calls scattered across screens; string method names repeated in several files.
- Permissions requested at startup "just in case"; manifest entries nobody can explain.
- A keystore or `GoogleService-Info.plist` with secrets in git; signing config with passwords inline.
- Store listing claims the app does not back up (medical advice, "no data collected" with analytics inside).

## Done checklist

- [ ] Native code sits in a named island with one Dart class owning its channel.
- [ ] Each permission maps to a feature, is asked in context, and its denied state is handled.
- [ ] Privacy labels and Data safety match the SDKs in the merged build.
- [ ] Release build signed from files outside git, tested on the reference device.
