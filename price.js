function fmtPrice(v) {
  var d = String(v || "").replace(/[^0-9]/g, "");
  return d ? Number(d).toLocaleString("en-US") : "";
}

document.addEventListener("input", function (e) {
  var el = e.target;
  if (!el || el.tagName !== "INPUT") return;
  if (["budget", "maxDeposit", "maxRent"].includes(el.id) || (el.id || "").toLowerCase().indexOf("budget") >= 0) {
    if (el.type === "number") {
      el.type = "text";
      el.setAttribute("inputmode", "numeric");
    }
    el.value = fmtPrice(el.value);
  }
}, true);

window.addEventListener("load", function () {
  setTimeout(function () {
    ["budget", "maxDeposit", "maxRent"].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      if (b.type === "number") {
        b.type = "text";
        b.setAttribute("inputmode", "numeric");
      }
      if (b.value) b.value = fmtPrice(b.value);
    });
  }, 500);
});
