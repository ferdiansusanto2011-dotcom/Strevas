var $=function(i){return document.getElementById(i)};
var AC={lari:["🏃","Lari",1,3.2],sepeda:["🚴","Sepeda",.4,8],jalan:["🚶","Jalan",.55,1.4],hiking:["🥾","Hiking",.7,1.2]},act="lari";
var R={on:false,pa:false,pts:[],d:0,t:0,last:0,cur:null},runs=[],cur=null,watch=null,simT=null,tick=null;
try{runs=JSON.parse(localStorage.getItem("lariku")||"[]")}catch(e){runs=[]}
function save(){try{localStorage.setItem("lariku",JSON.stringify(runs))}catch(e){}}
function f2(n){return n.toFixed(2).replace(".",",")}
function dur(s){s=Math.round(s);var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),c=s%60,o=[];
 if(d)o.push(d+" hari");if(h)o.push(h+" jam");if(m||(!d&&!h))o.push(m+" menit");if(!d&&!h)o.push(c+" detik");return o.join(" ")}
function clk(s){s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;
 return (h?h+":"+(m<10?"0":""):"")+m+":"+(c<10?"0":"")+c}
function pace(d,t){if(d<.01||!t)return "–:––";var p=t/d,m=Math.floor(p/60),s=Math.round(p%60);if(s==60){m++;s=0}return m+":"+(s<10?"0":"")+s}
function hv(a,b){var r=6371000,x=Math.PI/180,dl=(b.lat-a.lat)*x,dn=(b.lng-a.lng)*x,
 q=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*x)*Math.cos(b.lat*x)*Math.sin(dn/2)*Math.sin(dn/2);return 2*r*Math.asin(Math.sqrt(q))}
/* map */
function fit(c){var r=c.getBoundingClientRect(),k=window.devicePixelRatio||1;c.width=r.width*k;c.height=r.height*k;var x=c.getContext("2d");x.setTransform(k,0,0,k,0,0);return[x,r.width,r.height]}
var TC={},pend=0;
function refresh(){if($("rec").classList.contains("on"))redraw();if($("sum").classList.contains("on")&&sRun)drawMap($("cv2"),sRun.pts,false)}
function tile(z,x,y){var k=z+"/"+x+"/"+y;if(TC[k])return TC[k];var i=new Image();i.crossOrigin="anonymous";i.onload=function(){i.ok=1;if(!pend){pend=1;requestAnimationFrame(function(){pend=0;refresh()})}};i.src="https://tile.openstreetmap.org/"+k+".png";TC[k]=i;return i}
function mer(lat,lng,z){var n=256*Math.pow(2,z),q=Math.sin(lat*Math.PI/180);return[(lng+180)/360*n,(.5-Math.log((1+q)/(1-q))/(4*Math.PI))*n]}
function drawMap(c,pts,live){
 var a=fit(c),x=a[0],w=a[1],h=a[2];if(!w||!h)return;
 var cl=pts.length?pts[pts.length-1]:(cur||{lat:-6.2,lng:106.82}),la0=cl.lat,ln0=cl.lng,z=17;
 if(!live&&pts.length>1){var mnA=1e9,mxA=-1e9,mnN=1e9,mxN=-1e9;pts.forEach(function(p){mnA=Math.min(mnA,p.lat);mxA=Math.max(mxA,p.lat);mnN=Math.min(mnN,p.lng);mxN=Math.max(mxN,p.lng)});
  la0=(mnA+mxA)/2;ln0=(mnN+mxN)/2;for(z=18;z>3;z--){var A=mer(mxA,mnN,z),B=mer(mnA,mxN,z);if(B[0]-A[0]<w*.8&&B[1]-A[1]<h*.8)break}}
 var C=mer(la0,ln0,z),ox=C[0]-w/2,oy=C[1]-h/2,n=Math.pow(2,z);
 x.fillStyle="#e8e4da";x.fillRect(0,0,w,h);
 for(var tx=Math.floor(ox/256);tx<=Math.floor((ox+w)/256);tx++)for(var ty=Math.floor(oy/256);ty<=Math.floor((oy+h)/256);ty++){
  if(ty<0||ty>=n)continue;var im=tile(z,((tx%n)+n)%n,ty);if(im.ok)x.drawImage(im,tx*256-ox,ty*256-oy,256,256)}
 function P(p){var m=mer(p.lat,p.lng,z);return[m[0]-ox,m[1]-oy]}
 if(pts.length){
  x.lineJoin="round";x.lineCap="round";x.strokeStyle="#fff";x.lineWidth=9;x.beginPath();pts.forEach(function(p,i){var q=P(p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.stroke();
  x.strokeStyle="#fc4c02";x.lineWidth=5;x.beginPath();pts.forEach(function(p,i){var q=P(p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.stroke();
  var st=P(pts[0]);x.fillStyle="#2e9e4f";x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.arc(st[0],st[1],7,0,7);x.fill();x.stroke();
  if(!live){var e=P(pts[pts.length-1]);x.fillStyle="#222";x.beginPath();x.arc(e[0],e[1],7,0,7);x.fill();x.stroke()}}
 if(live){var m=P(cl);x.fillStyle="rgba(66,133,244,.25)";x.beginPath();x.arc(m[0],m[1],18,0,7);x.fill();x.fillStyle="#4285f4";x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.arc(m[0],m[1],8,0,7);x.fill();x.stroke()}
 x.fillStyle="rgba(255,255,255,.8)";x.fillRect(w-150,h-16,150,16);x.fillStyle="#333";x.font="10px sans-serif";x.fillText("© OpenStreetMap contributors",w-146,h-4)
}
function redraw(){drawMap($("cv"),R.pts,true)}
/* rekam */
function addPt(lat,lng,acc){
 cur={lat:lat,lng:lng};
 if(!R.on||R.pa){redraw();return}
 if(acc&&acc>40){return}
 var p={lat:lat,lng:lng,t:R.t},l=R.pts[R.pts.length-1];
 if(l){var d=hv(l,p);if(d<1||d>80){return}R.d+=d;while(R.d>=(R.sp.length+1)*1000){R.sp.push(R.t-R.lt);R.lt=R.t}}
 R.pts.push(p);upd();redraw()}
function upd(){var km=R.d/1000;var G=parseFloat($("goal").value)||0;$("pg").classList.toggle("hide",!G||!R.on);if(G){$("pgi").style.width=Math.min(100,km/G*100)+"%";if(km>=G&&!R.done&&R.on){R.done=true;$("st").textContent="🎉 Target "+G+" km tercapai! Lanjut atau tekan Berhenti."}}$("tm").textContent=clk(R.t);$("ds").textContent=f2(km);$("pc").textContent=pace(km,R.t);$("sp").textContent=R.t?(km/(R.t/3600)).toFixed(1).replace(".",","):"0,0"}
function startRun(){
 R={on:true,pa:false,pts:[],d:0,t:0,last:Date.now(),cur:null,sp:[],lt:0,done:false,a:act};
 $("bStart").classList.add("hide");$("bPause").classList.remove("hide");$("bStop").classList.remove("hide");$("bPause").textContent="Jeda";
 tick=setInterval(function(){var n=Date.now();if(!R.pa)R.t+=(n-R.last)/1000;R.last=n;upd()},500);
 if($("simc").checked){$("st").textContent="Mode simulasi aktif";var la=-6.2+Math.random()*.01,ln=106.82,hd=Math.random()*6.28;addPt(la,ln);
  simT=setInterval(function(){hd+=(Math.random()-.5)*.5;var v=AC[R.a][3];la+=Math.cos(hd)*v/110540;ln+=Math.sin(hd)*v/111320;addPt(la,ln,5)},1000)}
 else if(navigator.geolocation){$("st").textContent="Mencari sinyal GPS...";
  watch=navigator.geolocation.watchPosition(function(p){$("st").textContent="GPS aktif";addPt(p.coords.latitude,p.coords.longitude,p.coords.accuracy)},
  function(e){$("st").textContent="GPS tidak bisa dipakai di sini. Coba centang Mode simulasi, lalu mulai lagi."},{enableHighAccuracy:true,maximumAge:0,timeout:20000})}
 else $("st").textContent="Perangkat tidak mendukung GPS."}
function stopTrack(){clearInterval(tick);clearInterval(simT);if(watch!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watch);watch=null}
function finish(){stopTrack();var run={id:Date.now(),d:R.d,t:R.t,pts:R.pts.filter(function(_,i){return i%2==0||i==R.pts.length-1}),a:R.a,sp:R.sp};
 R.on=false;$("bStart").classList.remove("hide");$("bPause").classList.add("hide");$("bStop").classList.add("hide");$("st").textContent="Tekan Mulai Lari.";
 upd();showSum(run,true)}
var sRun=null;
function showSum(r,isNew){sRun=r;
 var A=AC[r.a||"lari"];$("sdate").textContent=A[0]+" "+A[1]+" · "+new Date(r.id).toLocaleString("id-ID",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
 var km=r.d/1000;$("s1").textContent=dur(r.t);$("s2").textContent=f2(km)+" km";$("s3").textContent=pace(km,r.t)+" /km";
 $("s4").textContent=r.t?(km/(r.t/3600)).toFixed(1).replace(".",",")+" km/j":"0 km/j";$("s5").textContent=Math.round(km*65*A[2])+" kkal";
 $("bSave").classList.toggle("hide",!isNew);$("bDel").textContent=isNew?"Buang":"Hapus";
 var sp=r.sp||[];$("spl").innerHTML=sp.length?'<div class="lbl" style="margin-bottom:4px">Split per km</div>'+sp.map(function(q,i){return'<div class="spl"><span>Km '+(i+1)+'</span><b>'+Math.floor(q/60)+":"+("0"+Math.round(q%60)).slice(-2)+' /km</b></div>'}).join(""):"";
 tab("sum");drawMap($("cv2"),r.pts,false)}
function tab(t){["rec","his","sta","sum"].forEach(function(i){$(i).classList.toggle("on",i==t)});
 document.querySelectorAll("nav button").forEach(function(b){b.classList.toggle("on",b.dataset.t==t)});
 if(t=="rec")redraw();if(t=="his")hist();if(t=="sta")stats()}
function hist(){var h=$("hl");if(!runs.length){h.innerHTML='<div class="empty">Belum ada lari. Yuk mulai lari pertamamu!</div>';return}
 h.innerHTML="";runs.slice().reverse().forEach(function(r){var d=document.createElement("div");d.className="card item";d.style.cursor="pointer";
  d.innerHTML="<div><b>"+AC[r.a||"lari"][0]+" "+f2(r.d/1000)+" km</b><br><span>"+new Date(r.id).toLocaleDateString("id-ID",{weekday:"short",day:"numeric",month:"short",year:"numeric"})+"</span></div><div style='text-align:right'><b style='font-size:15px'>"+dur(r.t)+"</b><br><span>"+pace(r.d/1000,r.t)+" /km</span></div>";
  d.onclick=function(){showSum(r,false)};h.appendChild(d)})}
function stats(){var km=0,t=0,cal=0;runs.forEach(function(r){km+=r.d/1000;t+=r.t;cal+=r.d/1000*65*AC[r.a||"lari"][2]});
 var best=0;runs.forEach(function(r){best=Math.max(best,r.d/1000)});
 $("sg").innerHTML=[["Total jarak",f2(km)+" km"],["Jumlah lari",runs.length],["Total waktu",dur(t)],["Pace rata-rata",pace(km,t)+" /km"],["Lari terjauh",f2(best)+" km"],["Kalori",Math.round(cal)+" kkal"]].map(function(a){return'<div class="card"><div class="lbl">'+a[0]+'</div><div class="v">'+a[1]+'</div></div>'}).join("");
 var days=[],now=new Date();now.setHours(0,0,0,0);
 for(var i=6;i>=0;i--){var s=now.getTime()-i*864e5,e=s+864e5,v=0;runs.forEach(function(r){if(r.id>=s&&r.id<e)v+=r.d/1000});days.push([new Date(s).toLocaleDateString("id-ID",{weekday:"short"}),v])}
 var mx=Math.max.apply(null,days.map(function(d){return d[1]}).concat([1]));
 $("bars").innerHTML=days.map(function(d){return'<div><i style="height:'+Math.round(d[1]/mx*80)+'px"></i>'+d[0]+'</div>'}).join("")}
$("bStart").onclick=startRun;
$("bPause").onclick=function(){R.pa=!R.pa;R.last=Date.now();$("bPause").textContent=R.pa?"Lanjut":"Jeda";$("st").textContent=R.pa?"Dijeda":"Berlari"};
$("bStop").onclick=finish;
$("bSave").onclick=function(){runs.push(sRun);save();tab("his")};
$("bDel").onclick=function(){if(sRun&&runs.indexOf(sRun)>-1){runs.splice(runs.indexOf(sRun),1);save()}tab(R.on?"rec":"his")};
document.querySelectorAll("nav button").forEach(function(b){b.onclick=function(){tab(b.dataset.t)}});
document.querySelectorAll("#acts button").forEach(function(b){b.onclick=function(){if(R.on)return;act=b.dataset.a;document.querySelectorAll("#acts button").forEach(function(x){x.classList.toggle("on",x==b)})}});
window.addEventListener("resize",function(){if($("rec").classList.contains("on"))redraw()});
setTimeout(redraw,50);
