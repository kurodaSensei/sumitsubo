# Store release checklists

Policies change; check the current text of the Play Developer Policy Center and the App Store Review Guidelines before each first release and after any rejection.

## Google Play

- [ ] Developer account verified; app created with the final `applicationId` (cannot change later).
- [ ] `targetSdk` meets the current requirement; behavior changes of that level tested.
- [ ] App bundle (`.aab`) signed with the upload key; Play App Signing on.
- [ ] Store listing: name, short and full description, icon 512×512, feature graphic 1024×500, phone screenshots (from the Maestro screenshot flow).
- [ ] Content rating questionnaire, target audience, ads declaration.
- [ ] Data safety form matches the merged manifest and every SDK.
- [ ] Privacy policy URL reachable without login.
- [ ] Health apps: the health apps declaration; no medical claims.
- [ ] Sensitive permissions (exact alarms, background location, …) declared with their reason.
- [ ] Internal testing track → closed testing (new personal accounts must run a closed test with testers for a period before production) → staged production rollout.

## App Store

- [ ] Bundle id and App Store Connect record; capabilities match the entitlements.
- [ ] Every `Info.plist` usage string present, specific and localized.
- [ ] Privacy nutrition labels and the privacy manifest (`PrivacyInfo.xcprivacy`) for the app and the SDKs that need one.
- [ ] Sign in with Apple when any third-party login is offered.
- [ ] Account deletion in-app when accounts exist.
- [ ] In-app purchases through StoreKit; restore purchases; subscription terms on the paywall.
- [ ] Screenshots for the required device sizes; review notes with a demo path (and a demo account when there is login).
- [ ] TestFlight internal → external beta → phased release.

## Both

- [ ] Version and build number bumped; release notes in the store languages.
- [ ] Crash reporting (if any) receives symbols from this build.
- [ ] Release build passed the mobile a11y and performance criteria on the low-end reference device.
