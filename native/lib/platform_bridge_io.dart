import 'dart:io';

import 'package:flutter/services.dart';

String get platformName {
  if (Platform.isAndroid) return 'Android';
  if (Platform.isIOS) return 'iOS';
  if (Platform.isWindows) return 'Windows';
  if (Platform.isMacOS) return 'macOS';
  return 'Desktop';
}

bool get supportsNativeSource => Platform.isAndroid;

Future<bool> openHotspotSettings(MethodChannel channel) async {
  if (Platform.isAndroid || Platform.isIOS) {
    return await channel.invokeMethod<bool>('openHotspotSettings') ?? false;
  }
  if (Platform.isWindows) {
    try {
      await Process.start('explorer.exe', [
        'ms-settings:network-mobilehotspot',
      ]);
      return true;
    } on ProcessException catch (error) {
      throw PlatformException(
        code: 'SETTINGS_LAUNCH_FAILED',
        message: error.message,
      );
    }
  }
  return false;
}
