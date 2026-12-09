import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:beamroute/main.dart';
import 'package:beamroute/platform_bridge.dart';

class _FakePlatformBridge extends PlatformBridge {
  const _FakePlatformBridge();

  @override
  String get platformName => 'Android';

  @override
  Future<SourceStatus> readSource() async =>
      const SourceStatus(label: 'Wi-Fi · Test network', hasInternet: true);

  @override
  Future<SettingsResult> openHotspotSettings() async => const SettingsResult(
    opened: true,
    message:
        'System settings opened. Continue to Mobile Hotspot in Android network settings. '
        'BeamRoute cannot verify hotspot state or apply this profile.',
  );
}

void main() {
  testWidgets('shows real-source state and editable hotspot profile', (
    tester,
  ) async {
    await tester.pumpWidget(const BeamRouteApp(bridge: _FakePlatformBridge()));
    await tester.pumpAndSettle();

    expect(find.text('Hotspot status is not confirmed'), findsOneWidget);
    expect(find.text('Wi-Fi · Test network'), findsNWidgets(2));
    expect(
      find.textContaining('does not start or monitor a repeater session.'),
      findsOneWidget,
    );
    await tester.scrollUntilVisible(
      find.byKey(const Key('deviceLimitSlider')),
      300,
      scrollable: find.descendant(
        of: find.byType(ListView),
        matching: find.byType(Scrollable),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Requested maximum'), findsOneWidget);
    expect(find.text('5 devices'), findsOneWidget);
  });

  testWidgets(
    'hotspot action reports settings handoff without claiming it started',
    (tester) async {
      await tester.pumpWidget(
        const BeamRouteApp(bridge: _FakePlatformBridge()),
      );
      await tester.pumpAndSettle();

      await tester.tap(find.text('Open system settings'));
      await tester.pumpAndSettle();

      expect(find.textContaining('System settings opened.'), findsOneWidget);
      expect(
        find.textContaining('cannot verify hotspot state'),
        findsOneWidget,
      );
      expect(find.text('Hotspot status is not confirmed'), findsOneWidget);
    },
  );
}
