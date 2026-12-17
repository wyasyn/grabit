// GrabIt website: name the visitor's system on the main download button, mark its
// platform card, and draw a line under the menu bar once the page scrolls.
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

  var nav = document.querySelector(".nav");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
