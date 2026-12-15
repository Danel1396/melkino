(function () {
  var DATA = [
    { p: "تهران", c: ["تهران", "شهریار", "اسلامشهر", "ورامین", "پاکدشت", "ری", "پردیس", "دماوند", "ملارد", "قدس", "رباط‌کریم", "پیشوا", "فیروزکوه", "لواسان", "شریف‌آباد"] },
    { p: "مازندران", c: ["ساری", "بابل", "آمل", "قائم‌شهر", "بهشهر", "چالوس", "نوشهر", "رامسر", "تنکابن", "سوادکوه", "نکا", "محمودآباد", "جویبار", "فریدونکنار", "بابلسر", "گلوگاه", "کلاردشت", "عباس‌آباد", "نور", "چمستان", "رستمکلا", "پل سفید", "زیراب", "کیاسر", "دابودشت", "امیرکلا", "مرزن‌آباد", "کلارآباد", "سلمان‌شهر", "هچیرود"] },
    { p: "گیلان", c: ["رشت", "بندر انزلی", "لاهیجان", "لنگرود", "آستارا", "تالش", "رودسر", "فومن", "صومعه‌سرا", "آستانه اشرفیه", "رودبار", "ماسال", "املش", "سیاهکل", "رضوانشهر", "خمام", "کوچصفهان", "شفت"] },
    { p: "اصفهان", c: ["اصفهان", "کاشان", "خمینی‌شهر", "نجف‌آباد", "شاهین‌شهر", "شهرضا", "فولادشهر", "زرین‌شهر", "آران و بیدگل", "گلپایگان", "نائین", "سمیرم", "فریدون‌شهر", "مبارکه", "دهاقان"] },
    { p: "فارس", c: ["شیراز", "مرودشت", "کازرون", "جهرم", "فسا", "لار", "آباده", "داراب", "اقلید", "فیروزآباد", "سپیدان", "نی‌ریز", "استهبان", "زرین‌دشت"] },
    { p: "خراسان رضوی", c: ["مشهد", "نیشابور", "سبزوار", "تربت حیدریه", "قوچان", "کاشمر", "گناباد", "چناران", "درگز", "خواف", "تربت جام", "سرخس", "فریمان", "طرقبه"] },
    { p: "آذربایجان شرقی", c: ["تبریز", "مراغه", "مرند", "میانه", "اهر", "بناب", "شبستر", "آذرشهر", "اسکو", "بستان‌آباد", "سراب", "هریس", "جلفا", "ملکان"] },
    { p: "آذربایجان غربی", c: ["ارومیه", "خوی", "میاندوآب", "مهاباد", "بوکان", "سلماس", "پیرانشهر", "نقده", "اشنویه", "تکاب", "شاهین‌دژ", "سردشت", "ماکو"] },
    { p: "خوزستان", c: ["اهواز", "دزفول", "آبادان", "خرمشهر", "اندیمشک", "ماهشهر", "شوشتر", "ایذه", "بهبهان", "شوش", "مسجد سلیمان", "رامهرمز", "باوی"] },
    { p: "البرز", c: ["کرج", "فردیس", "کمال‌شهر", "نظرآباد", "هشتگرد", "محمدشهر", "ماهدشت", "اشتهارد", "طالقان", "گرمدره"] },
    { p: "قم", c: ["قم", "قنوات", "جعفریه", "دستجرد"] },
    { p: "قزوین", c: ["قزوین", "الوند", "تاکستان", "آبیک", "بوئین‌زهرا", "محمدیه", "اقبالیه", "شال"] },
    { p: "مرکزی", c: ["اراک", "ساوه", "خمین", "محلات", "دلیجان", "شازند", "تفرش", "آشتیان"] },
    { p: "همدان", c: ["همدان", "ملایر", "نهاوند", "تویسرکان", "اسدآباد", "بهار", "کبودرآهنگ", "رزن"] },
    { p: "کرمان", c: ["کرمان", "سیرجان", "رفسنجان", "جیرفت", "بم", "زرند", "بردسیر", "شهربابک", "کهنوج", "بافت", "راور"] },
    { p: "کرمانشاه", c: ["کرمانشاه", "اسلام‌آباد غرب", "هرسین", "سنقر", "پاوه", "جوانرود", "کنگاور", "صحنه", "قصر شیرین", "سرپل ذهاب"] },
    { p: "گلستان", c: ["گرگان", "گنبد کاووس", "علی‌آباد", "آق‌قلا", "بندر ترکمن", "کردکوی", "آزادشهر", "مینودشت", "رامیان", "گمیشان", "کلاله"] },
    { p: "سیستان و بلوچستان", c: ["زاهدان", "زابل", "چابهار", "ایرانشهر", "سراوان", "خاش", "کنارک", "نیک‌شهر", "سرباز"] },
    { p: "هرمزگان", c: ["بندرعباس", "قشم", "میناب", "بندرلنگه", "کیش", "بندر خمیر", "حاجی‌آباد", "رودان", "پارسیان"] },
    { p: "یزد", c: ["یزد", "میبد", "اردکان", "بافق", "مهریز", "ابرکوه", "تفت", "اشکذر", "خاتم"] },
    { p: "اردبیل", c: ["اردبیل", "پارس‌آباد", "مشگین‌شهر", "خلخال", "گرمی", "بیله‌سوار", "نمین", "نیر", "کوثر"] },
    { p: "بوشهر", c: ["بوشهر", "برازجان", "گناوه", "کنگان", "جم", "خورموج", "دیلم", "دیر"] },
    { p: "زنجان", c: ["زنجان", "ابهر", "خرمدره", "قیدار", "صائین‌قلعه", "هیدج", "سلطانیه"] },
    { p: "سمنان", c: ["سمنان", "شاهرود", "دامغان", "گرمسار", "مهدی‌شهر", "بسطام", "میامی"] },
    { p: "چهارمحال و بختیاری", c: ["شهرکرد", "بروجن", "فارسان", "لردگان", "سامان", "بن", "اردل"] },
    { p: "کردستان", c: ["سنندج", "سقز", "مریوان", "بانه", "قروه", "بیجار", "کامیاران", "دیواندره"] },
    { p: "لرستان", c: ["خرم‌آباد", "بروجرد", "دورود", "الیگودرز", "کوهدشت", "نورآباد", "پلدختر", "ازنا"] },
    { p: "ایلام", c: ["ایلام", "دهلران", "آبدانان", "مهران", "دره‌شهر", "ایوان", "چرداول"] },
    { p: "کهگیلویه و بویراحمد", c: ["یاسوج", "دوگنبدان", "دهدشت", "لیکک", "سی‌سخت", "چرام"] },
    { p: "خراسان شمالی", c: ["بجنورد", "شیروان", "اسفراین", "آشخانه", "گرمه", "جاجرم", "راز"] },
    { p: "خراسان جنوبی", c: ["بیرجند", "قائن", "فردوس", "طبس", "نهبندان", "سربیشه", "بشرویه"] }
  ];

  var COORDS = [
    ["تهران", 35.6892, 51.3890], ["شهریار", 35.6598, 51.0589], ["اسلامشهر", 35.5592, 51.2346], ["ورامین", 35.3252, 51.6472],
    ["کرج", 35.8400, 50.9391], ["فردیس", 35.7247, 50.9881], ["قم", 34.6401, 50.8764],
    ["مشهد", 36.2605, 59.6168], ["نیشابور", 36.2133, 58.7958], ["سبزوار", 36.2126, 57.6819],
    ["اصفهان", 32.6546, 51.6680], ["کاشان", 33.9850, 51.4100], ["خمینی‌شهر", 32.7000, 51.5200],
    ["شیراز", 29.5918, 52.5837], ["مرودشت", 29.8740, 52.8025], ["کازرون", 29.6195, 51.6540],
    ["تبریز", 38.0962, 46.2738], ["مراغه", 37.3894, 46.2424], ["مرند", 38.4230, 45.7740],
    ["ارومیه", 37.5527, 45.0761], ["خوی", 38.5500, 44.9500], ["میاندوآب", 36.9694, 46.1022],
    ["اهواز", 31.3183, 48.6706], ["دزفول", 32.3800, 48.4050], ["آبادان", 30.3392, 48.3043],
    ["رشت", 37.2808, 49.5832], ["بندر انزلی", 37.4727, 49.4622], ["لاهیجان", 37.2070, 50.0040],
    ["ساری", 36.5633, 53.0601], ["بابل", 36.5513, 52.6789], ["آمل", 36.4696, 52.3507],
    ["قائم‌شهر", 36.4631, 52.8600], ["بهشهر", 36.6922, 53.5523], ["نکا", 36.6500, 53.2967],
    ["گلوگاه", 36.7264, 53.8089], ["چالوس", 36.6550, 51.4204], ["نوشهر", 36.6485, 51.4961],
    ["رامسر", 36.9030, 50.6584], ["تنکابن", 36.8163, 50.8738], ["محمودآباد", 36.6300, 52.2620],
    ["فریدونکنار", 36.6864, 52.5222], ["بابلسر", 36.7025, 52.6575], ["جویبار", 36.6414, 52.9122],
    ["سوادکوه", 36.1150, 52.9160], ["کلاردشت", 36.5000, 51.1500], ["عباس‌آباد", 36.6100, 51.1800],
    ["گرگان", 36.8456, 54.4393], ["گنبد کاووس", 37.2500, 55.1672], ["علی‌آباد", 36.9100, 54.8600],
    ["بندر ترکمن", 36.9017, 54.0736], ["کردکوی", 36.7900, 54.1100], ["آزادشهر", 37.0864, 55.1739],
    ["زاهدان", 29.4963, 60.8629], ["زابل", 31.0300, 61.4900], ["چابهار", 25.2900, 60.6400],
    ["یزد", 31.8974, 54.3569], ["میبد", 32.2500, 54.0100], ["اردکان", 32.3100, 54.0200],
    ["بندرعباس", 27.1832, 56.2666], ["قشم", 26.9500, 56.2700], ["میناب", 27.1300, 57.0800],
    ["همدان", 34.7983, 48.5148], ["ملایر", 34.2969, 48.8235], ["نهاوند", 34.1880, 48.3750],
    ["کرمان", 30.2839, 57.0834], ["سیرجان", 29.4510, 55.6810], ["رفسنجان", 30.4067, 55.9939],
    ["کرمانشاه", 34.3142, 47.0650], ["اسلام‌آباد غرب", 34.1100, 46.5300], ["سنقر", 34.7800, 47.6000],
    ["سنندج", 35.3219, 46.9862], ["سقز", 36.2500, 46.2700], ["مریوان", 35.5200, 46.1800],
    ["خرم‌آباد", 33.4878, 48.3558], ["بروجرد", 33.8973, 48.7516], ["دورود", 33.4950, 49.0600],
    ["اراک", 34.0917, 49.6892], ["ساوه", 35.0213, 50.3566], ["خمین", 33.6400, 50.0800],
    ["قزوین", 36.2688, 50.0041], ["تاکستان", 36.0700, 49.7000], ["آبیک", 36.0400, 50.5300],
    ["زنجان", 36.6764, 48.4963], ["ابهر", 36.1400, 49.2200], ["خرمدره", 36.2000, 49.1900],
    ["سمنان", 35.5769, 53.3921], ["شاهرود", 36.4183, 54.9763], ["دامغان", 36.1680, 54.3480],
    ["بوشهر", 28.9234, 50.8203], ["برازجان", 29.2667, 51.2167], ["گناوه", 29.5800, 50.5200],
    ["ایلام", 33.6374, 46.4227], ["دهلران", 32.6942, 47.2679], ["مهران", 33.1222, 46.1647],
    ["شهرکرد", 32.3256, 50.8644], ["بروجن", 31.9650, 51.2850], ["فارسان", 32.2569, 50.5619],
    ["یاسوج", 30.6682, 51.5880], ["دوگنبدان", 30.3583, 50.7983],
    ["بجنورد", 37.4747, 57.3290], ["شیروان", 37.5800, 57.9300], ["اسفراین", 37.0764, 57.5100],
    ["بیرجند", 32.8649, 59.2211], ["قائن", 33.7250, 59.1800], ["طبس", 33.5950, 56.9240],
    ["اردبیل", 38.2498, 48.2933], ["پارس‌آباد", 39.6489, 47.9122], ["مشگین‌شهر", 38.3970, 47.6750],
    ["بجنورد", 37.4747, 57.3290], ["بابل", 36.5513, 52.6789]
  ];

  function normalize(s) {
    return String(s || "")
      .replace(/شهرستان\s*/g, "")
      .replace(/بخش\s*/g, "")
      .replace(/بندر\s*انزلی/g, "بندر انزلی")
      .replace(/[\u200c\s]+/g, "")
      .trim();
  }

  function findProvinceOfCity(cityName) {
    var target = normalize(cityName);
    for (var i = 0; i < DATA.length; i++) {
      for (var j = 0; j < DATA[i].c.length; j++) {
        if (normalize(DATA[i].c[j]) === target) return DATA[i].p;
      }
    }
    return "";
  }

  function findProvinceByName(provName) {
    var target = normalize(provName);
    for (var i = 0; i < DATA.length; i++) {
      if (normalize(DATA[i].p) === target) return DATA[i].p;
    }
    return "";
  }

  function nearestCity(lat, lon) {
    var best = "بهشهر", bestProv = "مازندران", min = 1e9;
    for (var i = 0; i < COORDS.length; i++) {
      var d = Math.pow(COORDS[i][1] - lat, 2) + Math.pow(COORDS[i][2] - lon, 2);
      if (d < min) {
        min = d;
        best = COORDS[i][0];
        bestProv = findProvinceOfCity(best) || "مازندران";
      }
    }
    return { city: best, province: bestProv };
  }

  function getProvinceCities(provName) {
    var p = findProvinceByName(provName);
    if (!p) return [];
    var item = DATA.find(function (x) { return x.p === p; });
    return item ? item.c : [];
  }

  function openPicker(mode, onSelect) {
    var selectedProv = "";
    var selectedCity = "";
    var searchTxt = "";

    var cityEl = document.getElementById("city");
    var areaEl = document.getElementById("area");

    if (cityEl && cityEl.value) {
      var pFromCity = findProvinceByName(cityEl.value) || findProvinceOfCity(cityEl.value);
      if (pFromCity) selectedProv = pFromCity;
    }

    var old = document.getElementById("cityPickerOverlay");
    if (old) old.remove();

    var ov = document.createElement("div");
    ov.id = "cityPickerOverlay";
    ov.style.cssText = "position:fixed;inset:0;background:#f3f6f8;z-index:99999;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;display:flex;flex-direction:column";

    function applyGeoResult(prov, city) {
      var p = findProvinceByName(prov) || findProvinceOfCity(city) || prov || "";
      var c = normalize(city) || city || "";
      if (cityEl) {
        cityEl.value = p;
        cityEl.dispatchEvent(new Event("input", { bubbles: true }));
        cityEl.dispatchEvent(new Event("change", { bubbles: true }));
      }
      if (areaEl && c) {
        areaEl.value = c;
        areaEl.dispatchEvent(new Event("input", { bubbles: true }));
        areaEl.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }

    function render() {
      var listHtml = "";

      if (mode === "province") {
        listHtml += `<div class="cp-row" data-all-prov="1"><span>همه ایران</span><span>🇮🇷</span></div>`;
        DATA.forEach(function (item) {
          if (searchTxt) {
            var mp = normalize(item.p).indexOf(normalize(searchTxt)) >= 0;
            var mc = item.c.filter(function (c) { return normalize(c).indexOf(normalize(searchTxt)) >= 0; });
            if (!mp && !mc.length) return;
            if (!mp && mc.length) {
              mc.forEach(function (c) {
                listHtml += `<div class="cp-row" data-pick-prov="${item.p}" data-pick-city="${c}">
                  <span>${c}</span>
                  <span style="font-size:12px;color:#888">${item.p}</span>
                </div>`;
              });
              return;
            }
          }
          listHtml += `<div class="cp-row" data-pick-prov="${item.p}">
            <span>${item.p}</span><span>‹</span>
          </div>`;
        });
      } else {
        var prov = selectedProv || (cityEl ? (findProvinceByName(cityEl.value) || findProvinceOfCity(cityEl.value)) : "");
        var cities = prov ? getProvinceCities(prov) : [];
        if (!prov) {
          listHtml = `<div style="padding:20px;text-align:center;color:#666">ابتدا در کادر بالا استان را انتخاب کنید.</div>`;
        } else {
          listHtml += `<div class="cp-row" data-back="1"><span style="color:#0d6efd">‹ تغییر استان (${prov})</span><span></span></div>`;
          if (searchTxt) {
            cities = cities.filter(function (c) {
              return normalize(c).indexOf(normalize(searchTxt)) >= 0;
            });
          }
          cities.forEach(function (c) {
            listHtml += `<div class="cp-row" data-pick-city="${c}" data-pick-prov="${prov}">
              <span>${c}</span><span>›</span>
            </div>`;
          });
        }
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
            <input id="cpSearch" value="${searchTxt}" placeholder="${mode === "province" ? "نام استان یا شهر را وارد کنید" : "نام شهرستان را وارد کنید"}" style="border:0;background:transparent;outline:none;width:100%;font-family:inherit;font-size:15px;text-align:right">
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px">
          <div style="font-size:14px;color:#333;font-weight:bold">${mode === "province" ? "لیست استان‌ها" : "شهرستان‌های " + (selectedProv || "")}</div>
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

      ov.querySelectorAll("[data-pick-prov]").forEach(function (el) {
        el.onclick = function () {
          var prov = el.getAttribute("data-pick-prov");
          var city = el.getAttribute("data-pick-city");
          selectedProv = prov;
          if (city) {
            selectedCity = city;
            if (mode === "county") {
              if (cityEl) cityEl.value = prov;
              if (areaEl) areaEl.value = city;
              ov.remove();
              if (onSelect) onSelect({ province: prov, city: city });
            } else {
              if (cityEl) {
                cityEl.value = city;
                cityEl.dispatchEvent(new Event("input", { bubbles: true }));
              }
              ov.remove();
              if (onSelect) onSelect(city);
            }
          } else {
            if (mode === "province") {
              if (cityEl) {
                cityEl.value = prov;
                cityEl.dispatchEvent(new Event("input", { bubbles: true }));
              }
              var areaEl2 = document.getElementById("area");
              if (areaEl2 && areaEl2.value && getProvinceCities(prov).indexOf(areaEl2.value) === -1) {
                areaEl2.value = "";
              }
              ov.remove();
              if (onSelect) onSelect(prov);
            } else {
              searchTxt = "";
              render();
            }
          }
        };
      });

      var allProv = ov.querySelector("[data-all-prov]");
      if (allProv) {
        allProv.onclick = function () {
          if (cityEl) cityEl.value = "همه ایران";
          ov.remove();
          if (onSelect) onSelect("همه ایران");
        };
      }

      var backEl = ov.querySelector("[data-back]");
      if (backEl) {
        backEl.onclick = function () {
          mode = "province";
          searchTxt = "";
          render();
        };
      }

      document.getElementById("cpGeo").onclick = function () {
        if (!navigator.geolocation) {
          alert("مکان‌یابی پشتیبانی نمی‌شود");
          return;
        }
        var geoBtn = document.getElementById("cpGeo");
        geoBtn.textContent = "در حال یافتن...";
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            var lat = pos.coords.latitude;
            var lon = pos.coords.longitude;
            var fallback = nearestCity(lat, lon);

            fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + lat + "&lon=" + lon + "&accept-language=fa&zoom=10")
              .then(function (r) { return r.json(); })
              .then(function (data) {
                var addr = (data && data.address) ? data.address : {};
                var st = addr.state || "";
                var rawCity = addr.city || addr.town || addr.county || addr.municipality || addr.village || "";
                var cityName = normalize(rawCity) || fallback.city;
                var provName = findProvinceByName(st) || findProvinceOfCity(cityName) || fallback.province;
                applyGeoResult(provName, cityName);
                ov.remove();
                if (onSelect) onSelect(mode === "province" ? provName : cityName);
              })
              .catch(function () {
                applyGeoResult(fallback.province, fallback.city);
                ov.remove();
                if (onSelect) onSelect(mode === "province" ? fallback.province : fallback.city);
              });
          },
          function () {
            alert("دسترسی به موقعیت مکانی داده نشد. لطفاً از لیست انتخاب کنید.");
            render();
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      };

      document.getElementById("cpOk").onclick = function () {
        if (mode === "county" && selectedCity) {
          if (cityEl && selectedProv) cityEl.value = selectedProv;
          if (areaEl) areaEl.value = selectedCity;
          ov.remove();
          if (onSelect) onSelect(selectedCity);
        } else if (selectedProv) {
          if (cityEl) cityEl.value = selectedProv;
          ov.remove();
          if (onSelect) onSelect(selectedProv);
        } else {
          alert("لطفاً یک گزینه انتخاب کنید");
        }
      };
    }

    document.body.appendChild(ov);
    render();
  }

  window.openCityPicker = openPicker;

  window.addEventListener("load", function () {
    setTimeout(function () {
      var cityEl = document.getElementById("city");
      var areaEl = document.getElementById("area");
      if (cityEl) {
        cityEl.placeholder = "استان (مثلاً مازندران)";
        var p = findProvinceByName(cityEl.value) || findProvinceOfCity(cityEl.value);
        if (p && normalize(cityEl.value) !== normalize(p)) {
          var oldCity = cityEl.value;
          cityEl.value = p;
          if (areaEl && !areaEl.value) areaEl.value = oldCity;
        }
        var lbl = cityEl.closest("label");
        if (!lbl) {
          var parent = cityEl.parentElement;
          if (parent) {
            var prev = parent.previousElementSibling;
            if (prev && prev.textContent && prev.textContent.trim() === "شهر") prev.textContent = "استان";
          }
        } else if (lbl.textContent.trim() === "شهر") {
          lbl.textContent = "استان";
        }
      }
      if (areaEl) {
        areaEl.placeholder = "شهرستان / محدوده (مثلاً بهشهر)";
      }
    }, 500);
  });

  document.addEventListener("click", function (e) {
    var el = e.target;
    if (!el || el.tagName !== "INPUT") return;

    if (el.id === "city") {
      e.preventDefault();
      openPicker("province", function (val) {
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      return;
    }

    if (el.id === "area" || (el.placeholder && el.placeholder.indexOf("محدوده") >= 0)) {
      e.preventDefault();
      openPicker("county", function (val) {
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
  }, true);
})();
