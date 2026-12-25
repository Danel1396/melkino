(function () {
  "use strict";
  function findListing(id) {
    var source = (typeof requests !== "undefined" && Array.isArray(requests)) ? requests : window.requests;
    if (!Array.isArray(source)) return null;
    return source.find(function (r) { return String(r.id) === String(id) || String(r.server_id || "") === String(id); }) || null;
  }
  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () { if (window.toast) window.toast("متن آگهی کپی شد."); })
        .catch(function () { window.prompt("متن آگهی را کپی کن:", value); });
    } else window.prompt("متن آگهی را کپی کن:", value);
  }
  function addActions(id) {
    var host = document.getElementById("requestDetailContent");
    var listing = findListing(id);
    if (!host || !listing) return;
    var old = host.querySelector(".amlakan-detail-actions"); if (old) old.remove();
    var saved = !!(window.__favIsFav && window.__favIsFav(id));
    var bar = document.createElement("div"); bar.className = "amlakan-detail-actions"; bar.dir = "rtl";
    bar.innerHTML = '<button type="button" class="amlakan-detail-favorite" aria-pressed="' + (saved ? "true" : "false") + '">' + (saved ? "♥" : "♡") + '<span>' + (saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها") + '</span></button><button type="button" class="amlakan-detail-share">↗<span>اشتراک‌گذاری آگهی</span></button>';
    bar.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px";
    if (!document.getElementById("amlakanDetailActionsStyle")) {
      var st = document.createElement("style"); st.id = "amlakanDetailActionsStyle";
      st.textContent = ".amlakan-detail-actions button{min-height:46px;border:1px solid #e5dff0;border-radius:12px;background:#fff;color:#38205f;font:700 13px Tahoma,Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;padding:8px}.amlakan-detail-actions .amlakan-detail-favorite[aria-pressed=true]{background:#fff1f4;border-color:#f4c6d1;color:#c52c52}.amlakan-detail-actions .amlakan-detail-share{background:#f4efff;color:#542ca0;border-color:#e4d8fa}";
      document.head.appendChild(st);
    }
    bar.querySelector(".amlakan-detail-favorite").addEventListener("click", function () {
      if (window.__favToggle) window.__favToggle(id);
      var active = !!(window.__favIsFav && window.__favIsFav(id));
      this.setAttribute("aria-pressed", active ? "true" : "false");
      this.innerHTML = (active ? "♥" : "♡") + "<span>" + (active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها") + "</span>";
    });
    bar.querySelector(".amlakan-detail-share").addEventListener("click", function () {
      var money = window.requestMoneyText ? window.requestMoneyText(listing) : (listing.price || listing.budget || "");
      var text = ["آگهی در املاکان", (listing.kind || "ملک") + " · " + (listing.deal || ""), "شهر: " + (listing.city || "مشخص نشده"), "محدوده: " + (listing.area || "مشخص نشده"), "متراژ: " + (listing.size || "تعیین نشده") + " متر", money, listing.details || "", "مشاهده در املاکان: " + window.location.href.split("#")[0]].filter(Boolean).join("\n");
      var payload = { title: "آگهی در املاکان", text: text, url: window.location.href.split("#")[0] };
      if (navigator.share) navigator.share(payload).catch(function (e) { if (e && e.name !== "AbortError") copyText(text); }); else copyText(text);
    });
    host.appendChild(bar);
  }
  function install() {
    if (window.__amlakanDetailActionsHooked || typeof window.openRequestDetail !== "function") return false;
    var original = window.openRequestDetail;
    window.openRequestDetail = function (id) { var result = original.apply(this, arguments); window.setTimeout(function () { addActions(id); }, 250); return result; };
    window.__amlakanDetailActionsHooked = true; return true;
  }
  window.addEventListener("load", function () { var tries = 0; var timer = window.setInterval(function () { tries++; if (install() || tries >= 40) window.clearInterval(timer); }, 200); });
})();