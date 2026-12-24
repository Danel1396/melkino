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
                  if (item && item.created_at && item.id) requestTimestamps[String(item.id)] = item.created_at;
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
    fetch(SB_URL + "/rest/v1/requests?select=id,created_at&order=created_at.desc", {
      headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY }
    }).then(function (r) { return r.json(); })
      .then(function (data) {
        if (Array.isArray(data)) {
          data.forEach(function (item) {
            if (item && item.created_at && item.id) requestTimestamps[String(item.id)] = item.created_at;
          });
          decorate();
        }
      }).catch(function () {});
  }

  function loadLocalRequests() {
    try {
      var local = JSON.parse(localStorage.getItem("mk_requests") || "[]");
      local.forEach(function (r) {
        if (r && r.id && r.created_at) requestTimestamps[String(r.id)] = r.created_at;
      });
    } catch (e) {}
  }

  function toFaDigits(num) {
    return String(num).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }
  function isBig(ts) { return typeof ts === "number" && ts > 1000000000000; }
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
    var diff = Math.max(0, Date.now() - ts);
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
  function isExpired(ts) { return ts && (Date.now() - ts) > (MAX_DAYS * DAY); }

  function makeChip(ts) {
    var expired = isExpired(ts);
    var chip = document.createElement("span");
    chip.className = "ad-time-chip";
    chip.style.cssText = "position:absolute;top:8px;left:8px;z-index:5;display:inline-block;font-size:10px;padding:3px 8px;border-radius:10px;background:" + (expired ? "#ffe5e5" : "rgba(255,255,255,.95)") + ";color:" + (expired ? "#b94b4b" : "#556") + ";font-weight:bold;box-shadow:0 1px 4px rgba(0,0,0,.12);pointer-events:none";
    chip.textContent = expired ? "⏱ منقضی شده" : "⏱ " + relativeTime(ts);
    chip.setAttribute("data-ts", String(ts));
    return chip;
  }

  function extractId(card) {
    var html = card.outerHTML || "";
    var pats = [/openRequestDetail\((\d+)\)/, /__amlakanOpenDirectChat\((\d+)/, /openMarketListing\((\d+)\)/, /openPropertyDetail\((\d+)\)/, /openListingDetail\((\d+)\)/, /data-id="(\d+)"/, /data-request-id="(\d+)"/, /data-server-id="(\d+)"/, /\b(\d{13})\b/, /\b(\d{1,10})\b/];
    for (var i = 0; i < pats.length; i++) {
      var m = pats[i].exec(html);
      if (m) return m[1];
    }
    return null;
  }

  function decorate() {
    var cards = document.querySelectorAll(".card, .mk-listing, article, [data-id], [data-request-id], [data-server-id]");
    cards.forEach(function (c) {
      if (c.querySelector && c.querySelector(".ad-time-chip")) return;
      var id = extractId(c);
      if (!id) return;
      var ts = getTs(id);
      if (!ts) return;
      var cs = window.getComputedStyle(c);
      if (cs.position === "static") c.style.position = "relative";
      var chip = makeChip(ts);
      c.appendChild(chip);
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

  window.addEventListener("load", function () {
    setTimeout(function () {
      loadLocalRequests();
      preloadRequests();
      decorate();
      // Decorate only when the page actually changes; a permanent animation-frame
      // loop repeatedly scanned/rebuilt listing cards and could make the time chip flicker.
      var decorateTimer = null;
      function scheduleDecorate() {
        if (decorateTimer) clearTimeout(decorateTimer);
        decorateTimer = setTimeout(function () {
          decorateTimer = null;
          decorate();
        }, 120);
      }
      if (document.body && window.MutationObserver) {
        var observer = new MutationObserver(scheduleDecorate);
        observer.observe(document.body, { childList: true, subtree: true });
      }
      setInterval(updateChips, 60000);
    }, 1000);
  });
})();
