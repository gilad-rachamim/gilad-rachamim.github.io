// הנגן שהלקוח מטמיע באתר שלו (iframe). הטקסט נבנה מהכתוביות, והמשפט שנשמע מודגש.
const esc = s => String(s || '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CREDIT = 'קריינות ממוחשבת בקולו של גילעד רחמים';

export function playerPage(d) {
  const body = !d ? '<p>ההקלטה לא זמינה.</p>' : `${d.title ? `<h1>${esc(d.title)}</h1>` : ''}
<audio id="a" controls preload="metadata" src="/m/${d.token}/a.mp3"></audio>
<div id="t" data-srt="${d.srt ? `/m/${d.token}/a.srt` : ''}"></div>`;
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d?.title || 'הקראה')}</title><style>
:root{color-scheme:light dark}body{margin:0;padding:12px;font:17px/1.6 system-ui,Arial,sans-serif;background:Canvas;color:CanvasText;display:flex;flex-direction:column;height:100vh;box-sizing:border-box;gap:8px}
h1{font-size:1.05rem;margin:0}audio{width:100%;flex:none}#t{flex:1;overflow:auto;min-height:0}
#t button{display:inline;font:inherit;color:inherit;background:none;border:0;padding:0 2px;cursor:pointer;text-align:start;border-radius:4px}
#t button.on{background:#ffd54a;color:#111}footer{font-size:.8rem;flex:none}a{color:LinkText}
</style></head><body>${body}
<footer>${CREDIT} · <a href="https://hakelim.com/kelim/tochen/hakraa/hazmana/?utm_source=nagan&utm_medium=embed" target="_blank" rel="noopener">להזמנת הקראה</a></footer>
<script>
(function(){var a=document.getElementById('a'),t=document.getElementById('t');if(!a||!t||!t.dataset.srt)return;
function sec(s){var p=s.trim().replace(',','.').split(':');return +p[0]*3600+ +p[1]*60+ +p[2]}
fetch(t.dataset.srt).then(function(r){return r.ok?r.text():''}).then(function(x){
var cues=x.replace(/\\r/g,'').replace(/^\\uFEFF/,'').split(/\\n\\n+/).map(function(b){var l=b.split('\\n'),i=l.findIndex(function(v){return v.indexOf('-->')>0});
if(i<0)return null;var m=l[i].split('-->'),e=document.createElement('button');e.type='button';e.textContent=l.slice(i+1).join(' ')+' ';var s=sec(m[0]);
e.onclick=function(){a.currentTime=s;a.play()};t.appendChild(e);return{s:s,e:sec(m[1]),el:e}}).filter(Boolean),cur=null;
a.addEventListener('timeupdate',function(){var c=cues.find(function(q){return a.currentTime>=q.s&&a.currentTime<q.e+.35});
if(!c||c===cur)return;if(cur)cur.el.classList.remove('on');cur=c;c.el.classList.add('on');
t.scrollTop=c.el.offsetTop-t.offsetTop-t.clientHeight/3})})})();
</script></body></html>`;
}
