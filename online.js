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
let messageNotifyTimer = null;
let messageNotifyStarted = false;
let messageNotifyChecking = false;
let lastInAppMessageAlert = 0;
function messageSeenKey(phone) { return "amlakan_messages_seen_" + normalizePhone(phone); }
function messageNotifiedKey(phone) { return "amlakan_messages_notified_" + normalizePhone(phone); }
function updateMessageBadge(count) {
  const badge = document.getElementById("messageUnreadBadge");
  if (!badge) return;
  const n = Math.max(0, Number(count) || 0);
  badge.textContent = n > 99 ? "99+" : String(n);
  badge.style.display = n ? "inline-block" : "none";
}
function markMessagesRead() {
  const p = myPhone();
  if (!p) return;
  localStorage.setItem(messageSeenKey(p), new Date().toISOString());
  updateMessageBadge(0);
}
window.__amlakanEnableNotifications = async function() {
  if (!("Notification" in window)) {
    toast("مرورگر این گوشی از اعلان پشتیبانی نمی‌کند.");
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      toast("اعلان پیام‌ها فعال شد.");
      checkMessageNotifications(true);
    } else toast("اجازه اعلان داده نشد؛ از تنظیمات مرورگر فعالش کنید.");
  } catch (e) { toast("فعال‌سازی اعلان ممکن نشد."); }
};
function showInAppMessageAlert(message) {
  let alertBox = document.getElementById("amlakanLiveMessageAlert");
  if (!alertBox) {
    alertBox = document.createElement("button");
    alertBox.id = "amlakanLiveMessageAlert";
    alertBox.type = "button";
    alertBox.style.cssText = "position:fixed;top:12px;left:12px;right:12px;z-index:2147483647;border:0;border-radius:14px;padding:13px 16px;background:#142b45;color:#fff;text-align:right;font:14px Tahoma,Arial,sans-serif;box-shadow:0 5px 22px #0004;direction:rtl";
    alertBox.onclick = function() {
      alertBox.style.display = "none";
      if (typeof showPage === "function") showPage("seller");
    };
    document.body.appendChild(alertBox);
  }
  alertBox.textContent = "🔔 پیام جدید دریافت کردی: " + String(message || "برای مشاهده وارد بخش پیام‌ها شو").slice(0,100) + "  · مشاهده پیام‌ها";
  alertBox.style.display = "block";
  clearTimeout(lastInAppMessageAlert);
  lastInAppMessageAlert = setTimeout(() => { alertBox.style.display = "none"; }, 6500);
}
async function checkMessageNotifications(initial) {
  if (messageNotifyChecking) return;
  messageNotifyChecking = true;
  const phone = myPhone();
  if (!/^09[0-9]{9}$/.test(phone)) { messageNotifyChecking = false; return; }
  try {
    const p = encodeURIComponent(phone);
    const rows = await sb(`messages?select=request_id,buyer_phone,seller_phone,body,created_at&or=(buyer_phone.eq.${p},seller_phone.eq.${p})&order=created_at.desc`);
    const incoming = (rows || []).filter(m =>
      normalizePhone(m.seller_phone) !== phone &&
      normalizePhone(m.buyer_phone) === phone
    );
    const seenAt = localStorage.getItem(messageSeenKey(phone));
    const notifiedAt = localStorage.getItem(messageNotifiedKey(phone));
    const newest = incoming.reduce((v,m) => Math.max(v, Date.parse(m.created_at || "") || 0), 0);
    if (!seenAt && !notifiedAt) {
      const baseline = new Date().toISOString();
      localStorage.setItem(messageSeenKey(phone), baseline);
      localStorage.setItem(messageNotifiedKey(phone), baseline);
      updateMessageBadge(0);
      return;
    }
    const seenMs = Date.parse(seenAt || "") || 0;
    const unread = incoming.filter(m => (Date.parse(m.created_at || "") || 0) > seenMs);
    updateMessageBadge(unread.length);
    const notifiedMs = Date.parse(notifiedAt || "") || 0;
    const fresh = initial ? [] : incoming.filter(m => (Date.parse(m.created_at || "") || 0) > notifiedMs);
    if (fresh.length) {
      const latest = fresh[0];
      if (document.visibilityState === "visible") {
        showInAppMessageAlert(latest.body || "یک پیام جدید دریافت کردی.");
        const sellerPage = document.getElementById("seller");
        if (sellerPage && !sellerPage.classList.contains("hidden")) loadInbox();
      }
      if ("Notification" in window && Notification.permission === "granted") {
        const options = { body: String(latest.body || "یک پیام جدید دریافت کردید.").slice(0,120), icon: "./icons/amlakan-logo.webp", tag: "amlakan-message-" + latest.request_id + "-" + latest.created_at };
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification("پیام جدید در املاکان", options);
        } else new Notification("پیام جدید در املاکان", options);
      }
    }
    if (newest) localStorage.setItem(messageNotifiedKey(phone), new Date(Math.max(newest, notifiedMs)).toISOString());
  } catch (e) { console.warn("Amlakan message notification check failed:", e); }
  finally { messageNotifyChecking = false; }
}
function startMessageNotifications() {
  if (messageNotifyStarted) return;
  messageNotifyStarted = true;
  checkMessageNotifications(true);
  messageNotifyTimer = setInterval(() => checkMessageNotifications(false), 3000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkMessageNotifications(false);
  });
}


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
    try { sessionStorage.removeItem("amlakan_active_chat"); } catch (e) {}
  };
  document.getElementById("sbClose").onclick = close;
  document.getElementById("sbSend").onclick = sendMessage;
  const originalShowPage = window.showPage;
  if (typeof originalShowPage === "function" && !window.__amlakanInboxPageHook) {
    window.__amlakanInboxPageHook = true;
    window.showPage = function(page) {
      const result = originalShowPage.apply(this, arguments);
      if (page === "seller") { markMessagesRead(); setTimeout(loadInbox, 80); }
      return result;
    };
  }
  window.__amlakanRefreshInbox = loadInbox;
  startMessageNotifications();
  loadInbox();
  // Restore the active conversation after a browser refresh or app restart.
  try {
    const savedChat = JSON.parse(sessionStorage.getItem("amlakan_active_chat") || "null");
    if (savedChat && savedChat.requestId && savedChat.otherPhone) {
      setTimeout(() => window.__sbOpenChat(savedChat.requestId, savedChat.otherPhone), 250);
    }
  } catch (e) {}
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

function ensureAmlakanChatModal() {
  let modal = document.getElementById("amlakanChatModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "amlakanChatModal";
    modal.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:2147483000;overflow:auto;direction:rtl;font-family:Tahoma,Arial,sans-serif;padding:16px";
    modal.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 id="sbChatTitle" style="margin:0;color:#142b45;font-size:18px">گفت‌وگوی املاکان</h2><button id="sbClose" type="button" style="border:0;background:#eee;padding:8px 12px;border-radius:8px;font-size:16px">بستن ✕</button></div><div id="sbList" style="display:none"></div><div id="sbChat" style="display:block;margin-top:12px;border-top:2px solid #18a66a;padding-top:12px"><div id="sbMsgs" style="height:65vh;overflow:auto;background:#f3f6f8;border-radius:10px;padding:10px;margin:10px 0"></div><div style="display:flex;gap:6px"><input id="sbMsgInput" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:8px" placeholder="پیام خود را بنویسید..."><button id="sbSend" type="button" style="padding:10px 14px;background:#18a66a;color:#fff;border:0;border-radius:8px">ارسال</button></div></div>';
    document.body.appendChild(modal);
  }
  const close = document.getElementById("sbClose");
  const send = document.getElementById("sbSend");
  if (close && !close.__amlakanBound) {
    close.__amlakanBound = true;
    close.onclick = function() {
      modal.style.display = "none";
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      currentChat = null;
      try { sessionStorage.removeItem("amlakan_active_chat"); } catch (e) {}
    };
  }
  if (send && !send.__amlakanBound) {
    send.__amlakanBound = true;
    send.onclick = sendMessage;
  }
  return modal;
}
window.__sbOpenChat = async function(requestId, otherPhone) {
  const me = myPhone();
  const other = normalizePhone(otherPhone);
  if (!me || !other) { alert("شماره موبایل معتبر برای شروع گفتگو لازم است."); return; }
  const modal = ensureAmlakanChatModal();
  currentChat = { requestId: Number(requestId), otherPhone: other, myPhone: me };
  try { sessionStorage.setItem("amlakan_active_chat", JSON.stringify({ requestId: Number(requestId), otherPhone: other })); } catch (e) {}
  modal.style.display = "block";
  const title = document.getElementById("sbChatTitle");
  const box = document.getElementById("sbMsgs");
  if (title) title.textContent = "گفت‌وگو با " + other;
  if (box) box.innerHTML = '<div class="empty">در حال دریافت پیام‌ها...</div>';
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
  const owner = normalizePhone(ownerPhone);
  if (!Number(requestId) || !owner) {
    alert("اطلاعات آگهی برای شروع گفتگو کامل نیست. لطفاً صفحه را تازه‌سازی کنید.");
    return;
  }
  if (me === owner) {
    if (typeof showPage === "function") showPage("seller");
    await loadInbox();
    alert("این آگهی متعلق به شماست. گفت‌وگوهای دریافتی را در بخش پیام‌ها ببینید.");
    return;
  }
  await window.__sbOpenChat(Number(requestId), owner);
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
