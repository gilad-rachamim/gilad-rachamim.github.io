(function(){
var root=document.querySelector('[data-g110g]');if(!root)return;
function all(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
var sheet=root.querySelector('.g110g-sheet');
if(sheet){
  var mode=root.querySelector('#g110g-mode'),boxes=all('.g110g-pick input'),line=root.querySelector('.g110g-for');
  var show=function(){
    boxes.forEach(function(b){sheet.querySelector('[data-k="'+b.value+'"]').hidden=!b.checked;});
    var n=root.querySelector('#g110g-name').value.trim(),m=root.querySelector('#g110g-mom').value.trim();
    line.hidden=!n;
    line.textContent=n?'Pour garder '+n+(m?' '+root.querySelector('#g110g-sex').value+' '+m:''):'';
  };
  mode.addEventListener('change',function(){
    var want=mode.value.split(',');
    boxes.forEach(function(b){b.checked=want.indexOf(b.value)>-1;});
    show();
  });
  root.addEventListener('input',show);
  root.addEventListener('change',function(e){if(e.target!==mode)show();});
  root.querySelector('.g110g-print').addEventListener('click',function(){window.print();});
  show();
}
var quiz=root.querySelector('.g110g-quiz');
if(quiz){
  all('.g110g-ev').forEach(function(b){b.addEventListener('click',function(){
    var box=b.nextElementSibling;box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden));
  });});
  var qs=all('.g110g-q'),score=root.querySelector('.g110g-score'),right=0,done=0;
  qs.forEach(function(q){q.addEventListener('click',function(e){
    var o=e.target.closest('.g110g-o');if(!o||q.dataset.done)return;
    q.dataset.done='1';done++;
    var a=q.dataset.a,ok=o.dataset.i===a,fb=q.querySelector('.g110g-fb');
    if(ok)right++;else o.classList.add('no');
    q.querySelector('.g110g-o[data-i="'+a+'"]').classList.add('ok');
    fb.textContent=(ok?'Correct. ':'Pas tout à fait. ')+fb.dataset.why;
    score.textContent='Vous avez répondu correctement le '+right+' sur '+done+(done===qs.length?'. Vous avez terminé.':'.');
  });});
  root.querySelector('.g110g-reset').addEventListener('click',function(){
    right=done=0;score.textContent='';
    qs.forEach(function(q){delete q.dataset.done;q.querySelector('.g110g-fb').textContent='';
      Array.prototype.forEach.call(q.querySelectorAll('.g110g-o'),function(o){o.classList.remove('ok','no');});});
  });
}
})();
