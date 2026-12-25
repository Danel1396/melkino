(function () {
  "use strict";
  function digits(value) {
    return String(value || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[^0-9]/g, "");
  }
  function currentPhone() {
    try {
      var account = JSON.parse(localStorage.getItem("mk_user") || "null");
      if (account && account.phone) return digits(account.phone);
    } catch (e) {}
    return digits(localStorage.getItem("mk_phone") || "");
  }
  function getListing(id) {
    if (typeof requests === "undefined" || !Array.isArray(requests)) return null;
    return requests.find(function (item) {
      return String(item.id) === String(id) || String(item.server_id || "") === String(id);
    }) || null;
  }
  function actionBar(listing) {
    var bar = document.createElement("div");
    bar.className = "amlakan-contact-bar";
    bar.dir = "rtl";
    bar.innerHTML =
      '<button type="button" data-contact="call"><span aria-hidden="true">☎</span><b>تماس</b></button>' +
      '<button type="button" data-contact="message"><span aria-hidden="true">✉</span><b>پیام</b></button>' +
      '<button type="button" data-contact="chat"><span aria-hidden="true">▤</span><b>چت</b></button>';
    bar.style.cssText = "position:fixed;z-index:20;left:0;right:0;bottom:calc(70px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;padding:9px 12px;background:#fff;border-top:1px solid #e5ebef;box-shadow:0 -5px 18px #142b4518;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px";
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (button) {
      button.style.cssText = "border:0;border-radius:12px;background:#f2eaff;color:#4b20a8;min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px;font: bold 13px Tahoma,Arial,sans-serif;cursor:pointer";
      button.querySelector("span").style.fontSize = "18px";
      button.addEventListener("click", function () {
        var owner = digits(listing.user_phone || listing.ownerPhone || "");
        var me = currentPhone();
        if (owner && me && owner === me) {
          if (typeof toast === "function") toast("این آگهی متعلق به حساب شماست.");
          return;
        }
        if (button.dataset.contact === "call") {
          if (!owner) { if (typeof toast === "function") toast("شماره تماس برای این آگهی ثبت نشده است."); return; }
          window.location.href = "tel:" + owner;
        } else if (button.dataset.contact === "message") {
          if (!owner) { if (typeof toast === "function") toast("شماره پیام برای این آگهی ثبت نشده است."); return; }
          var body = "سلام، درباره آگهی " + (listing.kind || "ملک") + " در املاکان پیام می‌دهم.";
          window.location.href = "sms:" + owner + "?body=" + encodeURIComponent(body);
        } else {
          var serverId = Number(listing.server_id || (Number(listing.id) > 0 ? listing.id : 0));
          if (!owner || !serverId) {
            if (typeof toast === "function") toast("چت برای این آگهی هنوز آماده نیست؛ ابتدا آگهی باید روی سرور منتشر شود.");
            return;
          }
          if (typeof window.__amlakanOpenDirectChat === "function") {
            window.__amlakanOpenDirectChat(serverId, owner);
          } else if (typeof toast === "function") toast("بخش چت هنوز بارگذاری نشده است.");
        }
      });
    });
    return bar;
  }
  function installBar(id) {
    var section = document.getElementById("requestDetail");
    var host = document.getElementById("requestDetailContent");
    var listing = getListing(id);
    if (!section || !host || !listing) return;
    var old = section.querySelector(".amlakan-contact-bar");
    if (old) old.remove();
    Array.prototype.forEach.call(host.querySelectorAll("button"), function (button) {
      var label = (button.textContent || "").trim();
      if (label.indexOf("چت مستقیم با صاحب آگهی") >= 0 || label.indexOf("ارسال پیام مستقیم به صاحب آگهی") >= 0) button.remove();
    });
    section.appendChild(actionBar(listing));
    host.style.paddingBottom = "92px";
  }
  function hook() {
    if (window.__amlakanContactActionsHooked || typeof window.openRequestDetail !== "function") return false;
    var original = window.openRequestDetail;
    window.openRequestDetail = function (id) {
      var result = original.apply(this, arguments);
      window.setTimeout(function () { installBar(id); }, 80);
      return result;
    };
    window.__amlakanContactActionsHooked = true;
    if (typeof window.showPage === "function" && !window.__amlakanContactShowPageHooked) {
      var originalShowPage = window.showPage;
      window.showPage = function (page) {
        var result = originalShowPage.apply(this, arguments);
        if (page === "propertyDetail") {
          window.setTimeout(function () {
            var detail = document.getElementById("propertyDetail");
            if (detail && !detail.querySelector(".amlakan-contact-bar")) detail.appendChild(actionBar({}));
          }, 60);
        }
        return result;
      };
      window.__amlakanContactShowPageHooked = true;
    }
    return true;
  }
  window.addEventListener("load", function () {
    var attempts = 0;
    var timer = window.setInterval(function () {
      attempts++;
      if (hook() || attempts >= 40) window.clearInterval(timer);
    }, 200);
  });
})();