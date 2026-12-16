(function () {
  var KEY = "mk_favs";

  function getFavs() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function setFavs(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  function isFav(id) {
    return getFavs().some(function (f) { return String(f.id) === String(id); });
  }

  function snapshot(r) {
    return {
      id: r.id, deal: r.deal, kind: r.kind, city: r.city, area: r.area,
      size: r.size, budget: r.budget, details: r.details,
      photo_url: r.photo_url, sample: r.sample
    };
  }

  function toggleById(id) {
    var list = getFavs();
    var idx = list.findIndex(function (f) { return String(f.id) === String(id); });
    if (idx >= 0) {
      list.splice(idx, 1);
      setFavs(list);
    } else {
      var r = null;
      if (typeof requests !== "undefined" && requests) {
        r = requests.find(function (x) { return String(x.id) === String(id); });
      }
      if (!r) return;
      list.unshift(snapshot(r));
      setFavs(list);
    }
    if (typeof window.render === "function") window.render();
    renderFavs();
  }

  window.__favToggle = toggleById;

  function injectStyle() {
    if (document.getElementById("favStyle")) return;
    var st = document.createElement("style");
    st.id = "favStyle";
    st.textContent = ".card{position:relative}"
      + ".fav-btn{position:absolute;top:10px;left:10px;border:0;background:#fff;border-radius:50%;width:36px;height:36px;font-size:18px;line-height:36px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer;z-index:2}";
    document.head.appendChild(st);
  }

  function hookCard() {
    if (window.__favCardHooked) return;
    if (typeof window.card !== "function") return;
    window.__favCardHooked = true;
    var orig = window.card;
    window.card = function (r, seller) {
      var html = orig(r, seller);
      if (r && r.id !== undefined) {
        var fav = isFav(r.id);
        var btn = '<button class="fav-btn" onclick="event.stopPropagation();window.__favToggle(\'' + r.id + '\')">' + (fav ? "❤️" : "🤍") + "</button>";
        var idx = html.indexOf(">");
        if (idx >= 0) html = html.slice(0, idx + 1) + btn + html.slice(idx + 1);
      }
      return html;
    };
  }

  function ensureUI() {
    var main = document.querySelector("main");
    if (main && !document.getElementById("favorites")) {
      var sec = document.createElement("section");
      sec.id = "favorites";
      sec.className = "hidden";
      sec.innerHTML = '<div class="section-title" style="margin-top:12px">آگهی‌های پسندیده</div><div id="favList"></div>';
      main.appendChild(sec);
    }

    var nav = document.querySelector("nav");
    if (nav && !nav.querySelector('[data-page="favorites"]')) {
      var offersBtn = nav.querySelector('[data-page="offers"]');
      var btn;
      if (offersBtn) {
        btn = offersBtn.cloneNode(true);
        btn.setAttribute("data-page", "favorites");
        btn.classList.remove("active");
        btn.innerHTML = btn.innerHTML.replace("پیشنهادها", "پسندها");
      } else {
        btn = document.createElement("button");
        btn.setAttribute("data-page", "favorites");
        btn.textContent = "پسندها";
      }
      btn.onclick = function () { window.showPage("favorites"); };
      nav.appendChild(btn);
    }
  }

  function renderFavs() {
    var box = document.getElementById("favList");
    if (!box) return;
    var list = getFavs();
    if (!list.length) {
      box.innerHTML = '<p style="text-align:center;color:#888;padding:20px">هنوز آگهی‌ای را پسند نکرده‌اید.</p>';
      return;
    }
    if (typeof window.card === "function") {
      box.innerHTML = list.map(function (r) { return window.card(r, true); }).join("");
    }
  }

  function hookShowPage() {
    if (window.__favShowHooked) return;
    if (typeof window.showPage !== "function") return;
    window.__favShowHooked = true;
    var orig = window.showPage;
    window.showPage = function (p) {
      orig(p);
      if (p === "favorites") renderFavs();
    };
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      injectStyle();
      ensureUI();
      hookCard();
      hookShowPage();
      renderFavs();
    }, 900);
  });
})();
