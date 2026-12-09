import 'package:material_ui/material_ui.dart';

import 'platform_bridge.dart';

void main() {
  runApp(const BeamRouteApp());
}

class BeamRouteApp extends StatelessWidget {
  const BeamRouteApp({super.key, this.bridge = const PlatformBridge()});

  final PlatformBridge bridge;

  @override
  Widget build(BuildContext context) {
    const accent = Color(0xFF63E6BE);
    return MaterialApp(
      title: 'BeamRoute',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(
          seedColor: accent,
          brightness: Brightness.dark,
          surface: const Color(0xFF151B22),
        ),
        scaffoldBackgroundColor: const Color(0xFF0B0F14),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF0B0F14),
          foregroundColor: Color(0xFFF1F5F9),
        ),
        useMaterial3: true,
      ),
      home: BeamRouteHome(bridge: bridge),
    );
  }
}

class BeamRouteHome extends StatefulWidget {
  const BeamRouteHome({super.key, this.bridge = const PlatformBridge()});

  final PlatformBridge bridge;

  @override
  State<BeamRouteHome> createState() => _BeamRouteHomeState();
}

class _BeamRouteHomeState extends State<BeamRouteHome>
    with WidgetsBindingObserver {
  static const _accent = Color(0xFF63E6BE);
  final _ssidController = TextEditingController(text: 'BeamRoute-Guest');
  final _passwordController = TextEditingController();

  int _deviceLimit = 5;
  String _sourceStatus = 'Checking this device…';
  bool? _sourceHasInternet;
  String? _notice;
  bool _isOpeningSettings = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _refreshSource();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _ssidController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _refreshSource();
    }
  }

  Future<void> _refreshSource() async {
    final source = await widget.bridge.readSource();
    if (!mounted) return;
    setState(() {
      _sourceStatus = source.label;
      _sourceHasInternet = source.hasInternet;
    });
  }

  Future<void> _openSystemSettings() async {
    setState(() {
      _isOpeningSettings = true;
      _notice = null;
    });
    final result = await widget.bridge.openHotspotSettings();
    if (!mounted) return;
    setState(() {
      _isOpeningSettings = false;
      _notice = result.message;
    });
  }

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final horizontalPadding = width < 600 ? 20.0 : 36.0;
    return Scaffold(
      appBar: AppBar(
        titleSpacing: horizontalPadding,
        title: const Row(
          children: [
            Icon(Icons.wifi_tethering_rounded, color: _accent),
            SizedBox(width: 10),
            Text('BeamRoute', style: TextStyle(fontWeight: FontWeight.w700)),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Refresh source status',
            onPressed: _refreshSource,
            icon: const Icon(Icons.refresh),
          ),
          const SizedBox(width: 12),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 980),
          child: ListView(
            padding: EdgeInsets.fromLTRB(
              horizontalPadding,
              12,
              horizontalPadding,
              36,
            ),
            children: [
              _buildIntro(context),
              const SizedBox(height: 18),
              _buildStatusCard(context),
              if (_notice != null) ...[
                const SizedBox(height: 12),
                _NoticeCard(
                  message: _notice!,
                  isError: !_notice!.startsWith('System settings opened'),
                ),
              ],
              const SizedBox(height: 18),
              LayoutBuilder(
                builder: (context, constraints) {
                  final wide = constraints.maxWidth >= 680;
                  final source = _buildSourceCard(context);
                  final network = _buildNetworkCard(context);
                  if (!wide) {
                    return Column(
                      children: [source, const SizedBox(height: 14), network],
                    );
                  }
                  return Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(child: source),
                      const SizedBox(width: 14),
                      Expanded(child: network),
                    ],
                  );
                },
              ),
              const SizedBox(height: 18),
              _buildDeviceLimitCard(context),
              const SizedBox(height: 18),
              _buildPermissionsCard(context),
              const SizedBox(height: 18),
              const _NoticeCard(
                message:
                    'A phone or desktop is not automatically a Wi-Fi repeater. '
                    'Internet forwarding, background operation, client limits, and '
                    'SSID/password changes remain controlled by the operating system '
                    'and supported hardware. No network is started by this MVP.',
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildIntro(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Bring your connection a little farther.',
          style: Theme.of(context).textTheme.headlineMedium
              ?.copyWith(fontWeight: FontWeight.w700, letterSpacing: -0.5),
        ),
        const SizedBox(height: 8),
        Text(
          'Configure a hotspot profile and check what this device can share.',
          style: Theme.of(context).textTheme.bodyLarge
              ?.copyWith(color: const Color(0xFFADB8C4)),
        ),
      ],
    );
  }

  Widget _buildStatusCard(BuildContext context) {
    final internetColor = _sourceHasInternet == true
        ? _accent
        : _sourceHasInternet == false
        ? const Color(0xFFFFC078)
        : const Color(0xFF9AA7B5);
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF172B2A), Color(0xFF151B22)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: const Color(0xFF2A4945)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.info_outline, color: _accent, size: 19),
              SizedBox(width: 8),
              Text(
                'SYSTEM-MANAGED HOTSPOT',
                style: TextStyle(
                  color: _accent,
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.1,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            'Hotspot status is not confirmed',
            style: Theme.of(context).textTheme.titleLarge
                ?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 7),
          Text(
            'BeamRoute can open system settings relevant to hotspot setup, but this build '
            'does not start or monitor a repeater session.',
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: const Color(0xFFCBD5DF), height: 1.45),
          ),
          const SizedBox(height: 18),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              FilledButton.icon(
                onPressed: _isOpeningSettings ? null : _openSystemSettings,
                icon: _isOpeningSettings
                    ? const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.settings),
                label: Text(
                  _isOpeningSettings
                      ? 'Opening settings…'
                      : 'Open system settings',
                ),
                style: FilledButton.styleFrom(
                  backgroundColor: _accent,
                  foregroundColor: const Color(0xFF09211A),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 18,
                    vertical: 13,
                  ),
                ),
              ),
              _StatusChip(
                icon: _sourceHasInternet == true
                    ? Icons.public
                    : Icons.signal_wifi_connected_no_internet_4,
                color: internetColor,
                label: _sourceStatus,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSourceCard(BuildContext context) {
    return _Panel(
      title: 'Internet source',
      icon: Icons.router_outlined,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            _sourceStatus,
            style: Theme.of(context).textTheme.titleMedium
                ?.copyWith(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          Text(
            _sourceHasInternet == true
                ? 'The operating system reports an internet-capable connection.'
                : _sourceHasInternet == false
                ? 'No internet-capable connection is currently reported.'
                : 'Internet availability is unconfirmed here; check your system network settings.',
            style: const TextStyle(color: Color(0xFFADB8C4), height: 1.4),
          ),
          const SizedBox(height: 14),
          OutlinedButton.icon(
            onPressed: _refreshSource,
            icon: const Icon(Icons.sync),
            label: const Text('Refresh source'),
          ),
        ],
      ),
    );
  }

  Widget _buildNetworkCard(BuildContext context) {
    return _Panel(
      title: 'Hotspot profile',
      icon: Icons.wifi,
      child: Column(
        children: [
          TextField(
            key: const Key('ssidField'),
            controller: _ssidController,
            maxLength: 32,
            decoration: const InputDecoration(
              labelText: 'Network name (SSID)',
              helperText:
                  'Saved in this screen only; not applied to system settings.',
              counterText: '',
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            key: const Key('passwordField'),
            controller: _passwordController,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'Hotspot password',
              helperText: 'Not sent to the operating system or saved.',
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDeviceLimitCard(BuildContext context) {
    return _Panel(
      title: 'Device limit',
      icon: Icons.devices_outlined,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Requested maximum'),
              Text(
                '$_deviceLimit ${_deviceLimit == 1 ? 'device' : 'devices'}',
                key: const Key('deviceLimitValue'),
                style: const TextStyle(
                  color: _accent,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
          Slider(
            key: const Key('deviceLimitSlider'),
            min: 1,
            max: 20,
            divisions: 19,
            value: _deviceLimit.toDouble(),
            label: '$_deviceLimit',
            onChanged: (value) => setState(() => _deviceLimit = value.round()),
          ),
          const Text(
            'This is a preference only. The operating system or hotspot hardware '
            'sets the actual client cap; BeamRoute cannot reject extra connections yet.',
            style: TextStyle(color: Color(0xFFADB8C4), height: 1.4),
          ),
        ],
      ),
    );
  }

  Widget _buildPermissionsCard(BuildContext context) {
    final platform = widget.bridge.platformName;
    final guidance = switch (platform) {
      'Android' =>
        'Use Android Settings to enable Mobile Hotspot. Battery and carrier '
            'policies can stop sharing, and simultaneous Wi-Fi receive/rebroadcast depends '
            'on the phone model.',
      'iOS' =>
        'Open Settings > Personal Hotspot and enable Allow Others to Join. '
            'iOS does not expose a third-party Wi-Fi repeater or persistent hotspot API.',
      'Windows' =>
        'Use Settings > Network & internet > Mobile hotspot. The Wi-Fi '
            'adapter must support sharing; this unpackaged app does not control tethering.',
      _ =>
        'Hotspot controls and background operation are managed by your device. '
            'Check its system settings and hardware support.',
    };
    return _Panel(
      title: 'Permissions & compatibility',
      icon: Icons.shield_outlined,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(guidance, style: const TextStyle(height: 1.5)),
          const SizedBox(height: 12),
          const Text(
            'No permission status is inferred. Background operation is not enabled '
            'by this MVP; keep the operating-system hotspot controls in charge.',
            style: TextStyle(color: Color(0xFFADB8C4), height: 1.4),
          ),
        ],
      ),
    );
  }
}

class _Panel extends StatelessWidget {
  const _Panel({required this.title, required this.icon, required this.child});

  final String title;
  final IconData icon;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF151B22),
        border: Border.all(color: const Color(0xFF28313B)),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 19, color: const Color(0xFF63E6BE)),
              const SizedBox(width: 9),
              Text(title, style: Theme.of(context).textTheme.titleMedium),
            ],
          ),
          const SizedBox(height: 17),
          child,
        ],
      ),
    );
  }
}

class _NoticeCard extends StatelessWidget {
  const _NoticeCard({required this.message, this.isError = false});

  final String message;
  final bool isError;

  @override
  Widget build(BuildContext context) {
    final color = isError ? const Color(0xFFFFC078) : const Color(0xFF9AA7B5);
    return Container(
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: const Color(0xFF171D24),
        border: Border.all(
          color: isError ? const Color(0xFF614628) : const Color(0xFF303A45),
        ),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(
            isError ? Icons.info_outline : Icons.info,
            color: color,
            size: 20,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(message, style: TextStyle(color: color, height: 1.4)),
          ),
        ],
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  const _StatusChip({
    required this.icon,
    required this.color,
    required this.label,
  });

  final IconData icon;
  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: const BoxConstraints(maxWidth: 320),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: const Color(0xFF0D1517),
        border: Border.all(color: const Color(0xFF2A4945)),
        borderRadius: BorderRadius.circular(30),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: color, size: 16),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              label,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(color: color, fontSize: 12),
            ),
          ),
        ],
      ),
    );
  }
}
