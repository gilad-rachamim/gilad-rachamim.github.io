(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'Digite o número de integrantes da família.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'Digite o peso e o preço por grama da prata.';
    var one=g*pr*(vat?1.18:1);
    return 'Integrantes da família: '+n+'. Por pessoa '+m(one)+', e no total '+m(one*n)+(vat?' com IVA incluído.':' sem IVA.');
  }
  var c=way==='three'?3:1;
  return 'Integrantes da família: '+n+'. Moedas de meio shekel: '+(n*c)+'. Total '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'Digite um custo por refeição para obter o total.';
  return 'Pessoas: '+n+', refeições: '+k+', extra: '+m(x)+'. Total da doação '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='A cópia não é suportada';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='Copiado';},function(){b.textContent='Falha ao copiar';});
});
run();
})();
