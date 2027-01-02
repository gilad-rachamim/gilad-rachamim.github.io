(function(){
var root=document.querySelector('[data-g109a]');if(!root)return;
var info=root.querySelector('.g109a-info'),score=root.querySelector('.g109a-score'),mag=root.querySelector('.g109a-mag'),right=0,total=root.querySelectorAll('.g109a-q').length;
function fmt(n){return n>=100?Math.round(n).toLocaleString('es-ES'):String(Math.round(n*10)/10);}
function calc(){
  var a=parseFloat(root.querySelector('#g109a-m1').value),b=parseFloat(root.querySelector('#g109a-m2').value);
  if(isNaN(a)||isNaN(b)||a<0||a>10||b<0||b>10){mag.textContent='Escriba dos números del 0 al 10.';return;}
  if(a===b){mag.textContent='Las dos magnitudes son idénticas.';return;}
  var hi=Math.max(a,b),lo=Math.min(a,b),d=hi-lo;
  mag.textContent='Sismo '+hi+' comparado con '+lo+': la sacudida es mayor por un factor de '+fmt(Math.pow(10,d))+', y la energía por un factor de '+fmt(Math.pow(10,1.5*d))+', aproximadamente.';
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
  score.textContent=(ok?'¡Correcto! ':'No es correcto, intente de nuevo. ')+'Al primer intento: '+right+' de '+seen+(seen===total?'. Ha terminado todas las preguntas.':'');
});
})();
