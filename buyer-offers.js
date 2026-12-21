(function () {
  "use strict";
  var URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  function digits(v) { return String(v || "").replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); }
  function phone() {
    var u = null; try { u = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    return digits(u && u.phone ? u.phone : localStorage.getItem("mk_phone") || "").replace(/[^0-9]/g, "");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]; }); }
  function money(v) { var n = digits(v).replace(/[^0-9]/g, ""); return n ? Number(n).toLocaleString("en-US") : "توافقی"; }
  function get(path) {
    return fetch(URL + "/rest/v1/" + path, { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(async function (r) { if (!r.ok) throw new Error(await r.text()); return r.json(); });
  }
  async function loadBuyerOffers() {
    var box = document.getElementById("buyerOffersList");
    if (!box) return;
    var p = phone();
    if (!/^09[0-9]{9}$/.test(p)) {
      box.innerHTML = '<div class="empty">برای مشاهده پیشنهادهای دریافتی، ابتدا با شماره موبایل حساب خود وارد شوید.</div>';
      return;
    }
    box.innerHTML = '<div class="empty">در حال دریافت پیشنهادهای شما...</div>';
    try {
      var reqs = await get("requests?select=id,deal,kind,city,user_phone&user_phone=eq." + encodeURIComponent(p) + "&order=created_at.desc");
      if (!reqs.length) { box.innerHTML = '<div class="empty">هنوز درخواستی با این شماره ثبت نشده است.</div>'; return; }
      var ids = reqs.map(function (r) { return Number(r.id); }).filter(function (n) { return Number.isFinite(n); });
      if (!ids.length) { box.innerHTML = '<div class="empty">هنوز پیشنهادی دریافت نکرده‌اید.</div>'; return; }
      var offers = await get("offers?select=*&request_id=in.(" + ids.join(",") + ")&order=created_at.desc");
      var reqMap = {}; reqs.forEach(function (r) { reqMap[String(r.id)] = r; });
      if (!offers.length) { box.innerHTML = '<div class="empty">هنوز پیشنهادی برای درخواست‌های شما ثبت نشده است.</div>'; return; }
      box.innerHTML = offers.map(function (o) {
        var r = reqMap[String(o.request_id)] || {};
        var image = o.photo_url ? '<img src="' + esc(o.photo_url) + '" alt="عکس ملک پیشنهادی" style="width:100%;max-height:190px;object-fit:cover;border-radius:10px;margin-top:9px">' : "";
        var status = o.status === "rejected" ? '<div class="small" style="color:#b94b4b;margin-top:6px">این پیشنهاد رد شده است.</div>' : "";
        var chat = o.seller_phone ? '<button class="primary" onclick="window.__amlakanOpenDirectChat(' + Number(o.request_id) + ',\'' + esc(o.seller_phone) + '\')">گفت‌وگو با فرستنده پیشنهاد</button>' : '<div class="small">شماره فرستنده پیشنهاد ثبت نشده است.</div>';
        return '<div class="card"><div class="card-head"><b>' + esc(r.kind || "ملک پیشنهادی") + ' · ' + esc(r.deal || "") + '</b><span class="tag">پیشنهاد دریافتی</span></div>'
          + '<div class="meta">درخواست شما: ' + esc(r.city || "شهر ثبت نشده") + '</div>'
          + '<div class="price">' + money(o.price) + ' تومان</div>'
          + (o.note ? '<div class="meta">' + esc(o.note) + '</div>' : '') + image + status + chat + '</div>';
      }).join("");
    } catch (e) {
      console.error("Amlakan buyer offers loading failed:", e);
      box.innerHTML = '<div class="empty" style="color:#b94b4b">دریافت پیشنهادها ناموفق بود: ' + esc(e.message) + '</div>';
    }
  }
  function ensureSection() {
    var profile = document.getElementById("profile");
    if (!profile || document.getElementById("buyerOffersCard")) return;
    var card = document.createElement("div");
    card.id = "buyerOffersCard"; card.className = "card";
    card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>پیشنهادهای دریافتی من</b><button id="buyerOffersRefresh" class="secondary" style="padding:7px 10px;font-size:11px">به‌روزرسانی</button></div><div id="buyerOffersList" style="margin-top:10px"></div>';
    profile.appendChild(card);
    document.getElementById("buyerOffersRefresh").onclick = loadBuyerOffers;
  }
  function hookPage() {
    if (window.__amlakanBuyerOffersHooked || typeof window.showPage !== "function") return;
    window.__amlakanBuyerOffersHooked = true;
    var original = window.showPage;
    window.showPage = function (page) {
      var result = original.apply(this, arguments);
      if (page === "profile") setTimeout(function () { ensureSection(); loadBuyerOffers(); }, 100);
      return result;
    };
  }
  window.addEventListener("load", function () {
    setTimeout(function () { ensureSection(); hookPage(); }, 1500);
  });
  window.__amlakanLoadBuyerOffers = loadBuyerOffers;
})();