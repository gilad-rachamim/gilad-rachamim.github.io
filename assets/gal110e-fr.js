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
  if(!(a>0&&b>0&&c>0))return {err:'Saisissez trois longueurs supérieures à zéro.'};
  if(s[0]+s[1]<=s[2]*(1+1e-9))return {err:'Ce triangle n\'existe pas : '+s[0]+' plus '+s[1]+' n\'est pas supérieur à '+s[2]+'.'};
  function eq(x,y){return Math.abs(x-y)<=1e-6*Math.max(x,y);}
  function ang(o,p,q){return Math.acos(Math.max(-1,Math.min(1,(p*p+q*q-o*o)/(2*p*q))))*180/Math.PI;}
  var side=eq(a,b)&&eq(b,c)?'équilatéral':(eq(a,b)||eq(b,c)||eq(a,c))?'Isocèle':'scalène';
  var angles=[ang(a,b,c),ang(b,a,c),ang(c,a,b)],max=Math.max.apply(null,angles);
  var angle=Math.abs(max-90)<0.1?'Rectangle':max>90?'Obtus':'Aigu';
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
    out.textContent='Triangle '+r.angle+', '+r.side+'. Angles approximatifs : '+r.angles.map(function(n){return Math.round(n*10)/10+'°';}).join(', ')+'.';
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
    gq.textContent='Côtés '+t.map(function(n){return Math.round(n*100)/100;}).join(', ')+'. Quel est son type '+(bySide?'par côtés':'par angles')+'?';
    gmsg.textContent=total?'Avec les points voyelles : '+good+' sur '+total:'';
    var right=bySide?r.side:r.angle;
    btns(gbox,bySide?['équilatéral','Isocèle','scalène']:['Aigu','Rectangle','Obtus'],function(b){
      mark(gbox,right,b);total++;if(b.textContent===right)good++;
      gmsg.textContent=(b.textContent===right?'Correct ! ':'Pas tout à fait, la réponse est : '+right+'. ')+'Avec les points voyelles : '+good+' sur '+total;
    });
  };
  el('#g110e-next').addEventListener('click',round);
  round();
}

/* ה הידיעה */
if(root.dataset.g110e==='he'){
  var Q=[
   ['Quelle est la formulation correcte ?',['beit ha-sefer (l\'école)','ha-beit sefer','ha-bayit ha-sefer'],0,'Dans une expression en smikhout, l\'article défini se met sur le second nom (somekh).'],
   ['Quelle expression est l\'hébreu standard ?',['ha-yom huledet','yom ha-huledet (l\'anniversaire)','ha-yom ha-huledet'],1,'L\'article défini ha- se met uniquement sur le second nom.'],
   ['Rendez défini « shulchan ktivah » (bureau d\'écriture) :',['ha-shulchan ktivah','shulchan ha-ktivah','ha-shulchan ha-ktivah'],1,'« Ktivah » est le second nom (somekh).'],
   ['La chaîne « mafteach delet bayit » (clé de la porte de la maison) à la forme définie :',['ha-mafteach delet bayit','mafteach ha-delet ha-bayit','mafteach delet ha-bayit'],2,'Dans une chaîne, seul le dernier mot prend l\'article défini.'],
   ['Nom et adjectif :',['ha-bayit ha-gadol','ha-bayit gadol','bayit ha-gadol'],0,'Dans une expression nom-adjectif ordinaire, les deux éléments prennent l\'article défini.'],
   ['« Beit sefer » (école) défini avec l\'adjectif « chadash » (nouvelle) :',['ha-beit sefer he-chadash','beit ha-sefer he-chadash','beit sefer he-chadash'],1,'L\'article se met sur le second nom, et l\'adjectif est également défini.'],
   ['Quelle forme est correcte ?',['ha-beiti','beiti','ha-ha-beiti'],1,'Un mot avec un suffixe possessif ne prend pas l\'article défini.'],
   ['« Be- » (dans) + « ha-bayit » (la maison) s\'écrit :',['be-ha-bayit','À la maison','ha-ba-bayit'],1,'L\'article défini est absorbé après les préfixes be-, ke- et le-.'],
   ['« Mi- » (de) + « ha-bayit » (la maison) :',['Fait maison','mi-beit ha-','ha-mi-bayit'],0,'Après le préfixe mi-, la lettre hé de l\'article reste.'],
   ['Voyelle de l\'article devant « ish » (homme) :',['ha-ish','Ha\'ish','hi-ish'],1,'Devant un alef, l\'article prend un kamats et il n\'y a pas de dagesh.'],
   ['Voyelle de l\'article devant « harim » (montagnes) :',['he-harim','ha-harim (avec un dagesh)','hi-harim'],0,'Devant un hé non accentué avec kamats, l\'article prend un segol.'],
   ['Voyelles de « chakham » (sage) à la forme définie :',['ha-chakham','he-chakham','ha-chakham (avec un dagesh)'],1,'Devant un het avec kamats gadol, l\'article prend un segol.']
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
    q.textContent=(pos+1)+' sur '+Q.length+': '+it[0];
    msg.textContent='';next.hidden=true;
    btns(box,it[1],function(b){
      mark(box,right,b);if(b.textContent===right)score++;
      msg.textContent=(b.textContent===right?'Correct ! ':'Pas tout à fait. ')+it[3]+' Voyelles : '+score+'.';
      next.hidden=false;next.textContent=pos===Q.length-1?'Recommencer':'Question suivante';
      if(pos===Q.length-1)msg.textContent+=' Vous avez terminé : '+score+' sur '+Q.length+'.';
    });
  };
  next.addEventListener('click',function(){if(pos===Q.length-1)shuffle();else pos++;show();});
  shuffle();show();
}
})();
