(function () {
  var NEW_ICON = "./icons/file_0000000029e88210a68492dae5304343.png";

  var map = [
    [/ملکینو/g, "املاکان"],
    [/MELKINO/g, "AMLAKAN"],
    [/Melkino/g, "Amlakan"]
  ];

  function replaceText(str) {
    if (!str) return str;
    var out = str;
    for (var i = 0; i < map.length; i++) out = out.replace(map[i][0], map[i][1]);
    return out;
  }

  function fixIconLinks() {
    var links = document.querySelectorAll('link[rel*="icon"]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].href.indexOf("file_0000000029e88210a68492dae5304343") === -1) {
        links[i].href = NEW_ICON;
      }
    }
    var imgs = document.querySelectorAll("img");
    for (var j = 0; j < imgs.length; j++) {
      var src = imgs[j].getAttribute("src") || "";
      if (src.indexOf("icon-192.png") >= 0 || src.indexOf("icon-512.png") >= 0) {
        imgs[j].setAttribute("src", NEW_ICON);
      }
    }
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      if (node.parentNode && (node.parentNode.tagName === "SCRIPT" || node.parentNode.tagName === "STYLE")) return;
      var rep = replaceText(node.nodeValue);
      if (rep !== node.nodeValue) node.nodeValue = rep;
    } else if (node.nodeType === 1) {
      if (node.tagName === "SCRIPT" || node.tagName === "STYLE") return;
      var attrs = ["placeholder", "title", "alt", "aria-label"];
      for (var j = 0; j < attrs.length; j++) {
        if (node.hasAttribute && node.hasAttribute(attrs[j])) {
          var val = node.getAttribute(attrs[j]);
          var nval = replaceText(val);
          if (nval !== val) node.setAttribute(attrs[j], nval);
        }
      }
      for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
    }
  }

  function apply() {
    var t = replaceText(document.title);
    if (t !== document.title) document.title = t;
    if (document.body) walk(document.body);
    fixIconLinks();
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      apply();
      var obs = new MutationObserver(function () { apply(); });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
      setInterval(apply, 1500);
    }, 400);
  });
})();
