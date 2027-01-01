(function(){
var root=document.querySelector('[data-g109c] [data-calc]');if(!root)return;
var out=root.querySelector('.g109c-out');
function v(id){var n=parseFloat(document.getElementById(id).value);return n>0?n:0;}
function m(n){return n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪';}
function half(){
  var n=Math.floor(v('g109c-ppl')),way=document.getElementById('g109c-way').value;
  root.querySelector('.g109c-silver').hidden=way!=='silver';
  if(!n)return 'Indiquez le nombre de membres du foyer.';
  if(way==='silver'){
    var g=v('g109c-gram'),pr=v('g109c-price'),vat=document.getElementById('g109c-vat').checked;
    if(!g||!pr)return 'Indiquez le poids et le prix du gramme d\'argent.';
    var one=g*pr*(vat?1.18:1);
    return 'Membres du foyer : '+n+'. Par personne '+m(one)+', et au total '+m(one*n)+(vat?' TVA incluse.':' hors TVA.');
  }
  var c=way==='three'?3:1;
  return 'Membres du foyer : '+n+'. Pièces de half-shekel : '+(n*c)+'. Total '+m(n*c*0.5)+'.';
}
function kim(){
  var n=Math.floor(v('g109c-kppl')),meal=v('g109c-meal'),k=Math.floor(v('g109c-meals')),x=v('g109c-extra');
  var t=n*meal*k+x;
  if(!t)return 'Saisissez un coût par repas pour obtenir le total.';
  return 'Personnes : '+n+', repas : '+k+', supplément : '+m(x)+'. Don total '+m(t)+'.';
}
function run(){out.textContent=root.dataset.calc==='half'?half():kim();}
root.addEventListener('input',run);
root.addEventListener('change',run);
root.querySelector('.g109c-copy').addEventListener('click',function(){
  var b=this;
  if(!navigator.clipboard){b.textContent='La copie n\'est pas prise en charge';return;}
  navigator.clipboard.writeText(out.textContent).then(function(){b.textContent='Copié';},function(){b.textContent='La copie a échoué';});
});
run();
})();
