(function(){
var root=document.querySelector('[data-g108d]');if(!root)return;
var $=function(s){return root.querySelector(s);},$$=function(s){return root.querySelectorAll(s);};
var info=$('.g108d-info'),score=$('.g108d-score'),right=0,total=$$('.g108d-q').length;
var names={'glu':'C₆H₁₂O₆','o2':'6O₂','co2':'6CO₂','h2o':'6H₂O','atp':'ATP','light':'Luminosité','n2':'N₂','eth':'Éthanol'};
var goal={resp:{l:['glu','o2'],r:['atp','co2','h2o']},photo:{l:['co2','h2o','light'],r:['glu','o2']}};
var mode='resp',side='l',eq={l:[],r:[]};
function pick(k){
  $$('[data-part]').forEach(function(b){var on=b.dataset.part===k;b.setAttribute('aria-pressed',on);if(on)info.textContent=b.textContent+': '+b.dataset.t;});
  $$('.g108d-explore [data-svg]').forEach(function(e){e.classList.toggle('hi',e.getAttribute('data-svg')===k);});
}
function draw(){
  ['l','r'].forEach(function(s){
    var box=$('[data-slot="'+s+'"]');box.textContent='';
    eq[s].forEach(function(k,i){
      var b=document.createElement('button');b.type='button';b.className='g73-b';b.textContent=names[k];b.dataset.del=s+i;
      b.setAttribute('aria-label','Retirer '+names[k]);box.appendChild(b);
    });
  });
}
function reset(){eq={l:[],r:[]};draw();$('.g108d-eqres').textContent='L\'équation est vide.';}
function press(attr,val){$$('['+attr+']').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute(attr)===val);});}
root.addEventListener('click',function(ev){
  var t=ev.target,s=t.closest('.g108d-explore [data-svg]'),b=t.closest('button');
  if(s)return pick(s.getAttribute('data-svg'));
  if(!b)return;
  var d=b.dataset;
  if(d.part)return pick(d.part);
  if(b.classList.contains('g108d-print-btn')){document.body.classList.add('g108d-printing');window.print();return;}
  if(b.classList.contains('g108d-check-labels')){
    var n=0,all=$$('select[data-key]');
    all.forEach(function(x){var ok=x.value===x.dataset.key;if(ok)n++;x.classList.toggle('ok',ok);x.classList.toggle('no',!ok&&!!x.value);});
    $('.g108d-labres').textContent='Vous avez bien étiqueté : '+n+' sur '+all.length+(n===all.length?'. Bravo !':'. Corrigez les points marqués et vérifiez à nouveau.');
    return;
  }
  if(d.mode){mode=d.mode;press('data-mode',mode);return reset();}
  if(d.side){side=d.side;return press('data-side',side);}
  if(d.chip){if(eq[side].indexOf(d.chip)<0){eq[side].push(d.chip);draw();$('.g108d-eqres').textContent='Continuez à construire.';}return;}
  if(d.del){eq[d.del.charAt(0)].splice(+d.del.slice(1),1);return draw();}
  if(b.classList.contains('g108d-clear'))return reset();
  if(b.classList.contains('g108d-check-eq')){
    var good=['l','r'].every(function(k){return eq[k].slice().sort().join()===goal[mode][k].slice().sort().join();});
    $('.g108d-eqres').textContent=good?'Correct ! L\'équation est complète.':'Pas encore. Vérifiez quelles substances entrent et lesquelles sortent.';
    return;
  }
  var q=b.closest('.g108d-q');if(!q)return;
  var ok=d.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=$$('.g108d-q[data-seen]').length;
  score.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+right+' sur '+seen+(seen===total?'. Vous avez répondu à toutes les questions.':'');
});
window.addEventListener('afterprint',function(){document.body.classList.remove('g108d-printing');});
})();
