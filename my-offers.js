(function () {
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

  function headers(extra) {
    var h = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function toEnDigits(str) {
    return String(str || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }

  function myPhone() {
    var el = document.getElementById("sbPhone");
    var p = el && el.value ? el.value.trim() : "";
    if (!p) p = localStorage.getItem("mk_phone") || "09361963013";
    return toEnDigits(p).replace(/[^0-9]/g, "");
  }

  function money(n) {
    var d = toEnDigits(n).replace(/[^0-9]/g, "");
    return d ? Number(d).toLocaleString("en-US") : "";
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  async function fetchJson(path) {
    var res = await fetch(SB_URL + "/rest/v1/" + path, { headers: headers() });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }

  function afterDelete() {
    var btn = document.getElementById("sbRefresh");
    if (btn) { try { btn.click(); } catch (e) {} }
    loadMyOffers();
  }

  window.__myOfferDelete = async function (offerId) {
    if (!confirm("این پیشنهاد حذف شود؟")) return;
    try {
      await fetch(SB_URL + "/rest/v1/requests?active_offer_id=eq." + offerId, {
        method: "PATCH",
        headers: headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({ active_offer_id: null })
      });
    } catch (e) {}

    try {
      var res = await fetch(SB_URL + "/rest/v1/offers?id=eq." + offerId, {
        method: "DELETE",
        headers: headers()
      });
      if (!res.ok) throw new Error(await res.text());
      afterDelete();
    } catch (e) {
      alert("خطا در حذف پیشنهاد: " + e.message);
    }
  };

  async function loadMyOffers() {
    var box = document.getElementById("myOffersList");
    if (!box) return;
    var phone = myPhone();
    var phoneEl = document.getElementById("myOffersPhone");
    if (phoneEl) phoneEl.textContent = phone;
    box.innerHTML = '<div style="padding:14px;color:#777;font-size:12px">در حال دریافت پیشنهادها...</div>';
    try {
      var offers = await fetchJson("offers?select=*&seller_phone=eq." + encodeURIComponent(phone) + "&order=created_at.desc");
      if (!offers || !offers.length) {
        box.innerHTML = '<div style="padding:16px;text-align:center;color:#8a8293;font-size:12px">هنوز پیشنهادی با شماره ' + esc(phone) + ' ثبت نکرده‌اید.</div>';
        return;
      }
      var ids = offers.map(function (o) { return o.request_id; }).filter(Boolean);
      var reqMap = {};
      if (ids.length) {
        var uniq = ids.filter(function (v, i, a) { return a.indexOf(v) === i; });
        try {
          var reqs = await fetchJson("requests?select=*&id=in.(" + uniq.join(",") + ")");
          (reqs || []).forEach(function (r) { reqMap[r.id] = r; });
        } catch (e) {}
      }
      box.innerHTML = offers.map(function (o) {
        var r = reqMap[o.request_id];
        var reqTxt = r ? (esc(r.kind || "") + " • " + esc(r.deal || "") + " — " + esc(r.city || "")) : ("درخواست #" + o.request_id);
        var img = o.photo_url ? '<img src="' + esc(o.photo_url) + '" style="width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-top:8px">' : "";
        var statusTxt = "";
        if (o.status === "rejected") statusTxt = '<div style="font-size:11px;color:#b94b4b;margin-top:6px">✖ رد شده توسط خریدار</div>';
        else if (r && String(r.active_offer_id) === String(o.id)) statusTxt = '<div style="font-size:11px;color:#18a66a;margin-top:6px">✔ پیشنهاد فعال این درخواست</div>';
        return '<div class="card" style="margin:10px 0">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
          + '<b style="font-size:13px;color:#18a66a">' + (money(o.price) ? money(o.price) + ' تومان' : 'بدون قیمت') + '</b>'
          + '</div>'
          + '<div style="font-size:11px;color:#556;margin-top:6px;line-height:1.9">برای: ' + reqTxt + '</div>'
          + (o.note ? '<div style="font-size:12px;color:#333;margin-top:4px">' + esc(o.note) + '</div>' : '')
          + statusTxt
          + img
          + '<button onclick="window.__myOfferDelete(' + Number(o.id) + ')" style="margin-top:10px;width:100%;border:0;border-radius:10px;padding:10px;background:#fff0f0;color:#b94b4b;font-family:inherit;font-size:12px;font-weight:bold;cursor:pointer">حذف این پیشنهاد</button>'
          + '</div>';
      }).join("");
    } catch (e) {
      box.innerHTML = '<div style="padding:14px;color:#b94b4b;font-size:12px">خطا در دریافت پیشنهادها: ' + esc(e.message) + '</div>';
    }
  }

  function ensureSection() {
    var profile = document.getElementById("profile");
    if (!profile || document.getElementById("myOffersCard")) return;
    var card = document.createElement("div");
    card.id = "myOffersCard";
    card.className = "card";
    card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center">'
      + '<b>پیشنهادهای من</b>'
      + '<button id="myOffersRefresh" class="secondary" style="padding:6px 10px;font-size:11px">به‌روزرسانی</button>'
      + '</div>'
      + '<div style="font-size:11px;color:#8a8293;margin-top:6px">شماره ثبت‌شده به عنوان فروشنده: <b id="myOffersPhone"></b></div>'
      + '<div id="myOffersList" style="margin-top:10px"></div>';
    var logoutBtn = profile.querySelector("button.danger");
    if (logoutBtn && logoutBtn.parentNode === profile) {
      profile.insertBefore(card, logoutBtn);
    } else {
      profile.appendChild(card);
    }
    document.getElementById("myOffersRefresh").onclick = loadMyOffers;
  }

  function hookShowPage() {
    if (window.__myOffersHooked) return;
    if (typeof window.showPage !== "function") return;
    window.__myOffersHooked = true;
    var orig = window.showPage;
    window.showPage = function (p) {
      orig(p);
      if (p === "profile") {
        setTimeout(function () { ensureSection(); loadMyOffers(); }, 50);
      }
    };
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      ensureSection();
      hookShowPage();
    }, 800);
  });
})();
