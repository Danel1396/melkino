const SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

async function sb(path, method = "GET", body = null) {
  const opt = {
    method,
    headers: {
      apikey: SB_KEY,
      Authorization: "Bearer " + SB_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    }
  };
  if (body) opt.body = JSON.stringify(body);
  const res = await fetch(SB_URL + "/rest/v1/" + path, opt);
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}

function myPhone() {
  try {
    const account = JSON.parse(localStorage.getItem("mk_user") || "null");
    if (account && account.phone) return String(account.phone);
  } catch (e) {}
  return localStorage.getItem("mk_phone") || "";
}

function toEnDigits(str) {
  return String(str || "")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function formatPrice(n) {
  const digits = toEnDigits(n).replace(/[^0-9]/g, "");
  return digits ? Number(digits).toLocaleString("en-US") : "";
}

function initPriceFormatting() {
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el || !el.id) return;
    if (el.id === "budget" || el.id.toLowerCase().includes("budget")) {
      if (el.type === "number") {
        el.type = "text";
        el.setAttribute("inputmode", "numeric");
      }
      const digits = toEnDigits(el.value).replace(/[^0-9]/g, "");
      el.value = digits ? Number(digits).toLocaleString("en-US") : "";
    }
  }, true);

  const formatLongNumbers = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || /^\s*$/.test(node.nodeValue)) continue;
      if (node.parentElement && node.parentElement.tagName === "INPUT") continue;
      const en = toEnDigits(node.nodeValue);
      const formatted = en.replace(/\b(?!09)\d{7,}\b/g, (m) =>
        Number(m).toLocaleString("en-US")
      );
      if (formatted !== node.nodeValue) node.nodeValue = formatted;
    }
  };

  formatLongNumbers(document.body);

  let timer = null;
  const obs = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => formatLongNumbers(document.body), 100);
  });
  obs.observe(document.body, { childList: true, subtree: true });
}

function initOnline() {
  const btn = document.createElement("button");
  btn.textContent = "🌐 چت آنلاین و پیام‌ها";
  btn.style.cssText = "display:block;width:100%;margin:10px 0 14px;padding:13px 16px;background:#f07822;color:#fff;border:0;border-radius:14px;font-family:inherit;font-weight:bold;box-shadow:0 4px 12px rgba(0,0,0,.10);cursor:pointer";
  btn.type = "button";
  var messagesSection = document.getElementById("seller");
  if (messagesSection) messagesSection.insertBefore(btn, messagesSection.firstChild);

  const modal = document.createElement("div");
  modal.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:9998;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;padding:16px";
  modal.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <h2 style="margin:0;color:#142b45">املاکان؛ پیام‌ها و گفت‌وگوی آنلاین</h2>
      <button id="sbClose" style="border:0;background:#eee;padding:8px 12px;border-radius:8px;font-size:16px">بستن ✕</button>
    </div>
    <div style="background:#f3f6f8;padding:10px;border-radius:10px;margin-bottom:12px">
      <div style="font-size:13px;color:#555;margin-bottom:6px">شماره شما در نسخه آنلاین:</div>
      <input id="sbPhone" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px" placeholder="09xxxxxxxxx">
      <button id="sbNewReq" style="margin-top:8px;width:100%;padding:10px;background:#18a66a;color:#fff;border:0;border-radius:8px">➕ ثبت درخواست آنلاین</button>
      <button id="sbRefresh" style="margin-top:8px;width:100%;padding:10px;background:#142b45;color:#fff;border:0;border-radius:8px">به‌روزرسانی درخواست‌های آنلاین</button>
    </div>
    <div id="sbThreads" style="margin:12px 0"></div>
    <div id="sbList"></div>
    <div id="sbChat" style="display:none;margin-top:12px;border-top:2px solid #18a66a;padding-top:12px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3 id="sbChatTitle" style="margin:0;color:#142b45">چت</h3>
        <button id="sbChatBack" style="border:0;background:#eee;padding:6px 10px;border-radius:8px">بازگشت</button>
      </div>
      <div id="sbMsgs" style="height:260px;overflow:auto;background:#f3f6f8;border-radius:10px;padding:10px;margin:10px 0"></div>
      <div style="display:flex;gap:6px">
        <input id="sbMsgInput" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:8px" placeholder="پیام خود را بنویسید...">
        <button id="sbSend" style="padding:10px 14px;background:#18a66a;color:#fff;border:0;border-radius:8px">ارسال</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let currentChat = null;
  let pollTimer = null;

  btn.onclick = () => {
    modal.style.display = "block";
    document.getElementById("sbPhone").value = myPhone();
    loadOnline();
  };
  document.getElementById("sbClose").onclick = () => {
    modal.style.display = "none";
    if (pollTimer) clearInterval(pollTimer);
  };
  document.getElementById("sbRefresh").onclick = () => {
    const p = document.getElementById("sbPhone").value.trim();
    if (p) localStorage.setItem("mk_phone", p);
    loadOnline();
  };
  document.getElementById("sbNewReq").onclick = async () => {
    const p = document.getElementById("sbPhone").value.trim() || myPhone();
    localStorage.setItem("mk_phone", p);
    const deal = prompt("نوع معامله (خرید / اجاره / فروش):", "خرید");
    if (!deal) return;
    const kind = prompt("نوع ملک:", "آپارتمان") || "";
    const city = prompt("شهر:", "ساری") || "";
    const b = prompt("بودجه (تومان):", "5,000,000,000") || "0";
    const budget = parseInt(toEnDigits(b).replace(/[^0-9]/g, ""), 10) || 0;
    const notes = prompt("توضیحات:", "") || "";
    try {
      await sb("requests", "POST", { deal, kind, city, budget, notes, user_phone: p });
      alert("درخواست آنلاین ثبت شد ✅");
      loadOnline();
    } catch (e) {
      alert("خطا: " + e.message);
    }
  };

  async function loadOnline() {
    const list = document.getElementById("sbList");
    const threads = document.getElementById("sbThreads");
    list.innerHTML = "در حال دریافت از سرور...";
    if (threads) threads.innerHTML = "";
    try {
      const reqs = await sb("requests?select=*&order=created_at.desc");
      if (!reqs.length) {
        list.innerHTML = "<p>هنوز درخواستی در سرور ثبت نشده است.</p>";
      } else {
        list.innerHTML = reqs.map(r => {
          const rental = String(r.deal || "").includes("رهن");
          return `
          <div style="border:1px solid #ddd;border-radius:12px;padding:12px;margin-bottom:10px">
            <b>${r.kind || ""} • ${r.deal || ""}</b>
            <div style="font-size:13px;color:#555;margin:4px 0">شهر: ${r.city || "-"} | بودجه: ${r.budget ? Number(r.budget).toLocaleString("en-US") : "-"} تومان</div>
            <div style="font-size:13px;color:#555">کاربر: ${r.user_phone || "-"}</div>
            <div style="display:flex;gap:6px;margin-top:8px">
              ${rental ? "" : `<button onclick="window.__sbOffer(${r.id})" style="flex:1;padding:8px;background:#18a66a;color:#fff;border:0;border-radius:8px">ارسال پیشنهاد</button>`}
              <button onclick="window.__sbOpenChat(${r.id},'${r.user_phone || ""}')" style="flex:1;padding:8px;background:#142b45;color:#fff;border:0;border-radius:8px">چت مستقیم</button>
            </div>
          </div>`;
        }).join("");
      }
      const p = document.getElementById("sbPhone").value.trim() || myPhone();
      if (p && threads) {
        const encoded = encodeURIComponent(p);
        const msgs = await sb(`messages?select=*&or=(buyer_phone.eq.${encoded},seller_phone.eq.${encoded})&order=created_at.desc`);
        const seen = {};
        msgs.forEach(m => {
          const other = String(m.seller_phone) === String(p) ? m.buyer_phone : m.seller_phone;
          const key = String(m.request_id) + "|" + String(other || "");
          if (other && !seen[key]) seen[key] = { requestId: m.request_id, other: other };
        });
        const rows = Object.keys(seen).map(k => seen[k]);
        threads.innerHTML = rows.length
          ? '<div style="font-weight:bold;color:#142b45;margin-bottom:8px">گفت‌وگوهای شما</div>' + rows.map(x => `<button onclick="window.__sbOpenChat(${Number(x.requestId)},'${String(x.other).replace(/'/g,"")}')" style="display:block;width:100%;text-align:right;padding:10px;margin-bottom:6px;border:1px solid #dce5ea;border-radius:9px;background:#f8fafb;font-family:inherit">آگهی #${x.requestId} · ${x.other}</button>`).join("")
          : '<div style="font-size:12px;color:#777">هنوز گفت‌وگوی مستقیمی ندارید.</div>';
      }
    } catch (e) {
      list.innerHTML = "خطا در اتصال به سرور: " + e.message;
    }
  }

  window.__sbOffer = async (requestId) => {
    const priceStr = prompt("قیمت پیشنهادی (تومان):", "500,000,000");
    if (!priceStr) return;
    const price = parseInt(toEnDigits(priceStr).replace(/[^0-9]/g, ""), 10) || 0;
    const note = prompt("توضیح کوتاه (اختیاری):", "") || "";
    const seller = document.getElementById("sbPhone").value.trim() || myPhone();
    localStorage.setItem("mk_phone", seller);
    try {
      await sb("offers", "POST", { request_id: requestId, price, note, seller_phone: seller });
      alert("پیشنهاد شما ثبت شد ✅");
    } catch (e) {
      alert("خطا: " + e.message);
    }
  };

  window.__sbOpenChat = async (requestId, otherPhone) => {
    const me = document.getElementById("sbPhone").value.trim() || myPhone();
    if (!me) {
      alert("ابتدا شماره موبایل خود را در بخش پیام‌ها وارد کنید.");
      return;
    }
    localStorage.setItem("mk_phone", me);
    currentChat = { requestId, otherPhone, myPhone: me };
    document.getElementById("sbChat").style.display = "block";
    document.getElementById("sbChatTitle").textContent = "گفت‌وگوی مستقیم با " + otherPhone;
    await loadMessages();
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(loadMessages, 3000);
  };

  window.__amlakanOpenDirectChat = async (requestId, ownerPhone) => {
    modal.style.display = "block";
    let me = myPhone();
    if (!me) {
      me = prompt("شماره موبایل خود را برای شروع گفت‌وگو وارد کنید:") || "";
      me = me.replace(/[^0-9]/g, "");
      if (me) localStorage.setItem("mk_phone", me);
    }
    document.getElementById("sbPhone").value = me;
    if (!me) return;
    if (String(me) === String(ownerPhone)) {
      alert("این آگهی متعلق به شماست. پیام‌های دریافتی را در بخش گفت‌وگوهای شما ببینید.");
      await loadOnline();
      return;
    }
    await loadOnline();
    await window.__sbOpenChat(Number(requestId), String(ownerPhone));
  };

  document.getElementById("sbChatBack").onclick = () => {
    document.getElementById("sbChat").style.display = "none";
    if (pollTimer) clearInterval(pollTimer);
  };

  async function loadMessages() {
    if (!currentChat) return;
    const box = document.getElementById("sbMsgs");
    try {
      const me = encodeURIComponent(currentChat.myPhone);
      const msgs = await sb(`messages?select=*&request_id=eq.${currentChat.requestId}&or=(buyer_phone.eq.${me},seller_phone.eq.${me})&order=created_at.asc`);
      box.innerHTML = msgs.map(m => {
        const mine = String(m.seller_phone) === String(currentChat.myPhone);
        return `
        <div style="margin-bottom:8px;padding:8px;border-radius:8px;background:${mine ? '#dff5e8' : '#fff'};border:1px solid #ddd">
          <div style="font-size:11px;color:#666">${mine ? "شما" : m.seller_phone} ←</div>
          <div>${m.body || ""}</div>
        </div>`;
      }).join("");
      box.scrollTop = box.scrollHeight;
    } catch (e) {
      box.innerHTML = "خطا در دریافت پیام‌ها";
    }
  }

  document.getElementById("sbSend").onclick = async () => {
    if (!currentChat) return;
    const inp = document.getElementById("sbMsgInput");
    const body = inp.value.trim();
    if (!body) return;
    inp.value = "";
    try {
      await sb("messages", "POST", {
        request_id: currentChat.requestId,
        buyer_phone: currentChat.otherPhone,
        seller_phone: currentChat.myPhone,
        body
      });
      await loadMessages();
      await loadOnline();
    } catch (e) {
      alert("خطا در ارسال پیام: " + e.message);
    }
  };
}

window.addEventListener("load", () => {
  initPriceFormatting();
  initOnline();
});
