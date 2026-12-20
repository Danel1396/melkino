(function () {
  function findModal() {
    var c = document.getElementById("sbChat");
    if (!c) return null;
    var p = c.parentElement;
    while (p && p !== document.body) {
      if (p.style && p.style.position === "fixed") return p;
      p = p.parentElement;
    }
    return c.parentElement;
  }

  function elevate() {
    var m = findModal();
    if (m) m.style.zIndex = "2147483600";
  }

  function setListVisible(v) {
    var list = document.getElementById("sbList");
    if (list) list.style.display = v ? "" : "none";
  }

  function scrollTopModal() {
    var m = findModal();
    if (m) m.scrollTop = 0;
  }

  function hookOpenChat() {
    if (window.__chatFixOpenHooked) return;
    if (typeof window.__sbOpenChat !== "function") return;
    window.__chatFixOpenHooked = true;
    var orig = window.__sbOpenChat;
    window.__sbOpenChat = function () {
      var res = orig.apply(this, arguments);
      setTimeout(function () {
        elevate();
        setListVisible(false);
        var chat = document.getElementById("sbChat");
        if (chat) chat.style.display = "block";
        scrollTopModal();
      }, 50);
      return res;
    };
  }

  function hookBack() {
    var back = document.getElementById("sbChatBack");
    if (!back || back.__chatFixHooked) return;
    back.__chatFixHooked = true;
    var orig = back.onclick;
    back.onclick = function (e) {
      if (orig) orig.call(this, e);
      setListVisible(true);
      elevate();
    };
  }

  function tick() {
    elevate();
    hookOpenChat();
    hookBack();
  }

  window.addEventListener("load", function () {
    setTimeout(tick, 1200);
    setInterval(tick, 800);
  });
})();
