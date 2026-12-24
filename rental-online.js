(function () {
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  var remoteRentals = [];
  var loading = false;
  var lastRentalSignature = null;

  function api(path, method, body) {
    return fetch(SB_URL + "/rest/v1/" + path, {
      method: method || "GET",
      headers: {
        apikey: SB_KEY,
        Authorization: "Bearer " + SB_KEY,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(async function (res) {
      if (!res.ok) throw new Error(await res.text());
      return res.status === 204 ? null : res.json();
    });
  }

  function phone() {
    var account = null;
    try { account = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    var p = account && account.phone ? account.phone : (localStorage.getItem("mk_phone") || "");
    if (!p) p = prompt("برای ثبت آگهی و چت مستقیم، شماره موبایل خود را وارد کنید:");
    p = String(p || "").replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[^0-9]/g, "");
    if (p) localStorage.setItem("mk_phone", p);
    return p;
  }

  function isRental(r) {
    return r && String(r.deal || "").indexOf("رهن") >= 0;
  }

  function decodeRow(row) {
    var data = {};
    try {
      var parsed = JSON.parse(row.notes || "{}");
      if (parsed && parsed.__amlakan_rental_v1) data = parsed;
    } catch (e) {}
    return {
      id: -Number(row.id),
      server_id: Number(row.id),
      _onlineRental: true,
      deal: "رهن و اجاره",
      kind: row.kind || "ملک",
      city: row.city || "",
      area: data.area || "",
      size: data.size || "",
      rentalRole: data.rentalRole || "",
      maxDeposit: data.maxDeposit || "",
      maxRent: data.maxRent || "",
      details: data.details || (row.notes || ""),
      propertyInfo: data.propertyInfo || null,
      photo_url: data.photo_url || "",
      user_phone: row.user_phone || "",
      sample: false
    };
  }

  function mergeRentals() {
    if (typeof requests === "undefined" || !Array.isArray(requests)) return;
    remoteRentals.forEach(function (remote) {
      var index = requests.findIndex(function (r) {
        return Number(r.server_id || 0) === remote.server_id;
      });
      if (index >= 0) requests[index] = remote;
      else requests.push(remote);
    });
    if (typeof persist === "function") persist();
  }

  function normalizePhone(value) {
    return String(value || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[^0-9]/g, "");
  }

  async function migrateLegacyRentals() {
    if (typeof requests === "undefined" || !Array.isArray(requests)) return;
    var legacy = requests.filter(function (r) {
      return isRental(r) && !r.sample && !r.server_id && !r._onlineRental;
    });
    if (!legacy.length) return;

    var account = null;
    try { account = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    var currentPhone = normalizePhone(account && account.phone ? account.phone : localStorage.getItem("mk_phone"));
    if (!/^09[0-9]{9}$/.test(currentPhone)) {
      currentPhone = normalizePhone(prompt("برای انتشار آگهی‌های قدیمی رهن و اجاره، شماره موبایل مالک این آگهی‌ها را وارد کنید:"));
    }
    if (!/^09[0-9]{9}$/.test(currentPhone)) {
      if (typeof toast === "function") toast("برای همگام‌سازی آگهی‌های قدیمی، شماره موبایل معتبر لازم است.");
      return;
    }

    var needsOwner = legacy.some(function (r) { return !normalizePhone(r.user_phone); });
    if (!window.__amlakanLegacyRentalConsent) {
      var message = "تعداد " + legacy.length + " آگهی قدیمی رهن و اجاره پیدا شد. آن‌ها روی سرور منتشر شوند؟" +
        (needsOwner ? "\nآگهی‌هایی که شماره مالک ندارند به شماره " + currentPhone + " نسبت داده می‌شوند." : "");
      if (!window.confirm(message)) return;
      window.__amlakanLegacyRentalConsent = true;
    }

    var migrated = 0;
    for (var i = 0; i < legacy.length; i++) {
      var r = legacy[i];
      var ownerPhone = normalizePhone(r.user_phone) || currentPhone;
      if (!/^09[0-9]{9}$/.test(ownerPhone)) continue;
      try {
        var existingRows = await api("requests?select=id,notes,user_phone&deal=eq." +
          encodeURIComponent("رهن و اجاره") + "&user_phone=eq." + encodeURIComponent(ownerPhone));
        var localMarker = String(r.id);
        var already = (existingRows || []).find(function (row) {
          try {
            var notes = JSON.parse(row.notes || "{}");
            return String(notes.__amlakan_local_id || "") === localMarker;
          } catch (e) { return false; }
        });
        var serverRow = already;
        if (!serverRow) {
          var payload = {
            __amlakan_rental_v1: true,
            __amlakan_local_id: localMarker,
            area: r.area || "",
            size: r.size || "",
            rentalRole: r.rentalRole || "",
            maxDeposit: r.maxDeposit || "",
            maxRent: r.maxRent || "",
            details: r.details || "",
            photo_url: r.photo_url || ""
          };
          var created = await api("requests", "POST", {
            deal: "رهن و اجاره",
            kind: r.kind || "ملک",
            city: r.city || "",
            budget: 0,
            notes: JSON.stringify(payload),
            user_phone: ownerPhone
          });
          serverRow = created && created[0];
        }
        if (!serverRow || !serverRow.id) throw new Error("شناسه آگهی از سرور دریافت نشد.");
        r.server_id = Number(serverRow.id);
        r.id = -Number(serverRow.id);
        r.user_phone = ownerPhone;
        r._onlineRental = true;
        migrated++;
      } catch (e) {
        console.error("Amlakan legacy rental migration failed:", r.id, e);
      }
    }
    if (migrated) {
      if (typeof persist === "function") persist();
      if (typeof toast === "function") toast(migrated + " آگهی قدیمی رهن و اجاره با موفقیت منتشر شد.");
    }
  }

  async function loadRentals() {
    if (loading) return;
    loading = true;
    try {
      var rows = await api("requests?select=*&deal=eq." + encodeURIComponent("رهن و اجاره") + "&order=created_at.desc");
      remoteRentals = (rows || []).map(decodeRow);
      // Skip identical server snapshots: rebuilding every card on each 15-second poll
      // removes and recreates the timestamp chip, which looks like a page refresh.
      var rentalSignature = JSON.stringify(remoteRentals);
      if (rentalSignature !== lastRentalSignature) {
        lastRentalSignature = rentalSignature;
        mergeRentals();
        if (typeof render === "function") render();
      }
    } catch (e) {
      console.error("Amlakan rental loading failed:", e);
      if (typeof toast === "function") toast("دریافت آگهی‌های آنلاین رهن و اجاره ممکن نشد.");
    } finally {
      loading = false;
    }
  }

  function rentalCard(r) {
    var chatText = r.server_id ? "چت مستقیم با صاحب آگهی" : "در حال اتصال آگهی به سرور";
    return '<div class="card" role="button" tabindex="0" style="cursor:pointer" onclick="openRequestDetail(' + Number(r.id) + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openRequestDetail(' + Number(r.id) + ')}">' +
      '<div class="card-head"><b>' + safe(r.kind) + ' · رهن و اجاره</b><span class="tag">آگهی آنلاین</span></div>' +
      '<div class="meta">📍 ' + safe(r.city) + '، ' + safe(r.area || "محدوده مشخص نشده") +
      '<br>متراژ: ' + safe(r.size || "تعیین نشده") + ' متر<br>' + safe(requestMoneyText(r)) +
      '<br>' + (window.propertyInfoText && window.propertyInfoText(r) ? "مشخصات ملک: " + safe(window.propertyInfoText(r)) + "<br>" : "") + "توضیحات: " + safe(r.details || "") + '</div>' +
      (r.photo_url ? '<img src="' + safe(r.photo_url) + '" alt="عکس ملک" style="width:100%;max-height:180px;object-fit:cover;border-radius:10px;margin-top:8px">' : '') +
      '<div class="small" style="margin-top:8px;color:#18a66a;font-weight:bold">مشاهده جزئیات آگهی ←</div>' +
      (r.server_id ? '<button class="primary" onclick="event.stopPropagation();window.__amlakanOpenDirectChat(' + Number(r.server_id) + ',\'' + safe(r.user_phone) + '\')">' + chatText + '</button>' : '') +
      '</div>';
  }

  function hookCard() {
    if (window.__amlakanRentalCardHooked || typeof window.card !== "function") return;
    window.__amlakanRentalCardHooked = true;
    var original = window.card;
    window.card = function (r, seller) {
      if (isRental(r)) return rentalCard(r);
      return original.apply(this, arguments);
    };
  }

  function hookDetails() {
    if (window.__amlakanRentalDetailHooked || typeof window.openRequestDetail !== "function") return;
    window.__amlakanRentalDetailHooked = true;
    var original = window.openRequestDetail;
    window.openRequestDetail = function (id) {
      var r = requests.find(function (item) { return String(item.id) === String(id); });
      if (!isRental(r)) return original.apply(this, arguments);
      var owner = String(r.user_phone || "");
      var me = phoneFromStorage();
      var own = owner && me && owner === me;
      var html = '<div class="section-title">رهن و اجاره · جزئیات آگهی</div><div class="card">' +
        '<div class="card-head"><b>' + safe(r.kind) + '</b><span class="tag">آگهی آنلاین</span></div>' +
        '<div class="meta" style="line-height:2.3">شهر: ' + safe(r.city || "مشخص نشده") +
        '<br>محله یا محدوده: ' + safe(r.area || "مشخص نشده") +
        '<br>متراژ: ' + safe(r.size || "مشخص نشده") + ' متر<br>' +
        safe(requestMoneyText(r)) + (window.propertyInfoText && window.propertyInfoText(r) ? '<br>مشخصات ملک: ' + safe(window.propertyInfoText(r)) : "") + '<br>توضیحات: ' + safe(r.details || "توضیحی ثبت نشده") + '</div>' +
        (r.photo_url ? '<img src="' + safe(r.photo_url) + '" alt="عکس ملک" style="width:100%;max-height:230px;object-fit:cover;border-radius:12px;margin-top:12px">' : '') +
        (r.server_id ? (own ? '<div class="notice">این آگهی متعلق به حساب شماست. پیام‌های دریافتی را از بخش «پیام‌ها» پیگیری کنید.</div>' :
          '<button class="primary" onclick="window.__amlakanOpenDirectChat(' + Number(r.server_id) + ',\'' + safe(owner) + '\')">چت مستقیم با صاحب آگهی</button>') :
          '<div class="notice">این آگهی هنوز در حال همگام‌سازی با سرور است. چند لحظه دیگر دوباره تلاش کنید.</div>') +
        '</div>';
      document.getElementById("requestDetailContent").innerHTML = html;
      var back = document.querySelector("main section:not(.hidden)");
      window.__requestReturnPage = back && back.id !== "requestDetail" ? back.id : "seller";
      showPage("requestDetail");
    };
  }

  function phoneFromStorage() {
    try {
      var u = JSON.parse(localStorage.getItem("mk_user") || "null");
      if (u && u.phone) return String(u.phone).replace(/[^0-9]/g, "");
    } catch (e) {}
    return String(localStorage.getItem("mk_phone") || "").replace(/[^0-9]/g, "");
  }

  function hookSave() {
    if (window.__amlakanRentalSaveHooked || typeof window.saveRequest !== "function") return;
    window.__amlakanRentalSaveHooked = true;
    var original = window.saveRequest;
    window.saveRequest = async function () {
      var previousIds = {};
      (typeof requests !== "undefined" ? requests : []).forEach(function (item) {
        previousIds[String(item.id)] = true;
      });
      await original.apply(this, arguments);
      var r = (typeof requests !== "undefined" ? requests : []).find(function (item) {
        return item && isRental(item) && !previousIds[String(item.id)] && !item.sample && !item.server_id && !item._onlineRental;
      });
      if (!r) return;
      var p = phone();
      if (!/^09[0-9]{9}$/.test(p)) {
        alert("برای ثبت آگهی آنلاین، شماره موبایل معتبر با ۱۱ رقم لازم است. آگهی فعلاً فقط روی این دستگاه می‌ماند.");
        return;
      }
      var payload = {
        __amlakan_rental_v1: true,
        area: r.area || "",
        size: r.size || "",
        rentalRole: r.rentalRole || "",
        maxDeposit: r.maxDeposit || "",
        maxRent: r.maxRent || "",
        details: r.details || "",
        propertyInfo: r.propertyInfo || null,
        photo_url: r.photo_url || ""
      };
      try {
        var rows = await api("requests", "POST", {
          deal: "رهن و اجاره",
          kind: r.kind || "",
          city: r.city || "",
          budget: 0,
          notes: JSON.stringify(payload),
          user_phone: p
        });
        if (!rows || !rows[0] || !rows[0].id) throw new Error("شناسه آگهی از سرور دریافت نشد.");
        r.server_id = Number(rows[0].id);
        r.id = -Number(rows[0].id);
        r.user_phone = p;
        r._onlineRental = true;
        if (typeof persist === "function") persist();
        remoteRentals.unshift(r);
        if (typeof render === "function") render();
        if (typeof toast === "function") toast("آگهی رهن و اجاره برای همه کاربران منتشر شد.");
      } catch (e) {
        console.error("Amlakan rental publishing failed:", e);
        alert("آگهی روی گوشی ذخیره شد، اما انتشار آنلاین انجام نشد: " + e.message);
      }
    };
  }

  function init() {
    hookCard();
    hookDetails();
    hookSave();
    loadRentals();
    setInterval(loadRentals, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") loadRentals();
    });
    document.addEventListener("click", function (e) {
      var tab = e.target && e.target.closest ? e.target.closest('.req-tab[data-filter="رهن و اجاره"]') : null;
      if (tab) setTimeout(loadRentals, 50);
    });
  }

  window.addEventListener("load", function () {
    setTimeout(init, 1100);
  });
})();