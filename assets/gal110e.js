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
  if(!(a>0&&b>0&&c>0))return {err:'כתבו שלושה אורכים גדולים מאפס.'};
  if(s[0]+s[1]<=s[2]*(1+1e-9))return {err:'אין משולש כזה: '+s[0]+' ועוד '+s[1]+' לא גדולים מ-'+s[2]+'.'};
  function eq(x,y){return Math.abs(x-y)<=1e-6*Math.max(x,y);}
  function ang(o,p,q){return Math.acos(Math.max(-1,Math.min(1,(p*p+q*q-o*o)/(2*p*q))))*180/Math.PI;}
  var side=eq(a,b)&&eq(b,c)?'שווה צלעות':(eq(a,b)||eq(b,c)||eq(a,c))?'שווה שוקיים':'שונה צלעות';
  var angles=[ang(a,b,c),ang(b,a,c),ang(c,a,b)],max=Math.max.apply(null,angles);
  var angle=Math.abs(max-90)<0.1?'ישר זווית':max>90?'קהה זווית':'חד זווית';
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
    out.textContent='משולש '+r.angle+', '+r.side+'. זוויות בערך: '+r.angles.map(function(n){return Math.round(n*10)/10+'°';}).join(', ')+'.';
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
    gq.textContent='צלעות '+t.map(function(n){return Math.round(n*100)/100;}).join(', ')+'. מה הסוג '+(bySide?'לפי הצלעות':'לפי הזוויות')+'?';
    gmsg.textContent=total?'ניקוד: '+good+' מתוך '+total:'';
    var right=bySide?r.side:r.angle;
    btns(gbox,bySide?['שווה צלעות','שווה שוקיים','שונה צלעות']:['חד זווית','ישר זווית','קהה זווית'],function(b){
      mark(gbox,right,b);total++;if(b.textContent===right)good++;
      gmsg.textContent=(b.textContent===right?'נכון! ':'לא מדויק, התשובה: '+right+'. ')+'ניקוד: '+good+' מתוך '+total;
    });
  };
  el('#g110e-next').addEventListener('click',round);
  round();
}

/* ה הידיעה */
if(root.dataset.g110e==='he'){
  var Q=[
   ['איך אומרים נכון?',['בית הספר','הבית ספר','הבית הספר'],0,'בסמיכות מיידעים את הסומך.'],
   ['איזה צירוף תקני?',['היום הולדת','יום ההולדת','היום ההולדת'],1,'ה הידיעה בסומך בלבד.'],
   ['מיידעים "שולחן כתיבה":',['השולחן כתיבה','שולחן הכתיבה','השולחן הכתיבה'],1,'"כתיבה" היא הסומך.'],
   ['שרשרת "מפתח דלת בית" מיודעת:',['המפתח דלת בית','מפתח הדלת הבית','מפתח דלת הבית'],2,'בשרשרת מיידעים רק את המילה האחרונה.'],
   ['שם עצם ותואר:',['הבית הגדול','הבית גדול','בית הגדול'],0,'בצירוף רגיל מיידעים את שני החלקים.'],
   ['"בית ספר" מיודע עם תואר "חדש":',['הבית ספר החדש','בית הספר החדש','בית ספר החדש'],1,'ה בסומך, וגם התואר מיודע.'],
   ['איזו צורה נכונה?',['הביתי','ביתי','ההביתי'],1,'אחרי כינוי קניין אין ה הידיעה.'],
   ['"ב" + "הבית" נכתב:',['בהבית','בבית','הבבית'],1,'ה הידיעה נבלעת אחרי ב, כ, ל.'],
   ['"מ" + "הבית":',['מהבית','מבית ה','המבית'],0,'אחרי מ\' ה״א נשארת.'],
   ['ניקוד לפני "איש":',['הַאִישׁ','הָאִישׁ','הִאִישׁ'],1,'לפני א\' בא קמץ ואין דגש.'],
   ['ניקוד לפני "הרים":',['הֶהָרִים','הַהָּרִים','הִהָרִים'],0,'לפני ה״א בקמץ לא מוטעם בא סגול.'],
   ['ניקוד "חכם" מיודע:',['הַחָכָם','הֶחָכָם','הַחָּכָם'],1,'לפני ח\' בקמץ גדול בא סגול.']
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
    q.textContent=(pos+1)+' מתוך '+Q.length+': '+it[0];
    msg.textContent='';next.hidden=true;
    btns(box,it[1],function(b){
      mark(box,right,b);if(b.textContent===right)score++;
      msg.textContent=(b.textContent===right?'נכון! ':'לא מדויק. ')+it[3]+' ניקוד: '+score+'.';
      next.hidden=false;next.textContent=pos===Q.length-1?'להתחיל מחדש':'לשאלה הבאה';
      if(pos===Q.length-1)msg.textContent+=' סיימתם: '+score+' מתוך '+Q.length+'.';
    });
  };
  next.addEventListener('click',function(){if(pos===Q.length-1)shuffle();else pos++;show();});
  shuffle();show();
}
})();
