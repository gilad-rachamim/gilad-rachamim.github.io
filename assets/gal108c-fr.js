(function(){
var root=document.querySelector('[data-g108c]');if(!root)return;
var info=root.querySelector('.g108c-info'),score=root.querySelector('.g108c-score'),right={},total=root.querySelectorAll('.g108c-q').length;
function pick(k){
  root.querySelectorAll('[data-part]').forEach(function(b){var on=b.dataset.part===k;b.setAttribute('aria-pressed',on);if(on)info.textContent=b.textContent+': '+b.dataset.t;});
  root.querySelectorAll('.g73-card>.g108c-svg [data-svg]').forEach(function(e){e.classList.toggle('hi',e.getAttribute('data-svg')===k);});
}
root.addEventListener('click',function(ev){
  var t=ev.target,s=t.closest('[data-svg]'),b=t.closest('button');
  if(s&&!t.closest('.g108c-print'))return pick(s.getAttribute('data-svg'));
  if(!b)return;
  if(b.dataset.part)return pick(b.dataset.part);
  if(b.classList.contains('g108c-print-btn')){document.body.classList.add('g108c-printing');window.print();return;}
  var q=b.closest('.g108c-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right.n=(right.n||0)+1;}
  var seen=root.querySelectorAll('.g108c-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+(right.n||0)+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108c-printing');});
})();
