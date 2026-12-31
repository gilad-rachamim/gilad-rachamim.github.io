(function(){
var root=document.querySelector('[data-g108a]');if(!root)return;
function $(i){return document.getElementById('g108a-'+i);}
function r(x){return Math.round(x*1000)/1000;}
function ltr(s){return '<bdi dir="ltr">'+s+'</bdi>';}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function doPrint(box,h){box.innerHTML=h;document.body.classList.add('g108a-printing');window.print();}
window.addEventListener('afterprint',function(){document.body.classList.remove('g108a-printing');});
var box=root.querySelector('.g108a-print');
function tri(a,b,c){return a>0&&b>0&&c>0&&a+b>c&&a+c>b&&b+c>a;}

if(root.dataset.g108a==='gal108a-dimyon'){
  var draw=function(a,b,c,k){
    var x=(b*b+c*c-a*a)/(2*c),y=Math.sqrt(Math.max(b*b-x*x,0));
    var pts=[[0,0],[c,0],[x,y]],minx=Math.min(0,x),w=Math.max(c,x)-minx,big=Math.max(1,k),s=Math.min(190/(w*big),170/(y*big||1));
    function one(f,ox,lab){
      var q=pts.map(function(p){return [ox+(p[0]-minx)*s*f,200-p[1]*s*f];});
      return '<polygon fill="none" stroke="currentColor" stroke-width="2" points="'+q.join(' ')+'"/><text x="'+(ox+w*s*f/2)+'" y="225" text-anchor="middle" font-size="15">'+lab+'</text>';
    }
    $('draw').innerHTML='<svg viewBox="0 0 460 235" role="img" aria-label="Dos triángulos semejantes">'+one(1,20,'Primer triángulo')+one(k,250,'Segundo triángulo')+'</svg>';
  };
  var calc=function(){
    var a=+$('a').value,b=+$('b').value,c=+$('c').value,d=+$('d').value;
    if(!tri(a,b,c)||!(d>0)){$('out').textContent='Estos no pueden ser los lados de un triángulo: cada lado debe ser menor que la suma de los otros dos.';$('draw').innerHTML='';return;}
    var k=d/a;
    $('out').innerHTML='Razón de semejanza: '+ltr(r(k))+'<br>Lados del segundo triángulo: '+ltr(r(d)+', '+r(b*k)+', '+r(c*k))+'<br>Razón de perímetros: '+ltr(r(k))+' · Razón de áreas: '+ltr(r(k*k));
    draw(a,b,c,k);
  };
  ['a','b','c','d'].forEach(function(i){$(i).addEventListener('input',calc);});
  $('check').addEventListener('click',function(){
    function get(p){return [1,2,3].map(function(i){return +$(p+i).value;}).sort(function(m,n){return m-n;});}
    var x=get('x'),y=get('y');
    if(!tri.apply(null,x)||!tri.apply(null,y)){$('chk').textContent='Uno de los conjuntos de tres no forma un triángulo.';return;}
    var q=x.map(function(v,i){return y[i]/v;}),ok=Math.abs(q[0]-q[1])<1e-6*q[0]&&Math.abs(q[0]-q[2])<1e-6*q[0];
    $('chk').innerHTML=(ok?'Sí, los triángulos son semejantes por lado-lado-lado (LLL). ':'No, los triángulos no son semejantes. ')+'Las razones, del lado más corto al más largo: '+ltr(q.map(r).join(' , '));
  });
  var cur;
  var make=function(){
    var base=[[3,4,5],[4,5,6],[5,6,7],[6,8,9],[5,12,13],[7,8,9]][rnd(0,5)],k=[2,3,1.5,2.5,4][rnd(0,4)],t=rnd(0,2);
    if(t===2)return {q:'En triángulos semejantes con una razón de semejanza de '+k+'. El área del pequeño es '+base[0]*4+' cm². ¿Cuál es el área del más grande?',a:r(base[0]*4*k*k),s:'La razón de las áreas es el cuadrado de la razón de semejanza: '+ltr(k+' × '+k+' = '+r(k*k))+', así que '+ltr(base[0]*4+' × '+r(k*k)+' = '+r(base[0]*4*k*k))+'.'};
    var i=t+1,big=base[0]*k;
    return {q:'△ABC ∼ △DEF. Dado AB='+base[0]+', '+(i===1?'BC':'AC')+'='+base[i]+', DE='+r(big)+'. ¿Cuál es la longitud de '+(i===1?'EF':'DF')+'?',a:r(base[i]*k),s:'La razón de semejanza es '+ltr(r(big)+' : '+base[0]+' = '+k)+', así que el lado buscado es '+ltr(base[i]+' × '+k+' = '+r(base[i]*k))+'.'};
  };
  var next=function(){cur=make();$('q').textContent=cur.q;$('ans').value='';$('res').textContent='';};
  $('next').addEventListener('click',next);
  $('try').addEventListener('click',function(){var v=$('ans').value;$('res').textContent=v===''?'Escriba una respuesta.':Math.abs(+v-cur.a)<0.01?'¡Correcto!':'No del todo. Intente de nuevo o abra la solución.';});
  $('sol').addEventListener('click',function(){$('res').innerHTML=cur.s;});
  $('print').addEventListener('click',function(){
    var q='',a='';for(var i=0;i<8;i++){var t=make();q+='<li>'+t.q+'</li>';a+='<li>'+t.a+'</li>';}
    doPrint(box,'<h3>Triángulos semejantes: hoja de práctica</h3><p>Nombre: __________</p><ol>'+q+'</ol><h3 style="break-before:page">Respuestas</h3><ol>'+a+'</ol><p>hakelim.com</p>');
  });
  calc();next();
  return;
}

/* סדר פעולות */
var PREC={'^':3,'×':2,':':2,'+':1,'-':1};
function lex(s){
  s=s.replace(/[*xX·]/g,'×').replace(/[\/÷]/g,':').replace(/[−–]/g,'-').replace(/\s+/g,'');
  var m=s.match(/\d+(\.\d+)?|[-+×:^()]/g)||[];
  if(m.join('')!==s||!s)throw 'Solo puede escribir números, + - × : ^ y paréntesis.';
  var t=[];
  for(var i=0;i<m.length;i++){
    var v=m[i],prev=t[t.length-1];
    if(v==='-'&&(prev===undefined||prev==='('||PREC[prev])&&/^\d/.test(m[i+1]||'')){
      if(m[i+2]==='^')throw 'Antes de una potencia, ponga un número negativo entre paréntesis, así: (-3)^2. Si quiere el negativo de la potencia: 0-3^2.';
      t.push(-m[++i]);continue;
    }
    if(typeof prev==='number'&&v==='('||prev===')'&&(v==='('||/^\d/.test(v)))t.push('×');
    t.push(/^\d/.test(v)?+v:v);
  }
  return t;
}
function show(t){
  return t.map(function(v,i){
    if(typeof v==='number'){var n=String(Math.round(v*1e8)/1e8);return v<0&&(i>0&&t[i-1]!=='('||t[i+1]==='^')?'('+n+')':n;}
    return PREC[v]?' '+v+' ':v;
  }).join('').replace(/ \^ /g,'^');
}
function strip(t){for(var i=0;i+2<t.length;i++)if(t[i]==='('&&typeof t[i+1]==='number'&&t[i+2]===')'){t.splice(i,3,t[i+1]);i=-1;}}
function solve(s){
  var t=lex(s),steps=[],first=show(t);strip(t);
  var guard=0;
  while(t.length>1){
    if(++guard>60)throw 'La expresión es demasiado larga.';
    var close=t.indexOf(')'),lo=0,hi=t.length;
    if(close>=0){lo=t.lastIndexOf('(',close)+1;hi=close;if(!lo)throw 'Falta un paréntesis de apertura.';}
    else if(t.indexOf('(')>=0)throw 'Falta un paréntesis de cierre.';
    var best=-1;
    for(var i=lo;i<hi;i++){var p=PREC[t[i]];if(p&&(best<0||p>PREC[t[best]]||p===3&&PREC[t[best]]===3))best=i;}
    var a=t[best-1],b=t[best+1],op=t[best];
    if(best<0||best-1<lo||best+1>=hi||typeof a!=='number'||typeof b!=='number')throw 'Revise la expresión: falta un número o un signo.';
    if(op===':'&&b===0)throw 'No se puede dividir entre cero.';
    var v=op==='^'?Math.pow(a,b):op==='×'?a*b:op===':'?a/b:op==='+'?a+b:a-b;
    v=Math.round(v*1e8)/1e8;
    if(!isFinite(v)||Math.abs(v)>1e12)throw 'El resultado es demasiado grande o no está definido.';
    var why=(close>=0?'Paréntesis: ':'')+(p3(op));
    steps.push({why:why,calc:show([a,op,b])+' = '+show([v])});
    t.splice(best-1,3,v);strip(t);steps[steps.length-1].now=show(t);
  }
  if(typeof t[0]!=='number')throw 'Revise la expresión: falta un número.';
  return {first:first,steps:steps,value:Math.round(t[0]*1e8)/1e8};
}
function p3(op){return op==='^'?'Fuerte':op==='×'?'Multiplicación':op===':'?'División':op==='+'?'Suma':'Resta';}
function run(){
  var list=$('steps');
  try{
    var o=solve($('ex').value);
    list.innerHTML=o.steps.map(function(x){return '<li><span dir="rtl">'+x.why+'</span>: '+x.calc+'<br><b>'+x.now+'</b></li>';}).join('');
    $('sres').innerHTML='Resultado: '+ltr(o.value);
  }catch(e){list.innerHTML='';$('sres').textContent=typeof e==='string'?e:'No pudimos leer la expresión.';}
}
$('solve').addEventListener('click',run);
$('ex').addEventListener('keydown',function(e){if(e.key==='Enter')run();});
root.querySelectorAll('.g108a-key').forEach(function(k){k.addEventListener('click',function(){
  var i=$('ex'),s=i.selectionStart,e=i.selectionEnd;i.value=i.value.slice(0,s)+k.dataset.k+i.value.slice(e);i.focus();i.setSelectionRange(s+1,s+1);
});});
function one(l){
  var a=rnd(2,9),b=rnd(2,9),c=rnd(2,9),d=rnd(2,6);
  var T={1:[a+' + '+b+' × '+c,a*d+' : '+a+' + '+b+' × '+c,a*b+' - '+c*d+' : '+d+' + '+a,a+' × '+b+' - '+c+' + '+d],
    2:['('+a+' + '+b+') × '+c,'('+a+' + '+b+') × '+(d+c)+' - ('+a+' + '+b+') × '+d,a*d+' : ('+(d+a)+' - '+d+') + '+b,a+' × ('+(b+c)+' - '+c+') + '+d],
    3:[a+'^2 + '+b+' × '+c,'('+a+' + '+b+')^2 - '+c,d+' × '+a+'^2 - ('+b+' + '+c+')',(a+b+c)+' - ('+(d+1)+' - 1)^2 : '+d]};
  return T[l][rnd(0,3)];
}
var items=[],shown=false;
function paint(){$('list').innerHTML=items.map(function(x){return '<li>'+ltr(x.q+' = '+(shown?x.a:'____'))+'</li>';}).join('');}
function gen(){var l=$('lvl').value;items=[];for(var i=0;i<10;i++){var q=one(l);items.push({q:q,a:solve(q).value});}shown=false;paint();}
$('gen').addEventListener('click',gen);
$('lvl').addEventListener('change',gen);
$('ans').addEventListener('click',function(){shown=!shown;paint();});
$('print').addEventListener('click',function(){
  var f=function(k){return '<ol>'+items.map(function(x){return '<li>'+ltr(x.q+' = '+(k?x.a:'______'))+'</li>';}).join('')+'</ol>';};
  doPrint(box,'<h3>Orden de las operaciones: hoja de práctica</h3><p>Nombre: __________</p>'+f(false)+'<h3 style="break-before:page">Respuestas</h3>'+f(true)+'<p>hakelim.com</p>');
});
gen();run();
})();
