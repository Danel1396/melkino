const SB_URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";

async function sb(path, method = "GET", body = null) {
  const opt = { method, headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Prefer: "return=representation" } };
  if (body) opt.body = JSON.stringify(body);
  const res = await fetch(SB_URL + "/rest/v1/" + path, opt);
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}
function myPhone() {
  try { const a = JSON.parse(localStorage.getItem("mk_user") || "null"); if (a && a.phone) return normalizePhone(a.phone); } catch (e) {}
  return normalizePhone(localStorage.getItem("mk_phone") || "");
}
function normalizePhone(v) {
  return String(v || "").replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^0-9]/g, "");
}
function toEnDigits(str) {
  return String(str || "").replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}
function formatPrice(n) {
  const d = toEnDigits(n).replace(/[^0-9]/g, "");
  return d ? Number(d).toLocaleString("en-US") : "";
}
function initPriceFormatting() {
  document.addEventListener("input", e => {
    const el = e.target;
    if (!el || !el.id) return;
    if (el.id === "budget" || el.id.toLowerCase().includes("budget")) {
      if (el.type === "number") { el.type = "text"; el.setAttribute("inputmode", "numeric"); }
      const d = toEnDigits(el.value).replace(/[^0-9]/g, "");
      el.value = d ? Number(d).toLocaleString("en-US") : "";
    }
  }, true);
  const formatLongNumbers = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || /^\s*$/.test(node.nodeValue)) continue;
      if (node.parentElement && node.parentElement.tagName === "INPUT") continue;
      const en = toEnDigits(node.nodeValue);
      const formatted = en.replace(/\b(?!09)\d{7,}\b/g, m => Number(m).toLocaleString("en-US"));
      if (formatted !== node.nodeValue) node.nodeValue = formatted;
    }
  };
  formatLongNumbers(document.body);
  let timer = null;
  const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(() => formatLongNumbers(document.body), 100); });
  obs.observe(document.body, { childList: true, subtree: true });
}
function hiddenChatKey(phone) { return "amlakan_hidden_chats_" + normalizePhone(phone); }
function getHiddenChats(phone) {
  try { const v = JSON.parse(localStorage.getItem(hiddenChatKey(phone)) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function escapeHtml(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
let currentChat = null;
let pollTimer = null;
let inboxLoading = false;
let inboxLoadSeq = 0;

function initOnline() {
  const seller = document.getElementById("seller");
  if (!seller) return;
  const modal = document.createElement("div");
  modal.id = "amlakanChatModal";
  modal.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:2147483000;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;padding:16px";
  modal.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <h2 id="sbChatTitle" style="margin:0;color:#142b45;font-size:18px">گفت‌وگوی املاکان</h2>
      <button id="sbClose" type="button" style="border:0;background:#eee;padding:8px 12px;border-radius:8px;font-size:16px">بستن ✕</button>
    </div>
    <div id="sbList" style="display:none"></div>
    <div id="sbChat" style="display:block;margin-top:12px;border-top:2px solid #18a66a;padding-top:12px">
      <div id="sbMsgs" style="height:65vh;overflow:auto;background:#f3f6f8;border-radius:10px;padding:10px;margin:10px 0"></div>
      <div style="display:flex;gap:6px">
        <input id="sbMsgInput" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:8px" placeholder="پیام خود را بنویسید...">
        <button id="sbSend" type="button" style="padding:10px 14px;background:#18a66a;color:#fff;border:0;border-radius:8px">ارسال</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const refresh = document.getElementById("inboxRefresh");
  const phoneInput = document.getElementById("inboxPhone");
  if (phoneInput) phoneInput.value = myPhone();
  if (refresh) refresh.onclick = () => {
    const p = normalizePhone(phoneInput && phoneInput.value || myPhone());
    if (p) localStorage.setItem("mk_phone", p);
    loadInbox();
  };
  const close = () => {
    modal.style.display = "none";
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
    currentChat = null;
  };
  document.getElementById("sbClose").onclick = close;
  document.getElementById("sbSend").onclick = sendMessage;
  const originalShowPage = window.showPage;
  if (typeof originalShowPage === "function" && !window.__amlakanInboxPageHook) {
    window.__amlakanInboxPageHook = true;
    window.showPage = function(page) {
      const result = originalShowPage.apply(this, arguments);
      if (page === "seller") setTimeout(loadInbox, 80);
      return result;
    };
  }
  window.__amlakanRefreshInbox = loadInbox;
  loadInbox();
}

async function loadInbox() {
  const loadSeq = ++inboxLoadSeq;
  const host = document.getElementById("sellerList");
  if (!host) return;
  const phoneInput = document.getElementById("inboxPhone");
  const phone = normalizePhone(phoneInput && phoneInput.value || myPhone());
  if (!phone) {
    host.innerHTML = '<div class="empty">برای مشاهده پیام‌ها، ابتدا شماره موبایل خود را وارد کنید.</div>';
    return;
  }
  localStorage.setItem("mk_phone", phone);
  inboxLoading = true;
  host.innerHTML = '<div class="empty">در حال دریافت گفت‌وگوهای شما...</div>';
  try {
    const p = encodeURIComponent(phone);
    const msgs = await sb(`messages?select=request_id,buyer_phone,seller_phone,body,created_at&or=(buyer_phone.eq.${p},seller_phone.eq.${p})&order=created_at.desc`);
    if (loadSeq !== inboxLoadSeq) return;
    const seen = {};
    (msgs || []).forEach(m => {
      const buyer = normalizePhone(m.buyer_phone), seller = normalizePhone(m.seller_phone);
      const other = seller === phone ? buyer : seller;
      if (!other) return;
      const key = String(m.request_id) + "|" + other;
      if (!seen[key]) seen[key] = { key, requestId: Number(m.request_id), other, body: m.body || "", createdAt: m.created_at || "" };
    });
    const hidden = getHiddenChats(phone);
    const rows = Object.values(seen).filter(x => !hidden.includes(x.key));
    host.innerHTML = rows.length ? rows.map(x => `
      <div class="card" style="display:flex;align-items:center;gap:8px">
        <button type="button" onclick="window.__sbOpenChat(${x.requestId},'${x.other}')" style="flex:1;min-width:0;text-align:right;border:0;background:transparent;padding:4px;font:inherit;color:#142b45">
          <b style="display:block">گفت‌وگو با ${escapeHtml(x.other)}</b>
          <span class="meta" style="display:block">آخرین پیام: ${escapeHtml(x.body.slice(0,90) || "پیام")}</span>
        </button>
        <button type="button" aria-label="حذف گفتگو" onclick="window.__amlakanDeleteChat('${escapeHtml(x.key)}')" style="border:0;border-radius:9px;background:#fff0f0;color:#b94b4b;padding:10px 9px;font:inherit;font-size:12px;white-space:nowrap">حذف گفتگو</button>
      </div>`).join("") : '<div class="empty">هنوز گفت‌وگویی ندارید.</div>';
  } catch (e) {
    if (loadSeq === inboxLoadSeq) host.innerHTML = '<div class="empty">دریافت پیام‌ها ممکن نشد. اتصال اینترنت و شماره موبایل را بررسی کنید.</div>';
  } finally { if (loadSeq === inboxLoadSeq) inboxLoading = false; }
}

window.__amlakanDeleteChat = function(key) {
  const phoneInput = document.getElementById("inboxPhone");
  const phone = normalizePhone(phoneInput && phoneInput.value || myPhone());
  if (!phone || !key) return;
  if (!confirm("این گفتگو فقط از فهرست پیام‌های شما حذف شود؟ پیام‌های طرف مقابل و سوابق سرور پاک نمی‌شوند.")) return;
  const hidden = getHiddenChats(phone);
  if (!hidden.includes(key)) hidden.push(key);
  localStorage.setItem(hiddenChatKey(phone), JSON.stringify(hidden));
  loadInbox();
};

window.__sbOpenChat = async function(requestId, otherPhone) {
  const me = myPhone();
  const other = normalizePhone(otherPhone);
  if (!me || !other) { alert("شماره موبایل معتبر برای شروع گفتگو لازم است."); return; }
  currentChat = { requestId: Number(requestId), otherPhone: other, myPhone: me };
  const modal = document.getElementById("amlakanChatModal");
  modal.style.display = "block";
  document.getElementById("sbChatTitle").textContent = "گفت‌وگو با " + other;
  document.getElementById("sbMsgs").innerHTML = '<div class="empty">در حال دریافت پیام‌ها...</div>';
  await loadMessages();
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(loadMessages, 4000);
};

window.__amlakanOpenDirectChat = async function(requestId, ownerPhone) {
  let me = myPhone();
  if (!me) {
    me = normalizePhone(prompt("شماره موبایل خود را برای شروع گفت‌وگو وارد کنید:") || "");
    if (me) localStorage.setItem("mk_phone", me);
  }
  if (!me) return;
  const phoneInput = document.getElementById("inboxPhone");
  if (phoneInput) phoneInput.value = me;
  if (me === normalizePhone(ownerPhone)) {
    showPage("seller");
    await loadInbox();
    alert("این آگهی متعلق به شماست. گفت‌وگوهای دریافتی را در بخش پیام‌ها ببینید.");
    return;
  }
  await window.__sbOpenChat(Number(requestId), ownerPhone);
};

async function loadMessages() {
  if (!currentChat) return;
  const box = document.getElementById("sbMsgs");
  try {
    const me = encodeURIComponent(currentChat.myPhone);
    const msgs = await sb(`messages?select=*&request_id=eq.${currentChat.requestId}&or=(buyer_phone.eq.${me},seller_phone.eq.${me})&order=created_at.asc`);
    box.innerHTML = (msgs || []).map(m => {
      const mine = normalizePhone(m.seller_phone) === currentChat.myPhone;
      return `<div style="margin-bottom:8px;padding:9px;border-radius:9px;background:${mine ? "#dff5e8" : "#fff"};border:1px solid #ddd">
        <div style="font-size:11px;color:#666;margin-bottom:4px">${mine ? "شما" : escapeHtml(m.seller_phone)}</div>
        <div style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(m.body || "")}</div>
      </div>`;
    }).join("") || '<div class="empty">هنوز پیامی در این گفتگو نیست.</div>';
    box.scrollTop = box.scrollHeight;
  } catch (e) { box.innerHTML = '<div class="empty">خطا در دریافت پیام‌ها.</div>'; }
}
async function sendMessage() {
  if (!currentChat) return;
  const input = document.getElementById("sbMsgInput");
  const body = input.value.trim();
  if (!body) return;
  input.value = "";
  try {
    await sb("messages", "POST", { request_id: currentChat.requestId, buyer_phone: currentChat.otherPhone, seller_phone: currentChat.myPhone, body });
    const hidden = getHiddenChats(currentChat.myPhone);
    const key = String(currentChat.requestId) + "|" + currentChat.otherPhone;
    if (hidden.includes(key)) {
      localStorage.setItem(hiddenChatKey(currentChat.myPhone), JSON.stringify(hidden.filter(x => x !== key)));
    }
    await loadMessages();
    await loadInbox();
  } catch (e) { alert("ارسال پیام انجام نشد: " + e.message); }
}
window.addEventListener("load", () => { initPriceFormatting(); initOnline(); });
