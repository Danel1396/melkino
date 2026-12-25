(function () {
"use strict";
var iranCenter=[32.4279,53.6880], propertyMap=null, mainMap=null, propertyPin=null, userPoint=null, listingPins=[], leafletPromise=null;
function loadLeaflet(){
 if(window.L)return Promise.resolve();
 if(leafletPromise)return leafletPromise;
 leafletPromise=new Promise(function(resolve,reject){
  var css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);
  var s=document.createElement("script");s.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 });
 return leafletPromise;
}
function status(id,msg){var e=document.getElementById(id);if(e)e.textContent=msg;}
function number(v){if(v===null||v===undefined||v==="")return null;var n=Number(v);return Number.isFinite(n)?n:null;}
function mapBase(el,center,zoom){
 return L.map(el,{zoomControl:true}).setView(center,zoom).addLayer(L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}));
}
function setPropertyPoint(latlng){
 var lat=Math.round(latlng.lat*1000)/1000, lng=Math.round(latlng.lng*1000)/1000;
 document.getElementById("propertyLat").value=String(lat);document.getElementById("propertyLng").value=String(lng);
 if(propertyPin)propertyPin.setLatLng([lat,lng]);else propertyPin=L.marker([lat,lng]).addTo(propertyMap);
 status("amlakanPropertyStatus","موقعیت انتخاب شد؛ نمایش عمومی آن تقریبی خواهد بود.");
}
function initPropertyPicker(){
 var box=document.getElementById("amlakanPropertyPicker");if(!box||box.dataset.ready)return;
 box.dataset.ready="1";
 loadLeaflet().then(function(){
  propertyMap=mapBase("amlakanPropertyMap",iranCenter,5);
  propertyMap.on("click",function(e){setPropertyPoint(e.latlng);});
  var clear=document.getElementById("amlakanClearPropertyPoint");
  clear.addEventListener("click",function(){document.getElementById("propertyLat").value="";document.getElementById("propertyLng").value="";if(propertyPin){propertyMap.removeLayer(propertyPin);propertyPin=null;}status("amlakanPropertyStatus","موقعیت پاک شد.");});
  setTimeout(function(){propertyMap.invalidateSize();},350);
  var lat=number(document.getElementById("propertyLat").value),lng=number(document.getElementById("propertyLng").value);
  if(lat!==null&&lng!==null){propertyMap.setView([lat,lng],14);setPropertyPoint({lat:lat,lng:lng});}
 }).catch(function(){status("amlakanPropertyStatus","نقشه بارگذاری نشد؛ اتصال اینترنت را بررسی کن.");});
}
function distanceKm(a,b){
 var rad=Math.PI/180,dLat=(b[0]-a[0])*rad,dLng=(b[1]-a[1])*rad;
 var x=Math.sin(dLat/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLng/2)**2;
 return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}
function drawListings(){
 if(!mainMap)return;
 listingPins.forEach(function(p){mainMap.removeLayer(p);});listingPins=[];
 var radius=Number((document.getElementById("amlakanRadius")||{}).value)||20, rows=(typeof requests!=="undefined"&&Array.isArray(requests)?requests:[]), visible=[];
 rows.forEach(function(r){
  if(window.__amlakanIsArchived && window.__amlakanIsArchived(r))return;
  var lat=number(r.propertyLat),lng=number(r.propertyLng);if(lat===null||lng===null)return;
  var d=userPoint?distanceKm(userPoint,[lat,lng]):null;if(userPoint&&d>radius)return;
  var marker=L.marker([lat,lng]).addTo(mainMap);
  marker.bindPopup("<b>"+String(r.kind||"ملک")+" · "+String(r.deal||"")+"</b><br>"+String(r.city||"")+" · "+String(r.area||"")+'<br><a href="#" data-map-id="'+String(r.id)+'">مشاهده آگهی</a>');
  marker.on("popupopen",function(ev){var a=ev.popup.getElement().querySelector("[data-map-id]");if(a)a.onclick=function(e){e.preventDefault();window.openRequestDetail(Number(r.id));};});
  listingPins.push(marker);visible.push({r:r,d:d});
 });
 var list=document.getElementById("amlakanMapResults");
 if(list)list.innerHTML=visible.length?visible.map(function(x){return '<button class="card" style="display:block;width:100%;text-align:right;border:1px solid #e5ebef;font:inherit" onclick="openRequestDetail('+Number(x.r.id)+')"><b>'+String(x.r.kind||"ملک")+' · '+String(x.r.deal||"")+'</b><div class="small">'+String(x.r.city||"")+' · '+String(x.r.area||"")+(x.d===null?"":" · "+x.d.toFixed(1)+" کیلومتر")+'</div></button>';}).join(""):'<p class="empty">در این محدوده آگهی دارای موقعیت ثبت‌شده‌ای پیدا نشد.</p>';
 status("amlakanMapStatus",userPoint?"آگهی‌های دارای موقعیت در محدوده انتخابی نمایش داده می‌شوند.":"برای فیلتر آگهی‌های نزدیک، موقعیت خودت را فعال کن.");
}
function initMainMap(){
 var el=document.getElementById("amlakanMapCanvas");if(!el||el.dataset.ready)return;el.dataset.ready="1";
 loadLeaflet().then(function(){
  mainMap=mapBase(el,iranCenter,5);drawListings();
  document.getElementById("amlakanLocateMe").addEventListener("click",locateUser);
  document.getElementById("amlakanRadius").addEventListener("change",drawListings);
  setTimeout(function(){mainMap.invalidateSize();},250);
  locateUser();
  window.setInterval(drawListings,15000);
 }).catch(function(){status("amlakanMapStatus","نقشه بارگذاری نشد؛ اتصال اینترنت را بررسی کن.");});
}
function locateUser(){
 if(!navigator.geolocation){status("amlakanMapStatus","این مرورگر امکان مکان‌یابی ندارد.");return;}
 status("amlakanMapStatus","در انتظار اجازه دسترسی به موقعیت مکانی گوشی...");
 navigator.geolocation.getCurrentPosition(function(pos){
  userPoint=[pos.coords.latitude,pos.coords.longitude];
  mainMap.setView(userPoint,13);
  if(window.userMarker)mainMap.removeLayer(window.userMarker);
  window.userMarker=L.circleMarker(userPoint,{radius:9,color:"#1769d2",fillColor:"#4c9aff",fillOpacity:1}).addTo(mainMap).bindPopup("موقعیت فعلی شما").openPopup();
  drawListings();
 },function(err){
  var msg=err.code===1?"دسترسی مکان‌یابی رد شد؛ می‌توانی نقشه را بدون موقعیت خودت هم ببینی.":"موقعیت پیدا نشد؛ نقشه عمومی در دسترس است.";
  status("amlakanMapStatus",msg);
 },{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
}
function togglePropertyPicker(){
 var box=document.getElementById("amlakanPropertyPicker"),deal=document.getElementById("deal");
 if(box&&deal)box.style.display=(deal.value==="فروش"||deal.value==="رهن و اجاره")?"block":"none";
}
var dealSelect=document.getElementById("deal");
if(dealSelect)dealSelect.addEventListener("change",function(){togglePropertyPicker();setTimeout(function(){if(propertyMap)propertyMap.invalidateSize();},250);});
var originalShow=window.showPage;
if(typeof originalShow==="function")window.showPage=function(p){var r=originalShow.apply(this,arguments);if(p==="map")setTimeout(initMainMap,100);if(p==="form"){togglePropertyPicker();setTimeout(function(){initPropertyPicker();if(propertyMap)propertyMap.invalidateSize();},180);}return r;};
window.addEventListener("load",function(){togglePropertyPicker();});
window.__amlakanRefreshMap=drawListings;
})();