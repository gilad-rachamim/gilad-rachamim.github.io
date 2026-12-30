(function(){
var root=document.querySelector('[data-g111b]');if(!root)return;
function $(s){return root.querySelector(s);}
function all(s,r){return Array.prototype.slice.call((r||root).querySelectorAll(s));}
function num(x){return (Math.round(x*100)/100).toLocaleString('es-ES');}
var print=$('.g111b-print');
if(print)print.addEventListener('click',function(){window.print();});

var ing=$('#g111b-ing');
if(ing){
  var qty=$('#g111b-qty'),unit=$('#g111b-unit'),res=$('.g111b-res'),f=$('#g111b-f'),c=$('#g111b-c');
  var calc=function(){
    var q=parseFloat(qty.value),gc=+ing.value,u=unit.value;
    if(!(q>=0)){res.textContent='Ingrese una cantidad.';return;}
    var ml=u==='g'?q/gc*240:q*u,g=ml/240*gc;
    res.textContent=num(q)+' '+unit.options[unit.selectedIndex].text+' '+ing.options[ing.selectedIndex].text+': aproximadamente '+num(Math.round(g))+' gramos, que equivalen a '+num(Math.round(ml))+' ml ('+num(ml/240)+' tazas, '+num(ml/15)+' cucharadas, o '+num(ml/5)+' cucharaditas).';
  };
  [ing,qty,unit].forEach(function(e){e.addEventListener('input',calc);e.addEventListener('change',calc);});
  f.addEventListener('input',function(){c.value=f.value===''?'':Math.round((f.value-32)*5/9);});
  c.addEventListener('input',function(){f.value=c.value===''?'':Math.round(c.value*9/5+32);});
}

var pick=$('#g111b-pick');
if(pick){
  var puz=all('.g111b-puz'),msg=$('.g111b-res'),sol=$('.g111b-sol');
  var fin={'ך':'Kaf','ם':'Mem','ן':'Nun','ף':'Pe','ץ':'Tsadi'};
  var cur=function(){return puz[+pick.value];};
  var reset=function(){sol.setAttribute('aria-pressed','false');sol.textContent='Mostrar respuestas';msg.textContent='';};
  pick.addEventListener('change',function(){puz.forEach(function(p,i){p.hidden=i!==+pick.value;});reset();});
  root.addEventListener('input',function(e){
    var el=e.target;if(!el.dataset.a)return;
    var v=el.value.slice(-1);el.value=fin[v]||v;el.classList.remove('bad');
  });
  $('.g111b-check').addEventListener('click',function(){
    var ok=0,bad=0,cells=all('input[data-a]',cur());
    cells.forEach(function(el){
      var wrong=el.value!==''&&el.value!==el.dataset.a;el.classList.toggle('bad',wrong);
      if(wrong)bad++;else if(el.value)ok++;
    });
    msg.textContent='Correctas: '+ok+' de '+cells.length+'. Incorrectas: '+bad+'.';
  });
  sol.addEventListener('click',function(){
    var on=sol.getAttribute('aria-pressed')!=='true';
    all('input[data-a]',cur()).forEach(function(el){
      if(on){el.dataset.mine=el.value;el.value=el.dataset.a;el.classList.remove('bad');}
      else el.value=el.dataset.mine||'';
    });
    sol.setAttribute('aria-pressed',String(on));sol.textContent=on?'Ocultar solución':'Mostrar respuestas';
  });
  $('.g111b-clear').addEventListener('click',function(){all('input[data-a]',cur()).forEach(function(el){el.value='';el.classList.remove('bad');});reset();});
}
})();
