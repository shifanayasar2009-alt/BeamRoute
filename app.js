const guides = {
  android: {
    badge: "ANDROID",
    title: "Check hotspot support first",
    intro:
      "Android can share through system tethering, but not every phone can use Wi-Fi as its internet source while its Wi-Fi hotspot is active.",
    steps: [
      "Confirm this phone has working internet. Check your carrier plan if you plan to share mobile data.",
      "Open Settings > Network & internet (or Connections) > Hotspot & tethering > Wi-Fi hotspot. Names vary by manufacturer.",
      "Turn on the hotspot in Android Settings and connect a second device. Check whether it receives internet, not just a Wi-Fi connection.",
    ],
    footnote:
      "The BeamRoute companion can read Android network status when available and open wireless settings. It cannot start tethering, apply a client cap, or keep the hotspot alive.",
  },
  ios: {
    badge: "IOS",
    title: "Use Apple's Personal Hotspot",
    intro:
      "Personal Hotspot is controlled by iOS and carrier settings. iPhone apps cannot turn the phone into a general Wi-Fi repeater.",
    steps: [
      "Confirm cellular data is working and your carrier plan allows Personal Hotspot.",
      "Open Settings > Personal Hotspot and turn on Allow Others to Join.",
      "Connect another device using the hotspot details shown by iOS. Keep Settings instructions nearby if iOS pauses sharing.",
    ],
    footnote:
      "iOS does not expose a third-party API to create a Wi-Fi repeater or guarantee that Personal Hotspot stays on in the background.",
  },
  windows: {
    badge: "WINDOWS",
    title: "Use Windows Mobile hotspot",
    intro:
      "Windows can share an internet connection when the network adapter and Windows configuration support it.",
    steps: [
      "Open Settings > Network & internet > Mobile hotspot.",
      "Choose the connection to share and the sharing method offered by Windows.",
      "Turn on Mobile hotspot, then test internet access from a second device. If the toggle is unavailable, check your adapter and administrator policy.",
    ],
    footnote:
      "The BeamRoute Windows companion opens system settings. This unpackaged app does not directly configure tethering or enforce a client limit.",
  },
};

const platformSelect = document.querySelector("#platformSelect");
const platformBadge = document.querySelector("#platformBadge");
const guideTitle = document.querySelector("#guideTitle");
const guideIntro = document.querySelector("#guideIntro");
const guideSteps = document.querySelector("#guideSteps");
const guideFootnote = document.querySelector("#guideFootnote");

function renderGuide(platform) {
  const guide = guides[platform];
  if (!guide) return;

  platformBadge.textContent = guide.badge;
  guideTitle.textContent = guide.title;
  guideIntro.textContent = guide.intro;
  guideSteps.replaceChildren(
    ...guide.steps.map(step => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }),
  );
  guideFootnote.textContent = guide.footnote;
}

platformSelect.addEventListener("change", event => {
  renderGuide(event.target.value);
});

renderGuide(platformSelect.value);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.error("BeamRoute offline cache could not be registered.", error);
    });
  });
}
