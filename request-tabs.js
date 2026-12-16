(function () {
  var currentFilter = "خرید";

  function getFilteredRequests() {
    if (typeof requests === "undefined" || !requests) return [];
    return requests.filter(function (r) {
      var deal = String(r.deal || "");
      if (currentFilter === "خرید") return deal.indexOf("خرید") >= 0;
      if (currentFilter === "فروش") return deal.indexOf("فروش") >= 0;
      if (currentFilter === "رهن و اجاره") return deal.indexOf("رهن") >= 0 || deal.indexOf("اجاره") >= 0;
      return true;
    });
  }

  function filterSellerList() {
    var list = document.getElementById("sellerList");
    if (!list) return;
    if (typeof requests === "undefined" || !requests) return;
    if (typeof card !== "function") return;

    var filtered = getFilteredRequests();
    if (filtered.length) {
      list.innerHTML = filtered.map(function (r) { return card(r, true); }).join("");
    } else {
      list.innerHTML = "<p style='text-align:center;color:#888;padding:20px'>درخواستی در این دسته وجود ندارد</p>";
    }
  }

  function addTabs() {
    if (document.getElementById("reqTabs")) return;
    var sellerList = document.getElementById("sellerList");
    if (!sellerList || !sellerList.parentNode) return;

    var tabsDiv = document.createElement("div");
    tabsDiv.id = "reqTabs";
    tabsDiv.style.cssText = "display:flex;gap:8px;margin:12px 0;direction:rtl";
    tabsDiv.innerHTML = '<button data-filter="خرید" class="req-tab">خرید</button>'
      + '<button data-filter="فروش" class="req-tab">فروش</button>'
      + '<button data-filter="رهن و اجاره" class="req-tab">رهن و اجاره</button>';

    if (!document.getElementById("reqTabsStyle")) {
      var style = document.createElement("style");
      style.id = "reqTabsStyle";
      style.textContent = ".req-tab{flex:1;padding:10px 4px;border:0;border-radius:10px;background:#e5ecf1;color:#142b45;font-family:inherit;font-size:13px;font-weight:bold;cursor:pointer}"
        + ".req-tab.active{background:#18a66a;color:#fff}";
      document.head.appendChild(style);
    }

    sellerList.parentNode.insertBefore(tabsDiv, sellerList);

    tabsDiv.querySelectorAll(".req-tab").forEach(function (btn) {
      btn.onclick = function () {
        currentFilter = btn.getAttribute("data-filter");
        tabsDiv.querySelectorAll(".req-tab").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        filterSellerList();
      };
    });

    var first = tabsDiv.querySelector('.req-tab[data-filter="خرید"]');
    if (first) first.classList.add("active");
  }

  function hookRender() {
    if (window.__renderHooked) return;
    if (typeof window.render !== "function") return;
    window.__renderHooked = true;
    var orig = window.render;
    window.render = function () {
      orig();
      filterSellerList();
    };
  }

  var wasVisible = false;
  function checkSellerVisible() {
    var seller = document.getElementById("seller");
    if (!seller) return;
    var visible = !seller.classList.contains("hidden");
    if (visible && !wasVisible) {
      addTabs();
      hookRender();
      setTimeout(filterSellerList, 100);
    }
    wasVisible = visible;
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      checkSellerVisible();
      setInterval(checkSellerVisible, 300);
    }, 700);
  });
})();
