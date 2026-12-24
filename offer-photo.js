(function () {
  var SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

  function sbHeaders(extra) {
    var h = {
      apikey: SB_KEY,
      Authorization: "Bearer " + SB_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  async function sbRest(path, method, body) {
    var res = await fetch(SB_URL + "/rest/v1/" + path, {
      method: method || "GET",
      headers: sbHeaders(),
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error(await res.text());
    return res.status === 204 ? null : res.json();
  }

  async function uploadPhoto(file) {
    var ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    var cleanName = Date.now() + "_" + Math.random().toString(36).slice(2, 8) + "." + ext;
    var res = await fetch(SB_URL + "/storage/v1/object/photos/" + cleanName, {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        Authorization: "Bearer " + SB_KEY,
        "Content-Type": file.type || "image/jpeg"
      },
      body: file
    });
    if (!res.ok) throw new Error(await res.text());
    return SB_URL + "/storage/v1/object/public/photos/" + cleanName;
  }

  function getPhone() {
    var el = document.getElementById("sbPhone");
    var p = el ? el.value.trim() : "";
    if (!p) p = localStorage.getItem("mk_phone") || "";
    localStorage.setItem("mk_phone", p);
    return p;
  }

  function injectRequestPhotoField() {
    if (document.getElementById("reqPhoto")) return;
    var budget = document.getElementById("budget");
    if (!budget || !budget.parentNode) return;

    var wrap = document.createElement("div");
    wrap.id = "reqPhotoWrap";
    wrap.style.cssText = "margin-top:14px";
    wrap.innerHTML = `
      <label style="display:block;font-size:14px;color:#142b45;font-weight:bold;margin-bottom:6px">عکس ملک (اختیاری)</label>
      <input id="reqPhoto" type="file" accept="image/*" style="width:100%;padding:10px;border:1px dashed #18a66a;border-radius:10px;background:#fff;font-family:inherit">
      <div id="reqPhotoPreview" style="margin-top:8px"></div>
    `;
    budget.insertAdjacentElement("afterend", wrap);

    var inp = document.getElementById("reqPhoto");
    var prev = document.getElementById("reqPhotoPreview");
    inp.addEventListener("change", function () {
      prev.innerHTML = "";
      var f = inp.files && inp.files[0];
      if (!f) return;
      var img = document.createElement("img");
      img.src = URL.createObjectURL(f);
      img.style.cssText = "max-width:100%;max-height:160px;border-radius:10px;display:block;border:1px solid #ddd";
      prev.appendChild(img);
    });
  }

  function hookSaveRequest() {
    if (window.__reqPhotoHooked) return;
    var origSave = window.saveRequest;
    if (typeof origSave !== "function") return;
    window.__reqPhotoHooked = true;

    window.saveRequest = async function () {
      var inp = document.getElementById("reqPhoto");
      var f = inp && inp.files && inp.files[0];
      var btn = document.querySelector("button[onclick*='saveRequest']");
      var url = "";

      if (f) {
        try {
          if (btn) { btn.disabled = true; btn.textContent = "در حال آپلود عکس..."; }
          url = await uploadPhoto(f);
        } catch (e) {
          alert("خطا در آپلود عکس: " + e.message);
          if (btn) { btn.disabled = false; btn.textContent = "ثبت درخواست"; }
          return;
        }
      }

      origSave();

      if (url) {
        try {
          if (typeof requests !== "undefined" && requests.length) {
            var newest = requests.reduce(function (a, b) { return a.id > b.id ? a : b; });
            newest.photo_url = url;
            if (typeof persist === "function") persist();
            if (typeof render === "function") render();
          }
        } catch (e) {}
      }

      if (inp) inp.value = "";
      var prev = document.getElementById("reqPhotoPreview");
      if (prev) prev.innerHTML = "";
      if (btn) { btn.disabled = false; btn.textContent = "ثبت درخواست"; }
    };
  }

  function hookCard() {
    if (window.__cardPhotoHooked) return;
    var origCard = window.card;
    if (typeof origCard !== "function") return;
    window.__cardPhotoHooked = true;

    window.card = function (r, seller) {
      var html = origCard(r, seller);
      if (r && r.photo_url) {
        var imgTag = '<img src="' + r.photo_url + '" style="width:100%;max-height:180px;object-fit:cover;border-radius:10px;margin-top:8px">';
        var idx = html.lastIndexOf("</div>");
        if (idx >= 0) html = html.slice(0, idx) + imgTag + html.slice(idx);
      }
      return html;
    };
  }

  function openOfferModal(requestId) {
    var req = (typeof requests !== "undefined" ? requests : []).find(function (r) {
      return String(r.id) === String(requestId) || String(r.server_id || "") === String(requestId);
    });
    if (!req || String(req.deal || "").trim() !== "خرید") {
      alert("معرفی ملک همراه با قیمت فقط در بخش خریداران فعال است.");
      return;
    }
    var old = document.getElementById("offerPhotoOverlay");
    if (old) old.remove();
    var seller = getPhone();
    var buyerPhone = String(req.user_phone || req.ownerPhone || "").replace(/[^0-9]/g, "");
    if (buyerPhone && buyerPhone === seller) { alert("نمی‌توانید برای درخواست خرید خودتان ملک معرفی کنید."); return; }
    if (!/^09[0-9]{9}$/.test(seller)) { alert("برای ارسال پیشنهاد، ابتدا با شماره موبایل معتبر وارد حساب املاکان شوید."); return; }

    var ov = document.createElement("div");
    ov.id = "offerPhotoOverlay";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99995;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;padding:18px;display:flex;align-items:flex-start;justify-content:center";

    ov.innerHTML = `
      <div style="width:100%;max-width:460px;background:#fff;border-radius:16px;padding:16px;margin-top:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h3 style="margin:0;color:#142b45">معرفی ملک به خریدار</h3>
          <button id="ofClose" style="border:0;background:#eee;padding:6px 10px;border-radius:8px;cursor:pointer">بستن ✕</button>
        </div>

        <label style="display:block;font-size:13px;color:#444;margin-bottom:4px">نام یا مشخصات ملک</label>
        <input id="ofTitle" placeholder="مثلاً آپارتمان دوخوابه ۱۲۰ متری" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-bottom:12px;font-family:inherit">
        <label style="display:block;font-size:13px;color:#444;margin-bottom:4px">شهر و محله ملک</label>
        <input id="ofCity" placeholder="مثلاً ساری، فرهنگ‌شهر" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-bottom:12px;font-family:inherit">
        <label style="display:block;font-size:13px;color:#444;margin-bottom:4px">قیمت ملک (تومان)</label>
        <input id="ofPrice" inputmode="numeric" placeholder="مثلاً 5,000,000,000" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-bottom:12px;font-family:inherit;direction:ltr;text-align:right">

        <label style="display:block;font-size:13px;color:#444;margin-bottom:4px">توضیح کوتاه (اختیاری)</label>
        <input id="ofNote" placeholder="مثلاً دو خواب، نورگیر" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-bottom:12px;font-family:inherit">

        <label style="display:block;font-size:13px;color:#444;margin-bottom:4px">عکس ملک (اختیاری)</label>
        <input id="ofPhoto" type="file" accept="image/*" style="width:100%;padding:8px;border:1px dashed #18a66a;border-radius:8px;margin-bottom:12px;font-family:inherit">
        <div id="ofPreview" style="margin-bottom:12px"></div>

        <button id="ofSubmit" style="width:100%;padding:12px;border:0;border-radius:10px;background:#18a66a;color:#fff;font-family:inherit;font-size:15px;font-weight:bold;cursor:pointer">ارسال معرفی ملک</button>

        <div style="margin-top:16px;border-top:1px solid #eee;padding-top:12px">
          <div style="font-weight:bold;color:#142b45;margin-bottom:8px">پیشنهادهای ثبت‌شده این درخواست</div>
          <div id="ofList" style="font-size:13px;color:#555">در حال دریافت...</div>
        </div>
      </div>
    `;

    document.body.appendChild(ov);

    var priceEl = document.getElementById("ofPrice");
    priceEl.addEventListener("input", function () {
      var d = priceEl.value.replace(/[^0-9]/g, "");
      priceEl.value = d ? Number(d).toLocaleString("en-US") : "";
    });

    var photoEl = document.getElementById("ofPhoto");
    var previewEl = document.getElementById("ofPreview");
    photoEl.addEventListener("change", function () {
      previewEl.innerHTML = "";
      var f = photoEl.files && photoEl.files[0];
      if (!f) return;
      var img = document.createElement("img");
      img.src = URL.createObjectURL(f);
      img.style.cssText = "max-width:100%;max-height:160px;border-radius:10px;display:block";
      previewEl.appendChild(img);
    });

    document.getElementById("ofClose").onclick = function () { ov.remove(); };

    async function loadOffers() {
      var box = document.getElementById("ofList");
      try {
        var rows = await sbRest("offers?select=*&request_id=eq." + requestId + "&order=created_at.desc", "GET");
        if (!rows || !rows.length) {
          box.innerHTML = "<span style='color:#888'>هنوز پیشنهادی ثبت نشده است.</span>";
          return;
        }
        box.innerHTML = rows.map(function (r) {
          var p = r.price ? Number(r.price).toLocaleString("en-US") + " تومان" : "";
          var imgHtml = r.photo_url ? `<img src="${r.photo_url}" style="width:100%;max-height:140px;object-fit:cover;border-radius:8px;margin-top:6px">` : "";
          return `
            <div style="border:1px solid #e5e8ec;border-radius:10px;padding:10px;margin-bottom:8px;background:#f9fbfc">
              <div style="font-weight:bold;color:#18a66a">${p}</div>
              <div>${r.note || ""}</div>
              <div style="font-size:11px;color:#777;margin-top:4px">فروشنده: ${r.seller_phone || "-"}</div>
              ${imgHtml}
            </div>
          `;
        }).join("");
      } catch (e) {
        box.innerHTML = "خطا در دریافت پیشنهادها";
      }
    }

    document.getElementById("ofSubmit").onclick = async function () {
      var btn = document.getElementById("ofSubmit");
      var priceStr = priceEl.value.replace(/[^0-9]/g, "");
      var price = parseInt(priceStr, 10) || 0;
      if (!price) { alert("لطفاً قیمت پیشنهادی را وارد کنید"); return; }
      var title = document.getElementById("ofTitle").value.trim();
      var city = document.getElementById("ofCity").value.trim();
      var detail = document.getElementById("ofNote").value.trim();
      if (!title) { alert("لطفاً مشخصات یا عنوان ملک را وارد کنید."); return; }
      var note = "ملک: " + title + (city ? "\\nشهر و محله: " + city : "") + (detail ? "\\nتوضیحات: " + detail : "");
      var f = photoEl.files && photoEl.files[0];

      btn.disabled = true;
      btn.textContent = f ? "در حال آپلود عکس..." : "در حال ثبت...";
      try {
        var photoUrl = null;
        if (f) photoUrl = await uploadPhoto(f);
        await sbRest("offers", "POST", {
          request_id: Number(requestId),
          price: price,
          note: note,
          seller_phone: seller,
          photo_url: photoUrl
        });
        btn.textContent = "ثبت شد ✅";
        await loadOffers();
        priceEl.value = "";
        document.getElementById("ofTitle").value = "";
        document.getElementById("ofCity").value = "";
        document.getElementById("ofNote").value = "";
        photoEl.value = "";
        previewEl.innerHTML = "";
        btn.disabled = false;
        btn.textContent = "ارسال معرفی ملک";
      } catch (e) {
        alert("خطا در ثبت پیشنهاد: " + e.message);
        btn.disabled = false;
        btn.textContent = "ثبت پیشنهاد";
      }
    };

    loadOffers();
  }

  function hookOfferFor() {
    if (window.__offerForHooked) return;
    window.__offerForHooked = true;
    window.offerFor = function (id) {
      openOfferModal(id);
    };
  }

  function initAll() {
    injectRequestPhotoField();
    hookSaveRequest();
    hookCard();
    hookOfferFor();
    window.__sbOffer = function (requestId) {
      openOfferModal(requestId);
    };
  }

  window.addEventListener("load", function () {
    setTimeout(initAll, 400);
    setInterval(injectRequestPhotoField, 700);
  });
})();
