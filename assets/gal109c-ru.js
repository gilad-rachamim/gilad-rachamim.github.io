(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'Укажите, сколько человек в семье.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'Введите вес и цену грамма серебра.';
    var one=g*pr*(vat?1.18:1);
    return 'Членов семьи: '+n+'. На человека '+m(one)+', всего '+m(one*n)+(vat?' с НДС.':' без НДС.');
  }
  var c=way==='three'?3:1;
  return 'Членов семьи: '+n+'. Монет по полшекеля: '+(n*c)+'. Всего '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'Введите стоимость трапезы и получите сумму.';
  return 'Человек: '+n+', трапез: '+k+', добавка: '+m(x)+'. Сумма пожертвования '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='Копирование не поддерживается';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='Скопировано';},function(){b.textContent='Не удалось скопировать';});
});
run();
})();
