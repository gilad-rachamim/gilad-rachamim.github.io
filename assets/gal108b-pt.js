(function(){
var root=document.querySelector('[data-g108b]');if(!root)return;
var info=root.querySelector('.g108b-info'),score=root.querySelector('.g108b-score'),good=0,total=root.querySelectorAll('.g108b-q').length;
var nodes={};root.querySelectorAll('[data-k]').forEach(function(b){nodes[b.dataset.k]=b;});
function ups(k,set){(nodes[k].dataset.up||'').split(' ').forEach(function(u){if(u){set[u]=1;ups(u,set);}});return set;}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  var k=b.dataset.k;
  if(k){
    var set=ups(k,{});
    Object.keys(nodes).forEach(function(x){nodes[x].setAttribute('aria-pressed',x===k);nodes[x].classList.toggle('up',!!set[x]);});
    var names=Object.keys(nodes).filter(function(x){return set[x];}).map(function(x){return nodes[x].textContent;});
    info.textContent=b.textContent+': '+b.dataset.t+(names.length?' também pertence a: '+names.join(', ')+'.':'');
    return;
  }
  var q=b.closest('.g108b-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)good++;}
  var seen=root.querySelectorAll('.g108b-q[data-seen]').length;
  score.textContent=(ok?'Correto! ':'Não exatamente, tente de novo. ')+(ok&&q.dataset.why?q.dataset.why+'. ':'')+'Na primeira tentativa: '+good+' de '+seen+(seen===total?'. Você terminou.':'');
  q.appendChild(score);
});
})();
