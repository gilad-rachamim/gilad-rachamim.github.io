(function(){
var root=document.querySelector('[data-g109a]');if(!root)return;
var info=root.querySelector('.g109a-info'),score=root.querySelector('.g109a-score'),mag=root.querySelector('.g109a-mag'),right=0,total=root.querySelectorAll('.g109a-q').length;
function fmt(n){return n>=100?Math.round(n).toLocaleString('fr-FR'):String(Math.round(n*10)/10);}
function calc(){
  var a=parseFloat(root.querySelector('#g109a-m1').value),b=parseFloat(root.querySelector('#g109a-m2').value);
  if(isNaN(a)||isNaN(b)||a<0||a>10||b<0||b>10){mag.textContent='Saisissez deux nombres de 0 à 10.';return;}
  if(a===b){mag.textContent='Les deux grandeurs sont identiques.';return;}
  var hi=Math.max(a,b),lo=Math.min(a,b),d=hi-lo;
  mag.textContent='Séisme '+hi+' comparé à '+lo+' : la secousse est plus forte d\'un facteur '+fmt(Math.pow(10,d))+', et l\'énergie d\'un facteur '+fmt(Math.pow(10,1.5*d))+', environ.';
}
if(mag)root.addEventListener('input',calc);
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.t){root.querySelectorAll('[data-t]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});info.textContent=b.textContent+'. '+b.dataset.t;return;}
  var q=b.closest('.g109a-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=root.querySelectorAll('.g109a-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+right+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
})();
