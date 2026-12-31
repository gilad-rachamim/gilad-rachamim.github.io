(function(){
"use strict";
var R=Math.PI/180,$=function(i){return document.getElementById(i)};
function s(d){return Math.sin(d*R)}
/* Meeus, Astronomical Algorithms ch.49; q: 0 new,1 first,2 full,3 last. returns UTC ms */
function phaseTime(k0,q){
 var k=k0+q/4,T=k/1236.85,J=2451550.09766+29.530588861*k+0.00015437*T*T-0.00000015*T*T*T,
 E=1-0.002516*T-0.0000074*T*T,M=2.5534+29.1053567*k-0.0000014*T*T,N=201.5643+385.81693528*k+0.0107582*T*T,
 F=160.7108+390.67050284*k-0.0016118*T*T,O=124.7746-1.56375588*k+0.0020672*T*T,c;
 if(q===0||q===2){var f=q===2;
  c=(f?-0.40614:-0.4072)*s(N)+(f?0.17302:0.17241)*E*s(M)+(f?0.01614:0.01608)*s(2*N)+(f?0.01043:0.01039)*s(2*F)
  +(f?0.00734:0.00739)*E*s(N-M)-(f?0.00515:0.00514)*E*s(N+M)+(f?0.00209:0.00208)*E*E*s(2*M)-0.00111*s(N-2*F)-0.00057*s(N+2*F)
  +0.00056*E*s(2*N+M)-0.00042*s(3*N)+0.00042*E*s(M+2*F)+0.00038*E*s(M-2*F)-0.00024*E*s(2*N-M)-0.00017*s(O)-0.00007*s(N+2*M);
 }else{
  c=-0.62801*s(N)+0.17172*E*s(M)-0.01183*E*s(N+M)+0.00862*s(2*N)+0.00804*s(2*F)+0.00454*E*s(N-M)+0.00204*E*E*s(2*M)
  -0.0018*s(N-2*F)-0.0007*s(N+2*F)-0.0004*s(3*N)-0.00034*E*s(2*N-M)+0.00032*E*s(M+2*F)+0.00032*E*s(M-2*F)
  -0.00028*E*E*s(N+2*M)+0.00027*E*s(2*N+M)-0.00017*s(O);
  var W=0.00306-0.00038*E*Math.cos(M*R)+0.00026*Math.cos(N*R)-0.00002*Math.cos((N-M)*R)+0.00002*Math.cos((N+M)*R)+0.00002*Math.cos(2*F*R);
  c+=q===1?W:-W;
 }
 return (J+c-2440587.5)*86400000-70000;
}
function events(t){var k=Math.floor((t/86400000+2440587.5-2451550.09766)/29.530588861),a=[];
 for(var i=k-2;i<=k+2;i++)for(var q=0;q<4;q++)a.push({t:phaseTime(i,q),q:q});return a}
function illum(t){var T=(t/86400000+2440587.5-2451545)/36525,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,N=134.9633964+477198.8675055*T,
 i=180-D-6.289*s(N)+2.1*s(M)-1.274*s(2*D-N)-0.658*s(2*D)-0.214*s(2*N)-0.11*s(D);return (1+Math.cos(i*R))/2}
var TZ="Asia/Jerusalem";
var dayF=new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
var fullF=new Intl.DateTimeFormat("fr-FR",{timeZone:TZ,weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"});
var hebF;try{hebF=new Intl.DateTimeFormat("he-IL-u-ca-hebrew",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"})}catch(e){}
var NAMES=["Nouvelle lune (molad)","Premier quartier","Pleine lune","Dernier quartier"],SHORT=["Innée","Trimestre 1","Totale","Trimestre 4"],
 BETWEEN=["Croissant","Gibbeuse croissante","Gibbeuse décroissante","Croissant décroissant"];
function info(iso){
 var p=iso.split("-"),t=Date.UTC(+p[0],p[1]-1,+p[2],19),ev=events(t),prev=null,main=null,age=0,nn=null,nf=null;
 ev.sort(function(a,b){return a.t-b.t});
 ev.forEach(function(e){
  if(dayF.format(e.t)===iso)main=e;
  if(e.t<=t){prev=e;if(e.q===0)age=(t-e.t)/86400000}
  else{if(e.q===0&&!nn)nn=e;if(e.q===2&&!nf)nf=e}});
 var il=illum(t),wax=prev.q<2,name=main?NAMES[main.q]:BETWEEN[prev.q];
 return{il:il,wax:wax,name:name,main:main,age:age,nn:nn,nf:nf,t:t}
}
function svg(il,wax){
 var r=48,rx=Math.abs(1-2*il)*r,outer=wax?1:0,term=(il>0.5)===wax?1:0;
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#27304a"/><path fill="#fff3b0" d="M50 2A48 48 0 0 '+outer+' 50 98A'+rx.toFixed(2)+' 48 0 0 '+term+' 50 2Z"/><circle cx="50" cy="50" r="48" fill="none" stroke="#8892b0" stroke-width="1.5"/></svg>'
}
function copy(btn,txt){if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){btn.textContent="Copié"},function(){btn.textContent="Non copié"})}
function moon(){
 var inp=$("g110d-date"),out=document.querySelector(".g110d-out"),cur=dayF.format(Date.now()),view=cur.slice(0,7),text="";
 function show(){
  var x=info(cur),pct=Math.round(x.il*100),heb=hebF?hebF.format(x.t):"";
  $("g110d-pic").innerHTML=svg(x.il,x.wax);
  var d=cur.split("-").reverse().join(".");
  out.innerHTML="<b>"+x.name+"</b><br>"+d+(heb?" · "+heb:"")+"<br>Éclairement : "+pct+"% · Âge de la lune : "+x.age.toFixed(1)+" jours"
   +"<br>Prochaine nouvelle lune : "+fullF.format(x.nn.t)+"<br>Prochaine pleine lune : "+fullF.format(x.nf.t);
  text="Calendrier lunaire "+d+": "+x.name+", éclairement "+pct+"%. https://hakelim.com/limudim/mofaei-hayareach/";
  cal();
 }
 function cal(){
  var p=view.split("-"),y=+p[0],m=+p[1],first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),n=new Date(Date.UTC(y,m,0)).getUTCDate(),h="";
  "LMMJVSD".split("").forEach(function(d){h+='<span class="h">'+d+'׳</span>'});
  for(var i=0;i<first;i++)h+="<span></span>";
  for(var d=1;d<=n;d++){var iso=view+"-"+(d<10?"0":"")+d,x=info(iso);
   h+='<button type="button" data-d="'+iso+'"'+(iso===cur?' class="on"':'')+' title="'+x.name+'">'+d+svg(x.il,x.wax)+(x.main?"<small>"+SHORT[x.main.q]+"</small>":"")+"</button>"}
  $("g110d-cal").innerHTML=h;
  $("g110d-month").textContent=new Intl.DateTimeFormat("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"}).format(Date.UTC(y,m-1,1));
 }
 function step(k){var p=view.split("-"),d=new Date(Date.UTC(+p[0],+p[1]-1+k,1));view=d.toISOString().slice(0,7);cal()}
 inp.value=cur;
 inp.addEventListener("change",function(){if(/^(19|20|21)\d\d-\d\d-\d\d$/.test(inp.value)){cur=inp.value;view=cur.slice(0,7);show()}});
 $("g110d-prev").addEventListener("click",function(){step(-1)});
 $("g110d-next").addEventListener("click",function(){step(1)});
 $("g110d-cal").addEventListener("click",function(e){var b=e.target.closest("button[data-d]");if(b){cur=b.getAttribute("data-d");inp.value=cur;show()}});
 var cb=document.querySelector(".g110d-copy");cb.addEventListener("click",function(){copy(cb,text)});
 show();
}
var U={len:[["Millimètre",.001],["Centimètre",.01],["Mètre",1],["Kilomètre",1000],["Pouce",.0254],["regel (jambe)",.3048],["Yard",.9144],["Email",1609.344]],
 mass:[["Milligramme",.001],["Grammes",1],["Kilogramme",1000],["Ton",1e6],["Once",28.349523125],["Livre",453.59237]],
 vol:[["Millilitre (cc)",.001],["Un litre",1],["Mètre cube",1000]],
 area:[["cm²",.0001],["m²",1],["Dounam",1000],["Hectare",10000],["km²",1e6]],
 time:[["secondes",1],["Minutes",60],["Heures",3600],["jours",86400],["Chavouot",604800]]};
function fmt(v){if(v===0)return"0";if(Math.abs(v)<1e-6||Math.abs(v)>=1e15)return v.toExponential(4);return Number(v.toPrecision(8)).toLocaleString("en-US",{maximumFractionDigits:10})}
/* practice: [from, to, factor] - answer = n*factor */
var Q=[["Mètres","Centimètres",100],["Kilomètres","Mètres",1000],["Centimètres","Millimètres",10],["Kilogramme","Grammes",1000],["Litres","Millilitre",1000],["Heures","Minutes",60],["Minutes","secondes",60],["Dounam","m²",1000],["jours","Heures",24]];
function unit(){
 var cat=$("g110d-cat"),val=$("g110d-val"),from=$("g110d-from"),res=document.querySelector(".g110d-res"),q=null;
 function fill(){from.innerHTML=U[cat.value].map(function(u,i){return'<option value="'+i+'">'+u[0]+"</option>"}).join("");
  from.value={len:2,mass:2,vol:1,area:1,time:2}[cat.value];calc()}
 function calc(){var v=parseFloat(val.value),L=U[cat.value],f=L[from.value];
  if(!isFinite(v)){res.textContent="Saisissez un nombre.";return}
  res.innerHTML="<b>"+fmt(v)+" "+f[0]+" égaux :</b><br>"+L.filter(function(u){return u!==f}).map(function(u){return fmt(v*f[1]/u[1])+" "+u[0]}).join("<br>")}
 cat.addEventListener("change",fill);from.addEventListener("change",calc);val.addEventListener("input",calc);
 $("g110d-new").addEventListener("click",function(){
  var e=Q[Math.random()*Q.length|0],n=1+(Math.random()*12|0),back=Math.random()<.4;
  q=back?{ask:n*e[2],from:e[1],to:e[0],a:n,how:"Diviser par "+e[2]}:{ask:n,from:e[0],to:e[1],a:n*e[2],how:"Multiplier par "+e[2]};
  $("g110d-q").textContent="Combien de "+q.to+" y a-t-il dans "+q.ask+" "+q.from+"?";$("g110d-ans").value="";$("g110d-fb").textContent=""});
 $("g110d-check").addEventListener("click",function(){
  var a=parseFloat($("g110d-ans").value),fb=$("g110d-fb");
  if(!q){fb.textContent="Cliquez d'abord sur Nouvel exercice.";return}
  if(!isFinite(a)){fb.textContent="Écrivez une réponse.";return}
  fb.textContent=Math.abs(a-q.a)<1e-9?"Correct ! "+q.how+".":"Pas encore. "+q.how+", et la réponse est "+q.a+"."});
 var pb=document.querySelector(".g110d-pbtn");
 pb.addEventListener("click",function(){document.body.classList.add("g110d-printing");window.print()});
 window.addEventListener("afterprint",function(){document.body.classList.remove("g110d-printing")});
 fill();
}
if(typeof module!=="undefined")module.exports={phaseTime:phaseTime,illum:illum,info:info};
else{if($("g110d-date"))moon();if($("g110d-cat"))unit()}
})();
