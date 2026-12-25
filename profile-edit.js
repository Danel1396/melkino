(function () {
  "use strict";
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  function headers(extra) {
    var h = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }
  function toast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.style.display = "block";
    setTimeout(function () { el.style.display = "none"; }, 2800);
  }
  function currentUser() {
    try { return JSON.parse(localStorage.getItem("mk_user") || "null"); }
    catch (e) { return null; }
  }
  function normalizeUsername(value) {
    return String(value || "").trim().toLowerCase().replace(/\s+/g, "_");
  }
  function ensurePage() {
    if (document.getElementById("editProfile")) return;
    var main = document.querySelector("main");
    if (!main) return;
    var section = document.createElement("section");
    section.id = "editProfile";
    section.className = "hidden";
    section.innerHTML =
      '<button class="secondary mk-back" type="button" onclick="showPage(\'profile\')">→ بازگشت به حساب من</button>' +
      '<div class="section-title">ویرایش اطلاعات حساب</div>' +
      '<div class="form-card">' +
        '<div class="notice">اطلاعات حساب فعلی شما از سرور دریافت می‌شود. شماره موبایل شناسه ورود شماست و در این صفحه قابل تغییر نیست.</div>' +
        '<label for="editPhone">شماره موبایل</label><input id="editPhone" type="tel" readonly>' +
        '<label for="editUsername">نام کاربری</label><input id="editUsername" type="text" autocomplete="username" placeholder="نام کاربری">' +
        '<label for="editEmail">ایمیل</label><input id="editEmail" type="email" autocomplete="email" placeholder="example@email.com">' +
        '<button class="primary" id="saveProfileButton" type="button" onclick="saveProfileEdits()">ذخیره تغییرات</button>' +
      '</div>';
    main.insertBefore(section, main.querySelector("nav"));
  }
  window.openProfileEditor = async function () {
    ensurePage();
    var u = currentUser();
    if (!u || !u.phone) {
      toast("ابتدا وارد حساب کاربری خود شوید.");
      if (typeof showPage === "function") showPage("account");
      return;
    }
    if (typeof showPage === "function") showPage("editProfile");
    var phoneEl = document.getElementById("editPhone");
    var usernameEl = document.getElementById("editUsername");
    var emailEl = document.getElementById("editEmail");
    var saveBtn = document.getElementById("saveProfileButton");
    phoneEl.value = u.phone || "";
    usernameEl.value = u.username || "";
    emailEl.value = u.email || "";
    saveBtn.disabled = true;
    saveBtn.textContent = "در حال دریافت اطلاعات...";
    try {
      var url = SB_URL + "/rest/v1/profiles?phone=eq." + encodeURIComponent(u.phone) + "&select=phone,username,email,role";
      var response = await fetch(url, { headers: headers() });
      if (!response.ok) throw new Error(await response.text());
      var rows = await response.json();
      if (!rows || !rows.length) throw new Error("حساب کاربری در سرور پیدا نشد.");
      var profile = rows[0];
      phoneEl.value = profile.phone || u.phone || "";
      usernameEl.value = profile.username || "";
      emailEl.value = profile.email || "";
      localStorage.setItem("mk_user", JSON.stringify({
        phone: profile.phone || u.phone,
        username: profile.username || u.username,
        role: profile.role || u.role || "",
        email: profile.email || ""
      }));
      saveBtn.disabled = false;
      saveBtn.textContent = "ذخیره تغییرات";
    } catch (error) {
      saveBtn.disabled = true;
      saveBtn.textContent = "ذخیره تغییرات";
      toast("دریافت اطلاعات حساب ناموفق بود: " + (error.message || "خطای نامشخص"));
    }
  };
  window.saveProfileEdits = async function () {
    var u = currentUser();
    if (!u || !u.phone) { toast("ابتدا وارد حساب کاربری شوید."); return; }
    var username = normalizeUsername(document.getElementById("editUsername").value);
    var email = String(document.getElementById("editEmail").value || "").trim().toLowerCase();
    var button = document.getElementById("saveProfileButton");
    if (username.length < 3 || !/^[a-z0-9_]+$/.test(username)) {
      toast("نام کاربری باید حداقل ۳ کاراکتر و شامل حروف انگلیسی، عدد یا _ باشد.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("لطفاً یک نشانی ایمیل معتبر وارد کنید.");
      return;
    }
    button.disabled = true;
    button.textContent = "در حال ذخیره...";
    try {
      var checkUrl = SB_URL + "/rest/v1/profiles?username=eq." + encodeURIComponent(username) + "&select=phone,username";
      var checkResponse = await fetch(checkUrl, { headers: headers() });
      if (!checkResponse.ok) throw new Error(await checkResponse.text());
      var matches = await checkResponse.json();
      if (matches.some(function (row) { return String(row.phone) !== String(u.phone); })) {
        throw new Error("این نام کاربری قبلاً توسط فرد دیگری انتخاب شده است.");
      }
      var updateUrl = SB_URL + "/rest/v1/profiles?phone=eq." + encodeURIComponent(u.phone);
      var response = await fetch(updateUrl, {
        method: "PATCH",
        headers: headers({ "Content-Type": "application/json", Prefer: "return=representation" }),
        body: JSON.stringify({ username: username, email: email || null })
      });
      if (!response.ok) throw new Error(await response.text());
      var updated = await response.json();
      if (!updated || !updated.length) throw new Error("تغییری در حساب ذخیره نشد؛ دسترسی سرور را بررسی کنید.");
      var nextUser = Object.assign({}, u, { username: username, email: email });
      localStorage.setItem("mk_user", JSON.stringify(nextUser));
      toast("اطلاعات حساب با موفقیت ذخیره شد.");
      if (typeof render === "function") render();
      if (typeof showPage === "function") showPage("profile");
    } catch (error) {
      toast("ذخیره اطلاعات ناموفق بود: " + (error.message || "خطای نامشخص"));
    } finally {
      button.disabled = false;
      button.textContent = "ذخیره تغییرات";
    }
  };
  window.addEventListener("load", function () {
    ensurePage();
    var editButton = document.querySelector('#profile button[onclick*="showPage(\'account\')"]');
    if (editButton) editButton.onclick = window.openProfileEditor;
  });
})();