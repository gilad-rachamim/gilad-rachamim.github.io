(function(){
var root=document.querySelector('[data-g110e]');if(!root)return;
function el(s){return root.querySelector(s);}
function btns(box,list,pick){
  box.textContent='';
  list.forEach(function(t){
    var b=document.createElement('button');b.type='button';b.className='g110e-b';b.textContent=t;
    b.addEventListener('click',function(){pick(b,t);});box.appendChild(b);
  });
}
function mark(box,right,chosen){
  Array.prototype.forEach.call(box.children,function(b){b.disabled=true;if(b.textContent===right)b.classList.add('ok');});
  if(chosen.textContent!==right)chosen.classList.add('no');
}
function rnd(n){return Math.floor(Math.random()*n);}

/* משולשים */
function analyze(a,b,c){
  var s=[a,b,c].slice().sort(function(x,y){return x-y;});
  if(!(a>0&&b>0&&c>0))return {err:'Ingrese tres longitudes mayores que cero.'};
  if(s[0]+s[1]<=s[2]*(1+1e-9))return {err:'No existe ese triángulo: '+s[0]+' más '+s[1]+' no es mayor que '+s[2]+'.'};
  function eq(x,y){return Math.abs(x-y)<=1e-6*Math.max(x,y);}
  function ang(o,p,q){return Math.acos(Math.max(-1,Math.min(1,(p*p+q*q-o*o)/(2*p*q))))*180/Math.PI;}
  var side=eq(a,b)&&eq(b,c)?'equilátero':(eq(a,b)||eq(b,c)||eq(a,c))?'Isósceles':'escaleno';
  var angles=[ang(a,b,c),ang(b,a,c),ang(c,a,b)],max=Math.max.apply(null,angles);
  var angle=Math.abs(max-90)<0.1?'Rectángulo':max>90?'Obtusángulo':'Agudo';
  return {side:side,angle:angle,angles:angles};
}
function draw(svg,a,b,c){
  var x=(b*b+c*c-a*a)/(2*c),y=Math.sqrt(Math.max(0,b*b-x*x));
  var pts=[[0,0],[c,0],[x,y]];
  var minX=Math.min(0,x),maxX=Math.max(c,x),w=maxX-minX,h=y||1;
  var k=Math.min(280/w,190/h);
  var ox=(320-w*k)/2-minX*k,oy=(220+h*k)/2;
  svg.querySelector('polygon').setAttribute('points',pts.map(function(p){return (ox+p[0]*k).toFixed(1)+','+(oy-p[1]*k).toFixed(1);}).join(' '));
}
if(root.dataset.g110e==='tri'){
  var svg=el('#g110e-svg'),out=el('#g110e-out');
  var val=function(id){return parseFloat(el(id).value);};
  var run=function(){
    var a=val('#g110e-a'),b=val('#g110e-b'),c=val('#g110e-c'),r=analyze(a,b,c);
    svg.style.visibility=r.err?'hidden':'visible';
    if(r.err){out.textContent=r.err;return;}
    draw(svg,a,b,c);
    out.textContent='Triángulo '+r.angle+', '+r.side+'. Ángulos aproximados: '+r.angles.map(function(n){return Math.round(n*10)/10+'°';}).join(', ')+'.';
  };
  ['#g110e-a','#g110e-b','#g110e-c'].forEach(function(i){el(i).addEventListener('input',run);});
  Array.prototype.forEach.call(root.querySelectorAll('[data-ex]'),function(b){
    b.addEventListener('click',function(){
      var v=b.dataset.ex.split(',');el('#g110e-a').value=v[0];el('#g110e-b').value=v[1];el('#g110e-c').value=v[2];run();
    });
  });
  run();
  var bank=[[5,5,5],[6,6,4],[3,4,5],[5,5,8],[7,8,9],[4,5,8],[5,5,7.0711],[6,8,10],[9,9,3],[6,7,8],[5,12,13],[3,3,5]];
  var good=0,total=0,last=-1;
  var gsvg=el('#g110e-gsvg'),gbox=el('#g110e-gbtns'),gmsg=el('#g110e-gmsg'),gq=el('#g110e-gq');
  var round=function(){
    var i;do{i=rnd(bank.length);}while(i===last);last=i;
    var t=bank[i],r=analyze(t[0],t[1],t[2]),bySide=Math.random()<0.5;
    draw(gsvg,t[0],t[1],t[2]);
    gq.textContent='Lados '+t.map(function(n){return Math.round(n*100)/100;}).join(', ')+'. ¿Cuál es su tipo '+(bySide?'por lados':'por ángulos')+'?';
    gmsg.textContent=total?'Con puntos vocálicos: '+good+' de '+total:'';
    var right=bySide?r.side:r.angle;
    btns(gbox,bySide?['equilátero','Isósceles','escaleno']:['Agudo','Rectángulo','Obtusángulo'],function(b){
      mark(gbox,right,b);total++;if(b.textContent===right)good++;
      gmsg.textContent=(b.textContent===right?'¡Correcto! ':'No del todo, la respuesta es: '+right+'. ')+'Con puntos vocálicos: '+good+' de '+total;
    });
  };
  el('#g110e-next').addEventListener('click',round);
  round();
}

/* ה הידיעה */
if(root.dataset.g110e==='he'){
  var Q=[
   ['¿Cuál es la forma correcta de decirlo?',['beit ha-sefer (la escuela)','ha-beit sefer','ha-bayit ha-sefer'],0,'En una frase en estado constructo, el artículo determinado va en el segundo sustantivo (somej).'],
   ['¿Cuál frase es hebreo estándar?',['ha-yom huledet','yom ha-huledet (el cumpleaños)','ha-yom ha-huledet'],1,'El artículo determinado ha- va solo en el segundo sustantivo.'],
   ['Haga definido "shulchan ktivah" (escritorio):',['ha-shulchan ktivah','shulchan ha-ktivah','ha-shulchan ha-ktivah'],1,'"Ktivah" es el segundo sustantivo (somej).'],
   ['La cadena "mafteaj delet bayit" (llave de la puerta de la casa) en forma determinada:',['ha-mafteaj delet bayit','mafteaj ha-delet ha-bayit','mafteaj delet ha-bayit'],2,'En una cadena, solo la última palabra lleva el artículo determinado.'],
   ['Sustantivo y adjetivo:',['ha-bayit ha-gadol','ha-bayit gadol','bayit ha-gadol'],0,'En una frase ordinaria de sustantivo y adjetivo, ambas partes llevan el artículo determinado.'],
   ['"Beit sefer" (escuela) determinada con el adjetivo "jadash" (nuevo):',['ha-beit sefer he-chadash','beit ha-sefer he-chadash','beit sefer he-chadash'],1,'El artículo va en el segundo sustantivo, y el adjetivo también es determinado.'],
   ['¿Qué forma es correcta?',['ha-beiti','beiti','ha-ha-beiti'],1,'Una palabra con sufijo posesivo no lleva el artículo determinado.'],
   ['"Be-" (en) + "ha-bayit" (la casa) se escribe:',['be-ha-bayit','En su casa','ha-ba-bayit'],1,'El artículo determinado se absorbe después de los prefijos be-, ke- y le-.'],
   ['"Mi-" (de) + "ha-bayit" (la casa):',['Casero','mi-beit ha-','ha-mi-bayit'],0,'Después del prefijo mi-, se mantiene la letra he del artículo.'],
   ['Vocal del artículo antes de "ish" (hombre):',['ha-ish','Ha\'ish','hi-ish'],1,'Antes de alef, el artículo lleva kamatz y no hay dagesh.'],
   ['Vocal del artículo antes de "harim" (montañas):',['he-harim','ha-harim (con dagesh)','hi-harim'],0,'Antes de he átona con kamatz, el artículo lleva segol.'],
   ['Vocales de "chakham" (sabio) determinado:',['ha-chakham','he-chakham','ha-chakham (con dagesh)'],1,'Antes de jet con kamatz gadol, el artículo lleva segol.']
  ];
  var order=[],pos=0,score=0;
  var q=el('#g110e-hq'),box=el('#g110e-hbtns'),msg=el('#g110e-hmsg'),next=el('#g110e-hnext');
  var shuffle=function(){
    order=Q.map(function(_,i){return i;});
    for(var i=order.length-1;i>0;i--){var j=rnd(i+1),t=order[i];order[i]=order[j];order[j]=t;}
    pos=0;score=0;
  };
  var show=function(){
    var it=Q[order[pos]],right=it[1][it[2]];
    q.textContent=(pos+1)+' de '+Q.length+': '+it[0];
    msg.textContent='';next.hidden=true;
    btns(box,it[1],function(b){
      mark(box,right,b);if(b.textContent===right)score++;
      msg.textContent=(b.textContent===right?'¡Correcto! ':'No del todo. ')+it[3]+' Vocales: '+score+'.';
      next.hidden=false;next.textContent=pos===Q.length-1?'Empezar de nuevo':'Siguiente pregunta';
      if(pos===Q.length-1)msg.textContent+=' Terminó: '+score+' de '+Q.length+'.';
    });
  };
  next.addEventListener('click',function(){if(pos===Q.length-1)shuffle();else pos++;show();});
  shuffle();show();
}
})();
