(function () {
  "use strict";
  var endpoint = "https://kocglzkuqqqnypjgkbpm.supabase.co/functions/v1/super-amlakan-password-reset";
  var modalId = "amlakanPasswordResetModal";

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (text) node.textContent = text;
    return node;
  }
  function normalizePhone(value) {
    return String(value || "").replace(/[۰-۹]/g, function (d) {
      return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    }).replace(/[^0-9]/g, "");
  }
  function notify(message) {
    if (typeof window.toast === "function") window.toast(message);
    else alert(message);
  }
  function closeModal() {
    var old = document.getElementById(modalId);
    if (old) old.remove();
  }
  function showModal() {
    closeModal();
    var overlay = el("div", { id: modalId, dir: "rtl" });
    overlay.style.cssText = "position:fixed;inset:0;z-index:99999;background:#101d2dcc;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Tahoma,Arial,sans-serif";
    var panel = el("div", {});
    panel.style.cssText = "width:100%;max-width:420px;background:#fff;border-radius:18px;padding:20px;box-shadow:0 16px 50px #0004;color:#142b45";
    var heading = el("h3", {}, "بازیابی رمز عبور");
    heading.style.margin = "0 0 8px";
    var description = el("p", {}, "نام کاربری و همان شماره موبایلی را وارد کن که هنگام ساخت حساب ثبت کرده‌ای.");
    description.style.cssText = "font-size:12px;line-height:2;color:#657487;margin:0 0 14px";
    var username = el("input", { type: "text", autocomplete: "username", placeholder: "نام کاربری", value: (document.getElementById("username") || {}).value || "" });
    var phone = el("input", { type: "tel", inputmode: "numeric", maxlength: "11", autocomplete: "tel", placeholder: "شماره موبایل ثبت‌شده" });
    [username, phone].forEach(function (field) {
      field.style.cssText = "display:block;width:100%;box-sizing:border-box;padding:12px;border:1px solid #dce5ea;border-radius:10px;margin:8px 0;font:13px Tahoma";
    });
    var status = el("p", {});
    status.style.cssText = "font-size:12px;line-height:1.8;color:#8a5b17;min-height:20px";
    var send = el("button", { type: "button" }, "ارسال کد تأیید");
    send.style.cssText = "width:100%;padding:13px;border:0;border-radius:11px;background:#18a66a;color:#fff;font-weight:bold;font: bold 13px Tahoma";
    var code = el("input", { type: "text", inputmode: "numeric", maxlength: "6", autocomplete: "one-time-code", placeholder: "کد ۶ رقمی پیامک‌شده" });
    var password = el("input", { type: "password", autocomplete: "new-password", placeholder: "رمز جدید (حداقل ۸ کاراکتر)" });
    [code, password].forEach(function (field) {
      field.style.cssText = "display:none;width:100%;box-sizing:border-box;padding:12px;border:1px solid #dce5ea;border-radius:10px;margin:8px 0;font:13px Tahoma";
    });
    var finish = el("button", { type: "button" }, "تغییر رمز عبور");
    finish.style.cssText = send.style.cssText + ";display:none;margin-top:8px";
    var cancel = el("button", { type: "button" }, "انصراف");
    cancel.style.cssText = "width:100%;padding:11px;border:0;border-radius:11px;background:#edf3f6;color:#142b45;margin-top:8px;font:13px Tahoma";
    cancel.addEventListener("click", closeModal);

    send.addEventListener("click", async function () {
      var userName = String(username.value || "").trim().toLowerCase();
      var mobile = normalizePhone(phone.value);
      if (!/^[a-z0-9_]{3,40}$/.test(userName) || !/^09\d{9}$/.test(mobile)) {
        status.textContent = "نام کاربری یا شماره موبایل درست نیست.";
        return;
      }
      send.disabled = true;
      send.textContent = "در حال ارسال...";
      try {
        var response = await fetch(endpoint, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "start", username: userName, phone: mobile })
        });
        var result = await response.json().catch(function () { return {}; });
        if (!response.ok) {
          if (result.error === "sms_not_configured") throw new Error("ارسال پیامک هنوز در سرور املاکان تنظیم نشده است.");
          if (result.error === "rate_limited") throw new Error("تعداد درخواست‌ها زیاد است. یک ساعت دیگر دوباره تلاش کن.");
          if (result.error === "sms_delivery_failed") throw new Error("ارسال پیامک انجام نشد. بعداً دوباره تلاش کن.");
          throw new Error("سرویس بازیابی فعلاً در دسترس نیست.");
        }
        username.disabled = true;
        phone.disabled = true;
        code.style.display = "block";
        password.style.display = "block";
        finish.style.display = "block";
        status.textContent = "اگر اطلاعات با حساب مطابقت داشته باشد، کد ارسال می‌شود. کد ۵ دقیقه اعتبار دارد.";
      } catch (error) {
        status.textContent = error.message || "خطا در ارسال کد.";
      } finally {
        send.disabled = false;
        send.textContent = "ارسال دوباره کد";
      }
    });

    finish.addEventListener("click", async function () {
      var newPassword = password.value || "";
      if (!/^\d{6}$/.test(code.value.trim()) || newPassword.length < 8) {
        status.textContent = "کد ۶ رقمی و رمز جدید حداقل ۸ کاراکتری را وارد کن.";
        return;
      }
      finish.disabled = true;
      finish.textContent = "در حال بررسی...";
      try {
        var response = await fetch(endpoint, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete",
            username: String(username.value || "").trim().toLowerCase(),
            phone: normalizePhone(phone.value),
            otp: code.value.trim(),
            newPassword: newPassword
          })
        });
        var result = await response.json().catch(function () { return {}; });
        if (!response.ok) {
          if (result.error === "invalid_or_expired_code") throw new Error("کد نادرست است یا اعتبار آن تمام شده است.");
          throw new Error("تغییر رمز انجام نشد. دوباره تلاش کن.");
        }
        closeModal();
        notify("رمز تغییر کرد. اکنون با رمز جدید وارد شو.");
        if (document.getElementById("password")) document.getElementById("password").value = "";
      } catch (error) {
        status.textContent = error.message || "خطا در تغییر رمز.";
      } finally {
        finish.disabled = false;
        finish.textContent = "تغییر رمز عبور";
      }
    });

    panel.append(heading, description, username, phone, status, send, code, password, finish, cancel);
    overlay.appendChild(panel);
    overlay.addEventListener("click", function (event) { if (event.target === overlay) closeModal(); });
    document.body.appendChild(overlay);
  }

  function injectButton() {
    var password = document.getElementById("password");
    if (!password || document.getElementById("amlakanForgotPassword")) return;
    var button = el("button", { id: "amlakanForgotPassword", type: "button" }, "فراموشی رمز عبور؟");
    button.style.cssText = "display:block;border:0;background:transparent;color:#18a66a;padding:4px 0 12px;font:12px Tahoma;cursor:pointer";
    button.addEventListener("click", showModal);
    password.insertAdjacentElement("afterend", button);
  }

  window.addEventListener("load", function () {
    setTimeout(injectButton, 900);
    var observer = new MutationObserver(injectButton);
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();