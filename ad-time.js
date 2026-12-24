(function () {
  var MAX_DAYS = 30;
  var DAY = 24 * 60 * 60 * 1000;
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  var requestTimestamps = {};

  var origFetch = window.fetch;
  window.fetch = function (url, opts) {
    var p = origFetch.apply(this, arguments);
    try {
      var u = String(url || "");
      if (u.indexOf("/rest/v1/requests") >= 0) {
        p.then(function (r) {
          if (r && r.ok) {
            r.clone().json().then(function (data) {
              if (Array.isArray(data)) {
                data.forEach(function (item) {
                  if (item && item.created_at && item.id) {
                    requestTimestamps[String(item.id)] = item.created_at;
                  }
                });
              }
            }).catch(function () {});
          }
        }).catch(function () {});
      }
    } catch (e) {}
    return p;
  };

  function preloadRequests() {
    try {
      fetch(SB_URL + "/rest/v1/requests?select=id,created_at&order=created_at.desc", {
        headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY }
      }).then(function (r) { return r.json(); })
        .then(function (data) {
          if (Array.isArray(data)) {
            data.forEach(function (item) {
              if (item && item.created_at && item.id) {
                requestTimestamps[String(item.id)] = item.created_at;
              }
            });
            decorate();
          }
        }).catch(function () {});
    } catch (e) {}
  }

  function loadLocalRequests() {
    try {
      var local = JSON.parse(localStorage.getItem("mk_requests") || "[]");
      local.forEach(function (r) {
        if (r && r.id && r.created_at) {
          requestTimestamps[String(r.id)] = r.created_at;
        }
      });
    } catch (e) {}
  }

  function toFaDigits(num) {
    return String(num).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }

  function isBig(ts) {
    return typeof ts === "number" && ts > 1000000000000;
  }

  function getTs(id) {
    if (!id) return 0;
    var s = String(id);
    if (requestTimestamps[s]) {
      var t = Date.parse(requestTimestamps[s]);
      if (!isNaN(t) && t > 1000000000000) return t;
    }
    if (isBig(Number(id))) return Number(id);
    return 0;
  }

  function relativeTime(ts) {
    if (!ts) return "";
    var diff = Date.now() - ts;
    if (diff < 0) diff = 0;
    var m = Math.floor(diff / 60000);
    var h = Math.floor(m / 60);
    var d = Math.floor(h / 24);
    var w = Math.floor(d / 7);
    var mo = Math.floor(d / 30);
    if (m < 1) return "همین حالا";
    if (m < 60) return toFaDigits(m) + " دقیقه پیش";
    if (h < 24) return toFaDigits(h) + " ساعت پیش";
    if (d < 7) return toFaDigits(d) + " روز پیش";
    if (d < 30) return toFaDigits(w) + " هفته پیش";
    return toFaDigits(mo) + " ماه پیش";
  }

  function isExpired(ts) {
    return ts && (Date.now() - ts) > (MAX_DAYS * DAY);
  }

  function makeChip(ts) {
    var expired = isExpired(ts);
    var chip = document.createElement("span");
    chip.className = "ad-time-chip";
    chip.style.cssText = "display:inline-block;font-size:10px;padding:3px 8px;border-radius:10px;background:" +
      (expired ? "#ffe5e5" : "#eef3f8") + ";color:" + (expired ? "#b94b4b" : "#556") +
      ";margin-top:6px;font-weight:bold";
    chip.textContent = expired ? "⏱ منقضی شده" : "⏱ " + relativeTime(ts);
    chip.setAttribute("data-ts", String(ts));
    return chip;
  }

  function extractId(card) {
    var html = card.outerHTML || "";
    var patterns = [
      /openRequestDetail\((\d+)\)/,
      /__amlakanOpenDirectChat\((\d+)/,
      /openMarketListing\((\d+)\)/,
      /openPropertyDetail\((\d+)\)/,
      /openListingDetail\((\d+)\)/,
      /data-id="(\d+)"/,
      /data-request-id="(\d+)"/,
      /\b(\d{1,10})\b/
    ];
    for (var i = 0; i < patterns.length; i++) {
      var m = patterns[i].exec(html);
      if (m) return m[1];
    }
    return null;
  }

  function decorate() {
    var cards = document.querySelectorAll(".card, .mk-listing");
    cards.forEach(function (c) {
      if (c.querySelector(".ad-time-chip")) return;
      var id = extractId(c);
      if (!id) return;
      var ts = getTs(id);
      if (!ts) return;
      var chip = makeChip(ts);
      var meta = c.querySelector(".meta");
      if (meta) {
        meta.appendChild(document.createElement("br"));
        meta.appendChild(chip);
      } else {
        c.appendChild(chip);
      }
    });
  }

  function updateChips() {
    document.querySelectorAll(".ad-time-chip").forEach(function (chip) {
      var ts = Number(chip.getAttribute("data-ts") || 0);
      if (!ts) return;
      var expired = isExpired(ts);
      chip.textContent = expired ? "⏱ منقضی شده" : "⏱ " + relativeTime(ts);
    });
  }

  var timer = null;
  function tick() {
    decorate();
    updateChips();
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      loadLocalRequests();
      preloadRequests();
      decorate();
      var obs = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(decorate, 300);
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setInterval(tick, 30000);
    }, 1500);
  });
})();
