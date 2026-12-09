import Flutter
import UIKit

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    let channel = FlutterMethodChannel(
      name: "com.beamroute/native",
      binaryMessenger: engineBridge.applicationRegistrar.messenger()
    )
    channel.setMethodCallHandler { call, result in
      guard call.method == "openHotspotSettings" else {
        result(FlutterMethodNotImplemented)
        return
      }
      guard let settingsUrl = URL(string: UIApplication.openSettingsURLString) else {
        result(FlutterError(code: "SETTINGS_UNAVAILABLE", message: nil, details: nil))
        return
      }
      UIApplication.shared.open(settingsUrl) { opened in
        result(opened)
      }
    }
  }
}
