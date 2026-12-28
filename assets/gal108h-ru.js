(function(){
var root=document.querySelector('[data-g108h]');if(!root)return;
var sel={},pickMsg=root.querySelector('.g108h-pick');
function press(a,v){root.querySelectorAll('['+a+']').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute(a)===v);});}
function show(k){press('data-plant',k);root.querySelectorAll('[data-card]').forEach(function(c){c.hidden=c.dataset.card!==k;});}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.plant)return show(d.plant);
  if(d.place||d.exp){
    var a=d.place?'data-place':'data-exp';press(a,d.place||d.exp);sel[a]=d.place||d.exp;
    var p=sel['data-place'],e=sel['data-exp'];
    if(!p||!e){pickMsg.textContent='Укажите ещё '+(p?'опыт.':'место.');return;}
    var k=p==='warm'?'nepenthes':p==='out'?(e==='new'?'sarracenia':'dionaea'):(e==='new'?'drosera':'dionaea');
    show(k);pickMsg.textContent='Наш совет: '+root.querySelector('[data-plant="'+k+'"]').textContent+(p==='warm'&&e==='new'?'. Обратите внимание: ему нужны постоянные тепло и влажность.':'.');return;
  }
  if(d.cere){press('data-cere',d.cere);root.querySelector('.g108h-sex').textContent={blue:'Вероятно, самец.',brown:'Вероятно, самка.',pink:'У взрослых светло-розовый цвет обычно говорит о самке, но у молодых птиц и некоторых разновидностей так бывает и у самцов.',young:'У молодых определить трудно. Подождите несколько месяцев или спросите ветеринара.'}[d.cere];return;}
  if(b.classList.contains('g108h-print-btn')){document.body.classList.add('g108h-printing');window.print();}
});
root.addEventListener('change',function(){
  var c=root.querySelector('.g108h-count');if(!c)return;
  c.textContent='Отмечено: '+root.querySelectorAll('[data-gear]:checked').length+' из '+root.querySelectorAll('[data-gear]').length+' пунктов.';
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108h-printing');});
})();
