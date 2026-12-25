(function () {
  "use strict";
  var URL = "https://kocglzkuqqqnypjgkbpm.supabase.co";
  var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvY2dsemt1cXFxbnlwamdrYnBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzQzNzIsImV4cCI6MjExMjkxMDM3Mn0.UeGOq4VMxbnkQ-AMh5McUvWGp0CIWSwU1_ceHrefkVs";
  var timer = null, busy = false, initialized = false, knownKey = "";
  function phone() {
    var u = null; try { u = JSON.parse(localStorage.getItem("mk_user") || "null"); } catch (e) {}
    return String(u && u.phone ? u.phone : localStorage.getItem("mk_phone") || "").replace(/[۰-۹]/g, function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);}).replace(/[٠-٩]/g, function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[^0-9]/g, "");
  }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function key(p) { return "amlakan_offer_notifications_read_" + p; }
  function readIds(p) { try { var a=JSON.parse(localStorage.getItem(key(p))||"[]"); return Array.isArray(a)?a.map(String):[]; } catch(e){return [];} }
  function saveRead(p, ids) { localStorage.setItem(key(p), JSON.stringify(ids.slice(-500))); }
  function api(path) {
    return fetch(URL + "/rest/v1/" + path, {headers:{apikey:KEY,Authorization:"Bearer "+KEY}})
      .then(async function(r){if(!r.ok)throw new Error(await r.text());return r.json();});
  }
  function ensureUI() {
    var profile=document.getElementById("profile");
    if(!profile) return;
    var btn=Array.prototype.find.call(profile.querySelectorAll("button"),function(b){return (b.textContent||"").indexOf("اعلانات")>=0;});
    if(btn){btn.onclick=showNotifications;btn.id="amlakanNotificationsButton";}
    var badge=document.getElementById("amlakanNotificationBadge");
    if(!badge && btn){badge=document.createElement("span");badge.id="amlakanNotificationBadge";badge.style.cssText="display:none;margin-right:5px;background:#d93636;color:#fff;border-radius:20px;padding:1px 6px;font-size:10px";btn.appendChild(badge);}
    if(!document.getElementById("amlakanNotificationsPage")){
      var section=document.createElement("section");
      section.id="amlakanNotificationsPage";section.className="hidden";
      section.innerHTML='<button class="secondary mk-back" onclick="showPage(\'profile\')">→ بازگشت به حساب من</button><div class="section-title">اعلانات</div><p class="sub">پیشنهادهای جدید برای آگهی‌ها و درخواست‌های شما</p><div id="amlakanNotificationsList"></div>';
      document.querySelector("main").appendChild(section);
    }
  }
  function updateBadge(n) {
    var b=document.getElementById("amlakanNotificationBadge"); if(!b)return;
    b.textContent=n>99?"99+":String(n);b.style.display=n?"inline-block":"none";
  }
  async function fetchIncoming() {
    var p=phone(); if(!/^09[0-9]{9}$/.test(p))return [];
    var encoded=encodeURIComponent(p);
    var reqs=await api("requests?select=id,deal,kind,city,user_phone&user_phone=eq."+encoded+"&order=created_at.desc");
    if(!reqs.length)return [];
    var ids=reqs.map(function(r){return Number(r.id);}).filter(Number.isFinite);
    if(!ids.length)return [];
    var offers=await api("offers?select=*&request_id=in.("+ids.join(",")+")&order=created_at.desc");
    var map={};reqs.forEach(function(r){map[String(r.id)]=r;});
    return offers.map(function(o){o.request=map[String(o.request_id)]||{};return o;});
  }
  async function refresh(silent) {
    if(busy)return;busy=true;
    var p=phone();
    try {
      if(localStorage.getItem("amlakan_notifications_enabled")==="0" || (localStorage.getItem("amlakan_notifications_enabled")===null && (!("Notification" in window) || Notification.permission!=="granted"))){updateBadge(0);return;}
      if(!/^09[0-9]{9}$/.test(p)){updateBadge(0);return;}
      var offers=await fetchIncoming();
      var read=readIds(p), readSet={};read.forEach(function(id){readSet[id]=true;});
      var unread=offers.filter(function(o){return !readSet[String(o.id)];});
      updateBadge(unread.length);
      var latest=offers.length?String(offers[0].id):"";
      var firstKey="amlakan_offer_notifications_initialized_"+p;
      var wasInitialized=localStorage.getItem(firstKey)==="1";
      if(wasInitialized && !silent && unread.length && latest!==knownKey && "Notification" in window && Notification.permission==="granted"){
        var newest=unread[0];
        var opts={body:"برای آگهی شما یک پیشنهاد جدید ثبت شده است.",icon:"./icons/amlakan-logo.webp",tag:"amlakan-offer-"+newest.id};
        if("serviceWorker" in navigator){var reg=await navigator.serviceWorker.ready;await reg.showNotification("یک پیشنهاد جدید در املاکان",opts);}
        else new Notification("یک پیشنهاد جدید در املاکان",opts);
      }
      localStorage.setItem(firstKey,"1");knownKey=latest;
      var page=document.getElementById("amlakanNotificationsPage");
      if(page && !page.classList.contains("hidden"))renderOffers(offers,read);
    } catch(e) {
      console.warn("Amlakan offer notifications failed:",e);
      var list=document.getElementById("amlakanNotificationsList");
      if(list && !document.getElementById("amlakanNotificationsPage").classList.contains("hidden"))list.innerHTML='<div class="empty" style="color:#b94b4b">دریافت اعلانات ناموفق بود: '+esc(e.message)+'</div>';
    } finally {busy=false;}
  }
  function renderOffers(offers,read) {
    var box=document.getElementById("amlakanNotificationsList");if(!box)return;
    if(!offers.length){box.innerHTML='<div class="empty">هنوز پیشنهادی برای آگهی‌ها یا درخواست‌های شما ثبت نشده است.</div>';return;}
    var readSet={};read.forEach(function(id){readSet[String(id)]=true;});
    box.innerHTML=offers.map(function(o){
      var r=o.request||{}, unread=!readSet[String(o.id)];
      var img=o.photo_url?'<img src="'+esc(o.photo_url)+'" alt="عکس ملک پیشنهادی" style="width:100%;max-height:170px;object-fit:cover;border-radius:10px;margin-top:8px">':"";
      var price=o.price?Number(o.price).toLocaleString("en-US")+" تومان":"قیمت توافقی";
      var chat=o.seller_phone?'<button class="primary" onclick="window.__amlakanOpenDirectChat && window.__amlakanOpenDirectChat('+Number(o.request_id)+',\''+esc(o.seller_phone)+'\')">گفت‌وگو با پیشنهاددهنده</button>':"";
      return '<div class="card" style="'+(unread?'border:1px solid #d8a52b;':'')+'"><div class="card-head"><b>'+(unread?'🔔 پیشنهاد جدید':'پیشنهاد')+' · '+esc(r.kind||"ملک")+'</b><span class="tag">'+esc(r.deal||"")+'</span></div><div class="meta">برای آگهی شما در '+esc(r.city||"شهر ثبت‌نشده")+'</div><div class="price">'+price+'</div>'+(o.note?'<div class="meta">'+esc(o.note)+'</div>':'')+'<div class="meta">فرستنده: '+esc(o.seller_phone||"نامشخص")+'</div>'+img+chat+'</div>';
    }).join("");
  }
  async function showNotifications() {
    ensureUI();
    var p=phone();
    if(!/^09[0-9]{9}$/.test(p)){toast("برای مشاهده اعلانات ابتدا وارد حساب خود شوید.");showPage("account");return;}
    showPage("amlakanNotificationsPage");
    var box=document.getElementById("amlakanNotificationsList");
    box.innerHTML='<div class="empty">در حال دریافت اعلانات...</div>';
    try {
      var offers=await fetchIncoming();
      var ids=offers.map(function(o){return String(o.id);});
      saveRead(p,ids);updateBadge(0);renderOffers(offers,ids);
    } catch(e){box.innerHTML='<div class="empty" style="color:#b94b4b">دریافت اعلانات ناموفق بود: '+esc(e.message)+'</div>';}
  }
  window.__amlakanShowNotifications=showNotifications;
  window.__amlakanRefreshOfferNotifications=function(){refresh(false);};
  window.__amlakanNotificationPreferenceChanged=function(){if(localStorage.getItem("amlakan_notifications_enabled")==="0")updateBadge(0);else refresh(true);};
  function hookPage(){
    if(initialized || typeof window.showPage!=="function")return;
    initialized=true;
    var original=window.showPage;
    window.showPage=function(page){var result=original.apply(this,arguments);if(page==="profile"||page==="amlakanNotificationsPage")setTimeout(function(){ensureUI();refresh(true);},120);return result;};
    ensureUI();refresh(true);
    if(timer)clearInterval(timer);
    timer=setInterval(function(){if(phone())refresh(false);},15000);
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")refresh(false);});
  }
  window.addEventListener("load",function(){setTimeout(hookPage,1800);});
})();