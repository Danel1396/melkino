(function () {
  var DATA = [
    { p: "تهران", c: ["تهران", "شهریار", "اسلامشهر", "ورامین", "پاکدشت", "ری", "پردیس", "دماوند", "ملارد", "قدس", "رباط‌کریم", "پیشوا", "فیروزکوه"] },
    { p: "مازندران", c: ["ساری", "بابل", "آمل", "قائم‌شهر", "بهشهر", "چالوس", "نوشهر", "رامسر", "تنکابن", "سوادکوه", "نکا", "محمودآباد"] },
    { p: "گیلان", c: ["رشت", "بندر انزلی", "لاهیجان", "لنگرود", "آستارا", "تالش", "رودسر", "فومن", "صومعه‌سرا"] },
    { p: "اصفهان", c: ["اصفهان", "کاشان", "خمینی‌شهر", "نجف‌آباد", "شاهین‌شهر", "شهرضا", "فولادشهر", "زرین‌شهر"] },
    { p: "فارس", c: ["شیراز", "مرودشت", "کازرون", "جهرم", "فسا", "لار", "آباده"] },
    { p: "خراسان رضوی", c: ["مشهد", "نیشابور", "سبزوار", "تربت حیدریه", "قوچان", "کاشمر", "گناباد"] },
    { p: "آذربایجان شرقی", c: ["تبریز", "مراغه", "مرند", "میانه", "اهر", "بناب", "شبستر"] },
    { p: "آذربایجان غربی", c: ["ارومیه", "خوی", "میاندوآب", "مهاباد", "بوکان", "سلماس", "پیرانشهر"] },
    { p: "خوزستان", c: ["اهواز", "دزفول", "آبادان", "خرمشهر", "اندیمشک", "ماهشهر", "شوشتر", "ایذه"] },
    { p: "البرز", c: ["کرج", "فردیس", "کمال‌شهر", "نظرآباد", "هشتگرد", "محمدشهر"] },
    { p: "قم", c: ["قم"] },
    { p: "قزوین", c: ["قزوین", "الوند", "تاکستان", "آبیک", "بوئین‌زهرا"] },
    { p: "مرکزی", c: ["اراک", "ساوه", "خمین", "محلات", "دلیجان"] },
    { p: "همدان", c: ["همدان", "ملایر", "نهاوند", "تویسرکان", "اسدآباد"] },
    { p: "کرمان", c: ["کرمان", "سیرجان", "رفسنجان", "جیرفت", "بم", "زرند"] },
    { p: "کرمانشاه", c: ["کرمانشاه", "اسلام‌آباد غرب", "هرسین", "سنقر", "پاوه"] },
    { p: "گلستان", c: ["گرگان", "گنبد کاووس", "علی‌آباد", "آق‌قلا", "بندر ترکمن"] },
    { p: "سیستان و بلوچستان", c: ["زاهدان", "زابل", "چابهار", "ایرانشهر", "سراوان"] },
    { p: "هرمزگان", c: ["بندرعباس", "قشم", "میناب", "بندرلنگه", "کیش"] },
    { p: "یزد", c: ["یزد", "میبد", "اردکان", "بافق", "مهریز"] },
    { p: "اردبیل", c: ["اردبیل", "پارس‌آباد", "مشگین‌شهر", "خلخال"] },
    { p: "بوشهر", c: ["بوشهر", "برازجان", "گناوه", "کنگان", "جم"] },
    { p: "زنجان", c: ["زنجان", "ابهر", "خرمدره", "قیدار"] },
    { p: "سمنان", c: ["سمنان", "شاهرود", "دامغان", "گرمسار"] },
    { p: "چهارمحال و بختیاری", c: ["شهرکرد", "بروجن", "فارسان", "لردگان"] },
    { p: "کردستان", c: ["سنندج", "سقز", "مریوان", "بانه", "قروه"] },
    { p: "لرستان", c: ["خرم‌آباد", "بروجرد", "دورود", "الیگودرز"] },
    { p: "ایلام", c: ["ایلام", "دهلران", "آبدانان", "مهران"] },
    { p: "کهگیلویه و بویراحمد", c: ["یاسوج", "دوگنبدان", "دهدشت"] },
    { p: "خراسان شمالی", c: ["بجنورد", "شیروان", "اسفراین", "آشخانه"] },
    { p: "خراسان جنوبی", c: ["بیرجند", "قائن", "فردوس", "طبس"] }
  ];

  var COORDS = [
    ["تهران", 35.6892, 51.3890], ["کرج", 35.8400, 50.9391], ["مشهد", 36.2605, 59.6168],
    ["اصفهان", 32.6546, 51.6680], ["شیراز", 29.5918, 52.5837], ["تبریز", 38.0962, 46.2738],
    ["اهواز", 31.3183, 48.6706], ["قم", 34.6401, 50.8764], ["ساری", 36.5633, 53.0601],
    ["بابل", 36.5513, 52.6789], ["آمل", 36.4696, 52.3507], ["رشت", 37.2808, 49.5832],
    ["ارومیه", 37.5527, 45.0761], ["کرمانشاه", 34.3142, 47.0650], ["زاهدان", 29.4963, 60.8629],
    ["اراک", 34.0917, 49.6892], ["یزد", 31.8974, 54.3569], ["بندرعباس", 27.1832, 56.2666],
    ["همدان", 34.7983, 48.5148], ["کرمان", 30.2839, 57.0834], ["گرگان", 36.8456, 54.4393],
    ["سنندج", 35.3219, 46.9862], ["خرم‌آباد", 33.4878, 48.3558], ["بجنورد", 37.4747, 57.3290],
    ["بیرجند", 32.8649, 59.2211], ["قزوین", 36.2688, 50.0041], ["زنجان", 36.6764, 48.4963],
    ["سمنان", 35.5769, 53.3921], ["بوشهر", 28.9234, 50.8203], ["ایلام", 33.6374, 46.4227]
  ];

  function nearestCity(lat, lon) {
    var best = "تهران", min = 1e9;
    for (var i = 0; i < COORDS.length; i++) {
      var d = Math.pow(COORDS[i][1] - lat, 2) + Math.pow(COORDS[i][2] - lon, 2);
      if (d < min) { min = d; best = COORDS[i][0]; }
    }
    return best;
  }

  function openPicker(onSelect) {
    var selected = "";
    var viewProvince = null;
    var searchTxt = "";

    var old = document.getElementById("cityPickerOverlay");
    if (old) old.remove();

    var ov = document.createElement("div");
    ov.id = "cityPickerOverlay";
    ov.style.cssText = "position:fixed;inset:0;background:#f3f6f8;z-index:99999;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;display:flex;flex-direction:column";

    function render() {
      var listHtml = "";
      if (!viewProvince) {
        listHtml += `<div class="cp-row" data-all="1"><span>همه ایران</span><span>🇮🇷</span></div>`;
        DATA.forEach(function (item) {
          if (searchTxt) {
            var matchProv = item.p.indexOf(searchTxt) >= 0;
            var matchCities = item.c.filter(function (c) { return c.indexOf(searchTxt) >= 0; });
            if (!matchProv && !matchCities.length) return;
            if (matchCities.length) {
              matchCities.forEach(function (c) {
                listHtml += `<div class="cp-row" data-city="${c}" data-prov="${item.p}"><span>${c}</span><span style="font-size:12px;color:#888">${item.p}</span></div>`;
              });
              return;
            }
          }
          listHtml += `<div class="cp-row" data-prov="${item.p}"><span>${item.p}</span><span>‹</span></div>`;
        });
      } else {
        listHtml += `<div class="cp-row" data-back="1"><span style="color:#0d6efd">‹ بازگشت به استان‌ها</span><span>${viewProvince}</span></div>`;
        var provObj = DATA.find(function (x) { return x.p === viewProvince; });
        (provObj ? provObj.c : []).forEach(function (c) {
          listHtml += `<div class="cp-row" data-city="${c}" data-prov="${viewProvince}"><span>${c}</span><span>›</span></div>`;
        });
      }

      ov.innerHTML = `
        <style>
          .cp-row{display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid #e5e8ec;background:#fff;cursor:pointer;font-size:15px;color:#222}
          .cp-row:active{background:#eef3f8}
          .cp-blue{background:#0d8bf2;color:#fff;border-radius:22px;padding:8px 16px;font-size:14px;border:0}
        </style>
        <div style="padding:12px 14px;background:#fff;border-bottom:1px solid #e5e8ec">
          <div style="display:flex;align-items:center;background:#f1f3f5;border-radius:10px;padding:10px 12px">
            <span style="font-size:18px;margin-left:8px">🔍</span>
            <input id="cpSearch" value="${searchTxt}" placeholder="استان یا شهر خود را وارد کنید" style="border:0;background:transparent;outline:none;width:100%;font-family:inherit;font-size:15px;text-align:right">
          </div>
          ${selected ? `<div style="margin-top:10px;text-align:left"><span style="border:1px solid #0d8bf2;color:#0d8bf2;border-radius:20px;padding:4px 12px;font-size:13px">${selected} ✕</span></div>` : ""}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px">
          <div style="font-size:14px;color:#333;font-weight:bold">${viewProvince ? "شهرهای " + viewProvince : "لیست استان‌ها"}</div>
          <button id="cpGeo" class="cp-blue">مکان‌یابی خودکار ◎</button>
        </div>

        <div style="flex:1;overflow:auto;padding:0 10px 90px">${listHtml}</div>

        <div style="position:fixed;bottom:0;right:0;left:0;padding:12px 14px;background:#f3f6f8">
          <button id="cpOk" style="width:100%;padding:14px;border:0;border-radius:10px;background:#0d8bf2;color:#fff;font-size:16px;font-family:inherit;font-weight:bold">تایید</button>
        </div>
      `;

      var inp = document.getElementById("cpSearch");
      inp.oninput = function () {
        searchTxt = inp.value.trim();
        var pos = inp.selectionStart;
        render();
        var n = document.getElementById("cpSearch");
        if (n) { n.focus(); n.setSelectionRange(pos, pos); }
      };

      ov.querySelectorAll("[data-prov]").forEach(function (el) {
        el.onclick = function () {
          if (el.getAttribute("data-city")) {
            selected = el.getAttribute("data-city");
            render();
          } else {
            viewProvince = el.getAttribute("data-prov");
            searchTxt = "";
            render();
          }
        };
      });

      var allEl = ov.querySelector("[data-all]");
      if (allEl) allEl.onclick = function () { selected = "همه ایران"; render(); };

      var backEl = ov.querySelector("[data-back]");
      if (backEl) backEl.onclick = function () { viewProvince = null; render(); };

      document.getElementById("cpGeo").onclick = function () {
        if (!navigator.geolocation) { alert("مکان‌یابی پشتیبانی نمی‌شود"); return; }
        document.getElementById("cpGeo").textContent = "در حال یافتن...";
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            var c = nearestCity(pos.coords.latitude, pos.coords.longitude);
            selected = c;
            viewProvince = null;
            searchTxt = "";
            render();
          },
          function () {
            alert("دسترسی به موقعیت مکانی داده نشد. لطفاً از لیست انتخاب کنید.");
            render();
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      };

      document.getElementById("cpOk").onclick = function () {
        if (!selected) { alert("لطفاً یک شهر انتخاب کنید"); return; }
        ov.remove();
        if (onSelect) onSelect(selected);
      };
    }

    document.body.appendChild(ov);
    render();
  }

  window.openCityPicker = openPicker;

  document.addEventListener("click", function (e) {
    var el = e.target;
    if (!el || el.tagName !== "INPUT") return;
    if (el.id === "city" || (el.placeholder && el.placeholder.indexOf("شهر") >= 0)) {
      e.preventDefault();
      openPicker(function (val) {
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
  }, true);
})();
