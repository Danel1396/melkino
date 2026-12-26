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
      return String(r.deal || "").trim() === currentFilter;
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

  // دسته‌بندی از صفحه اصلی انتخاب می‌شود؛ منوی انتخاب تکراری در این صفحه نمایش داده نمی‌شود.
  function addTabs() {
    var section = document.getElementById("categoryListings");
    if (!section) return;

    ["#reqTabs", ".req-tabs", ".request-tabs", ".category-tabs"].forEach(function (selector) {
      section.querySelectorAll(selector).forEach(function (node) { node.remove(); });
    });

    section.querySelectorAll(".req-tab, button[data-filter]").forEach(function (button) {
      button.remove();
    });

    // پاک‌سازی دکمه‌های قدیمی دسته‌بندی حتی اگر کلاس یا شناسه قبلی را نداشته باشند.
    var categoryNames = ["خرید", "فروش", "رهن و اجاره", "مشارکت"];
    var oldButtons = Array.prototype.filter.call(section.querySelectorAll("button"), function (button) {
      return categoryNames.indexOf(String(button.textContent || "").trim()) !== -1;
    });
    if (oldButtons.length >= 3) {
      oldButtons.forEach(function (button) { button.remove(); });
    }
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
    if (visible) {
      addTabs();
      if (!wasVisible) {
        hookRender();
        setTimeout(filterSellerList, 80);
      }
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
