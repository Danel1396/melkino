(function () {
  "use strict";
  if (!window.L) {
    window.addEventListener("load", function () {
      var status = document.getElementById("amlakanMapStatus");
      if (status) status.textContent = "نقشه بارگذاری نشد؛ اتصال اینترنت را بررسی کن.";
    });
    return;
  }
  var map = null, picker = null, userMarker = null, pickerMarker = null, userPoint = null, markers = [];
  var defaultCenter = [36.56, 53.06];
  function approximate(lat, lng) { return {lat:Math.round(Number(lat)*100)/100,lng:Math.round(Number(lng)*100)/100}; }
  function distanceKm(a,b) {
    var rad=Math.PI/180,dLat=(b.lat-a.lat)*rad,dLng=(b.lng-a.lng)*rad;
    var x=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
    return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
  }
  function escapeText(v) { return String(v==null?"":v).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function makeMap(id,center,zoom) {
    var el=document.getElementById(id); if(!el)return null;
    var m=L.map(el).setView(center,zoom);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);
    return m;
  }
  function listings() {
    return ((typeof requests!=="undefined" && Array.isArray(requests))?requests:[]).filter(function(r){
      return r&&!r.sample&&r.mapLat!==""&&r.mapLng!==""&&Number.isFinite(Number(r.mapLat))&&Number.isFinite(Number(r.mapLng))&&Number(r.mapLat)>=-90&&Number(r.mapLat)<=90&&Number(r.mapLng)>=-180&&Number(r.mapLng)<=180;
    });
  }
  function refreshMarkers() {
    if(!map)return;
    markers.forEach(function(m){map.removeLayer(m);}); markers=[];
    var all=listings(),near=userPoint?all.filter(function(r){return distanceKm(userPoint,{lat:Number(r.mapLat),lng:Number(r.mapLng)})<=50;}):all;
    near.forEach(function(r){
      var marker=L.marker([Number(r.mapLat),Number(r.mapLng)]).addTo(map);
      marker.bindPopup('<b>'+escapeText(r.kind||"ملک")+' · '+escapeText(r.deal||"")+'</b><br>'+escapeText(r.city||"")+(r.area?"، "+escapeText(r.area):"")+'<br><button type="button" class="amlakan-map-open" data-listing-id="'+Number(r.id)+'">مشاهده آگهی</button>');
      markers.push(marker);
    });
    var out=document.getElementById("amlakanMapResults");
    if(out)out.textContent=userPoint?(near.length?near.length+" آگهی در شعاع ۵۰ کیلومتری پیدا شد.":"در شعاع ۵۰ کیلومتری آگهی دارای موقعیت ثبت‌شده‌ای پیدا نشد."):(all.length?all.length+" آگهی دارای موقعیت تقریبی روی نقشه ثبت شده است.":"هنوز آگهی دارای موقعیت مکانی ثبت نشده است.");
  }
  function showUserPoint(point) {
    userPoint=point;if(!map)return;
    if(userMarker)map.removeLayer(userMarker);
    userMarker=L.circleMarker([point.lat,point.lng],{radius:9,color:"#1769aa",fillColor:"#42a5f5",fillOpacity:1,weight:3}).addTo(map).bindPopup("موقعیت فعلی شما (فقط روی دستگاه شما)");
    map.setView([point.lat,point.lng],13);refreshMarkers();
  }
  function locate() {
    var status=document.getElementById("amlakanMapStatus");
    if(!navigator.geolocation){if(status)status.textContent="مکان‌یابی در این مرورگر پشتیبانی نمی‌شود.";return;}
    if(status)status.textContent="در انتظار اجازه و دریافت موقعیت گوشی...";
    navigator.geolocation.getCurrentPosition(function(pos){
      showUserPoint({lat:pos.coords.latitude,lng:pos.coords.longitude});
      if(status)status.textContent="موقعیت فعلی شما پیدا شد. این نقطه برای دیگران ارسال نمی‌شود.";
    },function(err){
      if(status)status.textContent=err.code===1?"اجازه مکان‌یابی داده نشد؛ می‌توانی از نقشه بدون موقعیت شخصی استفاده کنی.":"موقعیت پیدا نشد؛ GPS و دسترسی مکان‌یابی گوشی را بررسی کن.";
    },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  }
  function initMainMap() { if(map){setTimeout(function(){map.invalidateSize();refreshMarkers();},100);return;} map=makeMap("amlakanListingsMap",defaultCenter,6);if(map){refreshMarkers();locate();} }
  function initPicker() {
    var wrap=document.getElementById("propertyMapPickerWrap");if(!wrap)return;wrap.classList.remove("hidden");
    if(!picker){picker=makeMap("amlakanPropertyPicker",defaultCenter,12);if(!picker)return;picker.on("click",function(e){setSelectedPoint(e.latlng.lat,e.latlng.lng);});}
    setTimeout(function(){picker.invalidateSize();},100);
    var lat=Number(document.getElementById("propertyMapLat").value),lng=Number(document.getElementById("propertyMapLng").value);
    if(lat&&lng)picker.setView([lat,lng],14);
  }
  function setSelectedPoint(lat,lng) {
    var p=approximate(lat,lng);if(pickerMarker)picker.removeLayer(pickerMarker);
    pickerMarker=L.marker([p.lat,p.lng]).addTo(picker).bindPopup("موقعیت تقریبی ملک").openPopup();
    document.getElementById("propertyMapLat").value=p.lat;document.getElementById("propertyMapLng").value=p.lng;
    var status=document.getElementById("amlakanPropertyPointStatus");if(status)status.textContent="موقعیت تقریبی انتخاب شد؛ نشانی دقیق برای دیگران نمایش داده نمی‌شود.";
  }
  document.addEventListener("click",function(e){
    var t=e.target;if(!t)return;
    if(t.id==="amlakanLocateMe")locate();
    if(t.id==="amlakanChoosePropertyPoint")initPicker();
    if(t.id==="amlakanClosePropertyPicker"){var w=document.getElementById("propertyMapPickerWrap");if(w)w.classList.add("hidden");}
    var open=t.closest&&t.closest(".amlakan-map-open");
    if(open){var id=Number(open.getAttribute("data-listing-id"));if(typeof window.openRequestDetail==="function")window.openRequestDetail(id);}
  });
  var originalShowPage=window.showPage;
  if(typeof originalShowPage==="function")window.showPage=function(page){var result=originalShowPage.apply(this,arguments);if(page==="map")setTimeout(initMainMap,150);return result;};
  window.addEventListener("load",function(){var status=document.getElementById("amlakanMapStatus");if(status&&!window.isSecureContext)status.textContent="برای GPS دقیق، املاکان باید از نشانی امن HTTPS باز شود.";setInterval(refreshMarkers,15000);});
})();