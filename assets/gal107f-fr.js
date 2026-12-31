(function(){
var root=document.querySelector('[data-g107f]');if(!root)return;
var score=root.querySelector('.g107f-score'),good=0,total=root.querySelectorAll('.g107f-q').length;
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.cat){
    root.querySelectorAll('[data-cat]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    root.querySelectorAll('.g107f-card').forEach(function(c){c.hidden=b.dataset.cat!=='all'&&c.dataset.c!==b.dataset.cat;});
    return;
  }
  if(b.classList.contains('g107f-print-btn')){document.body.classList.add('g107f-printing');window.print();return;}
  var q=b.closest('.g107f-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)good++;}
  var seen=root.querySelectorAll('.g107f-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+good+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g107f-printing');});
})();
