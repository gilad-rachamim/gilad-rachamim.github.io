(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'Enter the number of household members.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'Enter the weight and the price per gram of silver.';
    var one=g*pr*(vat?1.18:1);
    return 'Household members: '+n+'. Per person '+m(one)+', and in total '+m(one*n)+(vat?' including VAT.':' without VAT.');
  }
  var c=way==='three'?3:1;
  return 'Household members: '+n+'. Half-shekel coins: '+(n*c)+'. Total '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'Enter a cost per meal to get the total.';
  return 'People: '+n+', meals: '+k+', extra: '+m(x)+'. Total donation '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='Copying isn\'t supported';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='Copied';},function(){b.textContent='Copying failed';});
});
run();
})();
