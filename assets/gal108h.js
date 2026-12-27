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
    if(!p||!e){pickMsg.textContent='בחרו גם '+(p?'ניסיון.':'מקום.');return;}
    var k=p==='warm'?'nepenthes':p==='out'?(e==='new'?'sarracenia':'dionaea'):(e==='new'?'drosera':'dionaea');
    show(k);pickMsg.textContent='ההצעה שלנו: '+root.querySelector('[data-plant="'+k+'"]').textContent+(p==='warm'&&e==='new'?'. שימו לב: הוא דורש חום ולחות קבועים.':'.');return;
  }
  if(d.cere){press('data-cere',d.cere);root.querySelector('.g108h-sex').textContent={blue:'כנראה זכר.',brown:'כנראה נקבה.',pink:'אצל בוגרים ורוד בהיר מתאים לרוב לנקבה, אבל אצל צעירים וחלק מהזנים גם לזכר.',young:'אצל צעירים קשה לקבוע. חכו כמה חודשים או שאלו וטרינר.'}[d.cere];return;}
  if(b.classList.contains('g108h-print-btn')){document.body.classList.add('g108h-printing');window.print();}
});
root.addEventListener('change',function(){
  var c=root.querySelector('.g108h-count');if(!c)return;
  c.textContent='סימנתם '+root.querySelectorAll('[data-gear]:checked').length+' מתוך '+root.querySelectorAll('[data-gear]').length+' פריטים.';
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108h-printing');});
})();
