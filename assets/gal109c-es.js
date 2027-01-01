(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'Ingrese la cantidad de integrantes del hogar.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'Ingrese el peso y el precio por gramo de plata.';
    var one=g*pr*(vat?1.18:1);
    return 'Integrantes del hogar: '+n+'. Por persona '+m(one)+', y en total '+m(one*n)+(vat?' con IVA incluido.':' sin IVA.');
  }
  var c=way==='three'?3:1;
  return 'Integrantes del hogar: '+n+'. Monedas de medio siclo: '+(n*c)+'. Total '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'Ingrese un costo por comida para obtener el total.';
  return 'Personas: '+n+', comidas: '+k+', extra: '+m(x)+'. Donación total '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='La copia no es compatible';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='Copiado';},function(){b.textContent='Error al copiar';});
});
run();
})();
