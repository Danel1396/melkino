(function () {
  "use strict";

  function isTargetListing(r) {
    return r && (String(r.deal || "").trim() === "فروش" ||
      String(r.deal || "").trim() === "رهن و اجاره");
  }

  function imageMarkup(r) {
    var url = String(r.photo_url || "");
    if (/^(https?:\/\/|data:image\/)/i.test(url)) {
      return '<img src="' + safe(url) + '" alt="تصویر ملک" loading="lazy">';
    }
    return '<div class="mk-side-photo-empty"><span>⌂</span><small>بدون تصویر</small></div>';
  }

  function propertyCard(r, seller) {
    var id = Number(r.id);
    var rental = String(r.deal || "").trim() === "رهن و اجاره";
    var title = safe(r.kind || "ملک") + (rental ? " · رهن و اجاره" : " · فروش");
    var location = [r.city, r.area].filter(Boolean).map(safe).join("، ") || "محدوده مشخص نشده";
    var size = safe(r.size || "تعیین نشده");
    var money = safe(requestMoneyText(r));
    var details = (window.propertyInfoText && window.propertyInfoText(r) ? "<b>مشخصات ملک:</b> " + safe(window.propertyInfoText(r)) + "<br>" : "") + (r.details ? "<b>توضیحات:</b> " + safe(r.details) : "");
    var tag = r.sample ? "نمونه" : (rental ? "آگهی آنلاین" : "آگهی فروش");
    var offer = !rental && seller
      ? '<button class="primary mk-side-chat" onclick="event.stopPropagation();offerFor(' + id + ')">ارسال پیشنهاد</button>'
      : "";
    var favorite = '<button type="button" class="mk-side-fav" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="' + (window.__favIsFav && window.__favIsFav(id) ? "true" : "false") + '" onclick="event.stopPropagation();window.__favToggle && window.__favToggle(\'' + id + '\')">' + (window.__favIsFav && window.__favIsFav(id) ? "❤️" : "♡") + '</button>';
    var status = rental && !r.server_id
      ? '<div class="small mk-side-status">در حال اتصال آگهی به سرور</div>'
      : '<div class="small mk-side-status">مشاهده جزئیات آگهی ←</div>';

    return '<article class="card mk-side-listing" role="button" tabindex="0" ' +
      'onclick="openRequestDetail(' + id + ')" ' +
      'onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openRequestDetail(' + id + ')}">' +
      '<div class="mk-side-info">' +
        '<div class="mk-side-heading"><b>' + title + '</b><span class="tag">' + tag + '</span></div>' +
        '<div class="mk-side-location">⌖ ' + location + '</div>' +
        '<div class="mk-side-size">متراژ: ' + size + ' متر</div>' +
        '<div class="mk-side-money">' + money + '</div>' +
        (details ? '<div class="mk-side-details">' + details + '</div>' : '') +
        status + offer +
      '</div>' +
      '<div class="mk-side-photo">' + imageMarkup(r) + favorite + '</div>' +
      '</article>';
  }

  function injectFavoriteStyle() {
    if (document.getElementById("amlakanSideFavoriteStyle")) return;
    var style = document.createElement("style");
    style.id = "amlakanSideFavoriteStyle";
    style.textContent = ".mk-side-photo{position:relative}.mk-side-fav{position:absolute;top:9px;left:9px;width:36px;height:36px;border:0;border-radius:50%;background:#fff;color:#b94b4b;font-size:23px;line-height:1;box-shadow:0 2px 8px #0002;z-index:3;cursor:pointer;display:grid;place-items:center}.mk-side-fav[aria-pressed=true]{color:#d92f54}";
    document.head.appendChild(style);
  }

  function install() {
    injectFavoriteStyle();
    if (window.__amlakanSideListingLayoutInstalled || typeof window.card !== "function") return false;
    var originalCard = window.card;
    window.card = function (r, seller) {
      if (isTargetListing(r)) return propertyCard(r, seller);
      return originalCard.apply(this, arguments);
    };
    window.__amlakanSideListingLayoutInstalled = true;
    if (typeof window.render === "function") window.render();
    if (typeof window.__amlakanRefreshCategory === "function") window.__amlakanRefreshCategory();
    return true;
  }

  window.addEventListener("load", function () {
    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      /* rental-online.js wraps the base card after its delayed initialization. */
      if (window.__amlakanRentalCardHooked && install()) clearInterval(timer);
      else if (attempts >= 30) clearInterval(timer);
    }, 150);
  });
})();