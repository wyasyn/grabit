// GrabIt website: name the visitor's system on the main download button, mark its
// platform card, keep the download links on the latest release, and draw a line under the
// menu bar once the page scrolls.
(function () {
  var platform =
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var ua = navigator.userAgent;
  var os = null;
  if (/Android|iPhone|iPad/.test(ua)) os = null;
  else if (/win/i.test(platform) || /Windows/.test(ua)) os = "windows";
  else if (/mac/i.test(platform) || /Mac OS X/.test(ua)) os = "mac";
  else if (/linux/i.test(platform) || /Linux/.test(ua)) os = "linux";
  var names = { windows: "Windows", mac: "macOS", linux: "Linux" };

  if (os) {
    document.querySelectorAll("[data-download-label]").forEach(function (el) {
      el.textContent = "Download for " + names[os];
    });
    var card = document.querySelector(".platform[data-os='" + os + "']");
    if (card) card.classList.add("mine");
  }

  // The main button downloads the visitor's installer. Browsers do not say which chip a Mac
  // has, so on macOS (and unknown systems) it goes to the download section instead.
  function linkMainButton() {
    if (os !== "windows" && os !== "linux") return;
    var installer = document.querySelector(".platform[data-os='" + os + "'] .btn");
    var main = document.querySelector("a[data-download]");
    if (installer && main) main.href = installer.href;
  }
  linkMainButton();

  // The page links to the release it was written for. If a newer one is out, use its files.
  if (window.fetch) {
    fetch("https://api.github.com/repos/wyasyn/grabit/releases/latest")
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (release) {
        if (!release || !release.assets) return;
        document.querySelectorAll("[data-asset]").forEach(function (el) {
          var asset = release.assets.find(function (a) {
            return a.name.endsWith(el.dataset.asset);
          });
          if (asset) el.href = asset.browser_download_url;
        });
        linkMainButton();
      })
      .catch(function () {});
  }

  var nav = document.querySelector(".nav");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
