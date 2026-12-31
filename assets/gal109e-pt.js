(function(){
var root=document.querySelector('[data-g109e]');if(!root)return;
function $(s){return root.querySelector(s);}
function all(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
var cur=0,steps=all('[data-step]'),flow=all('.g109e-flow li');
function step(i){cur=i;steps.forEach(function(b,j){b.setAttribute('aria-pressed',j===i);});flow.forEach(function(l,j){l.classList.toggle('hi',j===i);});
  $('.g109e-info').textContent=steps[i].textContent.replace(/^\d+\. /,'')+': '+steps[i].dataset.t;}
root.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.dataset.step)return step(+b.dataset.step);
  if(b.classList.contains('g109e-next'))return step((cur+1)%steps.length);
  if(b.classList.contains('g109e-print-btn')){document.body.classList.add('g109e-printing');window.print();return;}
  if(b.classList.contains('g109e-copy')){var t=$('.g109e-out').textContent;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Copiado';},function(){});return;}
  var q=b.closest('.g109e-q');if(!q)return;
  var ok=b.dataset.i===q.dataset.a,box=q.closest('.g109e-quiz');
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset))q.dataset.seen=ok?1:0;
  var seen=box.querySelectorAll('.g109e-q[data-seen]'),right=box.querySelectorAll('.g109e-q[data-seen="1"]').length,total=box.querySelectorAll('.g109e-q').length;
  box.querySelector('.g109e-score').textContent=(ok?'Correto! ':'Não foi dessa vez, tente de novo. ')+'Na primeira tentativa: '+right+' de '+seen.length+(seen.length===total?'. Você terminou.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g109e-printing');});

var paper=$('[data-paper]');if(!paper)return;
var S=JSON.parse(paper.dataset.sizes);
function r(x,d){var f=Math.pow(10,d);return String(Math.round(x*f)/f);}
function px(mm,dpi){return Math.round(mm/25.4*dpi);}
function draw(w,h,a){
  var k=420/Math.max(w,h,a[0],a[1]),svg=$('.g109e-svg');
  function rect(x,y,cls){return '<rect class="'+cls+'" x="'+(430-x*k)+'" y="10" width="'+x*k+'" height="'+y*k+'"/>';}
  svg.innerHTML=rect(w,h,'sel')+rect(a[0],a[1],'ref');
}
function update(){
  var n=$('#g109e-size').value,dpi=+$('#g109e-dpi').value,gsm=+$('#g109e-gsm').value,land=$('#g109e-land').checked;
  var w=S[n][0],h=S[n][1],a=[210,297];if(land){var t=w;w=h;h=t;a=[297,210];}
  var txt=n+': '+w+' × '+h+' mm, o que equivale a '+r(w/10,1)+' × '+r(h/10,1)+' cm, '+r(w/25.4,2)+' × '+r(h/25.4,2)+' polegadas, e '+px(w,dpi)+' × '+px(h,dpi)+' pixels a '+dpi+' DPI.';
  if(gsm>0)txt+=' Uma folha de '+gsm+' g/m² pesa cerca de '+r(w*h/1e6*gsm,1)+' gramas.';
  $('.g109e-out').textContent=txt;draw(w,h,a);
  var to=$('#g109e-to').value,s=Math.min(S[to][0]/S[n][0],S[to][1]/S[n][1])*100;
  $('.g109e-scale').textContent='Início'+n+' para '+to+': '+(Math.round(s)===100?'Sem alteração (100%).':(s>100?'Ampliação':'Redução')+' para '+Math.round(s)+'%.');
  var x=+$('#g109e-w').value,y=+$('#g109e-h').value,out=$('.g109e-find');
  if(!(x>0&&y>0)){out.textContent='Digite dois lados.';return;}
  var lo=Math.min(x,y),hi=Math.max(x,y),best=null,d=1e9;
  Object.keys(S).forEach(function(k){var e=Math.abs(S[k][0]-lo)+Math.abs(S[k][1]-hi);if(e<d){d=e;best=k;}});
  out.textContent=(d<=3?'Este é '+best:'Nenhum tamanho padrão corresponde exatamente. O mais próximo é: '+best)+' ('+S[best][0]+' × '+S[best][1]+' mm).';
}
paper.addEventListener('input',update);paper.addEventListener('change',update);update();
})();
