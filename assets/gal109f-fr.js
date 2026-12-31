(function(){
var root=document.querySelector('[data-g109f]');if(!root)return;
var info=root.querySelector('.g109f-info'),cmp=root.querySelector('.g109f-cmp'),count=root.querySelector('.g109f-count'),score=root.querySelector('.g109f-score'),right=0,total=root.querySelectorAll('.g109f-q').length;
function press(sel,b){root.querySelectorAll(sel).forEach(function(x){x.setAttribute('aria-pressed',x===b);});}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.per){press('[data-per]',b);var n=0;root.querySelectorAll('[data-p]').forEach(function(r){r.hidden=b.dataset.per!=='all'&&r.dataset.p!==b.dataset.per;if(!r.hidden)n++;});count.textContent='Affichage de '+n+' noms.';return;}
  if(b.dataset.t){press('[data-t]',b);info.textContent=b.textContent+'. '+b.dataset.t;return;}
  if(b.dataset.c){press('[data-c]',b);cmp.textContent=b.textContent+'. Athènes : '+b.dataset.c+'. Sparte : '+b.dataset.s+'.';return;}
  var q=b.closest('.g109f-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=root.querySelectorAll('.g109f-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+right+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
})();
