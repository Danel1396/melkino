(function () {
  "use strict";
  var MAX_AGE = 30 * 24 * 60 * 60 * 1000;

  function normalizePhone(value) {
    return String(value || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[^0-9]/g, "");
  }

  function adTimestamp(ad) {
    if (!ad) return 0;
    var raw = ad.created_at || ad.createdAt || ad.created;
    if (raw) {
      var parsed = Date.parse(raw);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    var localId = Math.abs(Number(ad.id));
    return Number.isFinite(localId) && localId >= 1000000000000 ? localId : 0;
  }

  function isEligible(ad) {
    if (!ad || ad.sample) return false;
    var deal = String(ad.deal || "").trim();
    return deal === "فروش" || deal === "رهن و اجاره";
  }

  function isArchived(ad) {
    var created = adTimestamp(ad);
    return isEligible(ad) && !!created && Date.now() - created >= MAX_AGE;
  }

  function publicAds() {
    return (typeof requests !== "undefined" && Array.isArray(requests) ? requests : [])
      .filter(function (ad) { return !isArchived(ad); });
  }

  function withPublicAds(callback, context, args) {
    if (typeof requests === "undefined" || !Array.isArray(requests)) return callback.apply(context, args || []);
    var all = requests;
    requests = publicAds();
    try { return callback.apply(context, args || []); }
    finally { requests = all; }
  }

  function dateLabel(ad) {
    var stamp = adTimestamp(ad);
    if (!stamp) return "تاریخ ثبت نامشخص";
    try {
      return new Date(stamp).toLocaleDateString("fa-IR", {
        year: "numeric", month: "long", day: "numeric"
      });
    } catch (e) { return new Date(stamp).toLocaleDateString(); }
  }

  function esc(value) {
    if (typeof window.safe === "function") return window.safe(value == null ? "" : value);
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function adCard(ad, archived) {
    var money = typeof window.requestMoneyText === "function" ? window.requestMoneyText(ad) : "";
    return '<div class="card"><div class="card-head"><b>' + esc(ad.kind || "ملک") + ' · ' + esc(ad.deal || "") +
      '</b><span class="tag">' + (archived ? "بایگانی‌شده" : "فعال") + '</span></div>' +
      '<div class="meta">📍 ' + esc(ad.city || "") + '، ' + esc(ad.area || "محدوده مشخص نشده") +
      '<br>متراژ: ' + esc(ad.size || "تعیین نشده") + ' متر<br>' + esc(money) +
      '<br>تاریخ ثبت: ' + dateLabel(ad) + '</div>' +
      '<button class="secondary" style="width:100%;margin-top:9px" onclick="openRequestDetail(' + Number(ad.id) + ')">مشاهده جزئیات آگهی</button>' +
      (archived
        ? '<button class="secondary" type="button" disabled aria-disabled="true" style="width:100%;margin-top:8px;opacity:.55">تمدید پس از ایمن‌سازی مالکیت آگهی فعال می‌شود</button>'
        : "") +
      '</div>';
  }

  function showMyAds() {
    var account = null;
    try { account = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    var myPhone = normalizePhone(account && account.phone ? account.phone : localStorage.getItem("mk_phone"));
    if (!myPhone) {
      if (typeof window.toast === "function") window.toast("برای مشاهده آگهی‌های خودت ابتدا وارد حساب شو.");
      if (typeof window.showPage === "function") window.showPage("account");
      return;
    }

    var mine = (typeof requests !== "undefined" && Array.isArray(requests) ? requests : []).filter(function (ad) {
      var owner = normalizePhone(ad.user_phone || ad.ownerPhone || ad.phone);
      return !ad.sample && owner && owner === myPhone;
    });
    var active = mine.filter(function (ad) { return !isArchived(ad); });
    var archived = mine.filter(isArchived);
    var target = document.getElementById("myAdsList");
    if (!target) return;

    target.innerHTML =
      '<div class="section-title">آگهی‌های فعال (' + active.length + ')</div>' +
      (active.length ? active.map(function (ad) { return adCard(ad, false); }).join("") :
        '<div class="empty">آگهی فعالی ثبت نکرده‌ای.</div>') +
      '<div class="section-title" style="margin-top:22px">بایگانی‌شده‌ها (' + archived.length + ')</div>' +
      '<p class="sub">آگهی‌های فروش و رهن و اجاره پس از ۳۰ روز از نمایش عمومی خارج می‌شوند و اطلاعاتشان در این بخش باقی می‌ماند.</p>' +
      (archived.length ? archived.map(function (ad) { return adCard(ad, true); }).join("") :
        '<div class="empty">هنوز آگهی بایگانی‌شده‌ای نداری.</div>') +
      '<div class="notice">تمدید و بازگشت آگهی به صفحه عمومی پس از ایمن‌سازی احراز هویت و مالکیت آگهی فعال خواهد شد؛ اطلاعات و گفتگوهای آگهی فعلاً دست‌نخورده باقی می‌مانند.</div>';

    if (typeof window.showPage === "function") window.showPage("myAds");
  }

  window.__amlakanAdTimestamp = adTimestamp;
  window.__amlakanIsArchived = isArchived;
  window.__amlakanGetPublicAds = publicAds;
  window.showMyAds = showMyAds;

  if (typeof window.render === "function" && !window.__amlakanArchiveRenderHooked) {
    var originalRender = window.render;
    window.render = function () { return withPublicAds(originalRender, this, arguments); };
    window.__amlakanArchiveRenderHooked = true;
  }

  if (typeof window.filterHome === "function" && !window.__amlakanArchiveSearchHooked) {
    var originalFilterHome = window.filterHome;
    window.filterHome = function () { return withPublicAds(originalFilterHome, this, arguments); };
    window.__amlakanArchiveSearchHooked = true;
  }

  window.addEventListener("load", function () {
    if (typeof window.render === "function") window.render();
    if (typeof window.__amlakanRefreshCategory === "function") window.__amlakanRefreshCategory();
    if (typeof window.__amlakanRefreshMap === "function") window.__amlakanRefreshMap();
  });
})();