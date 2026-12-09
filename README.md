# BeamRoute

BeamRoute is being prepared as a web companion plus an installed companion:

- The root `index.html` is a responsive public setup guide with platform-
  specific instructions. The updated guide in this branch is not live yet;
  GitHub Pages must deploy it after the change is merged.
- `native/` is the Flutter Android, iOS, and Windows app. It provides hotspot
  setup guidance, an editable local profile, a requested client limit, and
  system-settings handoffs. Android can report the active network and an SSID
  when Android exposes it. It does **not** start, monitor, or enforce a repeater.

Neither the website nor a browser-installed copy can create a Wi-Fi hotspot,
forward traffic, inspect connected devices, or enforce a client limit. The web
guide does not ask for a Wi-Fi password or send network data to a server.

## Run and verify the native app

Install Flutter 3.50 or later and the platform build tools, then run:

```powershell
cd native
flutter pub get
flutter test
flutter run
```

The app's native features are platform-dependent. A Windows desktop build also
requires Visual Studio with the **Desktop development with C++** workload.
iOS builds require macOS and Xcode. Android builds require the Android SDK
command-line tools and accepted Android SDK licenses.

`.github/workflows/native-validation.yml` runs formatting, analysis, widget
tests, and platform builds on GitHub Actions. If validation passes, it stores
an Android **debug/test-only** APK for seven days. It is not a production or
store-signed release.

## Network and release limitations

This is a setup companion MVP, not yet a Wi-Fi repeater. Its in-app SSID,
password, and device-limit fields are not applied to system hotspot
settings. The app does not show client lists, reject connections at the cap,
or keep a hotspot running in the background. The operating system, carrier,
device hardware, and local regulations determine whether internet sharing is
available. In particular, receiving Wi-Fi and rebroadcasting it at the same
time is not guaranteed on any of the target platforms.

- **Android:** The app reads current network capabilities and opens Android's
  wireless settings, where the user can continue to Mobile Hotspot. Android
  has tethering APIs, but access, provisioning,
  upstream sharing, and radio concurrency vary; this build does not request
  privileged tethering access. The active SSID can be hidden by Android.
  `startLocalOnlyHotspot` is not used because a local-only hotspot does not
  provide internet forwarding.
- **iOS:** The app opens its app-settings page and directs the user to Personal
  Hotspot. Apple's `NEHotspotConfiguration` configures a device to join an
  existing Wi-Fi network; it is not an API for creating a repeater hotspot or
  keeping Personal Hotspot active.
- **Windows:** The app opens Mobile hotspot settings. Windows exposes
  `NetworkOperatorTetheringManager` to apps with the `wiFiControl` capability;
  this unpackaged Flutter desktop app does not use that packaged-app API.

Official API references:

- [Android `TetheringManager`](https://developer.android.com/reference/android/net/TetheringManager)
- [Android `WifiManager.startLocalOnlyHotspot`](https://developer.android.com/reference/android/net/wifi/WifiManager#startLocalOnlyHotspot(java.util.concurrent.Executor,android.net.wifi.WifiManager.LocalOnlyHotspotCallback))
- [Apple `NEHotspotConfiguration`](https://developer.apple.com/documentation/networkextension/nehotspotconfiguration)
- [Windows `NetworkOperatorTetheringManager`](https://learn.microsoft.com/en-us/uwp/api/windows.networking.networkoperators.networkoperatortetheringmanager)

## Publishing status

The current public GitHub Pages site is
<https://shifanayasar2009-alt.github.io/BeamRoute/>; it still serves the
previous preview until the updated guide is deployed from the repository's
publishing branch. No store submission or signed production release has been made. Publishing
requires release signing material and the relevant Google Play, Apple
Developer/App Store Connect, and Microsoft Store accounts and approvals. The
current build environment lacks Android command-line tools, Visual Studio's
C++ workload, and macOS/Xcode. Windows Application Control also blocks
Flutter's shader compiler (`impellerc`), so no APK or native release artifact
could be produced here. The unknown test-phone model leaves Android
Wi-Fi-to-hotspot concurrency and real-device behavior unvalidated. The current
Android package identifier (`com.beamroute.beamroute`) is provisional and
must be replaced with an identifier controlled by the publisher before
submission. Do not distribute this MVP as a working repeater until those
platform and hardware requirements have been implemented and verified.
