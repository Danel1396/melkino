(function () {
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

  var authMode = "signup";

  function headers(extra) {
    var h = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function cleanPhone(p) {
    return String(p || "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[^0-9]/g, "");
  }

  function normalizeUsername(u) {
    return String(u || "").trim().toLowerCase().replace(/\s+/g, "_");
  }

  async function sha256(text) {
    try {
      var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    } catch (e) {
      return "plain:" + text;
    }
  }

  function toast(msg) {
    var el = document.getElementById("toast");
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
      setTimeout(function () { el.style.display = "none"; }, 2800);
    }
  }

  function injectUI() {
    var phone = document.getElementById("phone");
    if (!phone) return;
    var form = phone.closest(".form-card");
    if (!form) return;

    if (!document.getElementById("authModeToggle")) {
      var toggle = document.createElement("div");
      toggle.id = "authModeToggle";
      toggle.style.cssText = "display:flex;gap:8px;margin-bottom:12px";
      toggle.innerHTML =
        '<button type="button" id="authSignupTab" style="flex:1;padding:10px;border:0;border-radius:10px;background:#18a66a;color:#fff;font:inherit;font-size:12px;font-weight:bold;cursor:pointer">حساب جدید</button>' +
        '<button type="button" id="authLoginTab" style="flex:1;padding:10px;border:0;border-radius:10px;background:#edf3f6;color:#142b45;font:inherit;font-size:12px;font-weight:bold;cursor:pointer">ورود با نام کاربری</button>';
      form.insertBefore(toggle, form.firstChild);
      document.getElementById("authSignupTab").onclick = function () { setAuthMode("signup"); };
      document.getElementById("authLoginTab").onclick = function () { setAuthMode("login"); };
    }

    if (!document.getElementById("username")) {
      var fields = document.createElement("div");
      fields.id = "authFieldsWrap";
      fields.innerHTML =
        '<label for="username">نام کاربری</label>' +
        '<input id="username" type="text" placeholder="مثلاً ali_amlak (حروف انگلیسی، عدد، _)" autocomplete="username" style="width:100%;border:1px solid #dce5ea;border-radius:11px;padding:12px;background:#fff;font:inherit;font-size:13px;margin:6px 0 12px;outline-color:var(--green);direction:ltr;text-align:left">' +
        '<label for="password">رمز عبور</label>' +
        '<input id="password" type="password" placeholder="حداقل ۶ کاراکتر" autocomplete="new-password" style="width:100%;border:1px solid #dce5ea;border-radius:11px;padding:12px;background:#fff;font:inherit;font-size:13px;margin:6px 0 12px;outline-color:var(--green);direction:ltr;text-align:left">';
      phone.parentNode.insertBefore(fields, phone.nextSibling);
    }
  }

  function setAuthMode(mode) {
    authMode = mode;
    var form = document.querySelector("#account .form-card");
    if (!form) return;

    var labels = form.querySelectorAll("label");
    labels.forEach(function (lbl) {
      var txt = (lbl.textContent || "").trim();
      if (txt.indexOf("موبایل") >= 0) lbl.style.display = (mode === "login") ? "none" : "";
      if (txt.indexOf("نوع حساب") >= 0) lbl.style.display = (mode === "login") ? "none" : "";
    });

    var phone = document.getElementById("phone");
    if (phone) phone.style.display = (mode === "login") ? "none" : "";

    var notice = phone ? phone.nextElementSibling : null;
    if (notice && (notice.className || "").indexOf("notice") >= 0) {
      notice.style.display = (mode === "login") ? "none" : "";
    }

    var roleGrid = form.querySelector(".role-grid");
    if (roleGrid) roleGrid.style.display = (mode === "login") ? "none" : "";

    var submitBtn = form.querySelector("button.primary");
    if (submitBtn) submitBtn.textContent = (mode === "login") ? "ورود به حساب" : "ایجاد حساب";

    var signupTab = document.getElementById("authSignupTab");
    var loginTab = document.getElementById("authLoginTab");
    if (signupTab) { signupTab.style.background = (mode === "signup") ? "#18a66a" : "#edf3f6"; signupTab.style.color = (mode === "signup") ? "#fff" : "#142b45"; }
    if (loginTab) { loginTab.style.background = (mode === "login") ? "#18a66a" : "#edf3f6"; loginTab.style.color = (mode === "login") ? "#fff" : "#142b45"; }
  }

  async function doSignup() {
    var phoneEl = document.getElementById("phone");
    var unEl = document.getElementById("username");
    var pwEl = document.getElementById("password");
    var phone = cleanPhone(phoneEl ? phoneEl.value : "");
    var username = normalizeUsername(unEl ? unEl.value : "");
    var password = pwEl ? pwEl.value : "";
    var roleBtn = document.querySelector(".role-choice.selected");
    var role = roleBtn ? (roleBtn.dataset.role || "خریدار و مستأجر") : "خریدار و مستأجر";

    if (!/^09\d{9}$/.test(phone)) { toast("شماره موبایل باید با ۰۹ و ۱۱ رقم باشد."); return; }
    if (username.length < 3) { toast("نام کاربری حداقل ۳ کاراکتر باشد."); return; }
    if (!/^[a-z0-9_]+$/.test(username)) { toast("نام کاربری فقط حروف انگلیسی، عدد و _ مجاز است."); return; }
    if (password.length < 6) { toast("رمز عبور حداقل ۶ کاراکتر باشد."); return; }

    try {
      var check = await fetch(SB_URL + "/rest/v1/profiles?or=(phone.eq." + encodeURIComponent(phone) + ",username.eq." + encodeURIComponent(username) + ")&select=phone,username", { headers: headers() });
      var rows = await check.json();
      if (rows && rows.length) {
        var r = rows[0];
        if (r.phone === phone) { toast("این شماره قبلاً ثبت شده. وارد شوید."); return; }
        if (r.username === username) { toast("این نام کاربری گرفته شده. اسم دیگری انتخاب کنید."); return; }
      }

      var hash = await sha256(password);
      var res = await fetch(SB_URL + "/rest/v1/profiles", {
        method: "POST",
        headers: headers({ "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify({ phone: phone, username: username, password: hash, role: role })
      });
      if (!res.ok) throw new Error(await res.text());

      var user = { phone: phone, username: username, role: role };
      localStorage.setItem("mk_user", JSON.stringify(user));
      localStorage.setItem("mk_phone", phone);
      localStorage.setItem("__after_login", "1");
      toast("حساب ساخته شد، خوش آمدی " + username + "!");
      setTimeout(function () { location.reload(); }, 800);
    } catch (e) {
      toast("خطا: " + e.message);
    }
  }

  async function doLogin() {
    var unEl = document.getElementById("username");
    var pwEl = document.getElementById("password");
    var username = normalizeUsername(unEl ? unEl.value : "");
    var password = pwEl ? pwEl.value : "";
    if (username.length < 3) { toast("نام کاربری را وارد کنید."); return; }
    if (!password) { toast("رمز عبور را وارد کنید."); return; }

    try {
      var res = await fetch(SB_URL + "/rest/v1/profiles?username=eq." + encodeURIComponent(username) + "&select=*", { headers: headers() });
      var rows = await res.json();
      if (!rows || !rows.length) { toast("این نام کاربری ثبت نشده. ابتدا ثبت‌نام کنید."); return; }

      var profile = rows[0];
      var hash = await sha256(password);
      if (profile.password !== hash) { toast("رمز عبور اشتباه است."); return; }

      var user = { phone: profile.phone, username: profile.username, role: profile.role };
      localStorage.setItem("mk_user", JSON.stringify(user));
      localStorage.setItem("mk_phone", profile.phone);
      localStorage.setItem("__after_login", "1");
      toast("خوش آمدی " + profile.username + "!");
      setTimeout(function () { location.reload(); }, 800);
    } catch (e) {
      toast("خطا: " + e.message);
    }
  }

  function hookLogin() {
    if (window.__authLoginHooked) return;
    window.__authLoginHooked = true;
    window.demoLogin = async function () {
      if (authMode === "login") return await doLogin();
      return await doSignup();
    };
  }

  function patchRenderForUsername() {
    if (window.__authRenderHooked) return;
    if (typeof window.render !== "function") return;
    window.__authRenderHooked = true;
    var orig = window.render;
    window.render = function () {
      orig();
      try {
        var u = JSON.parse(localStorage.getItem("mk_user") || "null");
        if (u && u.username) {
          var wt = document.getElementById("welcomeTitle");
          if (wt) wt.textContent = "سلام، " + u.username;
          var pn = document.getElementById("profileName");
          if (pn) pn.textContent = u.username;
          var pm = document.getElementById("profileMeta");
          if (pm) pm.textContent = u.role + " · " + u.phone;
        }
      } catch (e) {}
    };
  }

  function afterReload() {
    if (localStorage.getItem("__after_login") !== "1") return;
    localStorage.removeItem("__after_login");
    setTimeout(function () {
      if (typeof showPage === "function") showPage("profile");
    }, 500);
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      injectUI();
      hookLogin();
      patchRenderForUsername();
      afterReload();
      setAuthMode("signup");
      if (typeof window.render === "function") window.render();
    }, 700);
  });
})();
