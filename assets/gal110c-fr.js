(function(){
var root=document.querySelector('[data-g110c]');if(!root)return;
function q(s){return root.querySelector(s);}
function all(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
var score={};
all('.g110c-q').forEach(function(box,n){
  box.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var ok=b.dataset.i===box.dataset.a;
    box.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','bad');});
    b.classList.add(ok?'ok':'bad');
    if(!(n in score))score[n]=ok;
    var k=Object.keys(score),r=k.filter(function(i){return score[i];}).length;
    q('.g110c-score').textContent=(ok?'Correct. ':'Incorrect, réessayez. ')+'Score du premier coup : '+r+' sur '+k.length+'.';
  });
});
var st=all('.g110c-st');
if(st.length){
  var cur=-1,svg=q('.g110c-svg');
  var show=function(i){
    cur=i;var b=st[i];
    svg.classList.add('g110c-dim');
    all('.g110c-svg [data-svg]').forEach(function(g){g.classList.toggle('on',g.dataset.svg===b.dataset.part);});
    st.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    q('.g110c-info').textContent=(i+1)+'. '+b.textContent+': '+b.dataset.t;
  };
  st.forEach(function(b,i){b.addEventListener('click',function(){show(i);});});
  q('.g110c-next').addEventListener('click',function(){show((cur+1)%st.length);});
  var at=0,miss=0,ob=all('.g110c-order button'),res=q('.g110c-ores');
  ob.forEach(function(b){b.addEventListener('click',function(){
    if(b.classList.contains('ok'))return;
    ob.forEach(function(x){x.classList.remove('bad');});
    if(+b.dataset.o===at){b.classList.add('ok');at++;
      res.textContent=at===ob.length?'Bravo, vous avez remis tout le parcours dans l\'ordre. Erreurs : '+miss+'.':'Correct. '+at+' sur '+ob.length+'.';}
    else{b.classList.add('bad');miss++;res.textContent='Pas encore. Pensez à l\'endroit où va le sang ensuite.';}
  });});
  q('.g110c-reset').addEventListener('click',function(){at=0;miss=0;ob.forEach(function(x){x.classList.remove('ok','bad');});res.textContent='Vous n\'avez pas encore commencé.';});
}
var sa=q('#g110c-a');
if(sa){
  var sb=q('#g110c-b'),sd=q('#g110c-d');
  var ball=function(id,c,x){
    var g=q('#g110c-'+id+'g');g.setAttribute('transform','translate('+x+' 60)');
    g.querySelector('circle').setAttribute('fill',c>0?'#d32f2f':c<0?'#1e63c9':'#757575');
    g.querySelector('text').textContent=c>0?'+':c<0?'−':'0';
  };
  var arrow=function(x,dir,len){return len?'M'+x+' 56h'+(dir*len)+'v-6l'+(dir*12)+' 10l'+(-dir*12)+' 10v-6h'+(-dir*len)+'z':'';};
  var run=function(){
    var a=+sa.value,b=+sb.value,d=+sd.value,half=40+d*22;
    ball('a',a,160-half);ball('b',b,160+half);
    var f=0,msg;
    if(a&&b){f=a*b<0?1:-1;msg=f>0?'Signes opposés : les boules s\'attirent.':'Charges de même signe : les billes se repoussent.';
      var w=1/(d*d);msg+=' Intensité de la force par rapport à la distance de départ : '+Math.round(w*100)+'%.';}
    else if(a||b){f=1;msg='Un objet chargé à côté d\'un objet neutre : les charges de l\'objet neutre se déplacent, créant une attraction. Ici elle est plus faible.';}
    else msg='Deux objets neutres : il n\'y a aucune force électrique entre eux.';
    var len=f?Math.max(3,(a&&b?22:8)/d):0;
    var left=160-half,right=160+half;
    q('#g110c-fa').setAttribute('d',arrow(f>0?left+24:left-24,f>0?1:-1,len));
    q('#g110c-fb').setAttribute('d',arrow(f>0?right-24:right+24,f>0?-1:1,len));
    q('.g110c-out').textContent=msg;
  };
  [sa,sb,sd].forEach(function(e){e.addEventListener('input',run);e.addEventListener('change',run);});
  run();
}
})();
