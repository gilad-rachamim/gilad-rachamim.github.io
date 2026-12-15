(function(w,d){var K='az-consent',S='az-consent-seen',v=null,box=null,t=0,tm=0;try{v=localStorage.getItem(K)}catch(e){}
var gpc=!!navigator.globalPrivacyControl,z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
var eu=/^(Europe\/|Atlantic\/(Canary|Madeira|Reykjavik|Azores|Faroe)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta))/.test(z);
function off(){w.azNo=1;w['ga-disable-G-4QR4583VST']=true}
if(v==='no'||gpc||(eu&&v!=='yes'))off();
function place(){if(!box)return;var h=0;[].forEach.call(d.querySelectorAll('.side'),function(e){var r=e.getBoundingClientRect();if(r.height&&getComputedStyle(e).position==='fixed'&&r.top>w.innerHeight/2&&r.top<w.innerHeight)h=Math.max(h,w.innerHeight-r.top)});box.style.bottom='calc('+(h+8)+'px + '+(h?'0px':'env(safe-area-inset-bottom,0px)')+')'}
function close(){if(!box)return;clearInterval(t);clearTimeout(tm);w.removeEventListener('resize',place);w.removeEventListener('scroll',sc);w.removeEventListener('pagehide',close);box.remove();box=null}
function busy(){return box&&(box.matches(':hover')||box.contains(d.activeElement))}
function hide(){if(busy())tm=setTimeout(hide,3000);else close()}
function sc(){if(w.scrollY>300&&!busy())close()}
function choose(x){v=x;try{localStorage.setItem(K,x)}catch(e){}close();if(x==='no')off();else if(w.azNo&&!gpc)location.reload()}
function show(auto){if(box||!d.body)return;var two=eu||!auto;
if(!d.getElementById('az-cs-css')){var c=d.createElement('style');c.id='az-cs-css';c.textContent='#az-cs{position:fixed;left:8px;z-index:60;box-sizing:border-box;max-width:min(260px,calc(100vw - 16px));display:flex;flex-wrap:wrap;align-items:center;gap:0 .5rem;margin:0;padding:2px 8px;background:#fff;color:#333;border:1px solid #bbb;border-radius:10px;box-shadow:0 1px 6px rgba(0,0,0,.14);font-size:12px;line-height:1.3;text-align:start}#az-cs a,#az-cs button{display:inline-flex;align-items:center;justify-content:center;min-width:28px;min-height:28px;margin:0;padding:0 2px;border:0;background:none;color:#0b4f8a;font:inherit;text-decoration:underline;cursor:pointer}#az-cs button.x{color:#444;text-decoration:none;font-size:14px}@media print{#az-cs{display:none!important}}';d.head.appendChild(c)}
box=d.createElement('div');box.id='az-cs';box.dir='rtl';box.setAttribute('role','region');box.setAttribute('aria-label','הסכמה למדידה');box.setAttribute('data-nosnippet','');
function B(x,tx){return '<button type="button" data-v="'+x+'">'+tx+'</button>'}
box.innerHTML='<span>'+(two?'למדוד כניסות?':'מודדים כניסות אנונימית.')+'</span><a href="cookies.html">פרטיות</a>'+(two?B('yes','כן')+B('no','לא'):B('no','לסרב')+'<button type="button" class="x" data-v="x" aria-label="סגירה">✕</button>');
box.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var x=b.getAttribute('data-v');if(x==='x')close();else choose(x)});
d.body.appendChild(box);place();t=setInterval(place,1000);w.addEventListener('resize',place);w.addEventListener('pagehide',close);
if(auto&&!eu){tm=setTimeout(hide,8000);w.addEventListener('scroll',sc,{passive:true})}}
d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-az-consent]')){e.preventDefault();close();show()}});
function start(){if(v==='yes'||v==='no'||gpc)return;try{if(localStorage.getItem(S))return;localStorage.setItem(S,'1')}catch(e){}show(1)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start()})(window,document);
