(function () {
  "use strict";
  var URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  var loading = false;
  var lastRemoteSignature = null;
  function digits(v) {
    return String(v || "").replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  function phone() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    return digits(u && u.phone ? u.phone : localStorage.getItem("mk_phone") || "").replace(/[^0-9]/g, "");
  }
  function api(path, method, body) {
    return fetch(URL + "/rest/v1/" + path, {
      method: method || "GET",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "return=representation" },
      body: body ? JSON.stringify(body) : undefined
    }).then(async function (res) {
      if (!res.ok) throw new Error(await res.text());
      return res.status === 204 ? null : res.json();
    });
  }
  function unpack(row) {
    var d = {};
    try { d = JSON.parse(row.notes || "{}"); } catch (e) {}
    if (!d || !d.__amlakan_market_v1) d = {};
    return {
      id: Number(row.id), server_id: Number(row.id), created_at: row.created_at || null, _onlineMarket: true, sample: false,
      deal: row.deal || "", kind: row.kind || "ملک", city: row.city || "",
      area: d.area || "", size: d.size || "", budget: d.budget || "",
      price: d.price || "", rentalRole: d.rentalRole || "",
      maxDeposit: d.maxDeposit || "", maxRent: d.maxRent || "",
      details: d.details || "", propertyInfo: d.propertyInfo || null, propertyLat: Number(d.propertyLat) || null, propertyLng: Number(d.propertyLng) || null, photo_url: d.photo_url || "",
      user_phone: row.user_phone || ""
    };
  }
  async function publish(r, ownerPhone) {
    var marker = String(r.id);
    var existing = await api("requests?select=id,notes,user_phone&deal=eq." +
      encodeURIComponent(r.deal) + "&user_phone=eq." + encodeURIComponent(ownerPhone));
    var found = (existing || []).find(function (x) {
      try { return String(JSON.parse(x.notes || "{}").__amlakan_local_id || "") === marker; } catch (e) { return false; }
    });
    var row = found;
    if (!row) {
      var amount = digits(r.budget || r.price || "").replace(/[^0-9]/g, "");
      var notes = {
        __amlakan_market_v1: true, __amlakan_local_id: marker,
        area: r.area || "", size: r.size || "", budget: r.budget || "",
        price: r.price || "", rentalRole: r.rentalRole || "",
        maxDeposit: r.maxDeposit || "", maxRent: r.maxRent || "",
        details: r.details || "", propertyInfo: r.propertyInfo || null, propertyLat: Number(r.propertyLat) || null, propertyLng: Number(r.propertyLng) || null, photo_url: r.photo_url || ""
      };
      var made = await api("requests", "POST", {
        deal: r.deal, kind: r.kind || "ملک", city: r.city || "",
        budget: Number(amount) || 0, notes: JSON.stringify(notes), user_phone: ownerPhone
      });
      row = made && made[0];
    }
    if (!row || !row.id) throw new Error("شناسه درخواست از سرور دریافت نشد.");
    r.server_id = Number(row.id);
    r.id = Number(row.id);
    r.user_phone = ownerPhone;
    r._onlineMarket = true;
    if (typeof persist === "function") persist();
    return r;
  }
  async function loadRemote() {
    if (loading) return;
    loading = true;
    try {
      // Legacy local requests are intentionally not auto-published after the full reset.
      var rows = await api("requests?select=*&order=created_at.desc");
      var remote = (rows || []).map(unpack).filter(function (r) { return r.deal !== "رهن و اجاره"; });
      // Avoid rebuilding every listing card on every 15-second poll when server data is unchanged.
      // Rebuilding cards also removed and reinserted the timestamp badge, making it appear to flicker.
      var remoteSignature = JSON.stringify(remote);
      if (remoteSignature !== lastRemoteSignature && typeof requests !== "undefined" && Array.isArray(requests)) {
        lastRemoteSignature = remoteSignature;
        remote.forEach(function (r) {
          var i = requests.findIndex(function (x) { return Number(x.server_id || (x._onlineMarket ? x.id : 0)) === r.server_id; });
          if (i >= 0) requests[i] = r;
          else requests.push(r);
        });
        if (typeof persist === "function") persist();
        if (typeof render === "function") render();
        if (typeof filterHome === "function") {
          var q = document.getElementById("melkinoQuickSearch");
          filterHome(q ? q.value : "");
        }
      }
    } catch (e) {
      console.error("Amlakan marketplace loading failed:", e);
    } finally { loading = false; }
  }
  function hookSave() {
    if (window.__amlakanMarketSaveHooked || typeof window.saveRequest !== "function") return;
    window.__amlakanMarketSaveHooked = true;
    var original = window.saveRequest;
    window.saveRequest = async function () {
      var previousIds = {};
      (typeof requests !== "undefined" ? requests : []).forEach(function (x) { previousIds[String(x.id)] = true; });
      await original.apply(this, arguments);
      var r = (typeof requests !== "undefined" ? requests : []).find(function (x) {
        return x && !previousIds[String(x.id)] && !x.sample && !x._onlineMarket && !x.server_id && x.deal !== "رهن و اجاره";
      });
      if (!r) return;
      var p = phone();
      if (!/^09[0-9]{9}$/.test(p)) {
        alert("درخواست روی گوشی ذخیره شد، اما برای انتشار آنلاین باید ابتدا با شماره موبایل معتبر وارد حساب شوید.");
        return;
      }
      try {
        await publish(r, p);
        if (typeof toast === "function") toast("درخواست برای همه کاربران املاکان منتشر شد.");
        if (typeof render === "function") render();
      } catch (e) {
        console.error("Amlakan request publishing failed:", e);
        alert("درخواست روی گوشی ذخیره شد، اما انتشار آنلاین انجام نشد: " + e.message);
      }
    };
  }
  function hookCategory() {
    if (window.__amlakanMarketCategoryHooked) return;
    var original = window.openCategoryListings;
    if (typeof original !== "function") return;
    window.__amlakanMarketCategoryHooked = true;
    window.openCategoryListings = function () {
      var result = original.apply(this, arguments);
      setTimeout(loadRemote, 100);
      return result;
    };
    window.__amlakanRefreshCategory = function () {
      if (typeof window.openCategoryListings === "function") {
        var title = document.getElementById("categoryTitle");
        var current = title && title.textContent || "";
        if (current) setTimeout(function () {
          var list = document.getElementById("categoryList");
          if (list && !document.getElementById("categoryListings").classList.contains("hidden")) {
            var all = (typeof requests !== "undefined" ? requests : []).filter(function (r) {
              return r.deal === (window.__amlakanCurrentCategory || "خرید") && !(window.__amlakanIsArchived && window.__amlakanIsArchived(r));
            });
            list.innerHTML = all.length ? all.map(function (r) {
              var me = "";
              try { var u = JSON.parse(localStorage.getItem("mk_user") || "null"); me = String(u && u.phone || localStorage.getItem("mk_phone") || "").replace(/[^0-9]/g, ""); } catch (e) {}
              var owner = String(r.user_phone || r.ownerPhone || "").replace(/[^0-9]/g, "");
              return card(r, (window.__amlakanCurrentCategory || "خرید") === "خرید" && (!owner || !me || owner !== me));
            }).join("") :
              "<p class='empty'>هنوز آگهی یا درخواستی در این بخش ثبت نشده است.</p>";
          }
        }, 80);
      }
    };
  }
  function initializeMarketplace() {
    hookSave();
    hookCategory();
    loadRemote();
    setInterval(function () {
      hookSave();
      hookCategory();
      loadRemote();
    }, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") {
        hookSave();
        hookCategory();
        loadRemote();
      }
    });
  }
  // The core form is defined before this file, so attach publishing immediately.
  initializeMarketplace();
})();