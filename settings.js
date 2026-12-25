(function () {
  "use strict";
  var PREF = "amlakan_notifications_enabled";
  function enabled() { var saved = localStorage.getItem(PREF); return saved === "1" || (saved === null && "Notification" in window && Notification.permission === "granted"); }
  function toastMessage(message) {
    if (typeof window.toast === "function") window.toast(message);
    else alert(message);
  }
  function addPage(id, html) {
    if (document.getElementById(id)) return;
    var section = document.createElement("section");
    section.id = id;
    section.className = "hidden";
    section.innerHTML = html;
    document.querySelector("main").appendChild(section);
  }
  function buildPages() {
    var profile = document.getElementById("profile");
    if (!profile || !document.querySelector("main")) return false;
    var settingsButton = Array.prototype.find.call(profile.querySelectorAll("button"), function (b) {
      return (b.textContent || "").indexOf("تنظیمات") >= 0;
    });
    if (settingsButton) {
      settingsButton.onclick = function () { window.showPage("amlakanSettingsPage"); };
      settingsButton.id = "amlakanOpenSettings";
    }
    addPage("amlakanSettingsPage",
      '<button class="secondary mk-back" onclick="showPage(\'profile\')">→ بازگشت به حساب من</button>' +
      '<div class="section-title">تنظیمات املاکان</div>' +
      '<p class="sub">مدیریت اعلان‌ها و دسترسی‌های برنامه</p>' +
      '<div class="card settings-row"><div><b>دریافت اعلان‌ها</b><div class="meta">روشن یا خاموش کردن اعلان پیشنهادهای جدید</div></div><label class="settings-switch"><input id="amlakanNotificationToggle" type="checkbox"><span></span></label></div>' +
      '<button class="account-menu-item" onclick="showPage(\'amlakanRulesPage\')"><span>📘</span> قوانین و دستورالعمل‌ها <b>‹</b></button>' +
      '<button class="account-menu-item" onclick="showPage(\'amlakanRatingPage\')"><span>⭐</span> امتیازدهی به املاکان <b>‹</b></button>' +
      '<button class="account-menu-item" onclick="amlakanShareApp()"><span>↗</span> اشتراک‌گذاری املاکان <b>‹</b></button>');
    addPage("amlakanRulesPage",
      '<button class="secondary mk-back" onclick="showPage(\'amlakanSettingsPage\')">→ بازگشت به تنظیمات</button>' +
      '<div class="section-title">قوانین و دستورالعمل‌های املاکان</div>' +
      '<div class="card"><b>۱. اطلاعات صحیح</b><p class="meta">کاربران باید اطلاعات هویتی و مشخصات ملک را درست، دقیق و به‌روز ثبت کنند. ثبت اطلاعات ساختگی یا گمراه‌کننده مجاز نیست.</p>' +
      '<b>۲. مالکیت و اختیار قانونی</b><p class="meta">ثبت‌کننده آگهی باید مالک ملک یا دارای اجازه قانونی برای معرفی آن باشد و در صورت درخواست، مدارک معتبر ارائه کند.</p>' +
      '<b>۳. احترام و ارتباط سالم</b><p class="meta">تهدید، توهین، مزاحمت، تبعیض، ارسال پیام‌های ناخواسته و انتشار اطلاعات خصوصی دیگران ممنوع است.</p>' +
      '<b>۴. امنیت معامله</b><p class="meta">پیش از بازدید، پرداخت وجه یا امضای قرارداد، هویت طرف مقابل و مدارک ملک را مستقلاً بررسی کنید. اطلاعات بانکی، رمزها و کدهای یک‌بارمصرف را در اختیار دیگران قرار ندهید.</p>' +
      '<b>۵. محتوای ممنوع</b><p class="meta">انتشار آگهی تکراری، جعلی، غیرقانونی یا محتوای مغایر قوانین کشور و حقوق دیگران ممنوع است.</p>' +
      '<b>۶. مسئولیت کاربران</b><p class="meta">املاکان بستر معرفی و ارتباط کاربران است؛ کاربران باید پیش از هر توافق، جزئیات و صحت معامله را بررسی کنند. این متن راهنمای اولیه است و جایگزین قرارداد یا مشاوره حقوقی نیست.</p></div>');
    addPage("amlakanRatingPage",
      '<button class="secondary mk-back" onclick="showPage(\'amlakanSettingsPage\')">→ بازگشت به تنظیمات</button>' +
      '<div class="section-title">امتیازدهی به املاکان</div><div class="card"><p class="meta">تجربه‌ات از کار با املاکان را با انتخاب ستاره و نوشتن نظر ثبت کن.</p>' +
      '<div id="amlakanStars" class="amlakan-stars" role="group" aria-label="انتخاب امتیاز">' +
      '<button type="button" data-star="1" aria-label="۱ ستاره">★</button><button type="button" data-star="2" aria-label="۲ ستاره">★</button><button type="button" data-star="3" aria-label="۳ ستاره">★</button><button type="button" data-star="4" aria-label="۴ ستاره">★</button><button type="button" data-star="5" aria-label="۵ ستاره">★</button></div>' +
      '<div id="amlakanRatingLabel" class="small">هنوز امتیازی انتخاب نشده است.</div><label for="amlakanRatingComment">نظر شما (اختیاری)</label><textarea id="amlakanRatingComment" placeholder="پیشنهاد یا تجربه‌ات را بنویس..."></textarea>' +
      '<button class="primary" id="amlakanSubmitRating">ثبت امتیاز</button><p class="small">در حال حاضر امتیاز روی همین دستگاه ذخیره می‌شود و هنوز به سامانه مرکزی ارسال نمی‌شود.</p></div>');
    var style = document.getElementById("amlakanSettingsStyle");
    if (!style) {
      style = document.createElement("style");
      style.id = "amlakanSettingsStyle";
      style.textContent = ".settings-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.settings-switch{position:relative;display:inline-block;width:50px;height:29px;flex:0 0 50px}.settings-switch input{opacity:0;width:0;height:0;margin:0}.settings-switch span{position:absolute;inset:0;border-radius:30px;background:#c9c2cf;cursor:pointer;transition:.2s}.settings-switch span:before{content:'';position:absolute;width:21px;height:21px;right:4px;top:4px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 4px #0002}.settings-switch input:checked+span{background:#b89450}.settings-switch input:checked+span:before{transform:translateX(-21px)}.amlakan-stars{display:flex;gap:8px;direction:rtl;margin:15px 0 5px}.amlakan-stars button{border:0;background:#f4eff7;color:#c9c2cf;border-radius:10px;width:43px;height:43px;font-size:27px;cursor:pointer}.amlakan-stars button.selected{color:#d4a93f;background:#fbf5e8}";
      document.head.appendChild(style);
    }
    bindControls();
    return true;
  }
  var chosen = 0;
  function bindControls() {
    var toggle = document.getElementById("amlakanNotificationToggle");
    if (toggle && !toggle.dataset.bound) {
      toggle.dataset.bound = "1";
      toggle.checked = enabled();
      toggle.addEventListener("change", async function () {
        if (!toggle.checked) {
          localStorage.setItem(PREF, "0");
          if (window.__amlakanNotificationPreferenceChanged) window.__amlakanNotificationPreferenceChanged();
          toastMessage("دریافت اعلان‌ها خاموش شد.");
          return;
        }
        if (!("Notification" in window)) {
          toggle.checked = false; localStorage.setItem(PREF, "0");
          toastMessage("این مرورگر از اعلان‌ها پشتیبانی نمی‌کند."); return;
        }
        var permission = Notification.permission;
        if (permission !== "granted") permission = await Notification.requestPermission();
        if (permission === "granted") {
          localStorage.setItem(PREF, "1");
          if (window.__amlakanNotificationPreferenceChanged) window.__amlakanNotificationPreferenceChanged();
          toastMessage("دریافت اعلان‌ها روشن شد.");
        } else {
          toggle.checked = false; localStorage.setItem(PREF, "0");
          toastMessage("اجازه اعلان داده نشد؛ تنظیمات اعلان مرورگر را بررسی کن.");
        }
      });
    }
    var stars = document.getElementById("amlakanStars");
    if (stars && !stars.dataset.bound) {
      stars.dataset.bound = "1";
      stars.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-star]");
        if (!button) return;
        chosen = Number(button.dataset.star);
        Array.prototype.forEach.call(stars.querySelectorAll("button"), function (b) {
          b.classList.toggle("selected", Number(b.dataset.star) <= chosen);
        });
        document.getElementById("amlakanRatingLabel").textContent = chosen + " از ۵ ستاره";
      });
    }
    var submit = document.getElementById("amlakanSubmitRating");
    if (submit && !submit.dataset.bound) {
      submit.dataset.bound = "1";
      submit.addEventListener("click", function () {
        if (!chosen) { toastMessage("لطفاً ابتدا تعداد ستاره‌ها را انتخاب کن."); return; }
        var rating = {stars:chosen, comment:document.getElementById("amlakanRatingComment").value.trim(), date:new Date().toISOString()};
        localStorage.setItem("amlakan_local_rating", JSON.stringify(rating));
        toastMessage("امتیاز روی این دستگاه ذخیره شد. ارسال مرکزی در نسخه بعد اضافه می‌شود.");
      });
    }
  }
  window.amlakanShareApp = async function () {
    var link = location.origin + location.pathname;
    var data = {title:"املاکان", text:"برای جستجو و معرفی ملک، املاکان را ببین:", url:link};
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(link);
        toastMessage("لینک املاکان کپی شد؛ می‌توانی آن را برای دیگران بفرستی.");
      } else {
        window.prompt("لینک املاکان را کپی کن:", link);
      }
    } catch (e) {
      if (e && e.name !== "AbortError") toastMessage("اشتراک‌گذاری انجام نشد. دوباره تلاش کن.");
    }
  };
  function hook() {
    if (!buildPages()) return;
    var original = window.showPage;
    if (original && !original.__amlakanSettingsWrapped) {
      var wrapped = function (page) {
        var result = original.apply(this, arguments);
        if (page === "amlakanSettingsPage") {
          var t = document.getElementById("amlakanNotificationToggle");
          if (t) t.checked = enabled();
          bindControls();
        }
        return result;
      };
      wrapped.__amlakanSettingsWrapped = true;
      window.showPage = wrapped;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook);
  else hook();
  window.addEventListener("load", hook);
})();