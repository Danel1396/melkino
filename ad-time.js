(function () {
  var MAX_DAYS = 30;
  var DAY = 24 * 60 * 60 * 1000;

  function isBig(ts) {
    return typeof ts === "number" && ts > 1000000000000;
  }

  function toEnDigits(str) {
    return String(str || "").replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); });
  }

  function toFaDigits(num) {
    return String(num).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }

  function getCreatedAt(r) {
    if (!r) return 0;
    if (r.created_at) {
      var t = Date.parse(r.created_at);
      if (!isNaN(t) && t > 1000000000000) return t;
    }
    if (isBig(r.id)) return r.id;
    if (isBig(r.server_id)) return r.server_id;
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
    if (!ts) return false;
    return (Date.now() - ts) > (MAX_DAYS * DAY);
  }

  function getOwnerPhone(r) {
    return String(r.user_phone || r.ownerPhone || "").replace(/[^0-9]/g, "");
  }

  function myPhone() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    var p = (u && u.phone) || localStorage.getItem("mk_phone") || "";
    return String(p).replace(/[^0-9]/g, "");
  }

  function makeChip(ts, expired) {
    var chip = document.createElement("span");
    chip.className = "ad-time-chip";
    chip.style.cssText = "display:inline-block;font-size:10px;padding:3px 8px;border-radius:10px;background:" +
      (expired ? "#ffe5e5" : "#eef3f8") + ";color:" + (expired ? "#b94b4b" : "#556") +
      ";margin-top:6px;font-weight:bold";
    chip.textContent = expired ? "⏱ منقضی شده" : "⏱ " + relativeTime(ts);
    chip.setAttribute("data-ts", String(ts));
    return chip;
  }

  function removeExpiredCards() {
    var cards = document.querySelectorAll(".card, .mk-listing");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.getAttribute("data-ad-expired") === "1") {
        var owner = c.getAttribute("data-ad-owner");
        if (owner !== myPhone()) {
          c.style.display = "none";
        }
      }
    }
  }

  function decorateCards() {
    var cards = document.querySelectorAll(".card, .mk-listing");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.querySelector(".ad-time-chip")) continue;
      var clickAttr = c.getAttribute("onclick") || "";
      if (clickAttr.indexOf("openRequestDetail") < 0 && clickAttr.indexOf("showPage('propertyDetail')") < 0) {
        var roleBtn = c.getAttribute("role");
        if (roleBtn !== "button") continue;
      }
      var m = /openRequestDetail\((\d+)\)/.exec(clickAttr);
      if (!m) continue;
      var id = m[1];
      var r = (typeof requests !== "undefined" && requests) ?
        requests.find(function (x) { return String(x.id) === String(id) || String(x.server_id || "") === String(id); }) : null;
      if (!r) continue;
      var ts = getCreatedAt(r);
      if (!ts) continue;
      var expired = isExpired(ts);
      var chip = makeChip(ts, expired);
      var meta = c.querySelector(".meta");
      if (meta) meta.appendChild(document.createElement("br"));
      if (meta) meta.appendChild(chip);
      else c.appendChild(chip);

      c.setAttribute("data-ad-owner", getOwnerPhone(r));
      if (expired) {
        c.setAttribute("data-ad-expired", "1");
        if (getOwnerPhone(r) === myPhone()) {
          var extendBtn = document.createElement("button");
          extendBtn.className = "ad-extend-btn";
          extendBtn.textContent = "🔄 تمدید ۳۰ روز";
          extendBtn.style.cssText = "display:block;width:100%;margin-top:8px;padding:10px;border:0;border-radius:10px;background:#18a66a;color:#fff;font-family:inherit;font-size:12px;font-weight:bold;cursor:pointer";
          extendBtn.onclick = function (ev) {
            ev.stopPropagation();
            extendAd(r);
          };
          c.appendChild(extendBtn);
        }
      }
    }
    removeExpiredCards();
  }

  function extendAd(r) {
    if (!r) return;
    var newTs = Date.now();
    r.created_at = new Date(newTs).toISOString();
    if (typeof persist === "function") {
      try { persist(); } catch (e) {}
    }
    // اگر آگهی آنلاین است، created_at را در سرور هم به‌روز کن
    if (r.server_id) {
      var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
      var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
      fetch(SB_URL + "/rest/v1/requests?id=eq." + r.server_id, {
        method: "PATCH",
        headers: {
          apikey: SB_KEY,
          Authorization: "Bearer " + SB_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ created_at: new Date(newTs).toISOString() })
      }).catch(function () {});
    }
    // حذف چیپ‌های قدیمی و دوباره‌سازی
    document.querySelectorAll(".ad-time-chip").forEach(function (el) { el.remove(); });
    document.querySelectorAll(".ad-extend-btn").forEach(function (el) { el.remove(); });
    document.querySelectorAll(".card, .mk-listing").forEach(function (c) {
      c.removeAttribute("data-ad-expired");
      c.removeAttribute("data-ad-owner");
    });
    if (typeof window.render === "function") {
      try { window.render(); } catch (e) {}
    }
    setTimeout(decorateCards, 200);
  }

  function updateChipsTime() {
    var chips = document.querySelectorAll(".ad-time-chip");
    for (var i = 0; i < chips.length; i++) {
      var chip = chips[i];
      var ts = Number(chip.getAttribute("data-ts") || 0);
      if (!ts) continue;
      var expired = isExpired(ts);
      chip.textContent = expired ? "⏱ منقضی شده" : "⏱ " + relativeTime(ts);
    }
  }

  function tick() {
    decorateCards();
    updateChipsTime();
  }

  window.addEventListener("load", function () {
    setTimeout(tick, 1200);
    setInterval(tick, 30000); // هر ۳۰ ثانیه به‌روزرسانی می‌شود
  });
})();
