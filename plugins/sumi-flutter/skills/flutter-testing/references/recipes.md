# Flutter test recipes

## Widget test over an in-memory database

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  sqfliteFfiInit();
  late Repository repo;
  late AppState app;
  final now = DateTime(2026, 12, 5, 13, 20);

  setUp(() async {
    // No isolate: queries finish inside testWidgets' fake clock.
    repo = await Repository.open(factory: databaseFactoryFfiNoIsolate, path: inMemoryDatabasePath);
    app = AppState(repo, clock: () => now);
    await app.load();
  });
  tearDown(() => repo.close());

  Future<void> pump(WidgetTester tester, Widget screen, {double textScale = 1}) async {
    tester.view.physicalSize = const Size(360, 800);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(AppScope(
      state: app,
      child: MaterialApp(
        theme: AppTheme.light,
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(context).copyWith(textScaler: TextScaler.linear(textScale)),
          child: child!,
        ),
        home: screen,
      ),
    ));
    await tester.pumpAndSettle();
  }

  testWidgets('saving a weight shows it and stores it', (tester) async {
    await pump(tester, const LogScreen());
    await tester.tap(find.text('Add weight'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '82.4');
    await tester.tap(find.text('Save'));
    await tester.pumpAndSettle();
    expect(find.text('82.4 kg'), findsOneWidget);
    expect(app.latest?.kg, 82.4);
  });

  testWidgets('accessible at 130 % text', (tester) async {
    final handle = tester.ensureSemantics();
    await pump(tester, const LogScreen(), textScale: 1.3);
    expect(tester.takeException(), isNull); // no overflow
    await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
    await expectLater(tester, meetsGuideline(iOSTapTargetGuideline));
    await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
    await expectLater(tester, meetsGuideline(textContrastGuideline));
    handle.dispose();
  });
}
```

Names (`Repository`, `AppState`, `AppScope`, `AppTheme`, `LogScreen`) are the app's own; adapt them.

## Fonts before any test (goldens and stable layout)

```dart
// test/flutter_test_config.dart — runs before every test file in the folder.
import 'dart:async';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  TestWidgetsFlutterBinding.ensureInitialized();
  final loader = FontLoader('Brand')..addFont(rootBundle.load('assets/fonts/Brand-Variable.ttf'));
  await loader.load();
  await testMain();
}
```

With `google_fonts`, set `GoogleFonts.config.allowRuntimeFetching = false`, ship the files under `assets/` and await `GoogleFonts.pendingFonts()` here instead.

## Golden

```dart
testWidgets('primary button, light and dark', (tester) async {
  for (final (name, theme) in [('light', AppTheme.light), ('dark', AppTheme.dark)]) {
    await tester.pumpWidget(MaterialApp(theme: theme, home: const Center(child: PrimaryButton(label: 'Save'))));
    await expectLater(find.byType(PrimaryButton), matchesGoldenFile('goldens/primary_button_$name.png'));
  }
}, tags: ['golden']);
```

`flutter test --update-goldens --tags golden` regenerates them; commit the PNGs after looking at the diff.

## Reduced motion

```dart
MediaQuery(data: const MediaQueryData(disableAnimations: true), child: screen)
```
In the widget: `final animate = !MediaQuery.disableAnimationsOf(context);` and use `Duration.zero` when false.

## Fake for a platform service

```dart
abstract interface class ScaleLink { Stream<double> readings(); Future<void> connect(String id); }
class FakeScaleLink implements ScaleLink {
  final _c = StreamController<double>.broadcast();
  void emit(double kg) => _c.add(kg);
  @override Stream<double> readings() => _c.stream;
  @override Future<void> connect(String id) async {}
}
```
