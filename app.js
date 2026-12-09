const devices = [
  { name: "Zaid's iPhone", type: "phone", mac: "A4:9F:2C:71:0B:18", ip: "192.168.1.21", speed: "96 Mbps", status: "connected" },
  { name: "Living Room TV", type: "tv", mac: "66:EA:B5:40:91:CD", ip: "192.168.1.24", speed: "82 Mbps", status: "connected" },
  { name: "MacBook Pro", type: "laptop", mac: "3C:22:FB:16:6A:44", ip: "192.168.1.28", speed: "310 Mbps", status: "connected" },
  { name: "Office Printer", type: "printer", mac: "00:1B:A9:18:72:4E", ip: "192.168.1.32", speed: "18 Mbps", status: "connected" },
  { name: "Home Speaker", type: "speaker", mac: "FC:D9:08:61:BB:30", ip: "192.168.1.35", speed: "12 Mbps", status: "connected" },
  { name: "Guest Android", type: "phone", mac: "74:AC:B9:22:D1:70", ip: "192.168.1.42", speed: "—", status: "blocked" },
  { name: "Security Camera", type: "camera", mac: "B8:27:EB:44:AC:12", ip: "192.168.1.48", speed: "24 Mbps", status: "connected" },
  { name: "Smart Thermostat", type: "thermostat", mac: "18:B4:30:58:10:7C", ip: "192.168.1.51", speed: "8 Mbps", status: "connected" }
];

const icons = {
  phone: '<svg viewBox="0 0 24 24"><path d="M7 2h10v20H7V2Zm2 2v2h6V4H9Zm0 4v10h6V8H9Z"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><path d="M4 5h16v12H4V5Zm3 14h10v2H7v-2Z"/></svg>',
  laptop: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H4V5Zm-2 13h20l-2 3H4l-2-3Z"/></svg>',
  printer: '<svg viewBox="0 0 24 24"><path d="M6 8V3h12v5h2a3 3 0 0 1 3 3v5h-5v4H6v-4H1v-5a3 3 0 0 1 3-3h2Zm2-3v3h8V5H8Zm8 12v-4H8v4h8Z"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M8 2h8v20H8V2Zm4 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm0-9a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M7 6h10l3 3v10H4V9l3-3Zm5 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg>',
  thermostat: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg>'
};

const $ = selector => document.querySelector(selector);
const content = $("#content");
const storedLimitValue = localStorage.getItem("beamroute-device-limit");
const storedLimit = storedLimitValue === null ? NaN : Number(storedLimitValue);
let deviceLimit = Number.isInteger(storedLimit) ? Math.min(20, Math.max(1, storedLimit)) : 8;
let extenderOn = localStorage.getItem("beamroute-enabled") !== "false";
let sourceOnline = true;
const connectedCount = () => devices.filter(device => device.status === "connected").length;

function sparkline(seed) {
  const values = Array.from({length: 20}, (_, i) => 12 + ((i * seed * 7 + seed * 11) % 24));
  return values.map((v, i) => `<i class="${i > 14 ? 'on' : ''}" style="height:${v}px"></i>`).join("");
}

function overview() {
  return `
    <section class="card extender-hero">
      <div class="extender-copy">
        <span class="eyebrow">YOUR PERSONAL WI-FI EXTENDER</span>
        <h2>${extenderOn ? "BeamRoute is extending your Wi-Fi" : "Your extender is paused"}</h2>
        <p>${extenderOn ? "Your device is sharing the connection farther into your space." : "Turn BeamRoute on to share your connection with nearby devices."}</p>
        <div class="extender-actions">
          <button class="primary-button ${extenderOn ? "is-on" : ""}" id="toggleExtender">${extenderOn ? "Stop extender" : "Start extender"}</button>
          <span class="status-pill ${sourceOnline ? "" : "status-off"}"><i class="status-dot"></i>${sourceOnline ? "Connected to Home_5G · demo" : "Demo source unavailable"}</span>
        </div>
      </div>
      <div class="coverage-visual" aria-label="Connection extends from this device to connected devices">
        <div class="coverage-node source-node"><span>↗</span><small>Internet</small></div>
        <div class="coverage-wave wave-one"></div><div class="coverage-wave wave-two"></div>
        <div class="coverage-node beam-node"><span>BR</span><small>This device</small></div>
        <div class="coverage-node client-node"><span>⌁</span><small>Devices</small></div>
      </div>
    </section>
    <div class="preview-banner"><strong>Interactive preview</strong><span>Connection status and devices are sample data. This browser version does not enable your device's hotspot.</span></div>

    <div class="grid-2 extender-details">
      <section class="card compact-card">
        <div class="card-header"><h2>Connection path</h2><span class="status-pill">Preview</span></div>
        <div class="path-row"><div class="path-icon">Wi-Fi</div><div><strong>Connected Wi-Fi · Home_5G</strong><span>Sample network · strong signal</span></div><b class="path-arrow">→</b></div>
        <div class="path-row"><div class="path-icon beam-icon">BR</div><div><strong>This device</strong><span>BeamRoute extender</span></div><b class="path-arrow">→</b></div>
        <div class="path-row"><div class="path-icon">⌁</div><div><strong>Extended Wi-Fi</strong><span>BeamRoute-Guest · sample configuration</span></div><span class="connected">Preview</span></div>
      </section>
      <section class="card compact-card">
        <div class="card-header"><h2>People & devices</h2><button data-nav="devices">Manage</button></div>
        <div class="limit-display"><strong>${connectedCount()}</strong><span>connected</span><i>/</i><strong>${deviceLimit}</strong><span>maximum</span></div>
        <label class="limit-control" for="deviceLimit">Maximum connected devices <b>${deviceLimit}</b></label>
        <input id="deviceLimit" type="range" min="1" max="20" value="${deviceLimit}" ${!extenderOn ? "disabled" : ""}>
        <div class="limit-scale"><span>1 device</span><span>20 devices</span></div>
        <p class="fine-print">BeamRoute stays on at the limit; only new connections are refused.</p>
      </section>
    </div>

    <div class="section-title"><h2>Connected devices</h2><button class="text-button" data-nav="devices">View all ${connectedCount()}</button></div>
    ${deviceTable(devices.filter(d => d.status === "connected").slice(0, 4))}

    <div class="notice-card"><strong>Connection note</strong><span>BeamRoute can only share internet while this device has a working internet source and its hotspot is supported and enabled. A connection outage upstream will still interrupt internet.</span></div>
  `;
}

function metricCard(label, value, chart) {
  return `<section class="card metric-card"><div class="label"><span>${label}</span><span>↗ 12%</span></div><strong>${value}</strong><div class="sparkline">${chart}</div></section>`;
}

function deviceTable(items) {
  return `<section class="card table-card"><table class="device-table"><thead><tr><th>Device</th><th>IP address</th><th>Speed</th><th>Status</th></tr></thead><tbody>
    ${items.map(d => `<tr>
      <td><div class="device-name"><div class="device-icon">${icons[d.type]}</div><div><strong>${d.name}</strong><span>${d.mac}</span></div></div></td>
      <td>${d.ip}</td><td>${d.speed}</td>
      <td><button class="block-button ${d.status === "blocked" ? "blocked" : "connected"}" data-device="${devices.indexOf(d)}">${d.status === "blocked" ? "Blocked" : "Connected"}</button></td>
    </tr>`).join("")}</tbody></table></section>`;
}

function devicesView() {
  return `
    <div class="section-title"><h2>People & devices</h2><span>${connectedCount()} connected · limit ${deviceLimit}</span></div>
    ${deviceTable(devices)}
  `;
}

function coverageView() {
  return `
    <section class="card compact-card">
      <div class="card-header"><h2>How BeamRoute extends your connection</h2><span class="status-pill">Device hotspot</span></div>
      <div class="coverage-steps">
        <div><i>1</i><strong>Receive</strong><span>Connect this device to an internet source.</span></div>
        <b>→</b><div><i>2</i><strong>Share</strong><span>BeamRoute broadcasts a nearby Wi-Fi hotspot.</span></div>
        <b>→</b><div><i>3</i><strong>Connect</strong><span>Devices join and use the shared connection.</span></div>
      </div>
    </section>
    <div class="grid-2 extender-details">
      ${settingsCard("Coverage tips", [
        ["Place it between source and weak-signal room", "Avoid placing the device inside the dead zone", null],
        ["Keep the device powered", "Hotspot sharing can use battery and generate heat", null],
        ["Check source signal", "A weak incoming signal means a weak extended connection", null]
      ])}
      ${settingsCard("Compatibility", [
        ["Mobile hotspot", "Available on supported Android and desktop systems", null],
        ["Wi-Fi to Wi-Fi repeating", "Not supported by every phone or Wi-Fi adapter", null],
        ["Background operation", "May be limited by OS battery and hotspot policies", null]
      ])}
    </div>
    <div class="notice-card"><strong>Important</strong><span>BeamRoute cannot create internet access on its own or guarantee continuous internet. Wi-Fi repeating depends on device hardware, operating system, and carrier restrictions.</span></div>
  `;
}

function setupView() {
  return `
    <div class="grid-2">
      <section class="card compact-card">
        <div class="card-header"><h2>Internet source</h2><span class="status-pill">${sourceOnline ? "Connected" : "Not connected"}</span></div>
        <div class="settings-list">
          <div class="setting-row"><div class="setting-copy"><strong>Connection type</strong><span>Select how this device gets internet</span></div><select class="select-control" id="sourceType"><option>Wi-Fi</option><option>Mobile data</option><option>Ethernet</option></select></div>
          <div class="setting-row"><div class="setting-copy"><strong>Connected Wi-Fi</strong><span>Home_5G · sample SSID</span></div><button class="text-button" id="sourceCheck">Check</button></div>
        </div>
      </section>
      <section class="card compact-card">
        <div class="card-header"><h2>Extended Wi-Fi</h2><span class="status-pill">Ready to configure</span></div>
        <div class="settings-list">
          <div class="setting-row"><div class="setting-copy"><strong>Network name</strong><span>BeamRoute-Guest</span></div><button class="text-button" data-edit="Network name">Edit</button></div>
          <div class="setting-row"><div class="setting-copy"><strong>Password</strong><span>Hidden · WPA2/WPA3 where supported</span></div><button class="text-button" data-edit="Wi-Fi password">Edit</button></div>
          <div class="setting-row"><div class="setting-copy"><strong>Maximum devices</strong><span>${deviceLimit} devices allowed</span></div><button class="text-button" data-nav="overview">Change</button></div>
        </div>
      </section>
    </div>
    <div class="notice-card"><strong>Platform permissions required</strong><span>Starting a hotspot, selecting an upstream network, and keeping it alive in the background require native OS permissions. This web preview only shows the product flow; it does not control your device's radios.</span></div>
  `;
}

function permissionsView() {
  const platform = localStorage.getItem("beamroute-platform") || "Android";
  const platformHelp = {
    Android: [
      "Open Settings → Apps → BeamRoute → Permissions. Allow nearby Wi-Fi/device access and notifications if requested.",
      "In App battery usage, allow background activity or choose Unrestricted. Some Android devices also require enabling Hotspot from system settings.",
      "Android and hotspot hardware differ: many phones cannot receive Wi-Fi and rebroadcast it at the same time. BeamRoute must confirm support on your device."
    ],
    iOS: [
      "Open Settings → BeamRoute to review available app permissions.",
      "iOS does not provide third-party apps a general permission to run a Wi-Fi repeater or keep Personal Hotspot enabled continuously.",
      "BeamRoute can guide you to Personal Hotspot settings, but iOS may require hotspot activation by you and can suspend sharing."
    ],
    Windows: [
      "Open Settings → Apps → Installed apps → BeamRoute → Advanced options to review app permissions.",
      "Allow the app to run in the background and enable notifications in Windows Settings.",
      "Mobile hotspot must be supported by your Wi-Fi adapter and enabled by Windows. The native BeamRoute app must integrate with Windows networking APIs."
    ],
    macOS: [
      "Open System Settings → Privacy & Security to review any permissions requested by BeamRoute.",
      "Allow notifications and background items if macOS asks.",
      "macOS does not generally allow a Mac to join Wi-Fi and rebroadcast it through the same Wi-Fi adapter. Sharing may require Ethernet as the source and compatible hardware."
    ]
  }[platform];

  return `
    <div class="permissions-intro">
      <span class="eyebrow">KEEP THE EXTENDER AVAILABLE</span>
      <h2>Allow BeamRoute to keep working</h2>
      <p>Choose your device platform for the right settings steps. Permission state can only be checked or changed by the installed BeamRoute app and your operating system.</p>
    </div>
    <section class="card compact-card permissions-card">
      <div class="card-header"><h2>Device platform</h2>
        <select class="select-control" id="platformSelect" aria-label="Device platform">
          ${["Android", "iOS", "Windows", "macOS"].map(item => `<option ${item === platform ? "selected" : ""}>${item}</option>`).join("")}
        </select>
      </div>
      <div class="permission-state"><span class="permission-state-icon">?</span><div><strong>System permission status unavailable in web preview</strong><span>This preview cannot read app permissions or open your device's Settings.</span></div></div>
      <div class="permission-instructions">
        ${platformHelp.map((text, index) => `<div class="permission-step"><i>${index + 1}</i><p>${text}</p></div>`).join("")}
      </div>
      <div class="permission-actions">
        <button class="primary-button" id="openAppSettings">Open BeamRoute app settings</button>
        <span>Available when installed as a supported native app</span>
      </div>
    </section>
    <div class="notice-card"><strong>Continuous operation needs native support</strong><span>BeamRoute should keep sharing until you stop it; the device limit only rejects additional connections. A native app must request the platform's supported permissions and maintain the hotspot using approved background APIs. Web pages cannot do this or override OS restrictions.</span></div>
  `;
}

function networkView() {
  return `
    <div class="grid-2">
      ${settingsCard("Internet", [
        ["IPv4 connection", "Automatic configuration (DHCP)", null],
        ["IPv6", "Enabled for modern internet access", true],
        ["DNS servers", "Cloudflare 1.1.1.1", null],
        ["MAC cloning", "Use router's original address", false]
      ])}
      ${settingsCard("Network performance", [
        ["Channel optimization", "Best channel selected automatically", true],
        ["Bandwidth allocation", "Balanced across all devices", true],
        ["MU-MIMO", "Serve multiple devices simultaneously", true],
        ["IPv4 DHCP", "192.168.1.100 — 192.168.1.199", null]
      ])}
    </div>
    <div class="section-title"><h2>Bandwidth priority</h2><span>Live allocation</span></div>
    ${bandwidthTable()}
  `;
}

function securityView() {
  return `
    <div class="grid-2">
      ${settingsCard("Security", [
        ["Firewall", "Block incoming threats and suspicious traffic", true],
        ["Device isolation", "Prevent devices from reaching each other", false],
        ["Automatic updates", "Keep router firmware up to date", true],
        ["Intrusion detection", "Monitor and report suspicious activity", true]
      ])}
      <section class="card" style="padding:22px">
        <div class="card-header" style="padding:0 0 18px"><h2>Security health</h2><span class="status-pill">Strong</span></div>
        <p style="color:var(--muted);font-size:13px">All security checks passed</p>
        ${["Firmware", "Firewall", "Password", "Encryption"].map((name, i) => `<div style="margin-top:18px"><div style="display:flex;justify-content:space-between;font-size:13px"><strong>${name}</strong><span style="color:var(--green)">Protected</span></div><div class="progress"><i style="width:${92 - i * 3}%"></i></div></div>`).join("")}
      </section>
    </div>
  `;
}

function settingsView() {
  return `
    <div class="grid-2">
      ${settingsCard("Sharing", [
        ["Keep BeamRoute running", "Stay on continuously until you manually turn it off", true],
        ["Auto-reconnect", "Retry the internet source after a brief interruption", true],
        ["Battery saver", "Reduce hotspot activity when battery is low", true],
        ["Pause when no devices are connected", "Save battery when nobody is using the hotspot", false]
      ])}
      ${settingsCard("Device access", [
        ["Maximum connected devices", `${deviceLimit} devices`, null],
        ["Notify on new connection", "Show a notice when a device joins", true],
        ["Require password", "Protect your extended Wi-Fi network", true],
        ["Device limit", "Stay on at the limit; refuse additional connections", true]
      ])}
    </div>
    <div class="notice-card"><strong>Background behavior varies by device</strong><span>Mobile operating systems can stop hotspot activity to save power. For reliable all-day coverage, keep the host device powered and use a platform that supports background tethering.</span></div>
  `;
}

function wifiView() {
  return `
    <div class="grid-2">
      ${settingsCard("Primary network", [
        ["Network name", "Home_5G", null],
        ["Password", "••••••••••••", null],
        ["Security", "WPA3 Personal", null],
        ["Band steering", "Combine 2.4 GHz and 5 GHz networks", true]
      ])}
      ${settingsCard("Guest and IoT", [
        ["Guest network", "Orbiq_Guest", true],
        ["Guest isolation", "Prevent access to local devices", true],
        ["IoT network", "Dedicated network for smart devices", false],
        ["Schedule", "Available 24 hours", null]
      ])}
    </div>
  `;
}

function controlsView() {
  return `
    <div class="grid-2">
      <section class="card"><div class="card-header"><h2>Device controls</h2></div>
        ${settingsCard("", [
          ["Pause internet", "Temporarily disconnect all devices", false],
          ["Parental schedules", "Apply screen-time and bedtime rules", true],
          ["Safe browsing", "Block adult and malicious categories", true],
          ["Guest access", "Allow temporary visitor access", false]
        ]).replace('<section class="card"><div class="card-header"><h2></h2></div>', "")}
      </section>
      ${settingsCard("Router operations", [
        ["Firmware", "Version 3.8.2 — Up to date", null],
        ["Configuration backup", "Last backup today at 08:30", null],
        ["Reboot router", "Restart network in approximately 90 seconds", null],
        ["Factory reset", "Restore all default settings", null]
      ])}
    </div>
    <div class="section-title"><h2>Quick profiles</h2><span>Apply to connected devices</span></div>
    <div class="action-grid">
      ${actionButton("WF", "Work", "Prioritize video calls and office devices")}
      ${actionButton("GM", "Gaming", "Low latency and priority bandwidth")}
      ${actionButton("BD", "Bedtime", "Pause Internet for selected devices")}
    </div>
  `;
}

function advancedView() {
  return `
    <div class="grid-2">
      ${settingsCard("Routing", [
        ["UPnP", "Automatic application port discovery", true],
        ["Bridge mode", "Disable router routing features", false],
        ["Static routes", "One custom route configured", null],
        ["DMZ", "Disabled", false]
      ])}
      ${settingsCard("Remote access", [
        ["Remote administration", "Manage from the internet", false],
        ["SSH", "Restricted to local network", false],
        ["VPN server", "WireGuard — Disconnected", false],
        ["VPN passthrough", "Allow VPN clients on this network", true]
      ])}
    </div>
    <div class="section-title"><h2>Port forwarding</h2><button class="text-button">+ Add rule</button></div>
    ${deviceTable([
      { name: "Web Server", type: "laptop", mac: "TCP · 80 → 192.168.1.28:80", ip: "192.168.1.28", speed: "Enabled", status: "connected" },
      { name: "Game Console", type: "tv", mac: "UDP · 3074 → 192.168.1.24:3074", ip: "192.168.1.24", speed: "Enabled", status: "connected" }
    ])}
  `;
}

function diagnosticsView() {
  return `
    <div class="grid-2">
      <section class="card"><div class="card-header"><h2>Network tools</h2></div>
        <div class="action-grid" style="padding-top:0">
          ${actionButton("SP", "Speed test", "Measure download and upload")}
          ${actionButton("PG", "Ping", "Check latency to 1.1.1.1")}
          ${actionButton("DNS", "DNS lookup", "Resolve public hostnames")}
        </div>
      </section>
      <section class="card" style="padding:22px">
        <div class="card-header" style="padding:0 0 14px"><h2>Last diagnostic</h2><span class="status-pill">Passed</span></div>
        <div class="diagnostic-result">Internet: reachable
Gateway: 192.168.1.1 · 1 ms
DNS: 1.1.1.1 · 12 ms
IPv4: 203.0.113.42
Packet loss: 0%
Status: healthy</div>
      </section>
    </div>
  `;
}

function membersView() {
  const members = [
    ["ZD", "Zaid", "zaid@example.com", "Owner"],
    ["AK", "Ayaan", "ayaan@example.com", "Manager"],
    ["GM", "Guest", "invite@example.com", "Guest"]
  ];
  return `
    <div class="section-title"><h2>Household members</h2><button class="text-button">+ Invite member</button></div>
    <section class="card table-card"><table class="device-table"><thead><tr><th>Member</th><th>Access</th><th>Status</th></tr></thead><tbody>
      ${members.map(m => `<tr><td><div class="member"><div class="member-avatar">${m[0]}</div><div class="device-name"><div><strong>${m[1]}</strong><span>${m[2]}</span></div></div></div></td><td><span class="role-pill">${m[3]}</span></td><td><span class="connected">Active</span></td></tr>`).join("")}
    </tbody></table></section>
  `;
}

function alertsView() {
  const alerts = [
    ["danger", "New device blocked", "Guest Android attempted to join your network · 8 min ago"],
    ["warning", "Firmware update available", "Router firmware 3.8.3 is ready to install · 2 hours ago"],
    ["", "Guest network joined", "Guest Android connected for the first time · Yesterday"]
  ];
  return `
    <div class="grid-2">
      ${settingsCard("Alert preferences", [
        ["New device detected", "Notify by push and email", true],
        ["Security threats", "Notify immediately", true],
        ["Internet outages", "Notify when connection returns", true],
        ["Weekly report", "Receive a network summary every Monday", false]
      ])}
      <section class="card" style="padding:22px"><div class="card-header" style="padding:0 0 8px"><h2>Recent activity</h2></div>
        ${alerts.map(a => `<div class="alert-row"><i class="alert-dot ${a[0]}"></i><div><strong>${a[1]}</strong><span>${a[2]}</span></div></div>`).join("")}
      </section>
    </div>
  `;
}

function bandwidthTable() {
  return `<section class="card table-card"><table class="device-table"><thead><tr><th>Device</th><th>Priority</th><th>Allocation</th></tr></thead><tbody>
    ${[
      ["MacBook Pro", "High", "48%"],
      ["Living Room TV", "Normal", "28%"],
      ["Zaid's iPhone", "Normal", "16%"],
      ["Other devices", "Low", "8%"]
    ].map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td><div class="progress" style="width:120px"><i style="width:${parseInt(r[2])}%"></i></div></td></tr>`).join("")}
  </tbody></table></section>`;
}

function actionButton(code, title, description) {
  return `<button class="action-button" data-action="${title}"><i class="action-icon">${code}</i><strong>${title}</strong><span>${description}</span></button>`;
}

function settingsCard(title, rows) {
  return `<section class="card"><div class="card-header"><h2>${title}</h2></div><div class="settings-list">${rows.map((row, i) => `
    <div class="setting-row"><div class="setting-copy"><strong>${row[0]}</strong><span>${row[1]}</span></div>
    ${row[2] === null ? `<button class="text-button">Edit</button>` : `<button class="switch ${row[2] ? "on" : ""}" aria-label="${row[0]}" aria-pressed="${row[2]}"><i></i></button>`}</div>`).join("")}</div></section>`;
}

const views = {
  overview, devices: devicesView, coverage: coverageView, setup: setupView,
  permissions: permissionsView, settings: settingsView
};
const titles = {
  overview: "Your extended network", devices: "People & devices",
  coverage: "Extend your coverage", setup: "Connection setup",
  permissions: "Permissions", settings: "Preferences"
};
const eyebrows = {
  overview: "BeamRoute", devices: "Manage who can connect",
  coverage: "How the extender works", setup: "Set up shared Wi-Fi",
  permissions: "Background and hotspot access", settings: "Control your connection"
};

function showView(name) {
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === name));
  $("#pageTitle").textContent = titles[name];
  $("#eyebrow").textContent = eyebrows[name];
  content.innerHTML = views[name]();
  $("#sidebarStatus").textContent = extenderOn ? "Extender ready" : "Extender paused";
  $("#sidebarStatusDetail").textContent = `This device · ${connectedCount()} connected`;
  const badge = document.querySelector("#deviceCount");
  if (badge) badge.textContent = connectedCount();
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach(item => item.addEventListener("click", () => showView(item.dataset.view)));
$("#menuButton").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#refreshButton").addEventListener("click", () => {
  const btn = $("#refreshButton");
  btn.style.transform = "rotate(360deg)";
  btn.style.transition = "transform .5s";
  setTimeout(() => { btn.style.transform = ""; showToast("Network status refreshed"); }, 500);
});

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-nav]");
  if (nav) showView(nav.dataset.nav);
  const deviceButton = event.target.closest("[data-device]");
  if (deviceButton) {
    const index = Number(deviceButton.dataset.device);
    const device = devices[index];
    if (device.status === "blocked" && connectedCount() >= deviceLimit) {
      showToast(`Device limit reached (${deviceLimit})`);
      return;
    }
    device.status = device.status === "blocked" ? "connected" : "blocked";
    showToast(`${device.name} ${device.status === "blocked" ? "blocked" : "restored"}`);
    showView("devices");
  }
  const sw = event.target.closest(".switch");
  if (sw) {
    sw.classList.toggle("on");
    sw.setAttribute("aria-pressed", sw.classList.contains("on"));
    showToast(`${sw.closest(".setting-row").querySelector("strong").textContent} updated`);
  }
  const action = event.target.closest("[data-action]");
  if (action) showToast(`${action.dataset.action} action started`);
});

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.addEventListener("input", event => {
  if (event.target.id === "deviceLimit") {
    deviceLimit = Number(event.target.value);
    localStorage.setItem("beamroute-device-limit", String(deviceLimit));
    const label = event.target.closest(".compact-card").querySelector(".limit-control b");
    if (label) label.textContent = deviceLimit;
    const display = event.target.closest(".compact-card").querySelector(".limit-display");
    if (display) display.innerHTML = `<strong>${connectedCount()}</strong><span>connected</span><i>/</i><strong>${deviceLimit}</strong><span>maximum</span>`;
    const sidebarDetail = $("#sidebarStatusDetail");
    if (sidebarDetail) sidebarDetail.textContent = `This device · ${connectedCount()} connected`;
  }
});

document.addEventListener("click", event => {
  if (event.target.closest("#toggleExtender")) {
    extenderOn = !extenderOn;
    localStorage.setItem("beamroute-enabled", String(extenderOn));
    showView("overview");
    $("#sidebarStatus").textContent = extenderOn ? "Extender ready" : "Extender paused";
    $("#sidebarStatusDetail").textContent = `This device · ${connectedCount()} connected`;
    showToast(extenderOn ? "Extender started (preview)" : "Extender paused (preview)");
  }
  if (event.target.closest("#sourceCheck")) {
    showToast(sourceOnline ? "Demo source is shown as connected" : "Demo source is shown as unavailable");
  }
  const edit = event.target.closest("[data-edit]");
  if (edit) showToast(`${edit.dataset.edit} setup requires native app support`);
  if (event.target.closest("#openAppSettings")) {
    if (window.BeamRouteNative && typeof window.BeamRouteNative.openAppSettings === "function") {
      window.BeamRouteNative.openAppSettings();
    } else {
      showToast("Install the native BeamRoute app to open system settings");
    }
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "platformSelect") {
    localStorage.setItem("beamroute-platform", event.target.value);
    showView("permissions");
  }
});

function simulateTraffic() {
  const detail = $("#sidebarStatusDetail");
  if (detail) detail.textContent = `This device · ${connectedCount()} connected`;
}

setInterval(simulateTraffic, 2500);
showView("overview");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
