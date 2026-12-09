package com.beamroute.beamroute

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.wifi.WifiInfo
import android.os.Build
import android.provider.Settings
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.embedding.android.FlutterActivity
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channelName = "com.beamroute/native"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "getSourceStatus" -> result.success(readSourceStatus())
                    "openHotspotSettings" -> openHotspotSettings(result)
                    else -> result.notImplemented()
                }
            }
    }

    private fun readSourceStatus(): Map<String, Any?> {
        val connectivity =
            getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = connectivity.activeNetwork
        val capabilities = network?.let(connectivity::getNetworkCapabilities)
        val isWifi =
            capabilities?.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI) == true
        val hasInternet =
            capabilities?.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
        val validated =
            capabilities?.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true

        val wifiInfo = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            capabilities?.transportInfo as? WifiInfo
        } else {
            @Suppress("DEPRECATION")
            (getSystemService(Context.WIFI_SERVICE) as android.net.wifi.WifiManager).connectionInfo
        }
        val rawSsid = wifiInfo?.ssid
        val ssid = rawSsid
            ?.takeUnless { it == "<unknown ssid>" || it.isBlank() }
            ?.trim('"')

        return mapOf(
            "isWifi" to isWifi,
            "hasInternet" to hasInternet,
            "validated" to validated,
            "ssid" to if (isWifi) ssid else null,
        )
    }

    private fun openHotspotSettings(result: MethodChannel.Result) {
        val settingsAction = Settings.ACTION_WIRELESS_SETTINGS
        try {
            startActivity(Intent(settingsAction))
            result.success(true)
        } catch (_: ActivityNotFoundException) {
            try {
                startActivity(Intent(Settings.ACTION_SETTINGS))
                result.success(true)
            } catch (error: ActivityNotFoundException) {
                result.error("SETTINGS_UNAVAILABLE", error.message, null)
            } catch (error: SecurityException) {
                result.error("SETTINGS_BLOCKED", error.message, null)
            }
        } catch (error: SecurityException) {
            result.error("SETTINGS_BLOCKED", error.message, null)
        }
    }
}
