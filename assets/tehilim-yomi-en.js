// תהילים יומי: מה קוראים היום לפי התאריך העברי (חלוקת החודש וחלוקת השבוע). בלי שרת, בלי שמירת נתונים.
(function(){
'use strict';
var MON=[[1,9],[10,17],[18,22],[23,28],[29,34],[35,38],[39,43],[44,48],[49,54],[55,59],[60,65],[66,68],[69,71],[72,76],[77,78],[79,82],[83,87],[88,89],[90,96],[97,103],[104,105],[106,107],[108,112],[113,118],[119,119],[119,119],[120,134],[135,139],[140,144],[145,150]];
var WEEK=[[1,29],[30,50],[51,72],[73,89],[90,106],[107,119],[120,150]];
var WDN=['First','Monday','Third','Wednesday','Thursday','Sixth','Shabbat'];
var WDP=['yom-rishon','yom-sheni','yom-shlishi','yom-revii','yom-chamishi','yom-shishi','shabat'];
function gem(n){var o=[[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'and'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']],s='';
 for(var i=0;i<o.length;i++){while(n>=o[i][0]){
  if(n===15){s+='15';n=0;break}if(n===16){s+='16';n=0;break}
  s+=o[i][1];n-=o[i][0];}}
 return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
function g2(n){return gem(n)}
function $(id){return document.getElementById(id)}
function info(d){
 var f=function(dt,o){return new Intl.DateTimeFormat('he-u-ca-hebrew-nu-latn',o).format(dt)};
 var dd=+f(d,{day:'numeric'});var n=new Date(d);n.setDate(n.getDate()+1);
 var nd=+f(n,{day:'numeric'});
 return{d:dd,len:nd===1?dd:30,wd:d.getDay(),txt:hkH(new Intl.DateTimeFormat('he-u-ca-hebrew-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),d)}}
function range(a,b){return a===b?'Chapter '+g2(a):'Chapters '+g2(a)+'–'+g2(b)}
function chips(a,b){var h='';for(var c=a;c<=b;c++)h+='<a href="/kodesh/tehillim/sefer/'+c+'/" aria-label="Chapter '+g2(c)+'">'+g2(c)+'</a>';return h}
function monthPart(d,len){
 if(d===25)return{t:'Chapter 119, verses 1–96',a:119,b:119};
 if(d===26)return{t:'Chapter 119, verses 97–176',a:119,b:119};
 if(d===29&&len===29)return{t:range(140,150)+' (in a 29-day month, add the portion for the 30th day)',a:140,b:150};
 var m=MON[d-1];return{t:range(m[0],m[1]),a:m[0],b:m[1]}}
function show(d,len,wd,label){
 var mp=monthPart(d,len),w=WEEK[wd];
 $('ty-date').textContent=label;
 $('ty-month-t').textContent='Day '+gem(d)+' of the month: '+mp.t;
 $('ty-month-c').innerHTML=chips(mp.a,mp.b);
 $('ty-week-t').textContent='Day '+WDN[wd]+': '+range(w[0],w[1]);
 $('ty-week-l').href='/kodesh/tehillim/sefer/'+WDP[wd]+'/';
 $('ty-week-c').innerHTML=chips(w[0],Math.min(w[1],w[0]+13))+(w[1]-w[0]>13?'<a href="/kodesh/tehillim/sefer/'+WDP[wd]+'/" class="more">More…</a>':'');
}
function today(){var t=new Date(),i=info(t);window.__tyI=i;show(i.d,i.len,i.wd,i.txt);}
function init(){
 var sel=$('ty-day'),h='';
 for(var d=1;d<=30;d++)h+='<option value="'+d+'">'+gem(d)+'</option>';
 sel.innerHTML='<option value="">Today</option>'+h;
 sel.addEventListener('change',function(){
  if(!sel.value){today();return}
  var i=window.__tyI,d=+sel.value;show(d,30,i.wd,'Day '+gem(d)+' of the Hebrew month');
  if(window.toolUsed)window.toolUsed('tehilim_yomi',{how:'day'});
 });
 var w=$('ty-wa');
 w.addEventListener('click',function(){
  var m=$('ty-month-t').textContent;
  var t='Daily Psalms – '+$('ty-date').textContent+'\n'+m+'\nhttps://hakelim.com/kodesh/tehilim-yomi/';
  window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
  if(window.toolUsed)window.toolUsed('tehilim_yomi',{how:'wa'});
 });
 today();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* תאריך עברי באותיות: היום והשנה (בלי האלפים) */
function hkH(f, d) {
  var g = function (n) { var o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'and', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], h = ['', 'ק', 'ר', 'ש', 'ת'], s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += h[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += '15'; else if (n === 16) s += '16'; else s += t[Math.floor(n / 10)] + o[n % 10];
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1); };
  return f.formatToParts(d).map(function (p) { return p.type === 'day' ? g(+p.value) : p.type === 'year' ? g(+p.value % 1000) : p.value; }).join('');
}
