(function(){
var root=document.querySelector('[data-g109g]');if(!root)return;
var score=root.querySelector('.g109g-score'),total=root.querySelectorAll('.g109g-q').length,right=0;
function show(k){
  root.querySelectorAll('[data-node]').forEach(function(n){if(n.dataset.node===k)n.hidden=false;});
  root.querySelectorAll('[data-res]').forEach(function(r){r.hidden=r.dataset.res!==k;});
}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.go){
    var node=b.closest('[data-node]');
    node.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    if(node.dataset.node==='start')root.querySelectorAll('[data-node]:not([data-node=start])').forEach(function(n){n.hidden=true;});
    return show(b.dataset.go);
  }
  if('reset' in b.dataset){
    root.querySelectorAll('[data-node]').forEach(function(n){n.hidden=n.dataset.node!=='start';});
    root.querySelectorAll('[data-node] button').forEach(function(x){x.removeAttribute('aria-pressed');});
    return show('');
  }
  if(b.dataset.f){
    var g=b.closest('[data-group]');
    g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    root.querySelectorAll('[data-list="'+g.dataset.group+'"]>li').forEach(function(li){li.hidden=b.dataset.f!=='all'&&li.dataset.c!==b.dataset.f;});
    return;
  }
  var q=b.closest('.g109g-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=root.querySelectorAll('.g109g-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+right+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
})();
