(function(){
var root=document.querySelector('[data-g108f]');if(!root)return;
function $(s){return root.querySelector(s)}
function all(s){return root.querySelectorAll(s)}

/* גאות ושפל: ציר הבליטה = שקלול השמש והירח בזווית כפולה */
var day=$('.g108f-day'),hour=$('.g108f-hour');
if(day){
  var S=0.45;
  var draw=function(){
    var th=day.value/29.5*2*Math.PI,x=S+Math.cos(2*th),y=Math.sin(2*th),A=Math.hypot(x,y),ax=Math.atan2(y,x)/2;
    var deg=function(r){return 180-r*180/Math.PI};
    $('.g108f-water').setAttribute('rx',(72+14*A).toFixed(1));
    $('.g108f-water').setAttribute('ry',(72-5*A).toFixed(1));
    $('.g108f-water').setAttribute('transform','rotate('+deg(ax).toFixed(1)+' 190 160)');
    var m=Math.PI+th;
    $('.g108f-moon').setAttribute('cx',(190+125*Math.cos(m)).toFixed(1));
    $('.g108f-moon').setAttribute('cy',(160-125*Math.sin(m)).toFixed(1));
    var p=hour.value/24*2*Math.PI;
    $('.g108f-you').setAttribute('cx',(190+56*Math.cos(p)).toFixed(1));
    $('.g108f-you').setAttribute('cy',(160-56*Math.sin(p)).toFixed(1));
    var lvl=Math.cos(2*(p-(Math.PI+ax)));
    var d=+day.value,ph=(d<3||d>27)?'Innée':(d>12&&d<18)?'Pleine lune':(Math.abs(d-7.5)<2.5||Math.abs(d-22)<2.5)?'Demi-lune':'Entre les deux';
    $('.g108f-tinfo').textContent='Jour '+d+' du mois ('+ph+'): '+(lvl>0.5?'C\'est la marée haute sur votre plage':lvl<-0.5?'C\'est la marée basse sur votre plage':'L\'eau sur votre plage est à mi-marée')+
      '. La différence entre marée haute et marée basse '+(A>1.25?'Grande':A<0.8?'Diminue':'Moyenne')+'.';
  };
  day.addEventListener('input',draw);hour.addEventListener('input',draw);draw();
}

/* יבשות */
var groups={'7':[],'6a':[['eu','as']],'6b':[['na','sa']],'5a':[['eu','as'],['na','sa']],'5b':[['eu','as','af']],'4':[['eu','as','af'],['na','sa']]};
var colors={na:'#ffb74d',sa:'#81c784',eu:'#64b5f6',af:'#ffd54f',as:'#e57373',oc:'#ba68c8',an:'#e0e0e0'};
var info=$('.g108f-info'),game=null,good=0,tries=0;
function names(k){var b=$('[data-k="'+k+'"]');return b?b.textContent:k}
function mark(k){all('.g108f-map [data-c]').forEach(function(e){e.classList.toggle('hi',e.dataset.c===k)})}
function method(m){
  all('[data-m]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});
  var col={};Object.keys(colors).forEach(function(k){col[k]=colors[k]});
  groups[m].forEach(function(g){g.forEach(function(k){col[k]=colors[g[g.length-1]]})});
  all('.g108f-map [data-c]').forEach(function(e){e.setAttribute('fill',col[e.dataset.c])});
  var b=$('[data-m="'+m+'"]');$('.g108f-minfo').textContent=b.dataset.t;
}
function ask(){
  if(!game.length){$('.g108f-game').textContent='Terminé ! '+good+' réussites sur '+tries+' essais.';game=null;return}
  $('.g108f-game').textContent='Cliquez sur la carte : '+names(game[0])+'. '+good+' sur '+tries;
}
function choose(k){
  if(game){
    tries++;
    if(k===game[0]){good++;game.shift();mark(k);ask()}
    else $('.g108f-game').textContent='C\'est '+names(k)+'. Cherchez '+names(game[0])+'.';
    return;
  }
  mark(k);var b=$('[data-k="'+k+'"]');info.textContent=b.textContent+': '+b.dataset.t;
  all('[data-k]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
}
if(info)method('7');

root.addEventListener('click',function(ev){
  var t=ev.target,c=t.closest('.g108f-map [data-c]'),b=t.closest('button');
  if(c)return choose(c.dataset.c);
  if(!b)return;
  if(b.dataset.k)return choose(b.dataset.k);
  if(b.dataset.m)return method(b.dataset.m);
  if(b.classList.contains('g108f-start')){
    game=Object.keys(colors).map(function(k){return[Math.random(),k]}).sort(function(a,z){return a[0]-z[0]}).map(function(a){return a[1]});
    good=0;tries=0;info.textContent='';mark('');ask();return;
  }
  if(b.classList.contains('g108f-print-btn')){document.body.classList.add('g108f-printing');window.print();return}
  var q=b.closest('.g108f-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no')});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)q.dataset.first=1}
  var seen=all('.g108f-q[data-seen]').length,n=all('.g108f-q[data-first]').length;
  $('.g108f-score').textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+n+' sur '+seen+(seen===all('.g108f-q').length?'. Vous avez répondu à toutes les questions.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108f-printing')});
})();
