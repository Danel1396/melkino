(function () {
  var currentFilter = "خرید";
  var labels = {
    "خرید": "آگهی‌ها و درخواست‌های خرید",
    "فروش": "آگهی‌های فروش",
    "رهن و اجاره": "آگهی‌های رهن و اجاره",
    "مشارکت": "آگهی‌های مشارکت"
  };

  function getFilteredRequests() {
    if (typeof requests === "undefined" || !Array.isArray(requests)) return [];
    return requests.filter(function (r) {
      return String(r.deal || "").trim() === currentFilter && !(window.__amlakanIsArchived && window.__amlakanIsArchived(r));
    });
  }

  function updateHeading() {
    var title = document.getElementById("categoryTitle");
    var subtitle = document.getElementById("categorySubtitle");
    if (title) title.textContent = labels[currentFilter] || "آگهی‌های املاکان";
    if (subtitle) subtitle.textContent = "فقط موارد مربوط به بخش «" + currentFilter + "» نمایش داده می‌شود.";
  }

  function filterSellerList() {
    var list = document.getElementById("categoryList");
    if (!list || typeof requests === "undefined" || !Array.isArray(requests) || typeof card !== "function") return;
    var filtered = getFilteredRequests();
    list.innerHTML = filtered.length
      ? filtered.map(function (r) {
          var me = "";
          try { var u = JSON.parse(localStorage.getItem("mk_user") || "null"); me = String(u && u.phone || localStorage.getItem("mk_phone") || "").replace(/[^0-9]/g, ""); } catch (e) {}
          var owner = String(r.user_phone || r.ownerPhone || "").replace(/[^0-9]/g, "");
          var canIntroduce = currentFilter === "خرید" && (!owner || !me || owner !== me);
          return card(r, canIntroduce);
        }).join("")
      : "<p style='text-align:center;color:#888;padding:20px'>هنوز آگهی یا درخواستی در این بخش ثبت نشده است.</p>";
    updateHeading();
  }

  function activateTab(filter) {
    currentFilter = labels[filter] ? filter : "خرید";
    window.__amlakanCurrentCategory = currentFilter;
    var tabs = document.getElementById("reqTabs");
    if (tabs) tabs.querySelectorAll(".req-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-filter") === currentFilter);
    });
    filterSellerList();
  }

  window.openCategoryListings = function (filter) {
    activateTab(filter);
    if (typeof showPage === "function") showPage("categoryListings");
    setTimeout(filterSellerList, 50);
  };

  function addTabs() {
    if (document.getElementById("reqTabs")) return;
    var categoryList = document.getElementById("categoryList");
    if (!categoryList || !categoryList.parentNode) return;
    var tabsDiv = document.createElement("div");
    tabsDiv.id = "reqTabs";
    tabsDiv.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0;direction:rtl";
    tabsDiv.innerHTML = ['خرید','فروش','رهن و اجاره','مشارکت'].map(function (name) {
      return '<button data-filter="' + name + '" class="req-tab">' + name + '</button>';
    }).join("");

    if (!document.getElementById("reqTabsStyle")) {
      var style = document.createElement("style");
      style.id = "reqTabsStyle";
      style.textContent = ".req-tab{padding:11px 5px;border:0;border-radius:10px;background:#e5ecf1;color:#142b45;font-family:inherit;font-size:13px;font-weight:bold;cursor:pointer}"
        + ".req-tab.active{background:#18a66a;color:#fff}";
      document.head.appendChild(style);
    }
    categoryList.parentNode.insertBefore(tabsDiv, categoryList);
    tabsDiv.querySelectorAll(".req-tab").forEach(function (btn) {
      btn.onclick = function () { activateTab(btn.getAttribute("data-filter")); };
    });
    activateTab(currentFilter);
  }

  function hookRender() {
    if (window.__amlakanCategoryRenderHooked || typeof window.render !== "function") return;
    window.__amlakanCategoryRenderHooked = true;
    var original = window.render;
    window.render = function () {
      original.apply(this, arguments);
      filterSellerList();
    };
  }

  var wasVisible = false;
  function checkSellerVisible() {
    var seller = document.getElementById("categoryListings");
    if (!seller) return;
    var visible = !seller.classList.contains("hidden");
    if (visible && !wasVisible) {
      addTabs();
      hookRender();
      setTimeout(filterSellerList, 80);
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
