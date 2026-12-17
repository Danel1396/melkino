(function () {
  var map = [
    [/ملکینو/g, "املاکان"],
    [/MELKINO/g, "AMLAKAN"],
    [/Melkino/g, "Amlakan"]
  ];

  function replaceText(str) {
    if (!str) return str;
    var out = str;
    for (var i = 0; i < map.length; i++) {
      out = out.replace(map[i][0], map[i][1]);
    }
    return out;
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
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      apply();
      var obs = new MutationObserver(function () {
        apply();
      });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }, 700);
  });
})();
