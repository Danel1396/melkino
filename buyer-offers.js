(function () {
"use strict";
var URL="https://kocglzkuqqqnypjgkbpm.supabase.co",KEY=SB_KEY;
function digits(v){return String(v||"").replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));}
function phone(){var u=null;try{u=JSON.parse(localStorage.getItem("mk_user")||"null")}catch(e){}return digits(u&&u.phone?u.phone:localStorage.getItem("mk_phone")||"").replace(/[^0-9]/g,"");}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function money(v){var n=digits(v).replace(/[^0-9]/g,"");return n?Number(n).toLocaleString("en-US"):"توافقی";}
function api(path,method,body){return fetch(URL+"/rest/v1/"+path,{method:method||"GET",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json",Prefer:"return=representation"},body:body?JSON.stringify(body):undefined}).then(async r=>{if(!r.ok)throw new Error(await r.text());return r.status===204?null:r.json();});}
window.__amlakanChooseBuyerOffer=async function(requestId,offerId,sellerPhone){
 var p=phone();if(!/^09[0-9]{9}$/.test(p)){alert("برای انتخاب فروشنده، ابتدا وارد حساب خود شوید.");return;}
 if(!confirm("این فروشنده را انتخاب می‌کنید؟ پس از انتخاب، درخواست خرید قفل می‌شود."))return;
 try{
  var rows=await api("requests?id=eq."+Number(requestId)+"&user_phone=eq."+encodeURIComponent(p)+"&deal=eq."+encodeURIComponent("خرید")+"&active_offer_id=is.null","PATCH",{active_offer_id:Number(offerId)});
  var chosen=Array.isArray(rows)&&rows.length>0;
  if(!chosen){var current=await api("requests?select=id,active_offer_id,user_phone&id=eq."+Number(requestId));chosen=!!(current&&current[0]&&String(current[0].active_offer_id)===String(offerId)&&String(current[0].user_phone)===p);}
  if(!chosen){alert("این درخواست قبلاً قفل شده است. صفحه را به‌روزرسانی کنید.");await loadBuyerOffers();return;}
  await loadBuyerOffers();if(window.__amlakanOpenDirectChat)await window.__amlakanOpenDirectChat(Number(requestId),sellerPhone);
 }catch(e){console.error(e);alert("انتخاب فروشنده انجام نشد: "+e.message);}
};
async function loadBuyerOffers(){
 var box=document.getElementById("buyerOffersList");if(!box)return;var p=phone();
 if(!/^09[0-9]{9}$/.test(p)){box.innerHTML='<div class="empty">برای مشاهده پیشنهادها، ابتدا وارد حساب خود شوید.</div>';return;}
 box.innerHTML='<div class="empty">در حال دریافت معرفی ملک‌ها...</div>';
 try{
  var reqs=await api("requests?select=id,deal,kind,city,user_phone,active_offer_id&deal=eq."+encodeURIComponent("خرید")+"&user_phone=eq."+encodeURIComponent(p)+"&order=created_at.desc");
  if(!reqs.length){box.innerHTML='<div class="empty">هنوز درخواست خریدی با این شماره ثبت نشده است.</div>';return;}
  var ids=reqs.map(r=>Number(r.id)).filter(Number.isFinite),offers=ids.length?await api("offers?select=*&request_id=in.("+ids.join(",")+")&status=neq.rejected&order=created_at.desc"):[];
  var reqMap={};reqs.forEach(r=>reqMap[String(r.id)]=r);
  if(!offers.length){box.innerHTML='<div class="empty">هنوز فروشنده‌ای برای درخواست خرید شما ملکی معرفی نکرده است.</div>';return;}
  box.innerHTML=offers.map(o=>{
   var r=reqMap[String(o.request_id)]||{},locked=r.active_offer_id!=null,selected=String(r.active_offer_id||"")===String(o.id);
   var action=selected?'<div class="notice">این فروشنده انتخاب شده و درخواست شما قفل است.</div><button class="primary" onclick="window.__amlakanOpenDirectChat('+Number(o.request_id)+',\''+esc(o.seller_phone||"")+'\')">ادامه گفتگو با فروشنده</button>':locked?'<div class="small" style="color:#9aa5ad;margin-top:8px">فروشنده دیگری انتخاب شده و درخواست قفل است.</div>':'<button class="primary" onclick="window.__amlakanChooseBuyerOffer('+Number(o.request_id)+','+Number(o.id)+',\''+esc(o.seller_phone||"")+'\')">انتخاب این فروشنده و شروع گفتگو</button>';
   return '<div class="card"><div class="card-head"><b>'+esc(r.kind||"ملک پیشنهادی")+' · خرید</b><span class="tag">معرفی ملک</span></div><div class="meta">برای درخواست شما در '+esc(r.city||"شهر ثبت نشده")+'</div><div class="price">'+money(o.price)+' تومان</div>'+(o.note?'<div class="meta" style="white-space:pre-line">'+esc(o.note)+'</div>':"")+(o.photo_url?'<img src="'+esc(o.photo_url)+'" alt="عکس ملک پیشنهادی" style="width:100%;max-height:190px;object-fit:cover;border-radius:10px;margin-top:9px">':"")+action+'</div>';
  }).join("");
 }catch(e){console.error(e);box.innerHTML='<div class="empty" style="color:#b94b4b">دریافت معرفی ملک‌ها ناموفق بود: '+esc(e.message)+'</div>';}
}
function ensureSection(){var profile=document.getElementById("profile");if(!profile||document.getElementById("buyerOffersCard"))return;var card=document.createElement("div");card.id="buyerOffersCard";card.className="card";card.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>ملک‌های معرفی‌شده برای درخواست‌های خرید</b><button id="buyerOffersRefresh" class="secondary" style="padding:7px 10px;font-size:11px">به‌روزرسانی</button></div><div id="buyerOffersList" style="margin-top:10px"></div>';profile.appendChild(card);document.getElementById("buyerOffersRefresh").onclick=loadBuyerOffers;}
function hookPage(){if(window.__amlakanBuyerOffersHooked||typeof window.showPage!=="function")return;window.__amlakanBuyerOffersHooked=true;var original=window.showPage;window.showPage=function(page){var result=original.apply(this,arguments);if(page==="profile")setTimeout(()=>{ensureSection();loadBuyerOffers();},100);return result;};}
window.addEventListener("load",()=>setTimeout(()=>{ensureSection();hookPage();},1000));window.__amlakanLoadBuyerOffers=loadBuyerOffers;
})();