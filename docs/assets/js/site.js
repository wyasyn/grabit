// GrabIt website: name the visitor's system on the download buttons and open its tab,
// switch tab lists (arrow keys move between tabs), and play the link field demo.
(function () {
  var platform =
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var ua = navigator.userAgent;
  var os =
    /win/i.test(platform) || /Windows/.test(ua)
      ? "windows"
      : /mac/i.test(platform) || /Mac OS X/.test(ua)
        ? /iPhone|iPad/.test(ua)
          ? null
          : "mac"
        : /linux/i.test(platform) || /Linux/.test(ua)
          ? /Android/.test(ua)
            ? null
            : "linux"
          : null;
  var names = { windows: "Windows", mac: "macOS", linux: "Linux" };

  if (os) {
    document.querySelectorAll("[data-download-label]").forEach(function (el) {
      el.textContent = "Download for " + names[os];
    });
  }

  document.querySelectorAll("[data-tabs]").forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role='tab']"));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        var next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
        if (next === null) return;
        e.preventDefault();
        select(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
    if (list.hasAttribute("data-os-tabs")) {
      var mine = tabs.filter(function (t) {
        return t.dataset.os === os;
      })[0];
      if (mine) select(mine, false);
    }
  });

  // The hero's link field types a link, the site badge lights up, the button "presses",
  // and the found video appears and downloads. Then the next site.
  var text = document.querySelector("[data-demo-text]");
  if (!text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (text) text.textContent = "https://youtube.com/watch?v=murchison";
    return;
  }
  var badge = document.querySelector("[data-demo-badge]");
  var go = document.querySelector("[data-demo-go]");
  var card = document.querySelector("[data-demo-card]");
  var site = document.querySelector("[data-demo-site]");
  var title = document.querySelector("[data-demo-title]");
  var thumb = document.querySelector("[data-demo-thumb]");
  var dur = document.querySelector("[data-demo-dur]");
  var bar = document.querySelector("[data-demo-bar]");
  var linkIcon = badge.innerHTML;
  var icons = window.GRABIT_ICONS || {};

  var demos = [
    {
      url: "https://youtube.com/watch?v=murchison",
      site: "YouTube",
      icon: "youtube",
      color: "#ff0033",
      title: "Murchison Falls from the air",
      dur: "12:04",
      bg: "linear-gradient(135deg,#0f766e,#022c22)",
    },
    {
      url: "https://tiktok.com/@kampalaeats/video/7310",
      site: "TikTok",
      icon: "tiktok",
      color: "#111",
      title: "Rolex at midnight, Wandegeya",
      dur: "0:48",
      bg: "linear-gradient(135deg,#f43f5e,#3b0764)",
    },
    {
      url: "https://instagram.com/reel/C1fold",
      site: "Instagram",
      icon: "instagram",
      color: "#e1306c",
      title: "Fold a fitted sheet in a minute",
      dur: "0:58",
      bg: "linear-gradient(135deg,#10b981,#064e3b)",
    },
    {
      url: "https://x.com/cranes/status/1871",
      site: "X",
      icon: "x",
      color: "#000",
      title: "Every goal of the qualifiers",
      dur: "3:21",
      bg: "linear-gradient(135deg,#f59e0b,#422006)",
    },
  ];
  var n = 0;
  function wait(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }

  async function play(d) {
    text.textContent = "";
    badge.innerHTML = linkIcon;
    badge.classList.remove("site");
    badge.style.background = "";
    go.classList.remove("ready");
    for (var i = 1; i <= d.url.length; i++) {
      text.textContent = d.url.slice(0, i);
      if (i === 14 && icons[d.icon]) {
        badge.innerHTML = icons[d.icon];
        badge.classList.add("site");
        badge.style.background = d.color;
      }
      await wait(i < 9 ? 45 : 32);
    }
    go.classList.add("ready");
    await wait(450);
    go.classList.add("press");
    await wait(160);
    go.classList.remove("press");
    site.textContent = d.site;
    title.textContent = d.title;
    dur.textContent = d.dur;
    thumb.style.background = d.bg;
    bar.style.width = "0";
    card.classList.add("show");
    await wait(700);
    for (var p = 0; p <= 100; p += 4) {
      bar.style.width = p + "%";
      await wait(55);
    }
    await wait(1300);
    card.classList.remove("show");
    await wait(400);
  }
  (async function loop() {
    for (;;) {
      await play(demos[n++ % demos.length]);
    }
  })();
})();
