(function(){
var root=document.querySelector('[data-g108g]');if(!root)return;
var info=root.querySelector('.g108g-info'),score=root.querySelector('.g108g-score'),right=0,total=root.querySelectorAll('.g108g-q').length;
var inp=root.querySelector('.g108g-in'),out=root.querySelector('.g108g-out');
if(inp){
  var map=JSON.parse(inp.dataset.map);
  inp.addEventListener('input',function(){
    var s=Array.from(inp.value).map(function(c){return map[c]||(c===' '?'\u2003':'');}).join('');
    out.textContent=s||'Tapez des lettres hébraïques';
  });
}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.t){
    root.querySelectorAll('[data-t]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    info.textContent=b.textContent+'. '+b.dataset.t;return;
  }
  if(b.classList.contains('g108g-print-btn')){document.body.classList.add('g108g-printing');window.print();return;}
  var q=b.closest('.g108g-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=root.querySelectorAll('.g108g-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+right+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108g-printing');});
})();
