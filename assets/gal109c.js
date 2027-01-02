(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'כתבו כמה בני בית.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'הזינו משקל ומחיר גרם כסף.';
    var one=g*pr*(vat?1.18:1);
    return 'בני בית: '+n+'. לאדם '+m(one)+', ובסך הכול '+m(one*n)+(vat?' כולל מע״מ.':' בלי מע״מ.');
  }
  var c=way==='three'?3:1;
  return 'בני בית: '+n+'. מטבעות של חצי שקל: '+(n*c)+'. סך הכול '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'הזינו עלות לסעודה וקבלו את הסכום.';
  return 'נפשות: '+n+', סעודות: '+k+', תוספת: '+m(x)+'. סך התרומה '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='ההעתקה לא נתמכת';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='הועתק';},function(){b.textContent='ההעתקה נכשלה';});
});
run();
})();
