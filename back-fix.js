(function () {
  var origShowPage = null;
  var current = "home";

  function detectCurrent() {
    var secs = document.querySelectorAll("main section");
    for (var i = 0; i < secs.length; i++) {
      if (!secs[i].classList.contains("hidden")) return secs[i].id || "home";
    }
    return "home";
  }

  function isOnlineOpen() {
    var b = document.getElementById("sbClose");
    if (!b) return false;
    var m = b.closest('div[style*="position:fixed"]');
    return !!(m && m.style.display !== "none");
  }

  function hasOverlay() {
    return !!(document.getElementById("cityPickerOverlay") ||
              document.getElementById("offerPhotoOverlay") ||
              isOnlineOpen());
  }

  function closeOverlay() {
    var closed = false;
    var cp = document.getElementById("cityPickerOverlay");
    if (cp) { cp.remove(); closed = true; }
    var op = document.getElementById("offerPhotoOverlay");
    if (op) { op.remove(); closed = true; }
    if (isOnlineOpen()) {
      var b = document.getElementById("sbClose");
      if (b) b.click();
      closed = true;
    }
    return closed;
  }

  function init() {
    origShowPage = window.showPage;
    current = detectCurrent();
    try {
      history.replaceState({ mkPage: current }, "", location.href);
    } catch (e) {}

    if (typeof origShowPage === "function") {
      window.showPage = function (p) {
        origShowPage(p);
        if (p && p !== current) {
          current = p;
          try {
            history.pushState({ mkPage: p }, "", location.href.split("#")[0] + "#" + p);
          } catch (e) {}
        }
      };
    }

    window.addEventListener("popstate", function (e) {
      if (hasOverlay()) {
        closeOverlay();
        try {
          history.pushState({ mkPage: current }, "", location.href);
        } catch (err) {}
        return;
      }
      var target = (e.state && e.state.mkPage) ? e.state.mkPage : "home";
      current = target;
      if (typeof origShowPage === "function") {
        origShowPage(target);
      }
    });
  }

  window.addEventListener("load", function () {
    setTimeout(init, 600);
  });
})();
