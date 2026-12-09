import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'platform_bridge_stub.dart'
    if (dart.library.io) 'platform_bridge_io.dart'
    as implementation;

class SourceStatus {
  const SourceStatus({required this.label, required this.hasInternet});

  final String label;
  final bool? hasInternet;
}

class SettingsResult {
  const SettingsResult({required this.opened, required this.message});

  final bool opened;
  final String message;
}

class PlatformBridge {
  const PlatformBridge();

  static const _channel = MethodChannel('com.beamroute/native');

  String get platformName {
    if (kIsWeb) return 'Web';
    return implementation.platformName;
  }

  Future<SourceStatus> readSource() async {
    if (kIsWeb || !implementation.supportsNativeSource) {
      return const SourceStatus(
        label: 'Source status unavailable on this platform',
        hasInternet: null,
      );
    }
    try {
      final result = await _channel.invokeMapMethod<String, dynamic>(
        'getSourceStatus',
      );
      if (result == null) {
        return const SourceStatus(
          label: 'Source status unavailable',
          hasInternet: null,
        );
      }
      final isWifi = result['isWifi'] == true;
      final hasInternet = result['hasInternet'] == true;
      final validated = result['validated'] == true;
      final ssid = result['ssid'] as String?;
      final label = switch ((isWifi, hasInternet, validated, ssid)) {
        (true, true, true, final String name) => 'Wi-Fi · $name',
        (true, true, true, null) => 'Wi-Fi · network name hidden by Android',
        (true, _, _, final String name) => 'Wi-Fi connected · $name',
        (true, _, _, null) =>
          'Wi-Fi connected · network name hidden by Android',
        (false, true, true, _) => 'Internet available · non-Wi-Fi source',
        (false, true, false, _) => 'Network connected · internet unverified',
        _ => 'No internet-capable source detected',
      };
      return SourceStatus(
        label: label,
        hasInternet: hasInternet ? (validated ? true : null) : false,
      );
    } on PlatformException {
      return const SourceStatus(
        label: 'Android could not read source status',
        hasInternet: null,
      );
    } on MissingPluginException {
      return const SourceStatus(
        label: 'Source status is not available in this build',
        hasInternet: null,
      );
    }
  }

  Future<SettingsResult> openHotspotSettings() async {
    if (kIsWeb) {
      return const SettingsResult(
        opened: false,
        message: 'Install the native app to open system hotspot settings.',
      );
    }
    try {
      final opened = await implementation.openHotspotSettings(_channel);
      if (opened) {
        final instructions = switch (implementation.platformName) {
          'iOS' =>
            ' On iOS, go to Settings > Personal Hotspot; this link opens '
                'BeamRoute app settings only.',
          'Windows' => ' Enable or stop Mobile hotspot there.',
          'Android' =>
            ' Continue to Mobile Hotspot in Android network settings.',
          _ => ' Find Mobile Hotspot in your device network settings.',
        };
        return SettingsResult(
          opened: true,
          message:
              'System settings opened.$instructions '
              'BeamRoute cannot verify hotspot state or apply this profile.',
        );
      }
      return const SettingsResult(
        opened: false,
        message: 'This platform does not provide a hotspot settings shortcut.',
      );
    } on PlatformException catch (error) {
      return SettingsResult(
        opened: false,
        message:
            'Could not open system settings: ${error.message ?? 'unknown error'}',
      );
    } on MissingPluginException {
      return const SettingsResult(
        opened: false,
        message: 'Hotspot settings integration is unavailable in this build.',
      );
    }
  }
}
