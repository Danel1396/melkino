(function () {
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

  var reqCache = {};
  var lastCacheTime = 0;
  var decorating = false;

  function toEnDigits(str) {
    return String(str || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  function cleanPhone(p) { return toEnDigits(p).replace(/[^0-9]/g, ""); }
  function myPhone() {
    var el = document.getElementById("sbPhone");
    var p = el && el.value ? el.value.trim() : "";
    if (!p) p = localStorage.getItem("mk_phone") || "09361963013";
    return cleanPhone(p);
  }
  function headers(extra) {
    var h = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function fetchRequests() {
    return fetch(SB_URL + "/rest/v1/requests?select=id,user_phone,active_offer_id", { headers: headers() })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        reqCache = {};
        (rows || []).forEach(function (r) { reqCache[String(r.id)] = r; });
        lastCacheTime = Date.now();
        return reqCache;
      });
  }

  function lockRequest(reqId, offerId) {
    return fetch(SB_URL + "/rest/v1/requests?id=eq." + reqId, {
      method: "PATCH",
      headers: headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({ active_offer_id: offerId })
    })
      .then(function (res) {
        if (!res.ok) throw new Error("PATCH failed " + res.status);
        return fetchRequests();
      })
      .then(function () {
        decorate();
        var btn = document.getElementById("sbRefresh");
        if (btn) btn.click();
      })
      .catch(function (e) { console.error("lockRequest failed", e); });
  }

  window.__lockCancel = function (requestId) {
    if (!confirm("آیا از پیشنهاد فعلی منصرف شده‌اید؟ با تأیید، قفل برداشته می‌شود و فروشنده‌های دیگر می‌توانند پیشنهاد بدهند.")) return;
    var r = reqCache[String(requestId)];
    var activeId = r ? r.active_offer_id : null;
    fetch(SB_URL + "/rest/v1/requests?id=eq." + requestId, {
      method: "PATCH",
      headers: headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({ active_offer_id: null })
    })
      .then(function () {
        if (activeId) {
          return fetch(SB_URL + "/rest/v1/offers?id=eq." + activeId, {
            method: "PATCH",
            headers: headers({ "Content-Type": "application/json" }),
            body: JSON.stringify({ status: "rejected" })
          });
        }
      })
      .then(function () { return fetchRequests(); })
      .then(function () {
        decorate();
        var btn = document.getElementById("sbRefresh");
        if (btn) btn.click();
        alert("قفل برداشته شد.");
      })
      .catch(function (e) { alert("خطا: " + e.message); });
  };

  var origFetch = window.fetch.bind(window);
  window.fetch = function (url, opt) {
    var u = String(url || "");
    var method = ((opt && opt.method) || "GET").toUpperCase();
    if (method === "POST" && u.indexOf("/rest/v1/offers") >= 0) {
      var reqId = null;
      try {
        var body = JSON.parse(opt.body || "{}");
        reqId = body.request_id;
      } catch (e) {}
      if (reqId != null && reqCache[String(reqId)] && reqCache[String(reqId)].active_offer_id) {
        return Promise.resolve(new Response(
          JSON.stringify({ message: "این درخواست پیشنهاد فعال دارد و قفل است." }),
          { status: 409, headers: { "Content-Type": "application/json" } }
        ));
      }
      return origFetch(url, opt).then(function (res) {
        if (res.ok) {
          res.clone().json().then(function (data) {
            var offer = Array.isArray(data) ? data[0] : data;
            if (offer && offer.id && offer.request_id) {
              if (reqCache[String(offer.request_id)]) {
                reqCache[String(offer.request_id)].active_offer_id = offer.id;
              }
              lastCacheTime = Date.now();
              lockRequest(offer.request_id, offer.id);
            }
          }).catch(function (e) { console.error(e); });
        }
        return res;
      });
    }
    return origFetch(url, opt);
  };

  var baseOffer = null;
  function ensureWrap() {
    var cur = window.__sbOffer;
    if (cur && !cur.__lockWrapper) {
      baseOffer = cur;
      var wrapped = function (id) {
        var r = reqCache[String(id)];
        if (r && r.active_offer_id) {
          if (cleanPhone(r.user_phone) === myPhone()) {
            window.__lockCancel(id);
          } else {
            alert("این درخواست پیشنهاد فعال دارد؛ تا زمانی که خریدار تصمیم بگیرد، امکان ارسال پیشنهاد جدید نیست.");
          }
          return;
        }
        return baseOffer.apply(this, arguments);
      };
      wrapped.__lockWrapper = true;
      window.__sbOffer = wrapped;
    }
  }

  function decorate() {
    var list = document.getElementById("sbList");
    if (!list || decorating) return;
    decorating = true;
    try {
      var btns = list.querySelectorAll('button[onclick*="__sbOffer"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.getAttribute("data-lock-decorated") === "1") continue;
        var m = /__sbOffer\((\d+)\)/.exec(b.getAttribute("onclick") || "");
        if (!m) continue;
        var id = m[1];
        var r = reqCache[id];
        if (!r) continue;
        b.setAttribute("data-lock-decorated", "1");
        if (!r.active_offer_id) continue;
        var row = b.parentNode;
        var card = row && row.parentNode;
        var isBuyer = cleanPhone(r.user_phone) === myPhone();
        if (isBuyer) {
          b.textContent = "🔒 لغو معامله / رد پیشنهاد";
          b.style.background = "#b94b4b";
          b.setAttribute("onclick", "event.stopPropagation();window.__lockCancel(" + id + ")");
          if (card) {
            var badge = document.createElement("div");
            badge.style.cssText = "font-size:12px;color:#b94b4b;margin-top:8px;font-weight:bold;line-height:1.8";
            badge.textContent = "🔒 پیشنهاد فعال ثبت شده؛ تا زمانی که شما تصمیم بگیرید، فروشنده‌های دیگر نمی‌توانند پیشنهاد بدهند.";
            card.insertBefore(badge, row);
          }
        } else {
          b.textContent = "🔒 پیشنهاد قفل شده";
          b.style.background = "#9aa5ad";
          b.setAttribute("onclick", "event.stopPropagation();alert('این درخواست پیشنهاد فعال دارد؛ تا تصمیم خریدار، امکان ارسال پیشنهاد نیست.')");
          if (card) {
            var badge2 = document.createElement("div");
            badge2.style.cssText = "font-size:12px;color:#9aa5ad;margin-top:8px;line-height:1.8";
            badge2.textContent = "🔒 این درخواست در حال بررسی پیشنهاد فعال است.";
            card.insertBefore(badge2, row);
          }
        }
      }
    } finally { decorating = false; }
  }

  function setupObserver() {
    var list = document.getElementById("sbList");
    if (!list || list.__lockObserved) return;
    list.__lockObserved = true;
    var obs = new MutationObserver(function () { decorate(); });
    obs.observe(list, { childList: true, subtree: true });
  }

  function tick() {
    ensureWrap();
    setupObserver();
    if (Date.now() - lastCacheTime > 1500) {
      fetchRequests().then(decorate);
    } else {
      decorate();
    }
  }

  window.addEventListener("load", function () {
    setInterval(tick, 700);
    setTimeout(tick, 1000);
  });
})();
